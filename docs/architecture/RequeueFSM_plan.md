# FSM Request Requeue Pipeline — Implementation Plan

> [!IMPORTANT]
> **Execution Context:** This plan will be executed by a Gemini Flash 3.1 model in AI Studio. Every instruction is written to eliminate ambiguity. Each task specifies **exact file paths**, **exact line numbers**, **exact code to find**, and **exact code to write**. Do not deviate from these instructions. Do not invent code that is not specified here. If a line number range has shifted due to a prior task's edits, locate the code by its content, not its line number.

> [!CAUTION]
> **Inviolable Constraint:** ALL AI requests — frontend, backend, subtasks, recursive decompositions, micro-agents — MUST flow through the Distributor. No direct `executeAiRequest()` calls are permitted outside of `BackendDistributor.executeBatch()` and `aiExecutor.js` internal wrappers.
 
---

## Reference Documents

Before starting, read these files to understand the architecture. Do NOT modify them:

| Document | Path | Purpose |
|---|---|---|
| FSM Specification | [Request_Requeue_FSM_Spec.md](file:///c:/Users/grlds/.gemini/antigravity/brain/ccc8425b-ed08-4dcf-9295-73b47a928fd9/Request_Requeue_FSM_Spec.md) | Defines states S0–S10, transitions, Mealy outputs |
| Unified Matrix Architecture | [UNIFIED_MATRIX_ARCHITECTURE.md](file:///c:/dev/resumay-task-outlook/docs/architecture/UNIFIED_MATRIX_ARCHITECTURE.md) | Time vs Space separation |
| Model Provisioning Strategy | [MODEL_PROVISIONING_STRATEGY.md](file:///c:/dev/resumay-task-outlook/docs/architecture/MODEL_PROVISIONING_STRATEGY.md) | How models are discovered and routed |
| Recursive Execution Blueprint | [RECURSIVE_EXECUTION_AND_DEADLOCK_PREVENTION.md](file:///c:/dev/resumay-task-outlook/docs/architecture/RECURSIVE_EXECUTION_AND_DEADLOCK_PREVENTION.md) | Shadow State, Bubbling, Cognitive Step-Down |
| Deep Thought Guide | [ForceDeepThough.md](file:///c:/dev/resumay-task-outlook/ForceDeepThough.md) | Instruction decomposition (Lorentz Force) |
| Distributor Architecture | [DistributorUpdates.md](file:///c:/dev/resumay-task-outlook/docs/architecture/DistributorUpdates.md) | Master/Subordinate clock model |
| QuotaBrain | [QuotaBrain.md](file:///c:/dev/resumay-task-outlook/docs/knowledge/QuotaBrain.md) | RPM, TPM, Timeouts, Padding, TopP |
| Truth Tables | [TruthTables.md](file:///c:/dev/resumay-task-outlook/docs/knowledge/TruthTables.md) | Inner/Outer loop permutation logic |

---

## Resolved Design Decisions

These questions were raised during planning and have been answered by the project owner. Treat these as **facts**:

1. **MicroAgentRouter Bypass:** The `MicroAgentRouter` shortcut inside `executeAiRequest()` at line 2692–2706 of `server/aiExecutor.js` **must be removed**. `STRUCTURAL_GENERATION` / `targetAgent` tasks must flow through the standard FSM like every other request type. The `MicroAgentRouter` itself (`server/microAgents.js`) contains only stubs and should NOT be deleted — it just should not be called as a bypass.

2. **Forward Progress for Child Queues:** When `S6: INSTRUCT_DECOMPOSE` creates child queues (via `backendDistributor.createChildQueue()`) and those children succeed, this counts as "forward progress" on the parent task. The parent's `retryCount` should be reset to 0, keeping the parent alive for remaining children.

3. **`S10: TERMINAL_FAIL` Semantics:** `S10` activates **only** for truly malformed/unprocessable payloads (e.g., empty payload, invalid schema). Quota exhaustion (`EXHAUSTED_DELEGATE`) always resolves gracefully to the frontend via `env.resolve(result)` — it does NOT reject or throw.

4. **DistributorUpdates.md Bypass Routes:** The 9 HTTP routes and 6+ backend services listed in `DistributorUpdates.md` (lines 264–292) have **already been remediated** in prior refactoring. No action needed.

---

## Task 1: Create FSM State Enum and Transition Type

**File to create:** `c:\dev\resumay-task-outlook\src\services\fsmStates.ts`

**Action:** Create a new file with the following exact content:

```typescript
/**
 * FSM State Enum for the Request Requeue Pipeline.
 * Maps 1:1 to the states defined in Request_Requeue_FSM_Spec.md.
 *
 * Outer FSM (Distributor / Time Engine): S0, S1, S7, S8, S9, S10
 * Inner FSM (Executor / Space Engine): S2, S3, S4, S5, S6
 */
export enum FSMState {
  S0_IDLE               = 'S0_IDLE',
  S1_ROUTING            = 'S1_ROUTING',
  S2_EXECUTION          = 'S2_EXECUTION',
  S3_ANALYZE_FAULT      = 'S3_ANALYZE_FAULT',
  S4_PIVOT              = 'S4_PIVOT',
  S5_PAYLOAD_DECOMPOSE  = 'S5_PAYLOAD_DECOMPOSE',
  S6_INSTRUCT_DECOMPOSE = 'S6_INSTRUCT_DECOMPOSE',
  S7_YIELD_TIME         = 'S7_YIELD_TIME',
  S8_HAPI_DELEGATE      = 'S8_HAPI_DELEGATE',
  S9_TERMINAL_SUCC      = 'S9_TERMINAL_SUCC',
  S10_TERMINAL_FAIL     = 'S10_TERMINAL_FAIL',
}

/**
 * Represents a single FSM state transition event for telemetry and debugging.
 */
export interface FSMTransitionEvent {
  /** The state before the transition */
  from: FSMState;
  /** The state after the transition */
  to: FSMState;
  /** The input that triggered the transition (e.g., '429', '404', 'LORENTZ_FORCE', '200_OK') */
  input: string;
  /** Unix timestamp when this transition occurred */
  timestamp: number;
  /** The task/envelope ID this transition belongs to */
  taskId: string;
  /** Mealy output description (e.g., 'BUCKET_COOLING_60s', 'MODEL_DEPRECATED') */
  output?: string;
}
```

**Verification:** The file must compile without errors. It has no imports — it is a pure type/enum file.

---

## Task 2: Add `fsmState` field to `RequestEnvelope` interface

**File to modify:** `c:\dev\resumay-task-outlook\src\services\BaseDistributor.ts`

**Action:** Add a single optional field `fsmState?: string;` to the `RequestEnvelope` interface.

**Find this exact code** (lines 3–21):

```typescript
export interface RequestEnvelope {
    id: string;
    type: string;
    payload: any;
    config?: any;
    priority: 'NORMAL' | 'CRITICAL' | 'BACKGROUND';
    resolve: (value: any) => void;
    reject: (reason?: any) => void;
    timestamp: number;
    handled?: boolean;
    retryCount?: number;
    maxRetries?: number;
    isBackground?: boolean;
    background?: boolean;
    _previousWorkload?: number;
    _previousChunkCount?: number;
    _previousChunkIndex?: number;
    _previousProcessedCount?: number;
}
```

**Replace with this exact code:**

```typescript
export interface RequestEnvelope {
    id: string;
    type: string;
    payload: any;
    config?: any;
    priority: 'NORMAL' | 'CRITICAL' | 'BACKGROUND';
    resolve: (value: any) => void;
    reject: (reason?: any) => void;
    timestamp: number;
    handled?: boolean;
    retryCount?: number;
    maxRetries?: number;
    isBackground?: boolean;
    background?: boolean;
    _previousWorkload?: number;
    _previousChunkCount?: number;
    _previousChunkIndex?: number;
    _previousProcessedCount?: number;
    /** Current FSM state for telemetry. Values match FSMState enum from fsmStates.ts */
    fsmState?: string;
}
```

**What changed:** Added only the `fsmState?: string;` field and its JSDoc comment. Nothing else changed. Do NOT modify any other code in this file.

---

## Task 3: Add FSM Transition Logging to `BaseDistributor.handleTaskResult`

**File to modify:** `c:\dev\resumay-task-outlook\src\services\BaseDistributor.ts`

**Action:** Add FSM state transition log lines inside `handleTaskResult`. These are purely additive console.log statements — they do NOT change any control flow or logic.

### 3a: Log S9 on SUCCESS

**Find this exact code** (approximately lines 242–248):

```typescript
        this.onTaskRecovered(env.id);
        if (env.resolve) env.resolve(result);
        env.handled = true;
```

**Replace with:**

```typescript
        env.fsmState = 'S9_TERMINAL_SUCC';
        console.log(`[FSM] ${env.id}: → S9_TERMINAL_SUCC (200 OK)`);
        this.onTaskRecovered(env.id);
        if (env.resolve) env.resolve(result);
        env.handled = true;
```

### 3b: Log S7 on WAIT/Backpressure

**Find this exact code** (approximately lines 147–151):

```typescript
        if (result && typeof result === 'object' && result.status === 'WAIT') {
             const reason = result.reason || 'Unknown';
             const isDaily = reason.includes('DAILY_LIMIT');
             console.warn(`[BaseDistributor] 🛑 Backpressure: ${env.id} -> ${reason}. ${isDaily ? 'Persisting in Queue (Long Wait Strategy).' : 'Re-queuing for next cycle.'}`);
```

**Replace with:**

```typescript
        if (result && typeof result === 'object' && result.status === 'WAIT') {
             const reason = result.reason || 'Unknown';
             const isDaily = reason.includes('DAILY_LIMIT');
             env.fsmState = 'S7_YIELD_TIME';
             console.log(`[FSM] ${env.id}: → S7_YIELD_TIME (WAIT: ${reason})`);
             console.warn(`[BaseDistributor] 🛑 Backpressure: ${env.id} -> ${reason}. ${isDaily ? 'Persisting in Queue (Long Wait Strategy).' : 'Re-queuing for next cycle.'}`);
```

### 3c: Log S10 on max retries exhausted

**Find this exact code** (approximately lines 160–168):

```typescript
             if (env.retryCount >= maxRetries && !progressMade) {
                 console.error(`[BaseDistributor] ❌ Task ${env.id} reached MAX_RETRIES (${maxRetries}) on WAIT without workload reduction.`);
                 if (env.reject) {
                     env.reject(new Error(`TASK_FAILED_MAX_RETRIES: Task reached MAX_RETRIES (${maxRetries}) without workload reduction.`));
                 }
                 env.handled = true;
                 this.onTaskRecovered(env.id);
                 return;
             }
```

**Replace with:**

```typescript
             if (env.retryCount >= maxRetries && !progressMade) {
                 env.fsmState = 'S10_TERMINAL_FAIL';
                 console.log(`[FSM] ${env.id}: → S10_TERMINAL_FAIL (MAX_RETRIES on WAIT)`);
                 console.error(`[BaseDistributor] ❌ Task ${env.id} reached MAX_RETRIES (${maxRetries}) on WAIT without workload reduction.`);
                 if (env.reject) {
                     env.reject(new Error(`TASK_FAILED_MAX_RETRIES: Task reached MAX_RETRIES (${maxRetries}) without workload reduction.`));
                 }
                 env.handled = true;
                 this.onTaskRecovered(env.id);
                 return;
             }
```

### 3d: Log S7/S8 on EXHAUSTED_DELEGATE

**Find this exact code** (approximately lines 207–214):

```typescript
             if (result.reason === 'ALL_ROUTES_LOCKED' && (!env.resolve || isBackground)) {
                 console.warn(`[BaseDistributor] 🧊 ALL SILICON ROUTES EXHAUSTED for ${env.id}. Suspending task in paused queue.`);
                 this.pausedQueue.push(env);
                 
                 console.log(`[BaseDistributor] 👨‍💻 Routing to HAPI Matrix (Outlook/ToDo fallback) for ${env.id}`);
                 this.onTaskDelegated(env, "Silicon resources exhausted. Manual formatting required. " + (result.result?.prompt || JSON.stringify(env.payload)));
                 return;
             }
```

**Replace with:**

```typescript
             if (result.reason === 'ALL_ROUTES_LOCKED' && (!env.resolve || isBackground)) {
                 env.fsmState = isBackground ? 'S7_YIELD_TIME' : 'S8_HAPI_DELEGATE';
                 console.log(`[FSM] ${env.id}: → ${env.fsmState} (ALL_ROUTES_LOCKED, isBackground=${isBackground})`);
                 console.warn(`[BaseDistributor] 🧊 ALL SILICON ROUTES EXHAUSTED for ${env.id}. Suspending task in paused queue.`);
                 this.pausedQueue.push(env);
                 
                 console.log(`[BaseDistributor] 👨‍💻 Routing to HAPI Matrix (Outlook/ToDo fallback) for ${env.id}`);
                 this.onTaskDelegated(env, "Silicon resources exhausted. Manual formatting required. " + (result.result?.prompt || JSON.stringify(env.payload)));
                 return;
             }
```

**Important:** Do NOT change any logic. Only add `env.fsmState = ...` and `console.log('[FSM]...')` lines.

---

## Task 4: Remove MicroAgentRouter Bypass from `executeAiRequest`

**File to modify:** `c:\dev\resumay-task-outlook\server\aiExecutor.js`

**Action:** Remove the early-return shortcut that sends `STRUCTURAL_GENERATION` / `targetAgent` tasks directly to `MicroAgentRouter.dispatch()`, bypassing the Distributor FSM.

**Find this exact code** (lines 2692–2707):

```javascript
  if (envelope.type === "STRUCTURAL_GENERATION" || envelope.targetAgent) {
    // a LOCAL route Dispatch: Micro-Agent
    console.log(
      `[aiExecutor] Routing highly specialized structural generation to Micro-Agent Router (a LOCAL route).`,
    );
    try {
      return await MicroAgentRouter.dispatch(
        envelope,
        process.env.GEMINI_API_KEY,
        DEFAULT_AI_SYSTEM_PROMPT,
      );
    } catch (err) {
      console.error(`[aiExecutor] MicroAgentRouter failed: ${err.message || err}\n${err.stack || ''}`);
      throw err;
    }
  }
```

**Replace with:**

```javascript
  if (envelope.type === "STRUCTURAL_GENERATION" || envelope.targetAgent) {
    // FSM Compliance: MicroAgentRouter bypass removed.
    // STRUCTURAL_GENERATION tasks now flow through the standard FSM (S1→S2→...) like all other requests.
    // MicroAgentRouter (server/microAgents.js) contains only stubs and is not invoked.
    console.log(
      `[aiExecutor] [FSM] STRUCTURAL_GENERATION / targetAgent=${envelope.targetAgent} detected. Routing through standard FSM pipeline (MicroAgentRouter bypass removed).`,
    );
    // Fall through to the standard while loop below
  }
```

**What changed:** The `return` statement is gone. The `MicroAgentRouter.dispatch()` call is gone. The task now falls through to the standard `while (attempt < MAX_ATTEMPTS)` loop on line 2709 and enters the FSM like every other request.

**Do NOT** delete the import of `MicroAgentRouter` from the top of the file (line 29: `import { MicroAgentRouter } from "./microAgents.js";`). Leave it — removing an import that may still be referenced elsewhere could break the build.

---

## Task 5: Create `fsmAnalyzeFault` — Hardened Centralized Error Classifier

**File to modify:** `c:\dev\resumay-task-outlook\server\aiExecutor.js`

**Action:** Insert a new exported function immediately AFTER the closing brace of `getCognitiveStepDown` (ends ~line 76) and BEFORE `resolveResponseFormat`.

**Find this exact boundary:**

```javascript
  return downgraded;
}

function resolveResponseFormat(safeConfig) {
```

**Insert the following code between those two lines:**

```javascript

/**
 * S3: ANALYZE_FAULT — Centralized FSM Error Classifier (Mealy Output Generator).
 *
 * Given an API error, determines the correct next FSM state and emits
 * the appropriate Mealy outputs (side effects on the Quota Ledger).
 *
 * HARDENING: The `coordinate` parameter may be null/undefined if the error
 * occurred during a network timeout. This safely extracts bucket info from the error string.
 *
 * @param {Error} error - The caught error from an API call
 * @param {object|null} coordinate - The matrix coordinate that was attempted.
 * @param {Set} exhaustedLedger - The current set of exhausted bucket keys
 * @param {object} envelope - The request envelope
 * @returns {{ nextState: string, output: string, error?: Error }}
 */
export function fsmAnalyzeFault(error, coordinate, exhaustedLedger, envelope) {
  const msg = (error.message || '').toUpperCase();
  const status = error.status || error.httpStatusCode || 0;

  // Extract HTTP status code
  let httpCode = status;
  if (!httpCode || httpCode === 0) {
    const codeMatch = msg.match(/\b(400|403|404|413|429|500|502|503)\b/);
    if (codeMatch) httpCode = parseInt(codeMatch[1]);
  }

  // Derive bucket key safely
  let bucketKey = null;
  if (coordinate && coordinate.trackId && coordinate.carFamily) {
    bucketKey = `${coordinate.trackId}::${coordinate.carFamily}`;
  } else {
    const bucketMatch = msg.match(/BUCKET[:\s]*([A-Z0-9_]+::[A-Z0-9_]+)/i);
    if (bucketMatch) bucketKey = bucketMatch[1];
  }

  const taskId = envelope?.id || 'unknown';

  // 429 / 503: Transient Quota Exhaustion → S4_PIVOT
  if (httpCode === 429 || httpCode === 503 ||
      msg.includes('RESOURCE_EXHAUSTED') || msg.includes('TOO MANY REQUESTS') ||
      msg.includes('QUOTA') || msg.includes('ERR_QUOTA_EXHAUSTED')) {
    if (bucketKey) {
      exhaustedLedger.add(bucketKey);
      if (coordinate && coordinate.trackId && coordinate.carFamily) {
        markBucketExhausted(coordinate.trackId, coordinate.carFamily, 60000);
      }
    }
    if (coordinate && coordinate.id) {
      try { matrixTracker.markTransientExhaustion(coordinate.id); } catch (_) {}
    }
    console.log(`[FSM] ${taskId}: S3→S4_PIVOT (429/503 Transient). Output=BUCKET_COOLING_60s`);
    return { nextState: 'S4_PIVOT', output: 'BUCKET_COOLING_60s' };
  }

  // 403: Hard Billing Limit → S4_PIVOT
  if (httpCode === 403) {
    if (bucketKey) {
      exhaustedLedger.add(bucketKey);
      if (coordinate && coordinate.trackId && coordinate.carFamily) {
        markBucketHardExhausted(coordinate.trackId, coordinate.carFamily);
      }
    }
    if (coordinate && coordinate.id) {
      try { matrixTracker.markHardExhaustion(coordinate.id); } catch (_) {}
    }
    console.log(`[FSM] ${taskId}: S3→S4_PIVOT (403 Hard Limit). Output=BUCKET_DEAD`);
    return { nextState: 'S4_PIVOT', output: 'BUCKET_DEAD' };
  }

  // 404: Model Deprecated / Not Found → S4_PIVOT
  if (httpCode === 404 || msg.includes('NOT_FOUND') || msg.includes('MODEL NOT FOUND')) {
    const modelName = coordinate ? (coordinate.modelName || coordinate.carFamily) : 'unknown';
    markModelExhausted(modelName);
    triggerInventorySync();
    if (bucketKey) exhaustedLedger.add(bucketKey);
    console.log(`[FSM] ${taskId}: S3→S4_PIVOT (404 Model Deprecated). Output=MODEL_DEPRECATED`);
    return { nextState: 'S4_PIVOT', output: 'MODEL_DEPRECATED' };
  }

  // 400 / 413: Payload / Context Overflow → S5_PAYLOAD_DECOMPOSE
  if (httpCode === 400 || httpCode === 413 ||
      msg.includes('ERR_PAYLOAD_SIZE') || msg.includes('PAYLOAD TOO LARGE') ||
      msg.includes('CONTEXT') || msg.includes('TOKEN LIMIT') ||
      msg.includes('REQUEST PAYLOAD SIZE EXCEEDS')) {
    if (httpCode === 400 && msg.includes('API KEY')) {
      if (bucketKey) exhaustedLedger.add(bucketKey);
      console.log(`[FSM] ${taskId}: S3→S4_PIVOT (400 Bad API Key). Output=BAD_KEY`);
      return { nextState: 'S4_PIVOT', output: 'BAD_KEY' };
    }
    console.log(`[FSM] ${taskId}: S3→S5_PAYLOAD_DECOMPOSE (${httpCode} Context Overflow). Output=CONTEXT_OVERFLOW`);
    return { nextState: 'S5_PAYLOAD_DECOMPOSE', output: 'CONTEXT_OVERFLOW' };
  }

  // Transient Network Errors → S4_PIVOT
  if (msg.includes('FETCH FAILED') || msg.includes('TIMEOUT') ||
      msg.includes('ECONNRESET') || msg.includes('SOCKET HANG UP') ||
      msg.includes('ABORTERROR') || msg.includes('ECONNREFUSED') ||
      msg.includes('ABORTED') || error.name === 'TimeoutError' ||
      error.name === 'AbortError') {
    if (bucketKey) exhaustedLedger.add(bucketKey);
    console.log(`[FSM] ${taskId}: S3→S4_PIVOT (Network error). Output=TRANSIENT_NETWORK`);
    return { nextState: 'S4_PIVOT', output: 'TRANSIENT_NETWORK' };
  }

  // Background-incompatible model → S4_PIVOT
  if (msg.includes('IS NOT AVAILABLE') || msg.includes('BACKGROUND_INCOMPATIBLE')) {
    const modelName = coordinate ? (coordinate.modelName || coordinate.carFamily) : 'unknown';
    markModelBackgroundIncompatible(modelName);
    if (bucketKey) exhaustedLedger.add(bucketKey);
    console.log(`[FSM] ${taskId}: S3→S4_PIVOT (Model background-incompatible). Output=BG_INCOMPATIBLE`);
    return { nextState: 'S4_PIVOT', output: 'BG_INCOMPATIBLE' };
  }

  // Truly malformed / empty / unprocessable → S10_TERMINAL_FAIL
  if (!envelope || !envelope.payload ||
      (typeof envelope.payload === 'string' && envelope.payload.trim().length === 0)) {
    console.log(`[FSM] ${taskId}: S3→S10_TERMINAL_FAIL (Empty payload). Output=UNPROCESSABLE`);
    return { nextState: 'S10_TERMINAL_FAIL', output: 'UNPROCESSABLE', error };
  }

  // Default: Unknown error → S4_PIVOT
  if (bucketKey) exhaustedLedger.add(bucketKey);
  console.log(`[FSM] ${taskId}: S3→S4_PIVOT (Unclassified error: ${httpCode}). Output=UNKNOWN_PIVOT`);
  return { nextState: 'S4_PIVOT', output: 'UNKNOWN_PIVOT' };
}

```

---

## Task 6: Wire the FSM to the Inner Matrix Control Flow

We will wire `fsmAnalyzeFault` into the **inner** `continue` logic to preserve matrix traversal.

### Task 6a: Wire Embedding Catch Block

**File:** `c:\dev\resumay-task-outlook\server\aiExecutor.js`

**Find this exact code** (approximately lines 981–1001):

```javascript
          } catch (e) {
            stall_counter++;
            lastError = e; 
            if (typeof coordinate !== "undefined" && coordinate) { 
              const errStr = (e.message || "").toLowerCase(); 
              if (errStr.includes("limit: 0")) markModelExhausted(getEmbeddingModelName()); 
              if (e.status === 429 || errStr.includes("429") || errStr.includes("too many requests") || errStr.includes("resource_exhausted") || errStr.includes("quota")) {
                const bucketKey = `${coordinate.trackId}::${coordinate.carFamily}`;
                console.warn(`[Matrix] 429 Quota Exhausted for embedding bucket: ${bucketKey}. Pivoting Track or Car.`);
                exhaustedLedger.add(bucketKey);
                if (coordinate.trackId && coordinate.carFamily) markBucketExhausted(coordinate.trackId, coordinate.carFamily, 60000);
                if (coordinate.id) matrixTracker.markTransientExhaustion(coordinate.id);
              } else if (e.status === 403 || errStr.includes("403")) {
                const bucketKey = `${coordinate.trackId}::${coordinate.carFamily}`;
                exhaustedLedger.add(bucketKey);
                if (coordinate.trackId && coordinate.carFamily) markBucketHardExhausted(coordinate.trackId, coordinate.carFamily);
                if (coordinate.id) matrixTracker.markHardExhaustion(coordinate.id);
              }
            }
            console.warn(`[aiExecutor] Embedding failed (Stall: ${stall_counter}/${MAX_STALLS}): ${e.message}`, e);
            continue; // Try next iteration
          }
```

**Replace with:**

```javascript
          } catch (e) {
            stall_counter++;
            lastError = e;
            // FSM S3: Centralized fault analysis
            const safeCoord = (typeof coordinate !== "undefined" && coordinate) ? coordinate : null;
            const fault = fsmAnalyzeFault(e, safeCoord, exhaustedLedger, envelope);
            const errStr = (e.message || "").toLowerCase();
            if (errStr.includes("limit: 0")) markModelExhausted(getEmbeddingModelName());
            console.warn(`[aiExecutor] Embedding failed (Stall: ${stall_counter}/${MAX_STALLS}, FSM: ${fault.nextState}): ${e.message}`);
            continue; // S4_PIVOT: Matrix traversal
          }
```

### Task 6b: Wire Deep Thought Catch Block

**File:** `c:\dev\resumay-task-outlook\server\aiExecutor.js`

**Find this exact code** (approximately lines 1144–1169):

```javascript
            } catch (e) {
                stall_counter++;
                lastError = e; 
                if (typeof coordinate !== "undefined" && coordinate) { 
                    const errStr = (e.message || "").toLowerCase(); 
                    if (errStr.includes("limit: 0")) markModelExhausted(modelName);
                    if (e.status === 429 || errStr.includes("429") || errStr.includes("too many requests") || errStr.includes("resource_exhausted") || errStr.includes("quota")) {
                        const bucketKey = `${coordinate.trackId}::${coordinate.carFamily}`;
                        console.warn(`[Matrix] 429 Quota Exhausted for DeepThought bucket: ${bucketKey}. Pivoting Track or Car.`);
                        exhaustedLedger.add(bucketKey);
                        if (coordinate.trackId && coordinate.carFamily) markBucketExhausted(coordinate.trackId, coordinate.carFamily, 60000);
                        if (coordinate.id) matrixTracker.markTransientExhaustion(coordinate.id); 
                    } else if (e.status === 400 || e.status === 413 || errStr.includes("payload too large") || errStr.includes("context") || errStr.includes("err_payload_size")) {
                        console.warn(`[Matrix] 400 Context Exceeded in DeepThought. Stepping down Trailer alias.`);
                        stepDownTrailer(currentCapability);
                    } else if (e.status === 403 || errStr.includes("403")) {
                        const bucketKey = `${coordinate.trackId}::${coordinate.carFamily}`;
                        exhaustedLedger.add(bucketKey);
                        if (coordinate.trackId && coordinate.carFamily) markBucketHardExhausted(coordinate.trackId, coordinate.carFamily);
                        if (coordinate.id) matrixTracker.markHardExhaustion(coordinate.id); 
                    }
                }
                console.warn(`[aiExecutor] Internal Deep Thought execution failed (Stall: ${stall_counter}/${MAX_STALLS}): ${e.message}`, e);
                if (e.message && e.message.includes("ERR_RETRY_")) throw e;
                continue; // Try next iteration coordinate
            }
```

**Replace with:**

```javascript
            } catch (e) {
                stall_counter++;
                lastError = e;
                // FSM S3: Centralized fault analysis
                const safeCoord = (typeof coordinate !== "undefined" && coordinate) ? coordinate : null;
                const fault = fsmAnalyzeFault(e, safeCoord, exhaustedLedger, envelope);
                if (fault.nextState === 'S5_PAYLOAD_DECOMPOSE') {
                    console.warn(`[FSM] DeepThought context exceeded. Stepping down Trailer alias.`);
                    stepDownTrailer(currentCapability);
                }
                const errStr = (e.message || "").toLowerCase();
                if (errStr.includes("limit: 0")) markModelExhausted(modelName);
                console.warn(`[aiExecutor] Internal Deep Thought execution failed (Stall: ${stall_counter}/${MAX_STALLS}, FSM: ${fault.nextState}): ${e.message}`);
                if (e.message && e.message.includes("ERR_RETRY_")) throw e;
                continue; // S4_PIVOT: Matrix traversal
            }
```

### Task 6c: Wire Main Execution Inner Catch Block (The Matrix Loop)

**File:** `c:\dev\resumay-task-outlook\server\aiExecutor.js`

We must replace the inline classification *inside* the matrix loop (which uses `continue`), not the outer fatal block.

**Find this exact code** (approximately lines 2500–2526). This is inside the main loop, right after `if (errStr.includes("limit: 0")) markModelExhausted(modelName);`:

```javascript
                exhaustedLedger.add(bucketKey);
                if (coordinate.trackId && coordinate.carFamily) markBucketHardExhausted(coordinate.trackId, coordinate.carFamily);
                if (coordinate.id) matrixTracker.markHardExhaustion(coordinate.id);
              }
              continue;
            }

            if ((isTransient || isBackgroundRejection) && stall_counter < MAX_STALLS) {
              modelFallbackIndex++;
              keyIndex = 0;
              console.warn(
                `[aiExecutor] Route ${route} [model: ${modelName}] model hit limits/errors (${status}). Dodging deeper into Matrix (Stall: ${stall_counter}/${MAX_STALLS})...`,
              );
              continue;
            } else if (stall_counter < MAX_STALLS) {
              console.warn(
                `[aiExecutor] Route ${route} [model: ${modelName}] hit non-fatal error (${status}). Dodging deeper into Matrix (Stall: ${stall_counter}/${MAX_STALLS})...`,
              );
              continue;
            } else {
              // Hit MAX_STALLS or unexpected error: loop will terminate and trigger lane collapse check
              continue;
            }
          }
        }
      }
```

**Replace with:**

```javascript
                exhaustedLedger.add(bucketKey);
                if (coordinate.trackId && coordinate.carFamily) markBucketHardExhausted(coordinate.trackId, coordinate.carFamily);
                if (coordinate.id) matrixTracker.markHardExhaustion(coordinate.id);
              }
              continue;
            }

            // --- FSM S3: Centralized Error Classifier ---
            const safeCoord = (typeof coordinate !== "undefined" && coordinate) ? coordinate : null;
            const fault = fsmAnalyzeFault(e, safeCoord, exhaustedLedger, envelope);
            
            // If the FSM mandates Payload Decomposition, bubble up with original error message intact!
            // We append a custom prefix so the outer wrapper triggers the binary split without masking the 413.
            if (fault.nextState === 'S5_PAYLOAD_DECOMPOSE') {
               console.warn(`[FSM] S5 requested. Bubbling up payload error to batch processor.`);
               e.message = `ERR_RETRY_${route} | ERR_PAYLOAD_SIZE | ${e.message}`;
               throw e;
            }
            if (fault.nextState === 'S10_TERMINAL_FAIL') {
               e.message = `ERR_FATAL_UNPROCESSABLE | ${e.message}`;
               throw e;
            }
            
            // Otherwise, S4_PIVOT (Transient error): Continue matrix traversal
            if (stall_counter < MAX_STALLS) {
              modelFallbackIndex++;
              keyIndex = 0;
              console.warn(`[aiExecutor] Route ${route} [model: ${modelName}] FSM=${fault.nextState} output=${fault.output}. Dodging deeper into Matrix (Stall: ${stall_counter}/${MAX_STALLS})...`);
              continue; // Pivot
            } else {
              continue; // Break stalls
            }
          }
        }
      }
```

### Task 6d: Fix Real-Time Forward Progress (Inside Child Queue Execution)

**File:** `c:\dev\resumay-task-outlook\server\aiExecutor.js`

To prevent dead-code resets, we must reset the parent's `retryCount` *during* child execution (S5 and S6), not after the parent finishes.

**Find this exact code** (inside the outer `executeAiRequest` wrapper, `runWithChildQueue` for S5 payload decomposition, approx line 2948):

```javascript
              const runWithChildQueue = async (targetEnv) => {
                const childQueue = backendDistributor.createChildQueue();
                childQueue.start();
                try {
                  return await childQueue.enqueue(targetEnv);
                } finally {
                  childQueue.stop();
                }
              };
```

**Replace with:**

```javascript
              const runWithChildQueue = async (targetEnv) => {
                const childQueue = backendDistributor.createChildQueue();
                childQueue.start();
                try {
                  const res = await childQueue.enqueue(targetEnv);
                  // FSM Forward Progress: If a child fragment succeeds, update the parent task's state.
                  // This ensures if a later child crashes, the parent isn't killed by the distributor.
                  if (res && (res.status === "SUCCESS" || res.status === "EXHAUSTED_DELEGATE")) {
                    console.log(`[FSM] 📈 Child payload split succeeded. Forward progress logged on parent ${envelope.id}.`);
                    envelope.retryCount = 0;
                    envelope._previousWorkload = envelope._previousWorkload ? envelope._previousWorkload - 1 : -1;
                  }
                  return res;
                } finally {
                  childQueue.stop();
                }
              };
```

---

## Task 7: Wire S7 Cooldown Timer into EvaluateCycle

### Task 7a: Create `getShortestCoolingTimer`

**File to modify:** `c:\dev\resumay-task-outlook\server\modelRegistry.js`

**Action:** Insert a new exported function immediately AFTER `clearExhaustedBuckets` (ends ~line 114).

**Find this exact boundary:**

```javascript
export function clearExhaustedBuckets() {
    exhaustedBuckets.clear();
}

export function markModelExhausted(modelName) {
```

**Insert the following code between those two functions:**

```javascript

/**
 * Returns shortest remaining cooling time (in ms) across all temporarily
 * exhausted buckets. Used by S7_YIELD_TIME to calculate sleep duration.
 */
export function getShortestCoolingTimer() {
    const now = Date.now();
    let shortest = Infinity;
    for (const [key, expiry] of exhaustedBuckets.entries()) {
        if (expiry === 0) continue; // DEAD buckets don't cool
        if (now >= expiry) {
            exhaustedBuckets.delete(key);
            console.log(`[Matrix/Registry] 🔄 Bucket ${key} cooldown expired.`);
            continue;
        }
        const remaining = expiry - now;
        if (remaining < shortest) shortest = remaining;
    }
    return shortest === Infinity ? 0 : shortest;
}

```

### Task 7b: Expose it to the Shared Distributor

**File to modify:** `c:\dev\resumay-task-outlook\server\baseDistributor.js` (Note: `server/baseDistributor.js`, not `src/services/BaseDistributor.ts`)

**Action:** Add the import and expose it to `globalThis`. Put this at the very top of the file, after any existing imports.

```javascript
import { getShortestCoolingTimer } from './modelRegistry.js';
globalThis.getShortestCoolingTimer = getShortestCoolingTimer;
```

### Task 7c: Flush `pausedQueue` inside `evaluateCycle`

**File to modify:** `c:\dev\resumay-task-outlook\src\services\BaseDistributor.ts`

**Find this exact code** (lines 112–124):

```typescript
    public evaluateCycle() {
        const now = Date.now();
        if (now - this.cycleStartTime >= this.dutyCycleInterval) {
            this.cycleStartTime = now;
            if (this.inbox.length > 0) {
                this.latch = [...this.latch, ...this.inbox];
                this.inbox = [];
                this.onQueueModified();
                this.executeBatch(this.latch);
                this.latch = [];
            }
        }
    }
```

**Replace with:**

```typescript
    public evaluateCycle() {
        const now = Date.now();
        if (now - this.cycleStartTime >= this.dutyCycleInterval) {
            this.cycleStartTime = now;

            // FSM S7→S1: Check pausedQueue for tasks that have cooled down.
            if (this.pausedQueue.length > 0) {
                let shouldFlush = false;
                try {
                    if (typeof (globalThis as any).getShortestCoolingTimer === 'function') {
                        shouldFlush = ((globalThis as any).getShortestCoolingTimer() === 0);
                    } else {
                        const oldest = this.pausedQueue.reduce((m, e) => Math.min(m, e.timestamp || now), now);
                        shouldFlush = (now - oldest) >= (this.dutyCycleInterval * 2);
                    }
                } catch (_) {
                    shouldFlush = true; // Fallback: just flush
                }

                if (shouldFlush) {
                    console.log(`[FSM] S7→S1: Flushing ${this.pausedQueue.length} cooled tasks from pausedQueue back to inbox.`);
                    this.inbox.push(...this.pausedQueue);
                    this.pausedQueue = [];
                    this.onQueueModified();
                }
            }

            if (this.inbox.length > 0) {
                this.latch = [...this.latch, ...this.inbox];
                this.inbox = [];
                this.onQueueModified();
                this.executeBatch(this.latch);
                this.latch = [];
            }
        }
    }
```

---

## Task 8: Preserve Stack Traces in Outer Failover

**File:** `c:\dev\resumay-task-outlook\server\aiExecutor.js`

In the outer wrapper `executeAiRequest`, when quota limits are hit, the original error is masked by a generic string. We need to preserve the original error object (which contains the status code and stack trace) while prefixing the message so the Distributor still triggers the S7 cooldown.

**Find this exact code** (approx lines 3267-3271):

```javascript
          if (encounteredQuotaError) {
            throw new Error("429_QUOTA_EXHAUSTED_ALL_ROUTES: Task failed due to severe quota limits across all available models. Triggering upstream requeue.");
          }
```

**Replace with:**

```javascript
          if (encounteredQuotaError) {
            if (lastError) {
                lastError.message = "429_QUOTA_EXHAUSTED_ALL_ROUTES: " + lastError.message;
                throw lastError;
            }
            throw new Error("429_QUOTA_EXHAUSTED_ALL_ROUTES: Task failed due to severe quota limits across all available models. Triggering upstream requeue.");
          }
```

**Find this exact code** (approx lines 3329-3332):

```javascript
  if (encounteredQuotaError) {
    throw new Error("429_QUOTA_EXHAUSTED_ALL_ROUTES: Task failed due to severe quota limits across all available models. Triggering upstream requeue.");
  }
```

**Replace with:**

```javascript
  if (encounteredQuotaError) {
    if (lastError) {
        lastError.message = "429_QUOTA_EXHAUSTED_ALL_ROUTES: " + lastError.message;
        throw lastError;
    }
    throw new Error("429_QUOTA_EXHAUSTED_ALL_ROUTES: Task failed due to severe quota limits across all available models. Triggering upstream requeue.");
  }
```
