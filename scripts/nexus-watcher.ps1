# scripts/nexus-watcher.ps1
# ORCHESTRATOR
# Replicates the original watcher behavior by composing the standalone scripts.

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

# === CONFIGURATION ===
$Global:inboxPath       = "C:\Users\redacted\Downloads\ai-studio"
$Global:syncRepoPath    = "C:\dev\ai-studio-sync"
$Global:mainRepoPath    = "C:\dev\resumay-task-outlook"
$Global:debounceMs      = 2000
$Global:logPrefix       = "[ai-watcher]"
$Global:AutomationRoot  = "C:\dev\automation"
$Global:isServerRunning = $false

# === VISUAL PRIMITIVES ===
function Global:Write-Header {
    param([string]$title)
    Write-Host "`n============================================================" -ForegroundColor Magenta
    Write-Host " $title" -ForegroundColor White
    Write-Host "============================================================" -ForegroundColor Magenta
}

function Global:Log-Success { param([string]$msg) Write-Host " [OK] $msg" -ForegroundColor Green }
function Global:Log-Warn    { param([string]$msg) Write-Host " [WARN] $msg" -ForegroundColor Yellow }
function Global:Log-Info    { param([string]$msg) Write-Host " [INFO] $msg" -ForegroundColor Cyan }
function Global:Log-Error   { param([string]$msg) Write-Host " [ERR] $msg" -ForegroundColor Red }
function Global:Log { param([string]$msg) $ts = (Get-Date).ToString("HH:mm:ss"); Write-Host "${Global:logPrefix} $ts - $msg" -ForegroundColor Gray }

# === HELPERS ===
function Global:Resolve-Automation-Path {
    param([string]$ScriptName)
    $central = Join-Path $Global:AutomationRoot $ScriptName
    if (Test-Path $central) { return $central }
    $local = Join-Path $PSScriptRoot $ScriptName
    if (Test-Path $local) { return $local }
    return $null
}

function Global:Run-Verbose {
    param([string]$cmd, [string]$workingDir = $PWD)
    $resolvedDir = (Resolve-Path $workingDir).Path
    Push-Location $resolvedDir
    try {
        Write-Host "> $cmd" -ForegroundColor DarkGray
        & cmd.exe /c $cmd
        if ($LASTEXITCODE -ne 0) { throw "Command failed with exit code $LASTEXITCODE" }
    } finally { Pop-Location }
}

function Global:Kill-Port {
    param([int]$port)
    try {
        $connections = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
        if ($connections) {
            Log "Killing process on port $port..."
            foreach ($conn in $connections) { 
                $proc = Get-Process -Id $conn.OwningProcess -ErrorAction SilentlyContinue
                if ($proc) {
                    Stop-Process -Id $conn.OwningProcess -Force -ErrorAction SilentlyContinue
                    $proc.WaitForExit(2000) # Wait up to 2 seconds for it to die
                }
            }
            Start-Sleep -Seconds 1 # Give the OS a moment to release the socket
        }
    } catch {}
}

function Global:Trigger-Hot-Reload {
    $appTsx = Join-Path $Global:mainRepoPath "src\App.tsx"
    if (Test-Path $appTsx) { (Get-Item $appTsx).LastWriteTime = Get-Date; Log-Success "Hot Reload Triggered." }
}

# === STATE MANAGEMENT ===
$Global:pending = [System.Collections.Concurrent.ConcurrentDictionary[string,DateTime]]::new()
$Global:lastChangeTime = [DateTime]::MinValue

function Global:Enqueue-File {
    param([string]$fullPath)
    $Global:pending[$fullPath] = Get-Date
    $Global:lastChangeTime = Get-Date
    
    $fileName = Split-Path $fullPath -Leaf
    Write-Host " [TRIGGER] $fileName detected. Queuing orchestration..." -ForegroundColor Cyan
}

