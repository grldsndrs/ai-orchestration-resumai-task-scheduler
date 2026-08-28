# Architecture Document: Office Add-In Auth, Token Philosophy & Sandbox Constraints

This document formalizes the intricate balance between Microsoft's Office.js Sandbox security bounds, Entra ID (OBO) token handling, and local Node development security patterns. 

It serves as a permanent reference to prevent architectural regressions (e.g., globally replacing `localhost`) and explains the precise routing structures within the codebase.

---

## 1. The Token Philosophy (SSO, OBO & The Fallback Bridge)

The application handles identity across two distinct environments (the Outlook Desktop Client Sandbox and the Node.js backend) requiring a multi-tiered token approach.

### Tier 1: The Bootstrap Token (SSO)
The primary authentication entry point is `Office.auth.getAccessToken()`. This silently requests a JWT token from the logged-in Outlook host. 
* **Constraint:** This token is scoped strictly to the Add-in's registered API endpoint (`api://localhost:3000/...`). It **cannot** be used to query the Microsoft Graph API directly.

### Tier 2: The On-Behalf-Of (OBO) Exchange
The Node.js backend intercepts the Bootstrap token and uses the OAuth2 On-Behalf-Of flow against Entra ID (`login.microsoftonline.com/.../token`) to exchange the Add-in token for a true Graph-scoped Access Token.

### Protocol Constraints & Hard Rules: MSA Opaque Tokens and OBO Flow

Personal Microsoft Accounts (MSA) (e.g., `@outlook.com`, `@live.com`) and fallback MSAL dialogs frequently issue opaque identity tokens. These tokens typically begin with the string `Ew...`.

#### 1. The `AADSTS50027` / Malformed JWT Constraint
*   **Protocol Rule:** Opaque tokens are structurally incompatible with the OAuth2 On-Behalf-Of (OBO) flow because they lack a standard 3-part JWT structure (`header.payload.signature`). 
*   **Failure Mode:** Passing an opaque `Ew...` token as the `assertion` parameter to Entra ID (`login.microsoftonline.com/.../token`) will explicitly trigger a `401 Unauthorized` and an `AADSTS50027` (or `IDX14100`) error indicating that the JWT is not well-formed.

#### 2. The "Fast-Path Ping" Architecture Rule
To prevent unnecessary Entra ID calls and parse errors, the backend (`GraphUtility.getGraphToken`) enforces an execution boundary before attempting an OBO exchange.
*   **Constraint:** Fallback tokens retrieved from MSAL are *also* opaque (`Ew...`) but are inherently Graph-scoped. To distinguish these from incompatible native SSO tokens, the backend performs a definitive "Fast-Path Ping" against the Microsoft Graph API.
*   **Mail Scope Validation:** The backend must explicitly ping a mail-scoped endpoint (e.g., `https://graph.microsoft.com/v1.0/me/mailFolders/inbox?$select=id`) rather than just `/me`, because unexchanged SSO tokens might have basic profile access but will fail on mail operations. 
*   If the ping succeeds, the token is treated as a direct Graph Access Token and the OBO exchange is bypassed.

#### 3. The Hard Block Policy (`OBO_INCOMPATIBLE_MSA_TOKEN`)
*   **Rule:** If the Fast-Path Graph ping fails and the token string starts with `Ew`, the system recognizes it as a true legacy MSA Identity Token.
*   **Action:** The backend must synchronously abort the OBO exchange and throw an explicit `OBO_INCOMPATIBLE_MSA_TOKEN` exception. This explicitly prevents error-swallowing and forces the endpoint to reflect a `401 Unauthorized` back to the client.

### Architecture Workarounds: The Self-Healing Fallback State Machine

When the backend rejects an MSA token via the hard block, the React frontend must execute a strict self-healing state machine to reset the UI and transition to MSAL fallback authentication.

#### 1. Signal Propagation and Interception
*   The backend throws a `401 Unauthorized` containing the `OBO_INCOMPATIBLE_MSA_TOKEN` string.
*   The strictly-coupled React frontend catches this explicitly via a designated handler (`handle401Response(res)`).

