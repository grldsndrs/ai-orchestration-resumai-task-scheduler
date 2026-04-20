<#
.SYNOPSIS
Automates the provisioning of Azure infrastructure for the Resumai Task Scheduler.

.DESCRIPTION
This script creates the necessary Azure resources (Resource Group, Container Registry, App Service Plan, and Web App for Containers) required by the azure-pipelines.yml deployment pipeline.

.NOTES
Prerequisites:
- Azure CLI installed (az)
- Logged in to Azure (az login)
#>

$ErrorActionPreference = "Stop"

# Configuration (Matches azure-pipelines.yml)
$ResourceGroup = "rg-resumai-task-scheduler"
$Location = "westus2" # Change as needed
$AcrName = "resumaitaskregistry" # Must be globally unique and alphanumeric only
$AppServicePlan = "asp-resumai-task-scheduler"
$WebAppName = "app-resumay-prod-resum-AI-task-Scheduler" # Must be globally unique

Write-Host "🚀 Starting Azure Infrastructure Provisioning..." -ForegroundColor Cyan

# 1. Create Resource Group
Write-Host "`n📦 Creating Resource Group: $ResourceGroup in $Location..." -ForegroundColor Yellow
az group create --name $ResourceGroup --location $Location
Write-Host "✅ Resource Group created." -ForegroundColor Green

# 2. Create Azure Container Registry (ACR)
Write-Host "`n🐳 Creating Azure Container Registry: $AcrName..." -ForegroundColor Yellow
# Using Basic SKU to keep costs low
az acr create --resource-group $ResourceGroup --name $AcrName --sku Basic --admin-enabled true
Write-Host "✅ ACR created." -ForegroundColor Green

# 3. Create App Service Plan (Linux)
Write-Host "`n⚙️ Creating App Service Plan (Linux): $AppServicePlan..." -ForegroundColor Yellow
# B1 is the lowest tier that supports custom containers well, but F1 (Free) might work depending on region. Using B1 for reliability.
az appservice plan create --name $AppServicePlan --resource-group $ResourceGroup --sku B1 --is-linux
Write-Host "✅ App Service Plan created." -ForegroundColor Green

# 4. Create Web App for Containers
Write-Host "`n🌐 Creating Web App for Containers: $WebAppName..." -ForegroundColor Yellow
# Initially point to a dummy image or the ACR (even if empty)
$AcrLoginServer = az acr show --name $AcrName --resource-group $ResourceGroup --query "loginServer" --output tsv
$AcrUsername = az acr credential show --name $AcrName --resource-group $ResourceGroup --query "username" --output tsv
$AcrPassword = az acr credential show --name $AcrName --resource-group $ResourceGroup --query "passwords[0].value" --output tsv

az webapp create `
    --resource-group $ResourceGroup `
    --plan $AppServicePlan `
    --name $WebAppName `
    --docker-registry-server-url "https://$AcrLoginServer" `
    --docker-registry-server-user $AcrUsername `
    --docker-registry-server-password $AcrPassword

Write-Host "✅ Web App created." -ForegroundColor Green

# 5. Configure Web App Settings (Optional, pipeline will overwrite these but good for initial setup)
Write-Host "`n🔧 Configuring Web App Settings..." -ForegroundColor Yellow
az webapp config appsettings set `
    --resource-group $ResourceGroup `
    --name $WebAppName `
    --settings WEBSITES_PORT=3000
Write-Host "✅ Web App configured to listen on port 3000." -ForegroundColor Green

Write-Host "`n🎉 Infrastructure Provisioning Complete!" -ForegroundColor Green
Write-Host "--------------------------------------------------"
Write-Host "Next Steps in Azure DevOps:" -ForegroundColor Cyan
Write-Host "1. Go to Project Settings -> Service connections"
Write-Host "2. Create a Docker Registry connection named: acr-resumai-task-scheduler-v4"
Write-Host "3. Create an Azure Resource Manager connection named: arm-resumai-task-scheduler"
Write-Host "4. Rename INGESTNOW.txt to DEPLOYNOW.txt and push to trigger the pipeline!"
