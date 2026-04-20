<#
.SYNOPSIS
Repairs expired or untrusted local SSL certificates for the Office Add-in development environment.

.DESCRIPTION
Office Add-in development certificates expire after 30 days. This script forcefully clears the old
certificates, uninstalls them from the Windows Trusted Root, and installs fresh ones.
#>

Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "      Repairing Local SSL Certificates     " -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

Write-Host "`n[1/3] Uninstalling old/expired certificates..." -ForegroundColor Yellow
# Run uninstall and suppress errors if they don't exist originally
npx office-addin-dev-certs uninstall | Out-Null

Write-Host "`n[2/3] Installing fresh 30-day certificates..." -ForegroundColor Yellow
Write-Host "IMPORTANT: You MUST click 'Yes' on the Windows security prompt that appears." -ForegroundColor Red
npx office-addin-dev-certs install

Write-Host "`n[3/3] Verifying SSL Trust..." -ForegroundColor Yellow
npx office-addin-dev-certs verify

Write-Host "`n=============================================" -ForegroundColor Green
Write-Host " SSL Repair Complete. Restart your dev server. " -ForegroundColor Green
Write-Host "=============================================" -ForegroundColor Green
