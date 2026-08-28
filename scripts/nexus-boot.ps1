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
$logPath = "C:\Users\grlds\.msa-control-plane\server-logs.csv"
$logDir = Split-Path $logPath
if (-not (Test-Path $logDir)) {
    New-Item -ItemType Directory -Force -Path $logDir | Out-Null
}

Log-Info "Checking for Dev Tunnels CLI..."
if (-not (Get-Command devtunnel -ErrorAction SilentlyContinue)) {
    Log-Warn "Dev Tunnels CLI (devtunnel) not found. Attempting automatic installation via winget..."
    try {
        Start-Process -FilePath "winget" -ArgumentList "install Microsoft.devtunnel --accept-package-agreements --accept-source-agreements" -Wait -NoNewWindow
        
        # Refresh environment variables to pick up the new path
        if (Test-Path "$env:USERPROFILE\AppData\Local\Microsoft\WinGet\Packages") {
            $env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")
        }
    } catch {
        Log-Warn "Automatic installation failed. You may need to run: winget install Microsoft.devtunnel"
    }
}

if (Get-Command devtunnel -ErrorAction SilentlyContinue) {
    Log-Info "Launching Dev Tunnel for Webhooks on Port 3000..."
    $tunnelOut = "$env:TEMP\devtunnel_out.log"
    $tunnelErr = "$env:TEMP\devtunnel_err.log"
    Start-Process -FilePath "devtunnel" `
                  -ArgumentList "host -p 3000 --allow-anonymous" `
                  -WorkingDirectory $Global:mainRepoPath `
                  -NoNewWindow `
                  -RedirectStandardOutput $tunnelOut `
                  -RedirectStandardError $tunnelErr
                  
    Start-Sleep -Seconds 3
    $tunnelProcess = Get-Process -Name "devtunnel" -ErrorAction SilentlyContinue

    if ($null -eq $tunnelProcess) {
        if (Test-Path $tunnelErr) {
            $errDetails = Get-Content -Path $tunnelErr -Raw
            Log-Warn "Devtunnel background process failed to stay active. StdErr logs: $errDetails"
        } else {
            Log-Warn "Devtunnel background process terminated unexpectedly without producing error logs."
        }
    }
} else {
    Log-Warn "Dev Tunnels CLI (devtunnel) not found. Webhook subscriptions will not work locally."
}

Log-Info "Logging server output to CSV formatting stream..."
Start-Process -FilePath "cmd.exe" -ArgumentList "/c `"npm run dev 2>&1 | node .\scripts\format-csv-logs.js`"" -WorkingDirectory $Global:mainRepoPath -NoNewWindow
Pop-Location
Log-Success "Server Online."