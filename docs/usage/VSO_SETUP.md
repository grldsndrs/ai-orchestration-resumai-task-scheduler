# VSO Deployment Workflow Setup

This guide details how to synchronize your local repository with Azure DevOps (VSO) and configure the deployment pipeline.

## 1. Repository Synchronization

You currently have a GitHub repository (`origin`). We will add your VSO repository as a second remote (`vso`).

### Step 1.1: Initialize VSO Remote & Force Push
To bypass any "unrelated histories" errors, copy and paste this entire block into your local PowerShell terminal:

```powershell
$ORG_NAME = "redacted-org"
$PROJECT_NAME = "Resumai_Task_Scheduler"
$REPO_NAME = "Resumai_Task_Scheduler"

$VSO_URL = "https://$ORG_NAME@dev.azure.com/$ORG_NAME/$PROJECT_NAME/_git/$REPO_NAME"

Write-Host "1. Resetting VSO remote connection..." -ForegroundColor Cyan
git remote remove vso 2>$null
git remote add vso $VSO_URL

Write-Host "2. Force-pushing local code to VSO (Bypassing all history conflicts)..." -ForegroundColor Cyan
git push vso HEAD:dev --force
git push vso HEAD:main --force

Write-Host "✅ VSO Initialization Complete!" -ForegroundColor Green
```

## 2. Branch Strategy

We will use the following branch structure:

| Branch       | Remote       | Purpose                                                                 |
|--------------|--------------|-------------------------------------------------------------------------|
| `main`       | Origin & VSO | **Production**. Stable code. Receives merges from `dev` after success. |
| `dev`        | Origin & VSO | **Development**. Active work. Pushed frequently for backup/sharing.    |
| `deployment` | VSO Only     | **Trigger**. Pushing here triggers the Azure Pipeline.                 |

## 3. Service Connections (Azure DevOps)

Before the pipeline can run, you must authorize it to access your resources.

1.  **Azure Container Registry (ACR)**:
    -   Ensure you have the necessary permissions (Administrator or Creator role) to create a service connection.
    -   From your Azure DevOps project, go to **Project settings** and select **Service connections**.
    -   Click on **New service connection**, select **Docker Registry**, and then choose **Azure Container Registry**.
    -   Choose your Authentication Type (e.g., Service Principal).
    -   Fill in the required details such as Subscription and Registry.
    -   **Service connection name**: `MyACRServiceConnection` (matches `azure-pipelines.yml`).
    -   Select **Save**.

2.  **Azure Subscription (Web App)**:
    -   From your Azure DevOps project, go to **Project settings** and select **Service connections**.
    -   Click on **New service connection**, select **Azure Resource Manager**.
    -   Choose your Authentication Type (e.g., Service principal (automatic)).
    -   Fill in the required details such as Subscription and Resource group.
    -   **Service connection name**: `MyAzureSubscription` (matches `azure-pipelines.yml`).
    -   Select **Save**.

## 4. The "Deployment Mode" Flag

We use a special file renaming convention to trigger deployments.

-   **Standard Mode**: File is named `INGESTNOW.txt`.
    -   Running `vso-sync.ps1` will push `dev` to both remotes.
    -   **No deployment is triggered.**

-   **Deployment Mode**: Rename `INGESTNOW.txt` to `DEPLOYNOW.txt`.
    -   Running `vso-sync.ps1` will:
        1.  Push `dev` to both remotes.
        2.  **Force push** `dev` to the `deployment` branch on VSO.
        3.  This triggers the Azure Pipeline.

## 5. Automated Sync Script

Use the included `vso-sync.ps1` script to manage your pushes.

**Usage:**

```powershell
# Standard Sync (No Deploy)
./vso-sync.ps1

# Trigger Deployment
mv INGESTNOW.txt DEPLOYNOW.txt
./vso-sync.ps1
mv DEPLOYNOW.txt INGESTNOW.txt  # Reset flag
```
