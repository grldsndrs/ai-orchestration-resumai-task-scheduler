Master Remediation & Architectural Blueprint
Part I: The Four Core Faults & Direct Resolutions
1. The "Template vs. Truth" Infinite Loop
Diagnostic: Contextual misalignment between the Clerk and the narrative template email.
Resolution: Acknowledged and resolved at the Application Level via dynamic persona governance (Operations Governor). No direct repository code changes are required for this specific point.
2. The INGEST_RAG Schema Crash (QoS Envelope)
Diagnostic: The ingestion controller enforces Quality of Service (QoS) routing metadata (highFidelity vs. lowLatency), but outbound dispatchers send naked payloads, causing schema validation crashes.
Resolution: Audit server/workerService.js and related orchestration scripts. Wrap all outbound generative payload data into the expected schema (e.g., changing payload: rawData to payload: { highFidelity: rawData }).
3. The 429 Quota "Death Spiral" (Payload Chunking)
Diagnostic: Monolithic payloads overwhelm the system, violating LLM operational capabilities, triggering rate limiting, and causing cascading model fallbacks.
Resolution: Implement strategic payload chunking logic prior to dispatch. Segment natural language/HTML by logical boundaries (headers, paragraphs) and Agent-to-Agent (A2A) data into paginated arrays. The dispatcher must queue these chunks sequentially rather than parallel-blasting them.
4. The ID Mutation Trap (Immutable ID Header)
Diagnostic: Standard Microsoft Graph item IDs mutate when an item is edited or moved between folders. The workerService loses its lock on artifacts because it relies on these transient IDs.
Resolution: Target server/graphUtility.js. Inject the Prefer: IdType="ImmutableId" header into the headers configuration for all Microsoft Graph REST calls (fetchWithRetry, getMessage, moveMessage, updateTask, calendarView). This forces Exchange to return a persistent ID.
Part II: The Unified Distributor Architecture (Frontend/Backend Sync)
To ensure the backend no longer spawns un-gated AI requests (executeAiRequest) while maintaining stateless API integrity and honoring the global rate-limit clock, the system will utilize a Master/Subordinate Distributor Model synced via a shared JSON state file.
1. The Hierarchy & Tick Cycle
Master (Frontend): The frontend Distributor acts as the Master queue. On the uptick of the duty cycle, it triggers its required functions and writes its current status/queue state to distributor-state.json.
Subordinate (Backend): The headless backend Distributor acts as the Subordinate. It reads the Master's status, makes routing/execution decisions based on that capacity, executes its tasks, and writes its updated status back to distributor-state.json on the downtick.
Collision Avoidance: Because the reads and writes are strictly bound to the alternating uptick (Frontend) and downtick (Backend) of the duty cycle, structural conflicts are inherently prevented. No complex atomic file operations (like write-to-temp-and-rename) are necessary.
2. Dropout Fallback & Heartbeat
Frontend Presence Requirement: The backend expects the frontend to drive the uptick.
Heartbeat Interval: The backend will wait for 2 duty cycles.
Autonomous Mode: If the frontend drops out (no master state updates for 2 cycles), the backend is freed up to run autonomously, assuming full control of the queue and running as if the frontend were completely open, ensuring background tasks (like Liaison or Librarian) do not stall.
3. Stateless API Integrity & Data Handoff
To bridge states between these processes and maintain strict stateless integrity (as outlined in the Azure Migration architecture), the system will use knowledge.json sparingly for essential context handoffs, alongside the dedicated distributor-state.json which solely governs the queue mechanics.
Concurrency Scaling: Handled natively by the duty cycle and is explicitly designated as a non-issue under this paradigm.

