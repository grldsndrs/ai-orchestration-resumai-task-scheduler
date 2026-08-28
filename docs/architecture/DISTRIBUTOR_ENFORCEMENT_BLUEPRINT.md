# Blueprint: Distributor Enforcement & Quota Exhaustion Remediation

## 1. Executive Summary
The system is currently experiencing severe `429 Quota Exhaustion` errors. Diagnostic analysis reveals the root cause: widespread bypassing of the dual-distributor queue system. While the `BackendDistributor` exists to manage API limits via a digital circuit clock (30s intervals), numerous API routes and internal backend services are directly importing and calling `executeAiRequest()`, completely circumventing the backpressure handling.

Furthermore, the architecture relies on a **Dual-Distributor Pattern** built on a shared `BaseDistributor` foundation:
*   **Frontend `Distributor`**: Queues and batches user-driven UI tasks, sending them to the backend in synced bursts.
*   **Backend `BackendDistributor`**: Synchronizes its clock with the frontend, acting as the final gatekeeper for all server-side and background AI requests to prevent flooding the Gemini API.

This blueprint outlines the architectural mandate and specific remediation steps to strictly enforce routing all AI requests through the `BackendDistributor` queue.

## 2. Core Architectural Mandate: The Dual-Distributor Pattern
The system uses `BaseDistributor` as an abstract foundation for both client and server queues. 

**Strict Enforcement:** No direct calls to `executeAiRequest()` are permitted outside of the `BackendDistributor` execution loop, **with the explicit exception of `/api/process`**.

1.  **Frontend Orchestration (`src/services/Distributor.ts`)**: The frontend Distributor intercepts all UI-driven AI requests, queuing them until the falling edge of its 30s clock, then transmits the batch to `/api/process`.
2.  **Backend Gatekeeping (`server/backendDistributor.js`)**: The backend Distributor synchronizes its clock to the frontend's `masterEpoch`. It must be the *exclusive* entry point for all AI requests on the server when they originate from background tasks (e.g., `workerService`) or from unregulated UI API routes.

Every back-end request for AI processing (embeddings, chat generation, structural processing, deep planning, etc.) MUST be packaged into a standardized task envelope and enqueued via `backendDistributor.enqueue(task)`.

## 3. Remediation Plan: HTTP API Routes
While `/api/process` is a "dumb pipe" that can safely execute immediately (because the Frontend Distributor already rate-limited it), the following routes are unregulated. They receive HTTP requests and bypass the gating mechanisms. They must be refactored to enqueue tasks.

**Target Routes:**
*   `/api/stackexchange/decompose`
*   `/api/stackexchange/reverse-prompt`
*   `/api/stackexchange/critique`
*   `/api/jas/drilling/generate`
*   `/api/jas/drilling/evaluate`
*   `/api/print/prepare` (The "Deep Planning" and "Shallow Synthesis" phases must be individually enqueued and managed)
*   `/api/tasks/retrofit`
*   `/api/tasks/vision`
*   `/api/process/receive-delegate`

**Fix Blueprint:**
1.  Deserialize the incoming payload.
2.  Construct a standard AI task envelope.
3.  Call `await backendDistributor.enqueue(envelope)`.
4.  Ensure the HTTP response waits for the queued task to resolve (if synchronous response is required) or returns a job ID (if moving to an asynchronous polling/SSE model).

## 4. Remediation Plan: Internal Backend Services
Several background services explicitly import `executeAiRequest` instead of enqueueing tasks. 

**Target Services & Fixes:**
*   **`server/vectorQueryService.js`**:
    *   *Current State:* Bypasses the distributor to generate embeddings directly.
    *   *Fix:* Remove direct import. Enqueue embedding requests via `backendDistributor.enqueue()`.
*   **`server/workerService.js`**:
    *   *Current State:* Despite importing `backendDistributor`, it uses dynamic imports or direct calls to `executeAiRequest()` for worker tasks like `FETCH_INSPIRATIONS`, `ASK` protocol, and `RESOLVE_INFORMATION_GAP`. Furthermore, `INGEST_RAG` attempts to chunk 10,000-character blocks and process them concurrently outside the queue.
    *   *Fix:* Strip all `executeAiRequest` imports (static and dynamic). Convert all AI interactions into standard envelopes and enqueue them. For `INGEST_RAG`, ensure chunks are enqueued and respect the distributor's gating.
*   **`server/reembed.js`**:
    *   *Current State:* Bulk re-embedding jobs bypass the queue.
    *   *Fix:* Route all batch embedding jobs through the distributor.
*   **`server/capacityEngine.js`** & **`server/graphUtility.js`** & **`server/adversarialService.js`** & **`server/surveyService.js`** & **`server/dispatcher.js`**:
    *   *Current State:* Directly invokes AI requests.
    *   *Fix:* Refactor to enqueue tasks through `backendDistributor`.

## 5. Execution Strategy
1.  **Distributor Validation:** First, verify that `backendDistributor.enqueue()` is structured to return a Promise that resolves when the internal clock-gated executor loop completes the specific task. Ensure it inherits and implements the `BaseDistributor` logic correctly.
2.  **Service Refactoring:** Sweep the `server/` directory and replace all imports of `executeAiRequest` (except within the `BackendDistributor` and `aiExecutor` itself) with `backendDistributor.enqueue`.
3.  **Route Refactoring:** Apply the same replacement across all Express API routes in `server/index.js` and associated routers, **explicitly excluding `/api/process` which remains regulated by the Frontend Distributor**.
4.  **Testing:** Trigger a large `printView` command and a bulk `INGEST_RAG` operation. Monitor the server logs to confirm requests are being clocked appropriately and 429 errors are eliminated.
