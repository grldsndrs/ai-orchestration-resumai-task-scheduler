# Environment Setup for OneNote Integration

To enable the OneNote integration features, you need to configure the following environment variables in your `.env` file (or the platform's environment variable settings).

## Required Variables

```env
MICROSOFT_CLIENT_ID=8335fe11-80f8-4371-836e-4b1162b4093b
MICROSOFT_CLIENT_SECRET=your_client_secret_here
```

## How to Get These Credentials

1.  Go to the [Microsoft Entra Admin Center](https://entra.microsoft.com/) (formerly Azure Active Directory).
2.  Navigate to **Identity** > **Applications** > **App registrations**.
3.  Click **New registration**.
    *   **Name**: MSA Control Plane (or your preferred name).
    *   **Supported account types**: Accounts in any organizational directory (Any Azure AD directory - Multitenant) and personal Microsoft accounts (e.g. Skype, Xbox).
    *   **Redirect URI**: Select **Web** and enter the following (add both if needed):
        *   `https://localhost:3000/api/auth/microsoft/callback` (Local Development)
        *   `https://app-resumay-prod-resum-ai-task-scheduler.azurewebsites.net/api/auth/microsoft/callback` (Production)
        *   *Note: You can find your App URL in the runtime context provided to the agent.*
4.  Click **Register**.
5.  Copy the **Application (client) ID** and set it as `MICROSOFT_CLIENT_ID`.
6.  Navigate to **Certificates & secrets** > **Client secrets**.
7.  Click **New client secret**.
8.  Copy the **Value** (not the Secret ID) and set it as `MICROSOFT_CLIENT_SECRET`.

## Application ID URI (Required for SSO)

1.  Navigate to **Expose an API**.
2.  Click **Set** next to Application ID URI.
3.  Enter `api://localhost:3000/8335fe11-80f8-4371-836e-4b1162b4093b` (for local development) or `api://app-resumay-prod-resum-ai-task-scheduler.azurewebsites.net/8335fe11-80f8-4371-836e-4b1162b4093b` (for production).
4.  Click **Save**.
5.  Under **Scopes defined by this API**, click **Add a scope**.
6.  Scope name: `access_as_user`
7.  Who can consent: **Admins and users**
8.  Admin consent display name: `Access as user`
9.  Admin consent description: `Access the add-in as the user.`
10. User consent display name: `Access as user`
11. User consent description: `Access the add-in as you.`
12. State: **Enabled**
13. Click **Add scope**.
14. Under **Authorized client applications**, click **Add a client application**.
15. Enter `ea5a67f6-b6f3-4336-b2b8-b356bdaf6f0c` (Microsoft Office) and select the `access_as_user` scope. Click **Add application**.
16. Repeat for `d3590ed6-52b3-4102-aeff-aad2292ab01c` (Microsoft Office), `571580d5-17a4-47c7-9ce1-2a8518ce4d1e` (Outlook on the web), `08e18876-6177-487e-b8b5-cf950c1e598c` (Outlook on the web), and `bc59ab01-8403-45c6-8796-ac3ef710b3e3` (Outlook on the web).

## Verification

After setting these variables and restarting the server, you can verify the integration by running:

```bash
npx tsx scripts/verify-onenote.js
```