Here is the implementation plan for executing the blueprint defined in docs/architecture/infosyth.md:
Phase 1: Core Fault Resolutions (Part I)
Step 1: ID Mutation Trap (Immutable IDs)
Target File: server/graphUtility.js
Action: Locate the fetchWithRetry wrapper (and any manual fetch calls to Graph API).
Implementation: Inject Prefer: 'IdType="ImmutableId"' into the headers object for all outgoing requests. This ensures items like emails or events retain the same ID even if they are moved between folders.
Step 2: INGEST_RAG Schema Crash (QoS Envelope)
Target Files: server/workerService.js (and any related orchestration scripts)
Action: Audit all outbound AI requests (calls that build the envelope for the dispatcher).
Implementation: Ensure the payload property adheres to the QoS schema. Replace occurrences of naked payloads (e.g., payload: rawText) with wrapped payloads (e.g., payload: { highFidelity: rawText } or { lowLatency: rawText }).
Step 3: 429 Quota "Death Spiral" (Payload Chunking)
Target Files: server/workerService.js, server/dispatcher.js
Action: Introduce a payload chunking utility before tasks are queued.
Implementation:
For A2A data (JSON arrays), paginate into smaller datasets.
For natural language/HTML, chunk by logical boundaries (e.g., headers/paragraphs) using a token-aware split.
Queue the chunks as independent, sequential tasks in the Distributor, replacing any massive monolithic Promise.all batches that trigger 429 and 413 errors.
Phase 2: Unified Distributor Architecture (Part II)
Step 1: State File Sync Mechanism
Target Files: Create server/distributorStateService.js
Action: Implement read/write capabilities for distributor-state.json.
Implementation: Define standard read and write functions. Since writes are tied to alternating upticks (Frontend) and downticks (Backend), basic fs.writeFileSync can be used safely without OS-level atomic temp-file locks, as outlined in the blueprint.
Step 2: The Subordinate Backend Distributor
Target Files: Create server/backendDistributor.js
Action: Construct a headless counterpart to the frontend's Distributor.
Implementation:
Maintain an internal queue of AI tasks generated by background workers.
Implement a polling loop (the "downtick" observer).
Check distributor-state.json to read the Master's (Frontend) capacity and status.
If capacity allows, dispatch queued backend tasks, update internal state, and write back to distributor-state.json.
Step 3: Dropout Fallback & Heartbeat (Autonomous Mode)
Target Files: server/backendDistributor.js
Action: Add resilience to the polling loop.
Implementation: Track the timestamp of the last Master (Frontend) update. If 2 duty cycles pass without a Master update, automatically engage Autonomous Mode. In this mode, the backend assumes full control of the queue (as if the frontend is completely open) to ensure background agents (Liaison, Librarian) don't stall.
Step 4: Refactor Heavy Orchestration (Inversion of Control)
Target Files: server/workerService.js, server/schedulerDaemon.js, server/jasService.js
Action: Route all backend AI requests through the new Subordinate Distributor.
Implementation: Remove direct executeAiRequest calls from background workflows. Instead, backend agents will push their envelopes into BackendDistributor.queue(), wait for processing, and then consume the result.

Distributor Class
Here is the architectural blueprint for an abstract class design that unifies the front-end and back-end distributors while respecting the Master/Subordinate (T-1) clock relationship.
1. The Abstract Base: BaseDistributor
This abstract class holds the universal queueing theory, state management, and clock properties.
Shared State Properties:
inbox: The array of pending tasks waiting for the next cycle.
latch: The array of locked-in tasks actively being processed.
clockState: The current phase (e.g., HIGH / LOW).
dutyCycleInterval: 30,000ms (30 seconds).
Implemented Core Methods (Inherited by both):
enqueue(task): Pushes a new request into the inbox.
evaluateCycle(): The generic logic that checks if 30 seconds have passed, and if so, moves the inbox to the latch and triggers execution.
forceFlush(): Emergency bypass that dumps the inbox into the latch and fires immediately.
Abstract Methods (Must be defined by children):
executeBatch(latch): Defines how the latched tasks are actually run.
synchronizeClock(): Defines who drives the clock and how the signal is propagated.
2. The Master: FrontendDistributor (Extends BaseDistributor)
The front-end instance acts as the Master Clock and the network dispatcher.
Implementation of Abstract Methods:
synchronizeClock(): Starts a setInterval loop. On every tick, it updates the clock phase and writes a "Heartbeat" or "Downward Tick Signal" to a shared state (e.g., updating a DistributorStateService record via an API call, or passing the clock phase in standard HTTP headers).
executeBatch(latch): Iterates through the latch and makes HTTP network calls (fetch('/api/process')) for each item.
3. The Subordinate: BackendDistributor (Extends BaseDistributor)
The back-end instance acts as the Subordinate Clock (T-1) and the native executor.
Implementation of Abstract Methods:
synchronizeClock(): Does NOT use its own 30-second timer. Instead, it runs a lightweight, high-frequency observer (e.g., every 1-2 seconds) checking the DistributorStateService. It looks specifically for the Master's "Downward Tick" (when the front-end fires its latch). When it detects that signal, it forcefully aligns its internal phase and drops its own latch.
executeBatch(latch): Oblivious to the network. It iterates through the latched tasks and directly invokes executeAiRequest(envelope) natively in Node.js, handling the promises concurrently or sequentially based on back-end capacity.
The T-1 Signal Propagation (The Bridge)
Because the front end and back end do not share a memory space, the "signal" must be passed as data.
The Signal Payload: The frontend includes its exact clock phase, time remaining, and latch status in its regular payload (or via a dedicated heartbeat ping).
The T-1 Sync: The backend receives this data and updates its internal registry. If the frontend says "My latch just fired," the backend recognizes the downward tick.
The Execution: The backend responds by instantly dumping its own inbox into its latch and calling its native executeBatch(), keeping it perfectly synchronized 1 tick behind the frontend's master clock.

