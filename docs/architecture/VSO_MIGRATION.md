# Azure DevOps (VSO) Migration & Setup Guide

This guide walks you through creating your project in Azure DevOps, importing your code, and setting up the deployment workflow.

## Phase 1: Create Project in Azure DevOps

1.  **Log in** to your Azure DevOps organization: `https://dev.azure.com/redacted-org/`
2.  **Create Project**:
    -   Click **+ New Project** (top right).
    -   **Name**: `Resumai_Task_Scheduler` (or your preferred name).
    -   **Visibility**: Private.
    -   **Advanced**:
        -   **Version Control**: Git.
        -   **Work Item Process**: Agile (default).
    -   Click **Create**.

## Phase 2: Initialize Repository

Since you already have code on GitHub (or locally), we will push it to VSO.

1.  **Get VSO Repo URL**:
    -   Go to **Repos** -> **Files**.
    -   Copy the HTTPS clone URL (e.g., `https://redacted-org.visualstudio.com/_git/Resumai_Task_Scheduler`).

2.  **Configure Remotes & Force Push (Local Terminal)**:
    -   To avoid any "unrelated histories" errors, copy and paste this entire block into your local PowerShell terminal. It will set the remote and force-push your current code.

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

## Phase 3: Configure Pipelines

1.  **Create Pipeline**:
    -   Go to **Pipelines** -> **Pipelines**.
    -   Click **Create Pipeline**.
    -   **Where is your code?**: Select **Azure Repos Git**.
    -   **Select repository**: Select `Resumai_Task_Scheduler`.
    -   **Configure your pipeline**: Select **Existing Azure Pipelines YAML file**.
    -   **Path**: Select `/azure-pipelines.yml`.
    -   Click **Continue**.

2.  **Set Variables**:
    -   Click **Variables**.
    -   Add the following secrets (from your `.env` or password manager):
        -   `GITHUB_TOKEN`
        -   `VSO_KEY`
        -   `VSO_ORG`
        -   `GEMINI_API_KEY`
    -   **Save** (do not run yet).

## Phase 4: Service Connections

Before the pipeline can run, you must authorize it to access your Azure resources. 

