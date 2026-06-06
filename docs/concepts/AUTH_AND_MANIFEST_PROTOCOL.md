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

### Tier 3: The MSA Fallback & Self-Healing Protocol (Verified State Machine)
* **The Problem:** Personal Microsoft Accounts (MSA - `@outlook.com`, `@live.com`) often issue opaque or un-exchangeable legacy tokens (starting with `Ew...`). Attempting an OBO exchange with these yields a `401 Unauthorized` (e.g., `IDX14100` malformed JWT errors) or outright fails to parse.
* **The Hard Block & Fast-Path (`graphUtility.js`):** `msa_fallback_token`s from MSAL are already Graph-scoped but may be opaque (`Ew...`), meaning they initially look identical to an incompatible legacy Outlook SSO token. 
  1. The backend implements a "Fast-Path ping" against `https://graph.microsoft.com/v1.0/me`. If the token natively succeeds, the backend skips the OBO exchange completely.
  2. If the Graph ping fails and the token begins with `Ew`, it is a true legacy MSA Identity Token. To prevent parse errors, the backend utilizes a hard block:
  ```javascript
  if (bootstrapToken.startsWith('Ew')) {
      console.error(`[GraphUtility] OBO blocked: Legacy MSA Identity Token detected (Ew...) and direct Graph ping failed.`);
      throw new Error('OBO_INCOMPATIBLE_MSA_TOKEN');
  }
  ```
* **The Self-Healing State Machine (`NexusAddin.tsx`):**
  1. The backend throws `401 Unauthorized` containing the `OBO_INCOMPATIBLE_MSA_TOKEN` string.
  2. The strictly-coupled frontend catches this via `handle401Response(res)`.
  3. `handle401Response` executes a state-reset: it clears `msa_fallback_token`, `nexus_microsoft_token` from both `localStorage` and `roamingSettings`, and sets `force_dialog_auth` to `true`.
  4. The UI recognizes the nullified token state and prompts the user to "Bootstrap System" via the Settings tab.
  5. The Settings tab utilizes `window.open` rather than `Office.context.ui.displayDialogAsync` (for broader compatibility) to drive the user through a standard MSAL OAuth popup using a custom `/api/auth/microsoft/url` and `/api/auth/microsoft/callback`.
  6. The popup relays the correct, Graph-scoped `msa_fallback_token` back to the parent window via `postMessage` and `localStorage` events, completing the self-healing cycle.

---

## 2. System Instructions Rules 8 & 11: The Localhost Paradox

To protect local development from DNS-hijacking and public network snooping (e.g., working on public Wi-Fi), **Rule 8 (Loopback Shield)** and **Rule 11 (Manifest Constraints)** dictate strict localhost IP binding. 

* The node server universally binds to `127.0.0.1:3000`. 
* All internal API fetch logic standardizes around `127.0.0.1`.

**The Paradox (The `<Resource>` Exception):**
Azure AD Developer restrictions for Add-ins enforce that the Application Registration URI must utilize the exact string format: `api://localhost:<port>/...`. 
Because Office Sandbox security relies on **literal string formatting checks**, the Add-In `<SourceLocation>`, `<AppDomain>`, and `<Resource>` strings in `manifest.xml` **MUST** declare `https://REDACTED_LOCAL_URL` to successfully validate against the Azure AD manifest.
* Globally replacing `localhost` with `127.0.0.1` inside `manifest.xml` breaks the Office validation engine. The Sandbox assumes the Add-in living at `127` is illegally attempting to spoof the SSO permissions of the app registered at `localhost`, throwing `InvalidResourceUrl (13004)`.

---

## 3. Origin Mutation: StackExchange vs. MSAL

Within the codebase, you will notice discrepancies in how origins are handled before populating OAuth redirect URIs.

### StackExchange (The Mutation Necessity - `KnowledgeIngestion.tsx`)
```typescript
const origin = window.location.origin.replace('localhost', '127.0.0.1'); 
// Yields: https://REDACTED_LOCAL_URL
```
Stack Apps OAuth enforces strict, exact-string `redirect_uri` matching and limits the number of origins a developer can register per app. To align precisely with the Node server's Loopback Shield binding (`127.0.0.1`), the frontend forcibly mutates the active `window.location.origin` string from `localhost` to `127.0.0.1` before sending the redirect parameter.

### MSAL / Microsoft Entra ID (The Literal Enforcement)
Applying that same mutation to the MSAL fallback dialog URL causes a catastrophic failure (`Error 12004`).
* Entra ID easily supports multiple valid redirect URLs, removing the need for a forced exact origin limit.
* `Office.context.ui.displayDialogAsync()` strictly requires its `startAddress` to identically string-match the origin of the Add-in frame requesting it (`https://REDACTED_LOCAL_URL`). If mutated to `127.0.0.1`, the Office Sandbox recognizes it as an untrusted domain departure, slams out of the workflow, and validates against `<AppDomains>` (where missing keys or complex redirects cause immediate aborts).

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

1. **Deterministic Legacy Policy (Fail Fast via Graph Ping):**
   Instead of purely relying on `isJwt` heuristics, the backend performs a definitive fast-path ping to Microsoft Graph.
   `isDirectGraphToken = (yields 200 OK from https://graph.microsoft.com/v1.0/me)`
   `isLegacyOpaqueEw = !isDirectGraphToken && token.startsWith('Ew')`
   If `isLegacyOpaqueEw` evaluates to `true`, the system MUST synchronously abort the background worker initialization and throw an `OBO_INCOMPATIBLE_MSA_TOKEN` error. This explicitly prevents error-swallowing and forces the `/api/worker/start` endpoint to reflect a `401 Unauthorized`, which signals the frontend's unified self-healing protocol to trigger fallback MSAL dialogs.
2. **Dynamic Token Binding (Avoiding Closure Locks):**
   Instead of `setInterval` closing over a static initialization `bootstrapToken`, the polling class (`WorkerService`) maintains a single `activeBootstrapToken` state property.
   If the worker is already running and a new token propagates in (via self-healing), the server explicitly mutates the instance property: `workerService.activeBootstrapToken = newToken;`. The persistent loop simply leverages the fresh token on its next tick.
3. **State Integrity:**
   If the worker's initial startup explicitly fails (OBO rejection), the global lock (`global.workerStarted`) MUST be deleted so that future valid requests restart the process, rather than silently idling in a broken Boolean state.
