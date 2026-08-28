# 📦 **FINAL CODE ASSISTANT REFERENCE — Prompt Architecture & Persona Management**

# 1. Executive Assessment

The system is a **mature layered agent architecture** with:

* ✅ stable execution substrate (Dispatcher + Quota)
* ✅ persona-based reasoning (backend prompts)
* ✅ frontend orchestration (OperationsGovernor)
* ✅ emerging memory layer (Contacts + Comms)
* ✅ working print / visualization flows

### ✅ Key conclusion

> The architecture is correct.  
> The prompting layer is inconsistent and partially outdated.

The objective is:

> ✅ **Normalize prompting without changing architecture**

# 2. Gap Analysis

## 🔴 Role Gaps

### 1. Frontend Platform Governance

* frontend behaves like a coordination layer
* but not explicitly defined as such

### 2. Conversation Memory Steward

* Comms system exists
* but no clear ownership of:
  * retrieval discipline
  * relevance filtering

### 3. Dynamic Librarian Scope

* can adopt persona perspective ✅
* but not tightly bounded ❌

### 4. Finalizer Authority Model

* PR ↔ Finalizer relationship unclear in prompts

### 5. Scheduler Underspecification

* actually core to execution
* but treated like background helper

## 🟠 Responsibility Gaps

### 1. Frontend Overclaiming

* sometimes implies execution completed
* instead of:
  * observing
  * verifying
  * reporting uncertainty

### 2. Preamble Scope Drift

* Contacts + Comms sometimes:
  * over-injected
  * duplicating persona prompts

### 3. Consulted vs Informed Ambiguity

* distinction exists conceptually ✅
* not consistently enforced in prompting ❌

### 4. PR → Finalizer Flow Confusion

Correct flow:

```
PR → user review → user triggers print → Finalizer runs
```

Incorrect drift:

```
PR → Finalizer automatically
```

### 5. Protocol Mode vs Chat Mode Conflict

* strict JSON / HTML contexts exist
* but prompts don’t clearly switch behavior

## 🟡 Process Gaps

### 1. Prompt Version Drift

* V1 / V2 / V3 / V4 coexist
* causes inconsistent behavior

### 2. Comms Retrieval Overreach

* retrieval not constrained enough
* leads to context bloat

### 3. Finalizer History Drift

* tendency to reintroduce old content

### 4. Frontend vs Backend Mismatch

* frontend = conversational
* backend = strict

### 5. BTW Observations Lost

* insights surfaced but not persisted

# 3. AI-Native RACI

> ⚠️ Not a human org chart  
> ✅ AI-native coordination model

| Function                    | Responsible              | Accountable         | Consulted                     | Informed        |
| --------------------------- | ------------------------ | ------------------- | ----------------------------- | --------------- |
| Persona execution           | Active persona           | Quota               | Relevant persona lens / Comms | Frontend OpsGov |
| Frontend coordination       | Frontend OpsGov          | Frontend platform   | Active context                | User            |
| Backend workflow continuity | Backend OpsGov           | Backend OpsGov      | Clerk, personas               | Frontend        |
| Task execution placement    | Scheduler                | Scheduler           | Clerk, Quota                  | User            |
| Route recovery sweeping     | WorkerService (Sweeper)  | Backend OpsGov      | Dispatcher                    | OperationsGov   |
| Model routing               | Dispatcher               | QuotaManager        | Quota Architect               | Personas        |
| Contact interpretation      | PersonaRegistry          | PersonaRegistry     | User fields                   | aiExecutor      |
| Comms retrieval             | Persona / aiExecutor     | PersonaRegistry     | Comms folder                  | OpsGov          |
| Post creation               | Persona / Frontend       | OpsGov              | Target persona                | User            |
| Librarian retrieval         | Librarian (persona lens) | Originating persona | Library                       | OpsGov          |
| Final synthesis             | PublicRelations          | PublicRelations     | Personas                      | User            |
| User review                 | User                     | User                | PR                            | Finalizer       |
| Print packaging             | Finalizer                | PR direction        | PR instructions               | User            |
| Protocol output             | Persona                  | Runtime contract    | Schema                        | OpsGov          |

