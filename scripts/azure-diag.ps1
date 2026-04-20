# Azure Diagnostic Script for ResumAI Task Scheduler (Fixed)
$resourceGroup = "rg-resumay-production"
$appName = "app-resumay-prod-resum-AI-task-Scheduler"

Write-Host "--- Starting Azure Diagnostics ---" -ForegroundColor Cyan

# 1. Check NODE_ENV
Write-Host "Checking NODE_ENV..."
$envCheck = az webapp config appsettings list --resource-group $resourceGroup --name $appName --query "[?name=='NODE_ENV'].value" -o tsv
if ($envCheck -eq "production") {
    Write-Host "SUCCESS: NODE_ENV is set to production." -ForegroundColor Green
} else {
    Write-Host "WARNING: NODE_ENV is '$envCheck'. It should be 'production'." -ForegroundColor Yellow
}

# 2. Filesystem & Logs
Write-Host "NOTE: To check the filesystem manually, run: az webapp ssh --resource-group $resourceGroup --name $appName" -ForegroundColor Cyan

Write-Host "Tailing logs (Ctrl+C to stop)..."
az webapp log tail --resource-group $resourceGroup --name $appName
