# scripts/nexus-boot.ps1
# PHASE 3: RUNTIME BOOT
# Logic extracted from nexus-watcher.ps1

# Note: This script expects to be dot-sourced by nexus-watcher.ps1
# and relies on functions/variables defined there (Global:Kill-Port, Global:mainRepoPath, etc.)

Log-Info "Booting Server..."
Global:Kill-Port 3000
Global:Kill-Port 4173
Global:Kill-Port 10000
Global:Kill-Port 10001
Global:Kill-Port 10002

$nodeModulesPath = Join-Path $Global:mainRepoPath "node_modules"
if ((Test-Path $nodeModulesPath)) {
    Log-Info "Dependencies cached."
} else {
    Log "Installing dependencies..."
    Global:Run-Verbose "npm install --no-audit" $Global:mainRepoPath
}

Log-Info "Launching Server..."
Push-Location $Global:mainRepoPath
$logPath = "C:\Users\redacted\.msa-control-plane\server-logs.txt"
$logDir = Split-Path $logPath
if (-not (Test-Path $logDir)) {
    New-Item -ItemType Directory -Force -Path $logDir | Out-Null
}

Log-Info "Logging server output to: $logPath"
Start-Process -FilePath "powershell.exe" -ArgumentList "-Command `"& { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8; npm run dev 2>&1 | Tee-Object -FilePath '$logPath' }`"" -NoNewWindow
Pop-Location
Log-Success "Server Online."