#### 2. The Token Wipe (Cross-Boundary Constraints)
*   **Constraint:** `localStorage` and `sessionStorage` cannot reliably pass or wipe state between isolated runtimes in Outlook.
*   **Action:** The frontend executes a total state reset. It clears `msa_fallback_token` and `nexus_microsoft_token` from both `localStorage` and `Office.context.roamingSettings`.
*   **Save Requirement:** When modifying `roamingSettings`, the system MUST explicitly call `roamingSettings.saveAsync()` to ensure the nullified state propagates across sandbox boundaries.

#### 3. MSAL Fallback Dialog Execution
*   The frontend sets `force_dialog_auth` to `true`, prompting the user to "Bootstrap System" (via the Settings tab).
*   **Broad Compatibility Rule:** The Settings tab utilizes `window.open` rather than `Office.context.ui.displayDialogAsync` to drive the user through a standard MSAL OAuth popup using custom backend auth routes (`/api/auth/microsoft/url` and `/api/auth/microsoft/callback`).
*   The popup relays the correctly scoped `msa_fallback_token` back to the parent window via `postMessage` and `localStorage` events.

### Protocol Constraints: Polling Loops & Cascade Failure Prevention

If an MSAL Fallback opaque token natively expires mid-loop (typically after 60 minutes), Microsoft Graph Write-APIs (like `addHtmlItemAttachment`) will surface structural identity errors (`IDX14100: JWT is not well formed`).

*   **Error Swallowing Constraint:** Background loop iterators must not swallow `401`, `InvalidAuthenticationToken`, `IDX14100`, or `OBO_INCOMPATIBLE_MSA_TOKEN` errors. Swallowing these errors anchors the polling loop to the bad token and freezes execution.
*   **Immediate Abortion:** Background loop sequences must immediately detect the auth error signature, "throw upward", skip remaining tasks for that tick, and return the system to a clean paused state.
*   **Dynamic Binding:** The polling service must maintain a mutable state property for the active token (`activeBootstrapToken`) and read from it on every tick, ensuring that when the frontend acquires a new fallback token via the dialog, the loop seamlessly resumes without being trapped in an initialization closure.

---

## 2. System Instructions Rules 8 & 11: The Localhost Paradox

To protect local development from DNS-hijacking and public network snooping (e.g., working on public Wi-Fi), **Rule 8 (Loopback Shield)** and **Rule 11 (Manifest Constraints)** dictate strict localhost IP binding. 

* The node server universally binds to `127.0.0.1:3000`. 
* All internal API fetch logic standardizes around `127.0.0.1`.

**The Paradox (The `<Resource>` Exception):**
Azure AD Developer restrictions for Add-ins enforce that the Application Registration URI must utilize the exact string format: `api://localhost:<port>/...`. 
Because Office Sandbox security relies on **literal string formatting checks**, the Add-In `<SourceLocation>`, `<AppDomain>`, and `<Resource>` strings in `manifest.xml` **MUST** declare `https://localhost:3000` to successfully validate against the Azure AD manifest.
* Globally replacing `localhost` with `127.0.0.1` inside `manifest.xml` breaks the Office validation engine. The Sandbox assumes the Add-in living at `127` is illegally attempting to spoof the SSO permissions of the app registered at `localhost`, throwing `InvalidResourceUrl (13004)`.

---

## 3. Origin Mutation: StackExchange vs. MSAL

Within the codebase, you will notice discrepancies in how origins are handled before populating OAuth redirect URIs.

### StackExchange (The Mutation Necessity - `KnowledgeIngestion.tsx`)
```typescript
const origin = window.location.origin.replace('localhost', '127.0.0.1'); 
// Yields: https://127.0.0.1:3000
```
Stack Apps OAuth enforces strict, exact-string `redirect_uri` matching and limits the number of origins a developer can register per app. To align precisely with the Node server's Loopback Shield binding (`127.0.0.1`), the frontend forcibly mutates the active `window.location.origin` string from `localhost` to `127.0.0.1` before sending the redirect parameter.

