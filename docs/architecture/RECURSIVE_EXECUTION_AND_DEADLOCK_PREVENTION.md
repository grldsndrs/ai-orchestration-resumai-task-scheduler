# Recursive Execution & Queue Deadlock Prevention Blueprint

## Overview
This document outlines the architectural blueprint and concrete action plans for resolving asynchronous queue deadlocks and preventing resource exhaustion (infinite loops) during deep recursive AI tasks. It addresses two primary mechanical failures within the Unified Matrix Architecture:
1. **Asynchronous Queue Deadlocks:** The singleton `BackendDistributor` deadlocks when parent tasks await recursive subtasks within the same blocking batch loop, corrupting state and breaking the 30-second clock cycle.
2. **Resource Exhaustion (Silent Exhaustion):** Recursive AI decomposition tasks ("Deep Thought") implicitly inherit the exact same high-resource capability vector and reasoning intent as their parent. This infinite high-tier recursion wastes compute and triggers resource exhaustion limits ("Lorentz Force").

---

## 1. Hierarchical Queueing Model (Shadow State & Bubbling)

To prevent deadlocks without violating the 30-second API rate limit or corrupting the physical state file, the `BackendDistributor` implements a hierarchical queueing model.

### 1.1 Action Plan: Revert `executeBatch` to a Sequential Loop
**File:** `server/backendDistributor.js`
- Ensure the `executeBatch(batch)` method processes tasks using a strict, blocking `for (let i = 0; i < batch.length; i++)` loop.
- It **MUST** `await executeAiRequest(...)` before advancing to the next task in the batch. Concurrent arrays (`forEach`) are strictly forbidden to ensure queue integrity at each hierarchical level.

### 1.2 Action Plan: Implement the Shadow State & Bubbling Architecture
**File:** `server/backendDistributor.js`
- **Constructor Update:** Modify to accept a callback and initial state, flagging `isRoot`.
  ```javascript
  constructor(stateCallback = null, localState = null) {
    super();
    this.isProcessing = false;
    this.batchExecutionPromise = null;
    this.batchExecutionResolve = null;
    this.isRoot = !stateCallback;
    this.stateCallback = stateCallback;
    this.localState = localState;
  }
  ```
- **State Accessor Methods:** Route state transparently.
  ```javascript
  getState() {
    return this.isRoot ? DistributorStateService.readState() : (this.localState || {});
  }
  
  updateState(newState) {
    this.localState = newState;
    if (this.isRoot) {
      DistributorStateService.writeState(newState);
    } else if (this.stateCallback) {
      this.stateCallback(newState); // Bubble up to parent
    }
  }
  ```
- **Replace Hardcoded Calls:** Replace all instances of `DistributorStateService.readState()` and `writeState(...)` with `this.getState()` and `this.updateState(...)` across `synchronizeClock` and `executeBatch`.
- **Child Queue Factory:** Safe method to spawn ephemeral child queues.
  ```javascript
  createChildQueue() {
    return new BackendDistributor((bubbledState) => {
      this.updateState(bubbledState);
    }, JSON.parse(JSON.stringify(this.getState())));
  }
  ```

### 1.3 Action Plan: Refactor Subtasks to Use Child Instances
**File:** `server/aiExecutor.js`
Whenever a parent task executes a recursive subtask (e.g., inside `runLocalPrompt`, `decompEnv`, `subEnv`, `env1`, `env2`, `assemblyEnv`), it must spin up a child queue:
```javascript
// 1. Instantiate the child queue (inheriting state & linking the bubble callback)
const childQueue = backendDistributor.createChildQueue();
// 2. Start the child clock (syncs to the master epoch)
childQueue.start();
try {
  // 3. Execute the subtask
  const res = await childQueue.enqueue(subEnv, agentTools);
} finally {
  // 4. Cleanup the child instance to prevent interval memory leaks
  childQueue.stop();
}
```
*Note: For payload binary splits (env1/env2), wrap execution in a reusable `runWithChildQueue(targetEnv)` helper that manages this lifecycle.*

---

## 2. Cognitive Step-Down Sequence