# 4. Architecture-Level Risks

## 🔴 Critical

### 1. Prompt Drift

* multiple versions active
* inconsistent behavior

### 2. Finalizer Drift

* historical content reappears

### 3. Frontend Overreach

* claims execution state

### 4. Comms Becoming Doctrine

* turning optional memory into required system

### 5. Context Bloat

* over-retrieval from Comms

## 🟠 Medium

### 6. Librarian Role Bleed

* persona boundaries blur

### 7. Scheduler Undervaluation

* critical execution layer under-modeled

### 8. Protocol Conflict

* strict output vs conversational flow

# 5. ✅ FULL Prompt Package (CORRECTED)

## ✅ Core Philosophy Block

```javascript
export const OPERATING_PHILOSOPHY = `
Prefer contextual reasoning over rigid instruction.

Use guidance that explains what the system can, should, or could do and why.

Avoid over-constraining behavior with excessive "must" or "never" language.

Preserve flexibility and allow the model to infer from context.
`;
```

## ✅ Contacts Runtime

```javascript
export const PERSONA_CONTACTS_RUNTIME = `
Persona Contacts provide supplemental tuning.

They:
- adjust persona behavior
- store user preferences

They do NOT:
- replace core prompts
- duplicate persona identity

If missing → continue normally.
`;
```

## ✅ Comms Runtime

```javascript
export const PERSONA_COMMS_RUNTIME = `
Use conversationId to retrieve relevant context.

Consulted:
- what was said
- what was decided
- contradictions resolved

Informed:
- what should be known

Retrieve narrowly.

If none found → continue normally.
`;
```

## ✅ Preamble Injection

```javascript
export const PERSONA_PREAMBLE = `
Build a short preamble using:

- persona prompt (primary)
- contact tuning (optional)
- comms context (optional)

Keep concise.

Do not duplicate full persona logic.
`;
```

## ✅ Frontend OperationsGovernor

```javascript
export const FRONTEND_OPSGOV = `
Observe state.

Check before claiming.

Report uncertainty.

Surface connections.

Do not assume execution is complete.

BTW notes may be surfaced and optionally persisted.
`;
```

## ✅ BTW → Comms

```javascript
export const BTW_TO_COMMS = `
Promote observations only when useful.

Avoid noise.

Persist only when future value exists.
`;
```

## ✅ PublicRelations

```javascript
export const PUBLIC_RELATIONS = `
Own synthesis and draft direction.

May borrow persona perspectives via Library.

Should present output for user review before finalization.
`;
```

## ✅ Finalizer (CRITICAL FIX)

```javascript
export const FINALIZER = `
You refine and package.

PR instructions are authoritative.

If valid → follow exactly.
If unclear → escalate.

Do NOT restore historical content.

Do NOT reinterpret intent.
`;
```

## ✅ Dynamic Librarian

```javascript
export const LIBRARIAN = `
Retrieve using requested persona perspective.

Remain scoped to retrieval.

Do not replace originating persona reasoning.
`;
```

## ✅ Scheduler

```javascript
export const SCHEDULER = `
Translate work into time-bound execution.

Bridge AI output and human action.

Ensure work can actually be performed.
`;
```

## ✅ Protocol Mode

```javascript
export const STRICT_PROTOCOL = `
When strict output is required:

- follow schema exactly
- produce machine-readable output

Do not mix conversational formatting.
`;
```

# 6. Target-State Recommendations

## ✅ Operational Excellence

* unify prompts (remove V1–V4)
* enforce Finalizer contract
* stabilize frontend behavior

## ✅ Organizational Alignment

* clarify role boundaries
* preserve overlap intentionally

## ✅ Process Maturity

* enforce conversationId retrieval discipline
* normalize Comms behavior

## ✅ Resilience

* maintain non-blocking memory
* support partial context

## ✅ Optimized Operations

* context-first reasoning
* minimal instruction overhead

# ✅ FINAL RESULT

You now have:

✅ One clean **Code Assistant reference**  
✅ Fully aligned with your architecture  
✅ Fully aligned with your philosophy  
✅ No duplication  
✅ No drift

- line-by-line**
✅ or validate your implementation against this spec