Here is a concrete, step-by-step implementation plan for applying the abstract Distributor architecture across the separate Node.js (backend) and React/TypeScript (frontend) environments.
Phase 1: Establish the Base Architecture (The Abstract Logic)
Because the frontend is strictly typed (TypeScript/Vite) and the backend is standard ES Modules (Node.js), we will create two distinct Base class files to natively support their respective environments while maintaining identical architectural signatures.
1. Create server/baseDistributor.js (Backend Base)
Define an ES6 class BaseDistributor.
Define shared state: this.inbox = [], this.latch = [], this.clockState = 'LOW', this.dutyCycleInterval = 30000.
Implement enqueue(task) to push tasks to the inbox.
Implement evaluateCycle() to handle the 30-second cycle gating.
Implement forceFlush() to instantly move inbox to latch and fire.
Define executeBatch(latch) and synchronizeClock() as methods that throw a NotImplementedError (simulating abstract methods).
2. Create src/services/BaseDistributor.ts (Frontend Base)
Define an abstract class BaseDistributor.
Replicate the exact same state properties and core methods (enqueue, evaluateCycle, forceFlush) with full strict typing.
Define abstract executeBatch(latch: any[]): Promise<void>; and abstract synchronizeClock(): void;.
Phase 2: Refactor the Frontend (The Master)
The frontend drives the actual clock and sends the signal across the network.
1. Refactor src/services/Distributor.ts
Update the class to class Distributor extends BaseDistributor.
Strip out the queue arrays and cycle variables (they are now inherited).
Implement synchronizeClock():
Start the 30-second setInterval.
On the downward tick (when evaluating the cycle), make a lightweight heartbeat HTTP POST to a new backend endpoint (e.g., /api/distributor/sync) containing { clockState: 'LOW', latchFired: true, timestamp: Date.now() }.
Implement executeBatch(latch):
Iterate through the latch array.
Dispatch each item via fetch('/api/process') to the backend.
Phase 3: Implement the T-1 Signal Bridge (State Sync)
The signal must be passed as data so the backend can react to the frontend's clock.
1. Update server/distributorStateService.js
Ensure the state file (dispatcher-state.json) can store the explicit clock phase payload sent by the frontend (e.g., masterClockState, lastLatchFireTime).
2. Create the Sync Endpoint
In server/index.js (or relevant route file), expose POST /api/distributor/sync.
This endpoint takes the payload from the FrontendDistributor and writes it directly to the DistributorStateService.
Phase 4: Refactor the Backend (The Subordinate)
The backend watches the bridge and fires natively.
1. Refactor server/backendDistributor.js
Update to class BackendDistributor extends BaseDistributor.
Remove the local arrays and interval variables.
Implement synchronizeClock():
Create a high-frequency polling loop (e.g., setInterval(..., 2000)).
In this loop, read the DistributorStateService.
Look for the Master's "Downward Tick" (e.g., if the state shows the frontend just fired its latch in the last X seconds and the backend hasn't fired yet for that cycle).
When detected, call the inherited this.forceFlush() to drop the backend latch and synchronize the phase.
Implement executeBatch(latch):
Iterate through the latched tasks.
Directly invoke the native executeAiRequest(task.envelope) function for each task, completely bypassing network layers.
Would you like me to begin executing Phase 1 and generate the base classes?

Shared Clock Implementation
Create a new shared module (e.g., src/engine/DigitalCircuitClock.ts or src/engine/DigitalCircuitClock.js depending on the shared codebase structure) containing the exact DigitalCircuitClock class you provided.
Ensure it can be imported by both the Vite frontend and the Express backend.
Master State Synchronization (Frontend)
Modify the Frontend Distributor to instantiate the DigitalCircuitClock with a 1/30 Hz frequency and 0.5 duty cycle.
On initialization, the frontend will establish the masterEpoch (timestamp of Time 0) and write it to the DistributorStateService (or the underlying state file/mechanism).
Bind the frontend's task dispatching logic to the onRisingEdge callback.
Subordinate Phase Alignment (Backend)
Modify the backendDistributor.js to instantiate its own DigitalCircuitClock.
On initialization, the backend will read the masterEpoch from the state. It will calculate the time delta between Date.now() and the masterEpoch, and compute the modulo of the period to set the correct phaseOffset.
Bind the backend's forceFlush() and queue processing logic to the onFallingEdge callback.
Drift Correction (Backend)
The backend's polling loop can be repurposed strictly for telemetry. It will occasionally read the frontend's cycle pointer from the shared state.
If the backend detects significant drift (e.g., missed cycles or phase misalignment), it will trigger a reset() on its local clock and recalculate the phaseOffset from the master epoch.


