# scripts/nexus-boot.ps1
# PHASE 3: RUNTIME BOOT
# Logic extracted from nexus-watcher.ps1

# Note: This script expects to be dot-sourced by nexus-watcher.ps1
# and relies on functions/variables defined there (Global:Kill-Port, Global:mainRepoPath, etc.)

Log-Info "Booting Server..."
Global:Kill-Port 3000
Global:Kill-Port 4173

$nodeModulesPath = Join-Path $Global:mainRepoPath "node_modules"
if ((Test-Path $nodeModulesPath)) {
    Log-Info "Dependencies cached."
} else {
    Log "Installing dependencies..."
    Global:Run-Verbose "npm install --no-audit" $Global:mainRepoPath
}

Log-Info "Launching Server..."
Push-Location $Global:mainRepoPath
Start-Process -FilePath "npm" -ArgumentList "run dev" -NoNewWindow
Pop-Location
Log-Success "Server Online."
