#!/bin/bash

# Configuration
RESOURCE_GROUP="rg-resumay-production"
LOCATION="centralus" 
NEW_PLAN_NAME="asp-resumay-paid"
NEW_APP_NAME="app-resumay-paid1"

echo "🚀 Starting automated setup for temporary Paid Tier App Service..."

# 1. Create a Basic (B1) App Service Plan
echo "📦 Creating Basic (B1) App Service Plan: $NEW_PLAN_NAME..."
az appservice plan create \
  --name $NEW_PLAN_NAME \
  --resource-group $RESOURCE_GROUP \
  --sku B1 \
  --is-linux \
  --location $LOCATION

# 2. Create the Web App (Node 22)
echo "🌐 Creating Web App: $NEW_APP_NAME..."
az webapp create \
  --resource-group $RESOURCE_GROUP \
  --plan $NEW_PLAN_NAME \
  --name $NEW_APP_NAME \
  --runtime "NODE|22-lts"

# NOTE: Explicitly NOT enabling "Always On" per your strict requirements.

echo "✅ Done!"
echo "------------------------------------------------------"
echo "Your new temporary paid Web App is ready: $NEW_APP_NAME"
echo "URL: https://$NEW_APP_NAME.azurewebsites.net"
echo "------------------------------------------------------"
echo "To deploy to this new app, update 'WebAppName' in azure-pipelines.yml to: $NEW_APP_NAME"
echo ""
echo "To tear down this temporary paid app when finished, run:"
echo "az webapp delete --name $NEW_APP_NAME --resource-group $RESOURCE_GROUP"
echo "az appservice plan delete --name $NEW_PLAN_NAME --resource-group $RESOURCE_GROUP --yes"
