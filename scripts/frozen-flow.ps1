# Designed to be dot-sourced. Do not modify.

# Initialize Global State safely for StrictMode
if (-not (Get-Variable -Name "HotPatchList" -Scope Global -ErrorAction SilentlyContinue)) {
    $Global:HotPatchList = @()
}

function Global:Execute-Frozen-Flow {
    if (-not $Global:mainRepoPath) {
        Write-Host "Error: Global:mainRepoPath not set." -ForegroundColor Red
        return
    }

    # Use Global Commit Message from nexus-ingest.ps1
    $commitMsg = "chore: automated frozen flow update"
    if (Get-Variable -Name "DeferredCommitMsg" -Scope Global -ErrorAction SilentlyContinue) {
        $deferred = $Global:DeferredCommitMsg
        if (-not [string]::IsNullOrWhiteSpace($deferred) -and $deferred -ne "AUTO_GENERATED_MARKER") {
            $commitMsg = $deferred
        }
    }

    Log "Executing Frozen Flow Merge Protocol..."
    Push-Location $Global:mainRepoPath

    try {
        # === FROZEN FLOW START ===
        git status --porcelain
        git add .
        git commit -m "$commitMsg"
        
        # Capture HEAD before merge to find changes later
        $beforeMerge = git rev-parse HEAD
        
        # Bulletproof Remote Setup
        $remoteUrl = "https://github.com/redacted-org/ai-studio-sync-v4.git"
        if (git remote | Select-String "^ai-studio$") {
            git remote set-url ai-studio $remoteUrl
        } else {
            git remote add ai-studio $remoteUrl
        }
        
        Write-Host "Fetching latest from GitHub..." -ForegroundColor Cyan
        git fetch ai-studio main --prune
        
        if (git branch --list ai-import) { git branch -D ai-import }
        git checkout -b ai-import ai-studio/main
        
        node scripts/apply-fixes.js
        if ($LASTEXITCODE -ne 0) { 
            Write-Host "apply-fixes.js failed (exit code $LASTEXITCODE). Fix and retry." -ForegroundColor Red
            throw "Fix script failed" 
        }
        git add .
        git commit -m "$commitMsg"
        
        if (git diff --name-only HEAD | Select-String -Pattern "^.gitattributes$" -Quiet) {
            git add --renormalize .
            Write-Host "Renormalized repository due to .gitattributes change."
        }
        
        $required = @(".gitattributes","index.html","public/assets")
        foreach ($f in $required) {
            if (-not (Test-Path $f)) { 
                Write-Host "Missing: $f" -ForegroundColor Red
                throw "Missing critical file: $f"
            }
        }
        
        git add .gitattributes index.html public/assets

        git status --porcelain
        git commit -m "$commitMsg"
        
        git fetch origin --prune
        git checkout dev

        # Perform the merge - using --allow-unrelated-histories and -X theirs to resolve initial history mismatch
        Write-Host "Merging changes into dev (allowing unrelated histories)..." -ForegroundColor Cyan
        git merge --no-ff ai-import --allow-unrelated-histories -X theirs -m "$commitMsg"
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ Merge Successful." -ForegroundColor Green
        } else {
            Write-Host "⚠️ Merge failed. Running diagnostics..." -ForegroundColor Yellow
            
            Write-Host "--- Git Status ---" -ForegroundColor Gray
            git status
            
            Write-Host "--- Unmerged Files ---" -ForegroundColor Gray
            git diff --name-only --diff-filter=U
            
            Write-Host "⚠️ Performing hard reset to origin/dev..." -ForegroundColor Yellow
            git merge --abort
            git reset --hard origin/dev
            throw "Git merge failed. Diagnostics above. Hard reset to origin/dev performed."
        }
        
        # Detect changes from the merge
        $mergeChanges = @(git diff --name-only ORIG_HEAD HEAD)
        if ($mergeChanges.Count -gt 0) {
            Write-Host "`n[GIT PULL] Changes detected from remote." -ForegroundColor Cyan
            $userMsg = Read-Host ">> Enter Commit Message for these changes (or press Enter to keep '$commitMsg')"
            if (-not [string]::IsNullOrWhiteSpace($userMsg)) {
                $commitMsg = $userMsg
                git commit --amend -m "$commitMsg"
            }
        }
        
        # === HOT PATCH DETECTION ===
        Write-Host "----------------------------------------"
        Write-Host "🔍 SCANNING FOR HOT PATCH CHANGES..." -ForegroundColor Cyan
        
        $isRepo = git rev-parse --is-inside-work-tree
        if ($LASTEXITCODE -ne 0 -or $isRepo -ne "true") {
            Write-Host "   ⚠️ ERROR: Not inside a git repository. Hot patch skipped." -ForegroundColor Yellow
        } else {
            $cleanBefore = $beforeMerge.Trim()
            $currentHead = (git rev-parse HEAD).Trim()
            Write-Host "   Comparing: $cleanBefore -> $currentHead" -ForegroundColor Gray
            
            $rawDiff = git --no-pager diff --name-only "$cleanBefore..$currentHead"
            $gitChanges = @($rawDiff | ForEach-Object { $_.Trim() } | Where-Object { $_ -ne "" })
            
            if ($gitChanges.Count -eq 0 -and $cleanBefore -ne $currentHead) {
                Write-Host "   [WARN] Commits differ but git diff returned empty. Using fallback..." -ForegroundColor Yellow
                $rawDiff = git --no-pager diff-tree --no-commit-id --name-only -r $currentHead
                $gitChanges = @($rawDiff | ForEach-Object { $_.Trim() } | Where-Object { $_ -ne "" })
            }
            
            Write-Host "   Found $($gitChanges.Count) changed files." -ForegroundColor Gray
            
            foreach ($file in $gitChanges) {
                if (-not (Get-Variable -Name "HotPatchList" -Scope Global -ErrorAction SilentlyContinue)) { $Global:HotPatchList = @() }
                if ($Global:HotPatchList -notcontains $file) { 
                    $Global:HotPatchList += $file 
                    Write-Host "   [+] $file" -ForegroundColor Gray
                }
            }
        }

        git log ai-import --oneline --decorate --graph -n 5
        git branch -D ai-import
        # === FROZEN FLOW END ===

        Log "Frozen Flow Complete."

        # ==========================================
        # VSO SYNC & DEPLOYMENT SCRIPT
        # ==========================================
        $VSO_REMOTE = "vso"
        $ORIGIN_REMOTE = "origin"
        $DEV_BRANCH = "dev"
        $DEPLOY_BRANCH = "deployment"
        
        $deployFlagPath = Join-Path $Global:inboxPath "DEPLOYNOW.txt"
        $isDeployMode = Test-Path $deployFlagPath

        Write-Host "----------------------------------------"
        Write-Host "Starting VSO Sync..."
        if ($isDeployMode) {
            Write-Host "🚀 DEPLOYMENT MODE DETECTED (DEPLOYNOW.txt found)" -ForegroundColor Green
            Remove-Item -Path $deployFlagPath -Force -ErrorAction SilentlyContinue
        } else {
            Write-Host "ℹ️  STANDARD SYNC MODE (No deployment)" -ForegroundColor Cyan
        }
        Write-Host "----------------------------------------"

        Write-Host "Pushing '$DEV_BRANCH' to $ORIGIN_REMOTE..."
        git push $ORIGIN_REMOTE $DEV_BRANCH
        if ($LASTEXITCODE -ne 0) { throw "Failed to push to $ORIGIN_REMOTE" }

        Write-Host "Pushing '$DEV_BRANCH' to $VSO_REMOTE..."
        git push $VSO_REMOTE $DEV_BRANCH
        if ($LASTEXITCODE -ne 0) { throw "Failed to push to $VSO_REMOTE" }

        # === HOT PATCH EXECUTION ===
        if (-not (Get-Variable -Name "HotPatchList" -Scope Global -ErrorAction SilentlyContinue)) { $Global:HotPatchList = @() }
        if ($Global:HotPatchList -notcontains "public/assets") {
            $Global:HotPatchList += "public/assets"
            Write-Host "   [+] public/assets (Forced)" -ForegroundColor Gray
        }

        if (@($Global:HotPatchList).Count -gt 0) {
            Write-Host "----------------------------------------"
            Write-Host "🔥 HOT PATCH: Files modified for hot patch:" -ForegroundColor Magenta

            $filesToZip = @($Global:HotPatchList | Where-Object { 
                $_ -notmatch "^\.git" -and 
                $_ -notmatch "^node_modules" -and 
                (Test-Path $_)
            })

            if ($filesToZip.Count -gt 0) {
                $fileString = $filesToZip -join " "
                Write-Host "   Tracked changes: $fileString" -ForegroundColor Gray
                Write-Host "ℹ️  Note: Local zip hot patching is disabled because Azure DevOps pipeline handles the build and zip creation." -ForegroundColor Cyan
            }
            $Global:HotPatchList = @()
        }

        if ($isDeployMode) {
            Write-Host "----------------------------------------"
            Write-Host "TRIGGERING DEPLOYMENT PIPELINE..."
            Write-Host "Pushing '$DEV_BRANCH' to '$DEPLOY_BRANCH' on $VSO_REMOTE..."
            
            git push $VSO_REMOTE $DEV_BRANCH`:$DEPLOY_BRANCH --force
            
            if ($LASTEXITCODE -eq 0) {
                Write-Host "✅ DEPLOYMENT TRIGGERED SUCCESSFULLY!" -ForegroundColor Green
            } else {
                throw "Failed to trigger deployment."
            }
        } else {
            Write-Host "----------------------------------------"
            Write-Host "Sync Complete. No deployment triggered."
        }

    }
    catch {
        Write-Host "Frozen Flow / Deployment Failed: $_" -ForegroundColor Red
        throw $_
    }
    finally {
        Pop-Location
    }
}
