# Azure Site Recovery Script
# This script helps diagnose and fix the "Site Disabled (403)" error.

$resourceGroup = "rg-resumay-production"
$appName = "app-resumay-prod-resum-AI-task-Scheduler"

Write-Host "--- Azure Site Recovery ---" -ForegroundColor Cyan

# 1. Check Site State
Write-Host "Checking site state..."
$state = az webapp show --resource-group $resourceGroup --name $appName --query "state" -o tsv

if ($state -eq "Stopped") {
    Write-Host "WARNING: Site is currently STOPPED." -ForegroundColor Yellow
    Write-Host "Attempting to START the site..."
    az webapp start --resource-group $resourceGroup --name $appName
    Write-Host "Site start command issued." -ForegroundColor Green
} elseif ($state -eq "Running") {
    Write-Host "SUCCESS: Site is already RUNNING." -ForegroundColor Green
} else {
    Write-Host "Site state is: $state"
}

# 2. Check for "Disabled" status (Quota or Manual)
Write-Host "Checking for administrative disablement..."
$enabled = az webapp show --resource-group $resourceGroup --name $appName --query "enabled" -o tsv
if ($enabled -eq "false") {
    Write-Host "CRITICAL: Site is ADMINISTRATIVELY DISABLED." -ForegroundColor Red
    Write-Host "This usually happens due to Quota limits (Free Tier) or manual disablement."
} else {
    Write-Host "Site is administratively enabled." -ForegroundColor Green
}

# 2.1 Check for Kudu Agent (Required for WebJobs on Linux)
Write-Host "Checking WEBSITE_SKIP_RUNNING_KUDUAGENT..."
$kuduSkip = az webapp config appsettings list --resource-group $resourceGroup --name $appName --query "[?name=='WEBSITE_SKIP_RUNNING_KUDUAGENT'].value" -o tsv
if ($kuduSkip -eq "true") {
    Write-Host "WARNING: WEBSITE_SKIP_RUNNING_KUDUAGENT is set to 'true'. WebJobs will NOT work." -ForegroundColor Yellow
    Write-Host "Setting WEBSITE_SKIP_RUNNING_KUDUAGENT to 'false'..."
    az webapp config appsettings set --resource-group $resourceGroup --name $appName --settings WEBSITE_SKIP_RUNNING_KUDUAGENT=false
    Write-Host "SUCCESS: Kudu Agent enabled." -ForegroundColor Green
} else {
    Write-Host "Kudu Agent setting is correct (false or not set)." -ForegroundColor Green
}

# 3. Check App Service Plan & Quotas
Write-Host "Checking App Service Plan & Quotas..."
$webappInfo = az webapp show --resource-group $resourceGroup --name $appName --query "{state:state, usage:usageState, enabled:enabled, plan:appServicePlanId}" -o json | ConvertFrom-Json
$planId = $webappInfo.plan
$planName = $planId.Split("/")[-1]

# Get Plan Details including SKU
$planDetails = az appservice plan show --ids $planId --query "{status:status, sku:sku.tier, size:sku.size}" -o json | ConvertFrom-Json
Write-Host "Plan: $planName | SKU: $($planDetails.sku) ($($planDetails.size))"
Write-Host "Web App State: $($webappInfo.state) | Usage State: $($webappInfo.usage)" -ForegroundColor Cyan

if ($webappInfo.usage -eq "Exceeded") {
    Write-Host "CRITICAL: Quota Exceeded!" -ForegroundColor Red
    Write-Host "Your Free Tier daily quota (CPU/Memory) has been reached. Azure has suspended the site."
    Write-Host "The quota will reset at 00:00 UTC."
} elseif ($planDetails.sku -eq "Free") {
    Write-Host "Note: You are on the Free Tier. Monitor your usage in the Azure Portal to avoid 403 errors." -ForegroundColor Yellow
}

Write-Host "--- Recovery Check Complete ---" -ForegroundColor Cyan
Write-Host "If the site was Stopped, please try the deployment again." -ForegroundColor White
