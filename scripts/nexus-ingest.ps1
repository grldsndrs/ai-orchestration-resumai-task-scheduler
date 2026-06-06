# scripts/nexus-ingest.ps1
# PHASE 2: INGESTION & ORGANIZATION

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

# === FORCE RESET STATE ===
# Fix: Ensure we prompt for every new ingestion trigger by clearing stale global state.
$Global:DeferredCommitMsg = $null

# === CONFIGURATION ===
if (-not $Global:inboxPath) { $Global:inboxPath = "C:\Users\redacted\Downloads\ai-studio" }
if (-not $Global:syncRepoPath) { $Global:syncRepoPath = "C:\dev\ai-studio-sync" }

# === ALLOWLIST (THE GATEKEEPER) ===
# NOTE: .ps1 is EXCLUDED. Only these extensions pass through the membrane.
$Global:AllowedExtensions = @(
    ".zip", ".pdf", ".txt", ".md", ".json", ".js", ".ts", ".tsx", ".html", ".css", ".scss", ".xml", 
    ".png", ".jpg", ".jpeg", ".svg", ".ico", ".env", ".gitignore"
)

# === FILTER: PRE-FLIGHT NOISE REDUCTION ===
# Strictly filter items BEFORE checking counts or prompting user.
# Exclude Trigger File and System Noise
$items = @(Get-ChildItem -Path $Global:inboxPath | Where-Object { 
    $name = $_.Name
    $isTemp = $name -match "^_temp_"
    $isPartial = $name -match "^Unconfirmed" -or $name -match "\.crdownload$" -or $name -match "\.tmp$"
    $isTrigger = $name -eq "INGESTNOW.txt" -or $name -eq "DEPLOYNOW.txt"
    
    # Keep if: Not Temp AND Not Partial AND Not Trigger AND (IsFolder OR IsAllowedExtension)
    (-not $isTemp) -and 
    (-not $isPartial) -and 
    (-not $isTrigger) -and
    ($_.PSIsContainer -or ($Global:AllowedExtensions -contains $_.Extension))
})

# === EXIT IF NOTHING VALID AND NO RESTART ===
if ($items.Count -eq 0 -and -not $Global:RestartRequested) { 
    # Silent exit to prevent watcher log spam if only the trigger file exists without restart command
    exit 
}

# === INTERACTIVE BATCHING PROTOCOL ===
# Prompt moved to frozen-flow.ps1 to trigger on incoming pull changes
$Global:DeferredCommitMsg = "AUTO_GENERATED_MARKER"

# === LOAD LIBRARIES ===
$HardcodedAutomationPath = "C:\dev\automation\frozen-flow.ps1"
if ($Global:AutomationRoot -and (Test-Path (Join-Path $Global:AutomationRoot "frozen-flow.ps1"))) {
    . (Join-Path $Global:AutomationRoot "frozen-flow.ps1")
} elseif (Test-Path $HardcodedAutomationPath) {
    . $HardcodedAutomationPath
}

# === HELPER: SAFE APPEND COMMIT MSG ===
function Add-Commit-Log {
    param([string]$msg)
    if ($Global:DeferredCommitMsg -eq "AUTO_GENERATED_MARKER") {
        $Global:DeferredCommitMsg = $msg
    } elseif ($Global:DeferredCommitMsg) {
        $Global:DeferredCommitMsg += "; $msg"
    } else {
        $Global:DeferredCommitMsg = $msg
    }
}