**🛑 STOP: Have you created an Azure Container Registry yet?**
*If you haven't created a registry in Azure yet, the dropdowns below will just spin endlessly.*
*Note: This is NOT the "Deployment Center" inside your Web App. This is a completely separate resource.*
1. Go to [portal.azure.com](https://portal.azure.com).
2. In the top search bar, type **Container Registries** and click the service named "Container registries".
3. Click **+ Create**.
4. Choose your Subscription and Resource Group.
5. Name your registry (e.g., `resumaitaskregistry` - must be all lowercase, no spaces).
6. Choose the **Basic** SKU and click **Review + create**, then **Create**.

Once your registry exists, you can connect it to Azure DevOps using either of the following methods:

### Method A: Via the Pipeline Task Assistant (Easier)
Since you are already in the YAML pipeline editor, you can create the connections directly from the Tasks pane:
1.  In the YAML editor, look at the **Tasks** pane on the right (as shown in your screenshots).
2.  Search for and click on the **Docker** task.
3.  In the Docker task configuration panel, look for the **Container registry** dropdown.
4.  Click the **+ New** button next to that dropdown.
5.  A panel will appear. Select **Azure Container Registry** and choose your subscription.
6.  **CRITICAL - POP-UP BLOCKER:** At this point, Azure DevOps tries to open a pop-up window to authorize your account. *Watch your browser's URL bar for a pop-up blocker warning!* You must allow the pop-up.
7.  **SIGN IN:** The pop-up will ask you to sign in. You must use the **exact same Microsoft account (email and password)** that you use to log into the Azure Portal (`portal.azure.com`).
8.  Once signed in, the pop-up will close, and the "Loading Registries..." spinner will finally stop and show the registry you just created.
9.  Select your registry and name the connection exactly: `MyACRServiceConnection`.
10. Click **Save**.
11. *Note: You can do the exact same thing for the Azure Subscription connection by clicking the **Azure App Service deploy** task and clicking **+ New** next to the Azure Subscription dropdown, naming it `MyAzureSubscription`.*

### Troubleshooting Service Connections

**1. "Loading Registries..." spins forever / "Selected user account does not exist in tenant"**
This is caused by an **Azure AD tenant mismatch**, not a browser cache issue. 
*   **The Cause:** Your Azure subscription (and ACR) lives in one tenant (e.g., owned by Account A), but Azure DevOps is authenticated under a different identity (Account B) which is unknown to the subscription's tenant.
*   **The Fix (Tenant Alignment):**
    1. Log into the Azure Portal as the subscription owner (Account A).
    2. Go to **Microsoft Entra ID** and invite the DevOps identity (Account B) as a **guest user**.
    3. Have the guest (Account B) accept the email invitation.
    4. Go to your Subscription -> **Access control (IAM)** and assign the guest (Account B) a **Contributor** role.

**2. "Failed to create an app in Microsoft Entra. Error: Insufficient privileges..."**
*   **The Cause:** When you create a Service Connection, Azure DevOps tries to automatically create an "App Registration" (Service Principal) in Microsoft Entra ID. Because your DevOps identity is a **Guest** in the Azure tenant, Entra ID blocks it from creating applications by default.
*   **The Fix (Grant App Creation Rights):**
    1. Log into the Azure Portal as the tenant owner (Account A).
    2. Go to **Microsoft Entra ID** -> **Roles and administrators**.
    3. Search for the **Application Administrator** role and click on it.
    4. Click **Add assignments** and select your guest user (Account B).
    5. Go back to Azure DevOps and try creating the Service Connection again. It will now have the rights to create the necessary Service Principal!

**3. "Service connection with name [name] already exists..."**
*   **The Cause:** You previously attempted to create a Service Connection with this exact name, and it partially succeeded (or succeeded under a different identity context) before failing on a subsequent step. Now, Azure DevOps sees the name is taken, but your current user session doesn't have permissions to view or edit the "ghost" connection.
*   **The Fix (Bypass the Ghost Connection):**
    The easiest and fastest way to fix this is to simply **use a different name** for the new Service Connection.
    1. In the Azure DevOps Service Connection dialog, change the name slightly (e.g., from `acr-resumai-task-scheduler` to `acr-resumai-task-scheduler-v2` or `MyACRServiceConnection`).
    2. Click **Save**.
    3. **CRITICAL:** You must then open your `azure-pipelines.yml` file and update the `dockerRegistryServiceConnection` variable to exactly match the new name you just created.

**4. "Failed to get access token from strong box. Key is invalid."**
*   **The Cause:** "StrongBox" is Azure DevOps' secure credential vault. When using a Guest account across different Azure tenants, the "Automatic" Service Principal creation often gets confused and fails to securely save the generated password into this vault.
*   **The Fix (Use Workload Identity):** 
    1. Start creating the Service Connection again.
    2. When you get to the **Authentication Type** dropdown, do NOT select "Service Principal". 
    3. Instead, select **Workload Identity federation (automatic)**. 
    4. This is Microsoft's newer, recommended method. It uses federated trust instead of passwords/secrets, completely bypassing the StrongBox password storage bug!

### Method B: Via Project Settings (Far-Left Menu)
1.  **Azure Container Registry**:
    -   Ensure you are inside your specific project (e.g., `Resumai_Task_Scheduler`).
    -   Click the gear icon (⚙️ **Project settings**) in the bottom-left corner. *(Note: If you are on the Organization page, this gear icon will take you to Organization Settings instead. Make sure you are in the Project).*
    -   **CRITICAL:** Look at the **far-left vertical menu bar**. Scroll down *that specific menu* to the **Pipelines** header and select **Service connections**.
    -   Click **New service connection** (top right).
    -   Select **Docker Registry** and click **Next**.
    -   Select **Azure Container Registry**.
    -   **Authentication Type**: Select **Service Principal** (or Workload Identity federation if preferred).
    -   Select your **Subscription** from the dropdown menu.
    -   Select your **Azure container registry** from the list.
    -   **Service connection name**: `MyACRServiceConnection` *(This must exactly match the `dockerRegistryServiceConnection` variable in your `azure-pipelines.yml`)*.
    -   Check **Grant access permission to all pipelines**.
    -   Select **Save**.

2.  **Azure Subscription**:
    -   From your Azure DevOps project, go to **Project settings** and select **Service connections**.
    -   Click on **New service connection**, select **Azure Resource Manager**.
    -   Choose your Authentication Type (e.g., Service principal (automatic)).
    -   Fill in the required details such as Subscription and Resource group.
    -   **Service connection name**: `MyAzureSubscription`.
    -   Select **Save**.

### Troubleshooting Service Connections

**1. "Loading Registries..." spins forever / "Selected user account does not exist in tenant"**
This is caused by an **Azure AD tenant mismatch**, not a browser cache issue. 
*   **The Cause:** Your Azure subscription (and ACR) lives in one tenant (e.g., owned by Account A), but Azure DevOps is authenticated under a different identity (Account B) which is unknown to the subscription's tenant.
*   **The Fix (Tenant Alignment):**
    1. Log into the Azure Portal as the subscription owner (Account A).
    2. Go to **Microsoft Entra ID** and invite the DevOps identity (Account B) as a **guest user**.
    3. Have the guest (Account B) accept the email invitation.
    4. Go to your Subscription -> **Access control (IAM)** and assign the guest (Account B) a **Contributor** role.

**2. "Failed to create an app in Microsoft Entra. Error: Insufficient privileges..."**
*   **The Cause:** When you create a Service Connection, Azure DevOps tries to automatically create an "App Registration" (Service Principal) in Microsoft Entra ID. Because your DevOps identity is a **Guest** in the Azure tenant, Entra ID blocks it from creating applications by default.
*   **The Fix (Grant App Creation Rights):**
    1. Log into the Azure Portal as the tenant owner (Account A).
    2. Go to **Microsoft Entra ID** -> **Roles and administrators**.
    3. Search for the **Application Administrator** role and click on it.
    4. Click **Add assignments** and select your guest user (Account B).

**3. "Service connection with name [name] already exists..."**
*   **The Cause:** You previously attempted to create a Service Connection with this exact name, and it partially succeeded before failing. Azure DevOps sees the name is taken, but your current user session doesn't have permissions to view or edit the "ghost" connection.
*   **The Fix:** Use a slightly different name (e.g., `acr-resumai-v2`) and update your `azure-pipelines.yml` to match.

**4. "Failed to get access token from strong box. Key is invalid."**
*   **The Cause:** "StrongBox" is Azure DevOps' secure credential vault. When using a Guest account across different Azure tenants, the "Automatic" Service Principal creation often gets confused and fails to securely save the generated password into this vault.
*   **The Fix (Use Workload Identity):** 
    1. Start creating the Service Connection again.
    2. When you get to the **Authentication Type** dropdown, do NOT select "Service Principal". 
    3. Instead, select **Workload Identity federation (automatic)**. 
    4. This is Microsoft's newer, recommended method. It uses federated trust instead of passwords/secrets, completely bypassing the StrongBox password storage bug!

## Phase 5: Workflow Integration

We will now link your local `frozen-flow.ps1` to this setup.

### The "Split-Brain" Strategy

| Branch | Remote | Purpose |
| :--- | :--- | :--- |
| `dev` | `origin` (GitHub) | **Development**. Active work. Pushed frequently. |
| `deployment` | `vso` (Azure DevOps) | **Trigger**. Pushing here triggers the pipeline. |
| `main` | `vso` (Azure DevOps) | **Production**. Stable code. |

### Update `frozen-flow.ps1`

Append the code block provided in `frozen-flow-append.ps1` to the end of your local `frozen-flow.ps1` script. This will enable the `DEPLOYNOW.txt` trigger.
