#!/bin/bash
set -e

# Configuration
# Strip any hidden carriage returns from variables to prevent Windows/Git Bash corruption
APP_NAME=$(echo "app-resumay-prod-resum-AI-task-Scheduler" | tr -d '\r')
RG_NAME=$(echo "rg-resumay-production" | tr -d '\r')

echo "🚀 Starting Rescue Operation for $APP_NAME..."

# 1. Get the App Service Plan Name
echo "🔍 Discovering App Service Plan..."
echo "   Checking Azure CLI login status and subscription..."
az account show --query "name" -o tsv || { echo "❌ You are not logged in to Azure. Please run 'az login'."; exit 1; }

echo "   Querying Azure for App: $APP_NAME in Resource Group: $RG_NAME..."
# Capture both the output and any potential errors
PLAN_ID=$(az webapp show --name "$APP_NAME" --resource-group "$RG_NAME" --query "appServicePlanId" -o tsv 2> az_error.log | tr -d '\r')

if [ -z "$PLAN_ID" ]; then
  echo "❌ Error: Could not find App Service Plan ID for $APP_NAME."
  echo "   --- Azure CLI Error Details ---"
  cat az_error.log
  echo "   -------------------------------"
  echo "   Troubleshooting:"
  echo "   1. Are you in the correct Azure Subscription? (Run: az account show)"
  echo "   2. Is the Resource Group exactly '$RG_NAME'?"
  echo "   3. Run this command to see all apps in this group: az webapp list --resource-group $RG_NAME --query '[].name' -o tsv"
  rm -f az_error.log
  exit 1
fi
rm -f az_error.log
PLAN_NAME=$(echo $PLAN_ID | awk -F'/' '{print $NF}')
echo "   Found Plan ID: $PLAN_ID"
echo "   Extracted Plan Name: $PLAN_NAME"

if [ -z "$PLAN_NAME" ]; then
  echo "❌ Error: Could not extract App Service Plan name from ID: $PLAN_ID"
  exit 1
fi

# 2. Scale to Basic (B1)
echo "📈 Scaling $PLAN_NAME to Basic (B1) to unlock container..."
az appservice plan update --name "$PLAN_NAME" --resource-group "$RG_NAME" --sku B1
echo "   Waiting 60 seconds for scale operation to settle..."
sleep 60

# 3. Restart the App
echo "🔄 Restarting app to force fresh worker..."
az webapp restart --name $APP_NAME --resource-group $RG_NAME
echo "   Waiting 30 seconds for restart..."
sleep 30

# 4. Get Publishing Credentials (No jq required!)
echo "🔑 Fetching Kudu VFS credentials..."
USER=$(az webapp deployment list-publishing-credentials --name $APP_NAME --resource-group $RG_NAME --query "publishingUserName" -o tsv | tr -d '\r')
PWD=$(az webapp deployment list-publishing-credentials --name $APP_NAME --resource-group $RG_NAME --query "publishingPassword" -o tsv | tr -d '\r')
SCM_URL="https://${APP_NAME}.scm.azurewebsites.net"

# 5. Poll SCM until reachable
echo "📡 Waiting for SCM/Kudu to become reachable..."
MAX_RETRIES=10
RETRY_COUNT=0
while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
  STATUS=$(curl -s -o /dev/null -w "%{http_code}" -u "$USER:$PWD" "$SCM_URL/api/vfs/site/wwwroot/")
  if [ "$STATUS" = "200" ]; then
    echo "   ✅ SCM is online!"
    break
  fi
  echo "   SCM returned HTTP $STATUS. Retrying in 15 seconds... ($((RETRY_COUNT+1))/$MAX_RETRIES)"
  sleep 15
  RETRY_COUNT=$((RETRY_COUNT+1))
done

if [ "$STATUS" != "200" ]; then
  echo "❌ Failed to reach SCM. Exiting safely without scaling down."
  exit 1
fi

# 6 & 7. Delete Large Folders (CRITICAL: Added ?recursive=true)
echo "🧹 Cleaning up disk space via Kudu VFS..."

echo "   Deleting contents of LogFiles..."
# We can't delete the root LogFiles folder because Azure locks it. We must delete its contents.
# First, get the list of files/folders in LogFiles
LOG_CONTENTS=$(curl -s -u "$USER:$PWD" "$SCM_URL/api/vfs/LogFiles/")
# Extract the names of the items (this is a bit hacky with grep/sed but works for Kudu's JSON)
ITEMS=$(echo "$LOG_CONTENTS" | grep -o '"name":"[^"]*"' | sed 's/"name":"//g' | sed 's/"//g')

for ITEM in $ITEMS; do
  echo "     -> Deleting $ITEM..."
  curl -s -X DELETE -u "$USER:$PWD" "$SCM_URL/api/vfs/LogFiles/$ITEM/?recursive=true" || echo "        (Skipped locked file: $ITEM)"
done

echo "   Deleting SitePackages (Old deployments)..."
curl -s -X DELETE -u "$USER:$PWD" "$SCM_URL/api/vfs/site/wwwroot/SitePackages/?recursive=true" || echo "   (SitePackages already empty)"

echo "   Deleting tmp..."
curl -s -X DELETE -u "$USER:$PWD" "$SCM_URL/api/vfs/site/wwwroot/tmp/?recursive=true" || echo "   (tmp already empty)"

# 8. Verify and Restart
echo "🔄 Restarting app one last time to clear any file locks..."
az webapp restart --name "$APP_NAME" --resource-group "$RG_NAME"
sleep 15

# 9. Restore App Settings
echo "⚙️ Restoring App Settings..."
az webapp config appsettings set \
  --name "$APP_NAME" \
  --resource-group "$RG_NAME" \
  --settings WEBSITE_RUN_FROM_PACKAGE=1 WEBSITE_SKIP_RUNNING_KUDUAGENT=false

# 10. Scale back to Free (F1)
echo "📉 Scaling $PLAN_NAME back down to Free (F1)..."
SCALE_RETRY_COUNT=0

while true; do
  if az appservice plan update --name "$PLAN_NAME" --resource-group "$RG_NAME" --sku F1; then
    echo "🎉 Rescue Operation Complete! Your Free app is clean and back on the Free tier."
    break
  fi
  SCALE_RETRY_COUNT=$((SCALE_RETRY_COUNT+1))
  echo "   ⚠️ Azure capacity issue detected. Retrying scale down in 30 seconds... (Attempt: $SCALE_RETRY_COUNT)"
  sleep 30
done