To guarantee finite recursion and prevent wasted compute during task decomposition, the system implements a dual-tier "Cognitive Step-Down" sequence.

### 2.1 Action Plan: Inject the Dual Step-Down Logic
**File:** `server/aiExecutor.js`
At the top of the decomposition blocks, inject a helper function that explicitly degrades both properties:
- **Routing (`capabilityVector.minReasoningLevel`):** `HIGH` -> `FAST` -> `EFFICIENT` -> `EFFICIENT`
- **Execution Intent (`reasoningRequirement`):** `DEEP` -> `BALANCED` -> `MINIMAL` -> `NONE` -> `NONE`

```javascript
/**
 * Cognitive Step-Down mapping for the Unified Matrix & Provisioning Strategy.
 * Downgrades both the coordinate routing tier and the model reasoning effort.
 */
function getCognitiveStepDown(parentEnv) {
  // 1. Step Down Routing (CapabilityVector)
  let currentVector = parentEnv.capabilityVector?.minReasoningLevel;
  if (!currentVector || currentVector === 'LOW') currentVector = 'FAST';
  let nextVector = 'EFFICIENT';
  if (currentVector === 'HIGH') nextVector = 'FAST';
  else if (currentVector === 'FAST') nextVector = 'EFFICIENT';

  // 2. Step Down Execution Intent (reasoningRequirement)
  let currentIntent = parentEnv.reasoningRequirement || 'BALANCED';
  let nextIntent = 'NONE';
  if (currentIntent === 'DEEP') nextIntent = 'BALANCED';
  else if (currentIntent === 'BALANCED') nextIntent = 'MINIMAL';
  else if (currentIntent === 'MINIMAL') nextIntent = 'NONE';

  console.log(`[aiExecutor] 📉 Cognitive Step-Down applied (Task: ${parentEnv?.id || parentEnv?.type || 'anonymous'}): Routing [${currentVector} -> ${nextVector}], Reasoning Intent [${currentIntent} -> ${nextIntent}]`);

  return {
    capabilityVector: {
      ...(parentEnv.capabilityVector || {}),
      minReasoningLevel: nextVector
    },
    reasoningRequirement: nextIntent
  };
}
```

### 2.2 Action Plan: Apply Step-Down to DeepThought Subtasks
**File:** `server/aiExecutor.js`
When constructing child envelopes in the DeepThoughtEngine (`decompEnv`, `subEnv`, `runLocalPrompt`), invoke the step-down helper and apply the downgraded properties:
```javascript
const stepDown = getCognitiveStepDown(envelope);
const subEnv = {
  // ...
  capabilityVector: stepDown.capabilityVector,
  reasoningRequirement: stepDown.reasoningRequirement,
};
```

### 2.3 Payload Binary Split Exemption
The binary split mechanism (`env1`, `env2`) exists precisely to handle payload-size capacity constraints without sacrificing the requested intelligence level. 
- Auto-downgrading during a payload split defeats the purpose of chunking it for high-tier models.
- **Rule:** Payload binary slices **bypass** the step-down logic and safely inherit the exact `capabilityVector` and `reasoningRequirement` of their parent envelope. (Explicit step-down injections removed for these splits).

### 2.4 Action Plan: Enforce the Assembly Ascend Lock
**File:** `server/aiExecutor.js`
The final synthesis or assembly stage (`assemblyEnv`, `synthesizeResults`) must synthesize the fractured artifacts back into a cohesive response matching the original constraints.
- **Rule:** The assembly task bypasses the step-down sequence completely and inherits the parent's original tier.
```javascript
const assemblyEnv = {
  id: `${envelope.id}-assembly`,
  type: "D",
  capabilityVector: envelope.capabilityVector,       // Locks back to original
  reasoningRequirement: envelope.reasoningRequirement, // Locks back to original
  payload: `Assemble these sub-task results into a cohesive final response matching the original deep reasoning intent:\n\n${JSON.stringify(results.map((r) => r.result?.text || r.result))}`,
};
```
In `synthesizeResults`, explicit flags must be passed to ensure the final synthesis ascends back to the original parent routing and reasoning tier.