### MSAL / Microsoft Entra ID (The Literal Enforcement)
Applying that same mutation to the MSAL fallback dialog URL causes a catastrophic failure (`Error 12004`).
* Entra ID easily supports multiple valid redirect URLs, removing the need for a forced exact origin limit.
* `Office.context.ui.displayDialogAsync()` strictly requires its `startAddress` to identically string-match the origin of the Add-in frame requesting it (`https://localhost:3000`). If mutated to `127.0.0.1`, the Office Sandbox recognizes it as an untrusted domain departure, slams out of the workflow, and validates against `<AppDomains>` (where missing keys or complex redirects cause immediate aborts).

**Conclusion:** MSAL URLs must inherently trust and pass through `window.location.origin` identically as registered in the manifest `<SourceLocation>`.

---

## 4. Strategy & Approach: Addressing Auth and Sandbox Concerns

When troubleshooting authentication, popup limits, or token exchanges going forward, the AI and Developers must adhere to the following logic path:

1. **Investigate the Flow State:** Determine if the error is occurring during SSO Token parsing (Host-level), during OBO Exchange (Backend Network/Entra ID level), or during MSAL Popup delegation (Office.js UI level).
2. **Never Systemically Replace "Localhost":** Respect the paradox. Validate Microsoft's explicit documentation before applying string-mutations. Changes to the manifest must correctly separate `api://localhost` identity requirements from internal loopback requests `127.0.0.1`.
3. **Respect Wef Caching:** If a manifest constraint is modified (`manifest.xml`), increment the `<Version>` string and append query-breakers (`?v=...`) to statically declared script bounds to break the deep Edge WebView2 cache (`%LOCALAPPDATA%`).
4. **Log Silencing:** 401s during token validation are an *expected and necessary* part of self-healing mechanisms. Backend endpoints should gracefully catch these and return standardized response schemas, retaining `console.error` visibility for diagnostics.

---

## 5. Boolean Minimization & Outlook SSO Logic

### The Challenge of Branching Closure Traps
A core issue that arises when bridging Outlook's SSO and background polling is the tendency for initialization closures (e.g., `pollLoop`) to trap stale runtime tokens. When an opaque or incompatible token (like an MSA `Ew...` token) triggers a 401 error, if the background worker swallows this error to "keep running", it ends up locked in a broken state.

### The Minimized Rules (Truth Table Application)
To enforce deterministic self-healing while maintaining system stability, the authentication checks reduce branching logic down to simple canonical Boolean decisions:

1. **Deterministic Legacy Policy (Native Fast-Pathing):**
   Instead of purely relying on active ping validations which can timeout leading to OBO destruction, the backend performs intelligent mapping for legacy MSA Identity Tokens (`Ew...` prefix).
   If `bootstrapToken.startsWith('Ew')` evaluates to `true`, the system analyzes the Graph ping result. If explicitly `401`, it throws `OBO_INCOMPATIBLE_MSA_TOKEN`. If it is a `429` rate limit or network error, it trusts and resolves the token natively, bypassing OBO entirely. This avoids routing a valid MSA token into the OBO failure lane due to network flakes while ensuring invalid add-in SSO tokens appropriately trigger the MSAL self-healing protocol.
2. **Dynamic Token Binding (Avoiding Closure Locks):**
   Instead of `setInterval` closing over a static initialization `bootstrapToken`, the polling class (`WorkerService`) maintains a single `activeBootstrapToken` state property.
   If the worker is already running and a new token propagates in (via self-healing), the server explicitly mutates the instance property: `workerService.activeBootstrapToken = newToken;`. The persistent loop simply leverages the fresh token on its next tick.
3. **State Integrity:**
   If the worker's initial startup explicitly fails (OBO rejection), the global lock (`global.workerStarted`) MUST be deleted so that future valid requests restart the process, rather than silently idling in a broken Boolean state.