function Global:Process-Pending {
    $count = $Global:pending.Count
    if ($count -eq 0) { return }
    $Global:pending.Clear()

    Write-Host "" 

    # === INITIALIZE ORCHESTRATION STATE ===
    $Global:RestartRequested = $false

    try {
        # === TRIGGER CHECK: SERVER RESTART ===
        # We read the trigger files BEFORE they are filtered out or deleted.
        foreach ($t in @("INGESTNOW.txt", "DEPLOYNOW.txt")) {
            $triggerPath = Join-Path $Global:inboxPath $t
            if (Test-Path $triggerPath) {
                Log-Info "Analyzing trigger file: $t"
                try {
                    # Use Select-String for more robust matching (handles encodings/locks better sometimes)
                    if (Select-String -Path $triggerPath -Pattern "RESTARTSERVERNOW" -Quiet) {
                        $Global:RestartRequested = $true
                        Log-Success "RESTARTSERVERNOW command detected in $t"
                    } else {
                        Log-Info "No restart command found in $t"
                    }
                } catch {
                    Log-Warn "Could not read trigger file $t (locked?): $($_.Exception.Message)"
                }
            }
        }

        # FIX: Wrapped in @() to guarantee an array is returned, preventing StrictMode $null.Count errors
        $inboxFiles = @(Get-ChildItem -Path $Global:inboxPath -File | Where-Object { $_.Name -notmatch "NOW\.txt$" })
        
        # PHASE 1: INGESTION
        if ($inboxFiles.Count -gt 0) {
            Write-Header "📦 PHASE 1: INGESTION (Local Files Detected)"
            $IngestPath = Resolve-Automation-Path "nexus-ingest.ps1"
            if ($IngestPath) { . $IngestPath }
        } else {
            Write-Header "📦 PHASE 1: INGESTION (Skipped)"
            Log-Info "No local payload files found. Skipping ingestion."
        }

        # PHASE 2: GITOPS & DEPLOYMENT
        Write-Header "🚀 PHASE 2: GITOPS & DEPLOYMENT"
        $GitOpsPath = Resolve-Automation-Path "nexus-gitops.ps1"
        if ($GitOpsPath) { . $GitOpsPath }

        # === CLEANUP TRIGGERS ===
        # We delete them AFTER GitOps so frozen-flow can detect DEPLOYNOW.txt
        foreach ($t in @("INGESTNOW.txt", "DEPLOYNOW.txt")) {
            $triggerPath = Join-Path $Global:inboxPath $t
            if (Test-Path $triggerPath) {
                Remove-Item $triggerPath -Force -ErrorAction SilentlyContinue
                Log-Success "Trigger file ($t) consumed and deleted."
            }
        }

        # PHASE 3: RUNTIME BOOT
        Write-Header "⚡ PHASE 3: RUNTIME BOOT"
        
        # Check if port 3000 is actually in use
        $portInUse = $null -ne (Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue)
        
        if ($Global:RestartRequested -or -not $portInUse) {
            if ($Global:RestartRequested) { 
                Log-Info "Restart requested via trigger file. Re-booting server..." 
            } else { 
                Log-Info "Port 3000 is free. Booting server..." 
            }

            $BootPath = Resolve-Automation-Path "nexus-boot.ps1"
            if ($BootPath) { 
                . $BootPath 
                $Global:isServerRunning = $true
            }
        } else {
            Log-Info "Port 3000 is already in use. Assuming Server is Active."
            $Global:isServerRunning = $true
            Global:Trigger-Hot-Reload
        }

    } catch {
        Log-Error "Orchestration Error: $($_.Exception.Message)"
    }
}

# === WATCHER SETUP ===
if (-not (Test-Path $Global:inboxPath)) { throw "Inbox path not found: $Global:inboxPath" }

$fsw = New-Object System.IO.FileSystemWatcher
$fsw.Path = $Global:inboxPath
$fsw.IncludeSubdirectories = $false
$fsw.Filter = "*NOW.txt" # Watch for both INGESTNOW.txt and DEPLOYNOW.txt
$fsw.NotifyFilter = [System.IO.NotifyFilters]'FileName, CreationTime, LastWrite'

$action = { 
    param($s, $e) 
    if ($e.Name -eq "INGESTNOW.txt" -or $e.Name -eq "DEPLOYNOW.txt") { 
        Global:Enqueue-File $e.FullPath 
    } 
}

Register-ObjectEvent $fsw Created -SourceIdentifier FileCreated -Action $action | Out-Null
Register-ObjectEvent $fsw Changed -SourceIdentifier FileChanged -Action $action | Out-Null

# Initial check for existing trigger files
foreach ($t in @("INGESTNOW.txt", "DEPLOYNOW.txt")) {
    $triggerPath = Join-Path $Global:inboxPath $t
    if (Test-Path $triggerPath) {
        Log-Info "Existing trigger file detected on startup: $t"
        Global:Enqueue-File $triggerPath
    }
}

Write-Header "👁️  AI STUDIO TACTICAL WATCHER (DUAL TRIGGER MODE)"
Log "Monitoring: $Global:inboxPath"
Log "Waiting for trigger files: INGESTNOW.txt or DEPLOYNOW.txt"

try {
    while ($true) {
        Start-Sleep -Milliseconds 500
        if ($Global:pending.Count -gt 0) {
            $age = (Get-Date) - $Global:lastChangeTime
            if ($age.TotalMilliseconds -ge $Global:debounceMs) {
                Process-Pending
            }
        }
    }
} finally {
    Unregister-Event -SourceIdentifier FileCreated -ErrorAction SilentlyContinue
    $fsw.Dispose()
}
