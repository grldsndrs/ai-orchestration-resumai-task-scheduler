# scripts/nexus-gitops.ps1
# WRAPPER: Executes the Frozen Flow Single Source of Truth

if ($Global:syncRepoPath -and (Test-Path $Global:syncRepoPath)) {
    Push-Location $Global:syncRepoPath
    try {
        Write-Host "Syncing intermediate repo: $($Global:syncRepoPath)" -ForegroundColor Cyan
        git add .
        
        $commitMsg = "chore: auto-sync from local ingest"
        if (Get-Variable -Name "DeferredCommitMsg" -Scope Global -ErrorAction SilentlyContinue) {
            if (-not [string]::IsNullOrWhiteSpace($Global:DeferredCommitMsg) -and $Global:DeferredCommitMsg -ne "AUTO_GENERATED_MARKER") {
                $commitMsg = $Global:DeferredCommitMsg
            }
        }
        
        # We capture status to see if there are changes
        if (git status --porcelain) {
            git commit -m "$commitMsg"
            git push
            Write-Host "Pushed changes to ai-studio-sync remote." -ForegroundColor Green
        } else {
            Write-Host "No changes to commit in ai-sync repo." -ForegroundColor Gray
        }
    } catch {
        Write-Host "Failed to sync intermediate repo: $_" -ForegroundColor Red
    } finally {
        Pop-Location
    }
}

$FrozenFlowPath = Global:Resolve-Automation-Path "frozen-flow.ps1"
if (-not $FrozenFlowPath) { throw "Could not find frozen-flow.ps1 library" }

# Load the library
. $FrozenFlowPath

# Execute the Single Source of Truth
Global:Execute-Frozen-Flow
