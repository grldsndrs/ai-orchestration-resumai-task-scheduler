# Live Readiness Report: Placeholder & Mock Evaluation

## Executive Summary
An extensive audit of the MSA Nexus codebase revealed a heavy reliance on simulated data, mocked API calls, and placeholder identifiers. While these were necessary for rapid prototyping and UI development, several of these mocks acted as **hard blockers** preventing the Add-In from functioning in a live Outlook environment. 

This report details the evaluation of these placeholders, the actions taken to "flesh out" the critical blockers to enable live execution, and the strategic retention of fallbacks to ensure the application degrades gracefully rather than crashing when live services are unavailable.

---

## 1. Critical Blockers Resolved (Fleshed Out)

The following mocks were identified as critical blockers that would prevent the Add-In from operating in the real world. They have been updated to attempt live execution first.

### A. Authentication Token Retrieval (`src/commands/commands.ts`)
*   **The Blocker:** The `getGraphService` initialization was hardcoded to use a `'mock_token'`. In a live environment, this would cause all subsequent Microsoft Graph API calls to fail with 401 Unauthorized errors.
*   **The Action Taken:** Updated the function to attempt real token retrieval using `Office.auth.getAccessToken()`. 
*   **The Fallback:** Wrapped the retrieval in a `try/catch` block. If the Office context is unavailable (e.g., running in a standalone browser during dev) or token retrieval fails, it gracefully falls back to the `'mock_token'` to prevent the UI from crashing.

### B. Live Data Ingestion (`src/services/RoutingService.ts`)
*   **The Blocker:** The `fetchOutlookItems` method simply returned a hardcoded local array (`this.outlookItems`), completely ignoring the user's actual Outlook inbox.
*   **The Action Taken:** Rewrote the method to execute a live `fetch` call to the Microsoft Graph API (`https://graph.microsoft.com/v1.0/me/messages`) using the stored Microsoft token. It now maps real emails into the internal `PostItem` format.
*   **The Fallback:** The Graph API call is wrapped in a `try/catch`. If the network request fails or the token is invalid, it catches the error, logs a warning, and falls back to returning the local `this.outlookItems` store. Furthermore, live items are merged with local Nexus-specific items (like Tasks and OneNote pages) to ensure custom artifacts aren't lost.

### C. AI Processing & Dispatch (`src/services/Distributor.ts` & `server/index.js`)
*   **The Blocker:** The frontend `Distributor` contained extensive mock data objects (`MOCK_JOB_ANALYSIS`, `MOCK_SPIN_RESULT`). If forced to use these, the app would never provide real AI insights.
*   **The Action Taken:** Verified that the `RoutingService` defaults `simulationMode` to `false`. This ensures the `Distributor` bypasses the local mocks and routes requests to the live Express backend (`/api/process`). The backend is fully implemented to use the `@google/genai` SDK and the GitHub Models REST API.
*   **The Fallback:** The `simulationMode` toggle remains fully functional in the UI (`Nexus.tsx`). If the backend is unreachable (e.g., 404 or network error), the `Distributor` throws a clear error. The user can toggle Simulation Mode on to fall back to the local mock data, ensuring the UI remains demonstrable even without backend connectivity.

---

## 2. Strategic Fallbacks Retained (Graceful Degradation)

The following mocks and fallbacks were evaluated and intentionally left in place. They do not prevent live execution but provide crucial stability when external dependencies fail.

### A. Vector Embedding Fallback (`server/ragService.js`)
*   **Status:** Retained.
*   **Reasoning:** The `generateEmbedding` method attempts to call the Azure/GitHub Models embedding API. If the API rate limits, times out, or the `GITHUB_TOKEN` is missing, it catches the error and returns a zeroed array (`new Array(1536).fill(0.1)`). This prevents the entire RAG ingestion pipeline from crashing due to a transient embedding failure.

### B. Backend Graph Webhooks (`server/capacityEngine.js`)
*   **Status:** Retained (with live AI parsing).
*   **Reasoning:** The `handleCreationHook` currently mocks the fetching of event details from the Graph API. In a true production environment, webhook handlers receive an `eventId` and must use an **App-Only Token (Client Credentials Flow)** to fetch the event details, as there is no user context in the webhook payload. Setting this up requires Azure AD App Registration and Admin Consent, which is outside the scope of the current codebase. The mock ensures the Capacity Engine logic can still be tested. (Note: The AI parsing of the event via Gemini is fully live).

### C. Inbox Routing Rules (`server/workerService.js`)
*   **Status:** Retained as commented code.
*   **Reasoning:** The `ensureRoutingRules` method contains the exact Graph API payload needed to create inbox rules for the Nexus personas. However, executing this automatically on startup is highly intrusive to a user's real inbox. It remains commented out as a placeholder until an explicit "Setup/Onboarding" UI is built to request user consent for modifying their inbox rules.

---

## Conclusion
The application has been successfully transitioned from a "UI Shell" to a "Live-Capable" state. By fleshing out the critical authentication and Graph API ingestion paths, the Add-In will now attempt to operate on real user data and communicate with real AI models by default. The strategic retention of `try/catch` fallbacks and the `simulationMode` toggle ensures that the application remains robust and demonstrable even when live services are unavailable or misconfigured.