# === ZIP HANDLER ===
function Expand-And-Process {
    param([string]$zipPath)
    $fileName = Split-Path $zipPath -Leaf
    Log-Info "ZIP Archive: $fileName"
    
    try {
        $stream = [System.IO.File]::Open($zipPath, 'Open', 'Read', 'None')
        $stream.Close()
    } catch {
        Log-Warn "ZIP locked by process (Browser?): $fileName. Skipping..."
        return
    }

    $tempDir = Join-Path $Global:inboxPath ("_temp_" + [Guid]::NewGuid().ToString())
    Expand-Archive -LiteralPath $zipPath -DestinationPath $tempDir -Force
    
    # Check if zip wraps everything in a folder (Standard GitHub Archive behavior)
    $items = Get-ChildItem -Path $tempDir -Force
    $sourceRoot = $tempDir
    if ($items.Count -eq 1 -and $items[0].PSIsContainer) {
        $sourceRoot = $items[0].FullName
    }

    $extractedFiles = Get-ChildItem -Path $sourceRoot -Recurse -File

    # PROCESSING LOOP
    foreach ($f in $extractedFiles) {
        if ($Global:AllowedExtensions -notcontains $f.Extension) { 
            Write-Host " [SKIP] Ignored disallowed file in ZIP: $($f.Name)" -ForegroundColor DarkGray
            continue 
        }

        $relPath = $f.FullName.Substring($sourceRoot.Length).TrimStart('\','/')
        $targetPath = Join-Path $Global:syncRepoPath $relPath
        
        $targetDir = Split-Path $targetPath -Parent
        if (-not (Test-Path $targetDir)) { New-Item -ItemType Directory -Path $targetDir -Force | Out-Null }

        Move-Item -Path $f.FullName -Destination $targetPath -Force
        Write-Host "   + $relPath" -ForegroundColor DarkGray
    }

    Remove-Item -Path $tempDir -Recurse -Force
    Remove-Item -Path $zipPath -Force
    
    if (Get-Command "Refresh-Project-Map" -ErrorAction SilentlyContinue) {
        Global:Refresh-Project-Map
    }
    
    Add-Commit-Log "Merged Archive: $fileName"
    Log-Success "Merged ZIP: $fileName"
}

# === MAIN EXECUTION ===
if (-not (Test-Path $Global:inboxPath)) {
    Write-Host " [ERR] Inbox path not found!" -ForegroundColor Red
    exit 1
}

if (Get-Command "Refresh-Project-Map" -ErrorAction SilentlyContinue) {
    Global:Refresh-Project-Map
}

# Process the pre-filtered items
foreach ($item in $items) {
    try {
        if (-not $item.PSIsContainer) {
            if ($item.Length -eq 0) { continue }
            try {
                $stream = [System.IO.File]::Open($item.FullName, 'Open', 'Read', 'None')
                $stream.Close()
            } catch {
                if (Get-Command "Log-Warn" -ErrorAction SilentlyContinue) { Log-Warn "Locked: $($item.Name). Skipping..." }
                continue
            }
        }

        if ($item.Name -match '\.zip$') {
            Expand-And-Process $item.FullName
            continue
        }

        $fileName = $item.Name
        
        # Directory Handler (Preserve Structure)
        if ($item.PSIsContainer) {
            # Double check (redundant but safe)
            if ($fileName -match "^_temp_" -or $fileName -match "^Unconfirmed") { continue }

            if (Get-Command "Log-Info" -ErrorAction SilentlyContinue) { Log-Info "Scanning Directory: $fileName" }
            
            $nestedItems = @(Get-ChildItem -Path $item.FullName -Recurse -File)
            
            $filesProcessed = 0
            foreach ($nested in $nestedItems) {
                if ($Global:AllowedExtensions -notcontains $nested.Extension) { 
                    Write-Host " [SKIP] Ignored disallowed file in Folder: $($nested.Name)" -ForegroundColor DarkGray
                    continue 
                }

                # RELATIVE PATH CALCULATION (From Inbox Root)
                $relPath = $nested.FullName.Substring($Global:inboxPath.Length).TrimStart('\','/')
                $destPath = Join-Path $Global:syncRepoPath $relPath
                
                $parentDir = Split-Path $destPath -Parent
                if (-not (Test-Path $parentDir)) { New-Item -ItemType Directory -Path $parentDir -Force | Out-Null }
                
                Move-Item -Path $nested.FullName -Destination $destPath -Force
                Write-Host "   + $relPath" -ForegroundColor DarkGray
                $filesProcessed++
            }
            
            if ($filesProcessed -gt 0) {
                if (Get-Command "Log-Success" -ErrorAction SilentlyContinue) { Log-Success "Moved $filesProcessed files from: $fileName" }
                Add-Commit-Log "Merged Directory: $fileName"
            }

            # FOLDER DELETION LOGIC REMOVED
            # Source folders are preserved indefinitely.
            
            continue
        }

        # Flat File Handler
        $targetPath = Join-Path $Global:syncRepoPath $fileName
        Move-Item -Path $item.FullName -Destination $targetPath -Force
        if (Get-Command "Log-Success" -ErrorAction SilentlyContinue) { Log-Success "Processed: $fileName" }
        Add-Commit-Log "Processed: $fileName"
        
    } catch {
        if (Get-Command "Log-Error" -ErrorAction SilentlyContinue) { 
            Log-Error "Error processing $($item.Name): $($_.Exception.Message)" 
        }
    }
}