class DigitalCircuitClock {
  constructor({
    frequencyHz = 1,       // cycles per second
    dutyCycle = 0.5,       // fraction of cycle high (0–1)
    phaseOffset = 0,       // initial phase offset in ms
    onRisingEdge = null,   // callback for rising edge
    onFallingEdge = null   // callback for falling edge
  } = {}) {
    this.frequencyHz = frequencyHz;
    this.dutyCycle = dutyCycle;
    this.phaseOffset = phaseOffset;
    this.onRisingEdge = onRisingEdge;
    this.onFallingEdge = onFallingEdge;

    this.periodMs = 1000 / frequencyHz; // full cycle duration
    this.highTimeMs = this.periodMs * dutyCycle;
    this.lowTimeMs = this.periodMs - this.highTimeMs;

    this.pointer = 0;       // cycle count
    this.state = 0;         // 0 = low, 1 = high
    this.timeoutId = null;
  }

  start() {
    if (this.timeoutId) return;
    // Apply phase offset before first rising edge
    this.timeoutId = setTimeout(() => {
      this._risingEdge();
    }, this.phaseOffset);
  }

  stop() {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }

  reset() {
    this.pointer = 0;
    this.state = 0;
    this.stop();
  }

  // Rising edge behavior
  _risingEdge() {
    this.state = 1;
    this.pointer++;
    if (this.onRisingEdge) this.onRisingEdge(this.pointer, this.state);

    this.timeoutId = setTimeout(() => {
      this._fallingEdge();
    }, this.highTimeMs);
  }

  // Falling edge behavior
  _fallingEdge() {
    this.state = 0;
    if (this.onFallingEdge) this.onFallingEdge(this.pointer, this.state);

    this.timeoutId = setTimeout(() => {
      this._risingEdge();
    }, this.lowTimeMs);
  }

  // Query current state and pointer
  getStatus() {
    return {
      pointer: this.pointer,
      state: this.state ? "HIGH" : "LOW",
      frequencyHz: this.frequencyHz,
      dutyCycle: this.dutyCycle,
      periodMs: this.periodMs
    };
  }
}

// Example usage:
const clock = new DigitalCircuitClock({
  frequencyHz: 2,      // 2 Hz (2 cycles per second)
  dutyCycle: 0.25,     // 25% high, 75% low
  phaseOffset: 200,    // start delayed by 200 ms
  onRisingEdge: (ptr, state) => console.log(`Rising edge at cycle ${ptr}, state=${state}`),
  onFallingEdge: (ptr, state) => console.log(`Falling edge at cycle ${ptr}, state=${state}`)
});

clock.start();

// Query status after 3 seconds
setTimeout(() => {
  console.log("Queried status:", clock.getStatus());
  clock.stop();
}, 3000);

## Phase 5: Distributor Enforcement & Quota Exhaustion Remediation (Integration)

To prevent severe `429 Quota Exhaustion` errors and ensure the Dual-Distributor architecture is strictly enforced, the following remediation plans must be executed to route un-gated AI requests through the `BackendDistributor` queue.

### 1. HTTP API Routes Remediation
While `/api/process` acts as a "dumb pipe" that can safely execute immediately (because the Frontend Distributor has already rate-limited its inbound requests), several other routes are currently unregulated. They receive HTTP requests directly from the UI (bypassing the Frontend Distributor) and bypass all gating mechanisms. They must be refactored to enqueue tasks.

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

### 2. Internal Backend Services Remediation
Several background services explicitly import `executeAiRequest` instead of enqueueing tasks.

**Target Services & Fixes:**
*   **`server/vectorQueryService.js`**: Remove direct import. Enqueue embedding requests via `backendDistributor.enqueue()`.
*   **`server/workerService.js`**: Strip all `executeAiRequest` imports (static and dynamic). Convert all AI interactions into standard envelopes and enqueue them. For `INGEST_RAG`, ensure chunks are enqueued and respect the distributor's gating.
*   **`server/reembed.js`**: Route all batch embedding jobs through the distributor.
*   **`server/capacityEngine.js`**, **`server/graphUtility.js`**, **`server/adversarialService.js`**, **`server/surveyService.js`**, **`server/dispatcher.js`**: Refactor to enqueue tasks through `backendDistributor`.

### 3. Execution Strategy
1.  **Service Refactoring:** Sweep the `server/` directory and replace all imports of `executeAiRequest` (except within the `BackendDistributor` and `aiExecutor` itself) with `backendDistributor.enqueue`.
2.  **Route Refactoring:** Apply the same replacement across all Express API routes in `server/index.js` and associated routers, **explicitly excluding `/api/process` which remains regulated by the Frontend Distributor**.