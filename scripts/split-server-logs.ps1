<#
.SYNOPSIS
Splits serverlogs (CSV) into chunks based on a defined time span, retaining the most recent records in the original file.

.DESCRIPTION
This script reads the server-logs.csv file and sequentially cuts off the older records, ensuring the main file only contains the most recent 7 days.
The remainder is "cut and pasted" into new files tagged with their respective time spans.
This avoids loading millions of rows when only recent data is needed.

.PARAMETER LogFilePath
Path to the server logs CSV. Adjust this to the actual path where the logs are written.
.PARAMETER DaysPerChunk
The duration (in days) each file chunk should represent.
#>

param (
    [string]$LogFilePath = "C:\Users\grlds\.msa-control-plane\server-logs.csv",
    [int]$DaysPerChunk = 7
)

if (-not (Test-Path $LogFilePath)) {
    Write-Host "[!] Log file not found at $LogFilePath" -ForegroundColor Red
    exit
}

Write-Host "[*] Reading $LogFilePath..." -ForegroundColor Cyan
$allLines = Get-Content -Path $LogFilePath -ReadCount 0

if ($allLines.Count -le 1) {
    Write-Host "[!] File is empty or has only headers. No split needed." -ForegroundColor Yellow
    exit
}

$header = $allLines[0]
$dataLines = $allLines[1..($allLines.Count - 1)]

# Helper function to extract date from a CSV line robustly
function Get-LineDate {
    param ([string]$Line)
    # Matches ISO dates like YYYY-MM-DDTHH:mm:ss or standard YYYY-MM-DD
    if ($Line -match "\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}") {
        $parsed = [datetime]::MinValue
        if ([datetime]::TryParse($Matches[0], [ref]$parsed)) { return $parsed }
    }
    if ($Line -match "\d{4}-\d{2}-\d{2}") {
        $parsed = [datetime]::MinValue
        if ([datetime]::TryParse($Matches[0], [ref]$parsed)) { return $parsed }
    }
    return $null
}

$topDate = Get-LineDate $dataLines[0]
$bottomDate = Get-LineDate $dataLines[-1]

if ($null -eq $topDate -or $null -eq $bottomDate) {
    Write-Host "[!] Could not parse dates from the file. Ensure logs contain YYYY-MM-DD format." -ForegroundColor Red
    exit
}

$timespan = $bottomDate - $topDate
if ($timespan.TotalDays -le $DaysPerChunk) {
    Write-Host "[*] File spans less than $DaysPerChunk days ($([math]::Round($timespan.TotalDays, 1)) days). No split necessary." -ForegroundColor Green
    exit
}

Write-Host "[*] File spans $([math]::Round($timespan.TotalDays, 1)) days. Initiating slice/cut operations..." -ForegroundColor Cyan

$directory = [System.IO.Path]::GetDirectoryName($LogFilePath)
$baseName = [System.IO.Path]::GetFileNameWithoutExtension($LogFilePath)
$extension = [System.IO.Path]::GetExtension($LogFilePath)

$iteration = 0
$currentLines = $dataLines

while ($currentLines.Count -gt 0) {
    $currentBottomDate = Get-LineDate $currentLines[-1]
    if ($null -eq $currentBottomDate) {
        Write-Host "[!] Error parsing bottom date on iteration $iteration. Aborting." -ForegroundColor Red
        break
    }
    
    $thresholdDate = $currentBottomDate.AddDays(-$DaysPerChunk)
    $splitIdx = 0
    
    # Linear scan from the bottom upwards (tail-first) to find the split boundary
    for ($i = $currentLines.Count - 1; $i -ge 0; $i--) {
        $lineDate = Get-LineDate $currentLines[$i]
        if ($null -ne $lineDate -and $lineDate -lt $thresholdDate) {
            $splitIdx = $i + 1
            break
        }
    }
    
    # "Cut" the chunk
    $chunkLines = $currentLines[$splitIdx..($currentLines.Count - 1)]
    
    $chunkTopDate = Get-LineDate $chunkLines[0]
    $chunkBottomDate = Get-LineDate $chunkLines[-1]
    
    # Determine the output filename
    if ($iteration -eq 0) {
        # First chunk is the most recent items. Retains original filename.
        $outPath = $LogFilePath
        Write-Host "    -> Saving most recent $DaysPerChunk days to original file: $baseName$extension" -ForegroundColor Green
    } else {
        # Remainder chunks get renamed according to their timespan
        $dateStrStart = $chunkTopDate.ToString("yyyyMMdd")
        $dateStrEnd = $chunkBottomDate.ToString("yyyyMMdd")
        $outPath = Join-Path -Path $directory -ChildPath "$baseName`_$dateStrStart`_to_$dateStrEnd$extension"
        Write-Host "    -> Saving remainder block to new file: $(Split-Path $outPath -Leaf)" -ForegroundColor Yellow
    }
    
    # "Paste" to file
    $outContent = @($header) + $chunkLines
    Set-Content -Path $outPath -Value $outContent -Encoding UTF8
    
    if ($splitIdx -eq 0) {
        # No remainder left
        break
    }
    
    # "Cut" the remainder to be processed in the next iteration
    $currentLines = $currentLines[0..($splitIdx - 1)]
    $iteration++
}

Write-Host "[*] Split complete. Workspace clean." -ForegroundColor Green
