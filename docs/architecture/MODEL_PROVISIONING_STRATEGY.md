# Model Provisioning Strategy & End-to-End Lifecycle Architecture

This document defines the complete lifecycle of artificial intelligence models across the repository: **where models originate**, **how they are dynamically profiled and categorized**, and **the exact runtime path they travel to be executed across multi-provider execution planes**.

---

## 1. High-Level Architecture & Lifecycle Overview

```
 ┌─────────────────────────────────────────────────────────────────────────────────┐
 │                   1. DYNAMIC DISCOVERY & CAPABILITY PROFILING                   │
 │                                                                                 │
 │   Google Gemini Developer API           Azure AI Foundry / Cognitive Services   │
 │   (ai.models.list())                    (ARM Catalog / Deployment REST API)     │
 │           │                                            │                        │
 │   scripts/list-models.js                scripts/Azure_foundry_provisioner.js    │
 └───────────┬────────────────────────────────────────────┬────────────────────────┘
             │                                            │
             ▼                                            ▼
 ┌─────────────────────────────────────────────────────────────────────────────────┐
 │                 2. SINGLE SOURCE OF TRUTH (UNIFIED INVENTORY)                   │
 │                                                                                 │
 │                           server/modelInventory.json                            │
 │          - Deployed & verified models only (Zero speculative hardcoding)        │
 │          - Multi-tag capability matrix: [TEXT, EMBED, REASONING, TOOLS, etc.]  │
 │          - Normalized thinking & reasoning configurations per model             │
 │          - Exact context bounds, cost tiers, and latency tiers                  │
 └───────────────────────────────────┬─────────────────────────────────────────────┘
                                     │
                                     ▼
 ┌─────────────────────────────────────────────────────────────────────────────────┐
 │                3. PREDICATE-BASED CAPABILITY REGISTRY & FAILOVER                │
 │                                                                                 │
 │                            server/modelRegistry.js                              │
 │   Dynamic Capability Predicates:                                                │
 │   ├── High-Capacity Reasoning  (Context >= 1M, Reasoning Capable, Tool Support) │
 │   ├── Fast Interactive / Chat  (Low Latency, Versatile Text/Multimodal)         │
 │   ├── Lightweight Extraction   (Ultra-Low Cost, Minimal/No Thinking Required)   │
 │   ├── Semantic Embedding       (Vector Embedding Generation)                    │
 │   └── Multi-Phase Permutations (stable → preview → latest → cross-provider)     │
 └───────────────────────────────────┬─────────────────────────────────────────────┘
                                     │
                                     ▼
 ┌─────────────────────────────────────────────────────────────────────────────────┐
 │             4. INTENT-DRIVEN DISPATCH ARBITRATION & QUOTA GATING                │
 │                                                                                 │
 │                            server/dispatcher.js                                 │
 │   SLA & Route Matching:                                                         │
 │   ├── Route A: Pro High-Fidelity (Large Context, Deep Reasoning, RPD: 50)       │
 │   ├── Route B: Fast Throughput   (1M Context, Balanced/Dynamic, RPD: 1500)      │
 │   ├── Route C: Foundry / GPT     (128k Context, Cross-Provider Fallback)        │
 │   ├── Route D: Fast Lite Extract (Low Cost, Minimal Reasoning, RPD: 1500)       │
 │   ├── Route E: Targeted Fast     (Dynamic Thinking Control Axis)                │
 │   └── Route M: Manual Delegation (Human UI Resolver via Taskpane)               │
 └───────────────────────────────────┬─────────────────────────────────────────────┘
                                     │
                                     ▼
 ┌─────────────────────────────────────────────────────────────────────────────────┐
 │              5. NORMALIZED RUNTIME INVOCATION & EXECUTION LAYER                 │
 │                                                                                 │
 │                            server/aiExecutor.js                                 │
 │   Reasoning Normalization & Multi-Provider SDK Adapters:                        │
 │   ├── Google Path: @google/genai SDK (GEMINI_API_KEY rotation)                  │
 │   │   - Maps Intent -> thinkingConfig: { thinkingLevel: "none"|"medium"|"high" }│
 │   └── Azure Path:  Direct OpenAI/Foundry REST API (AZURE_OPENAI_KEY)            │
 │       - Maps Intent -> reasoning_effort: "none"|"minimal"|"medium"|"high"       │
 │   ├── Thought Token Accounting (Gemini usageMetadata vs Foundry details)        │
 │   └── Adaptive Circuit Breakers (Dynamic 429/503 Cooldown & RPD Gating)         │
 └─────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Where Models Originate (Discovery & Capability Profiling)

Models enter the repository ecosystem strictly through automated, live provisioning and discovery pipelines. **Manual or speculative hardcoding of undeployed placeholder models into the active inventory is strictly forbidden.**

### A. Google Ecosystem (Gemini Models)
* **Source**: Direct query to Google Generative AI Developer API (`@google/genai` SDK).
* **Script**: `scripts/list-models.js`
* **Discovery Flow**:
  1. Invokes `ai.models.list()` against the live Gemini platform.
  2. Inspects real-time model definitions, filtering for generative models (`gemini-*`, `gemma-*`) and embedding models (`text-embedding-*`).
  3. Dynamically detects capabilities and supported parameters from API metadata:
     - `supportsGenerateContent`: Text and multimodal generation.
     - `supportsEmbeddings`: Vector embedding generation.
     - `supportsThinkingLevel`: Native reasoning / thinking budget configuration.
     - `supportedThinkingLevels`: Extract list of supported levels (`none`, `minimal`, `low`, `medium`, `high`).
     - `inputTokenLimit` & `outputTokenLimit`: Context bounds (e.g. 2,000,000 / 1,000,000 / 128,000 tokens).
  4. Merges newly discovered models into `server/modelInventory.json` while **explicitly preserving** non-Google deployments.

### B. Microsoft Ecosystem (Azure AI Foundry / OpenAI / Anthropic / xAI Deployments)
* **Source**: Azure Cognitive Services Model Catalog & Regional Account Deployments.
* **Script**: `scripts/Azure_foundry_provisioner.js`
* **Discovery & Provisioning Flow**:
  1. **Candidate Seed List (`DEPLOYMENTS`)**: Defines candidate deployment targets used as initial provisioning blueprints.
  2. **Live Catalog Discovery (`--discover`)**: Queries Azure Resource Manager (`az cognitiveservices account list-models` or regional REST APIs) to discover currently deployable models and SKUs in the active Azure region.
  3. **Capacity Check & Deployment**: Checks regional quota, creates or validates deployment instances via Azure ARM REST endpoints, and executes live smoke tests to verify responsiveness.
  4. **Inventory Sync (`--update-inventory`)**: Upon successful deployment verification, updates `server/modelInventory.json` with standardized metadata (`family: 'GPT' | 'CLAUDE' | 'GROK'`, capabilities, deployment names, supported reasoning efforts, and context limits).

---

## 3. How Models Relate to Each Other (Multi-Dimensional Taxonomy & Decoupled Reasoning)

### A. Core Architectural Paradigm Shift
Traditional static architectures suffer from two core failure modes:
1. **Rigid Single-Bucket Classification**: Partitioning models into mutually exclusive static buckets (`PRO`, `FLASH`, `LITE`) fails because modern foundation models are multi-capable and operate across multiple tiers depending on configuration.
2. **Conflation of Model Identity with Reasoning Mode**: "Thinking" or "Reasoning" is not an intrinsic, monolithic model type. It is an **independent, configurable runtime control axis** (`thinking_level` in Gemini; `reasoning_effort` in Azure Foundry).

### B. Comparative Specification: Gemini vs. Foundry Reasoning

| Dimension | Google Gemini Architecture (`@google/genai`) | Microsoft AI Foundry / Azure OpenAI (REST / SDK) |
|---|---|---|
| **Control Parameter** | `config.thinkingConfig.thinkingLevel` (or legacy `thinkingBudget`) | `reasoning_effort` / `max_completion_tokens` |
| **Supported Levels** | `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"` | `"none"`, `"minimal"`, `"low"`, `"medium"`, `"high"`, `"xhigh"` |
| **Default Behavior** | Dynamic / Medium default for versatile models; minimal for extraction. | Model-dependent (e.g. `none` for hybrid/non-reasoning; `medium` for reasoning-first). |
| **Tool / Function Calling** | Supported across thinking levels; thoughts emitted prior to tool calls. | Supported across reasoning levels; thinking tokens billed within `max_completion_tokens`. |
| **Thought Inspection** | `thinking_summaries: "auto" \| "none"` / `candidates[0].groundingMetadata` / thought parts. | `reasoning_content` (Azure extension) / `completion_tokens_details.reasoning_tokens`. |
| **Token Accounting** | `usageMetadata.totalThoughtTokens` separated from candidate tokens. | `usage.completion_tokens_details.reasoning_tokens` separated from output tokens. |

### C. Single Source of Truth (`server/modelInventory.json`)
The inventory maintains a flat, multi-dimensional catalog declaring the full capability profile of each deployed model:

```json
{
  "lastSynced": "2026-08-10T18:00:00.000Z",
  "models": [
    {
      "id": "gemini-2.5-flash",
      "displayName": "Gemini 2.5 Flash",
      "provider": "GOOGLE",
      "family": "GEMINI",
      "status": "ACTIVE",
      "capabilities": ["TEXT_GENERATION", "MULTIMODAL", "FUNCTION_CALLING", "REASONING"],
      "supportedThinkingLevels": ["none", "minimal", "low", "medium", "high"],
      "defaultThinkingLevel": "medium",
      "contextWindow": {
        "inputTokens": 1048576,
        "outputTokens": 65536
      },
      "costTier": "STANDARD",
      "latencyTier": "LOW"
    },
    {
      "id": "gpt-4o",
      "displayName": "Azure GPT-4o Deployment",
      "provider": "AZURE_FOUNDRY",
      "family": "GPT",
      "deploymentName": "gpt-4o",
      "status": "ACTIVE",
      "capabilities": ["TEXT_GENERATION", "MULTIMODAL", "FUNCTION_CALLING", "REASONING"],
      "supportedReasoningEfforts": ["none", "low", "medium", "high"],
      "defaultReasoningEffort": "none",
      "contextWindow": {
        "inputTokens": 128000,
        "outputTokens": 16384
      },
      "costTier": "STANDARD",
      "latencyTier": "MEDIUM"
    },
    {
      "id": "text-embedding-004",
      "displayName": "Text Embedding 004",
      "provider": "GOOGLE",
      "family": "GEMINI",
      "status": "ACTIVE",
      "capabilities": ["EMBEDDING"],
      "supportedThinkingLevels": [],
      "contextWindow": {
        "inputTokens": 2048,
        "outputTokens": 0
      },
      "costTier": "LITE",
      "latencyTier": "ULTRA_LOW"
    }
  ]
}
```

### D. Predicate-Based Model Registry (`server/modelRegistry.js`)
Instead of rigid array lookups, `modelRegistry.js` resolves models through capability predicates matched against the live inventory:

* **PRO / DEEP_REASONING**: Requires `REASONING`, `inputTokens >= 1,000,000`, `FUNCTION_CALLING`.
* **FLASH / FAST_INTERACTIVE**: Requires `TEXT_GENERATION`, `latencyTier in ['LOW', 'ULTRA_LOW']`.
* **LITE / EXTRACTION**: Requires `TEXT_GENERATION`, `costTier == 'LITE'`.
* **EMBEDDING**: Requires `EMBEDDING`.
* **Permutation Hierarchy**: Resolves across `stable` → `preview` → `latest` → `cross-provider fallback`. If primary Google Gemini quotas are exhausted, the registry seamlessly selects an Azure Foundry model meeting identical capability predicates.

---

## 4. Where Models Go to Get Called (Runtime Invocation Flow)

```
[Client Action / Ingestion Pipeline]
               │
               ▼
[src/services/Distributor.ts] ──── (Enqueues task into 30s Digital Circuit Clock latch)
               │
               ▼ HTTP POST /api/process
[server/index.js]
               │
               ▼
[server/aiExecutor.js: executeAiRequest()]
               │
               ├──► [server/dispatcher.js: dispatch()] ──► Selects Route (A/B/C/D/E/M)
               │                                           Evaluates SLA & Reasoning Intent
               │                                           Enforces RPM, TPM, RPD & 429 Cooldowns
               │
               ├──► [server/modelRegistry.js: resolveModelByCapability()] ──► Resolves exact Model ID
               │
               ▼
     ┌───────────────────┴───────────────────┐
     ▼                                       ▼
[Google Gemini Path]                  [Azure Foundry Path]
- Rotates GEMINI_API_KEY              - Uses AZURE_OPENAI_KEY & Endpoint
- Maps to thinkingConfig              - Maps to reasoning_effort
- GoogleGenAI SDK generateContent()   - REST /openai/v1/chat/completions
     │                                       │
     └───────────────────┬───────────────────┘
                         │
                         ▼
[Telemetry & Adaptive Accounting] ──► Updates Dispatcher state (RPM, TPM, RPD, Thought Tokens)
                         │
                         ▼
[Response returned to Client / Caller]
```

### Detailed Invocation Steps:

1. **Client Scheduling (`src/services/Distributor.ts`)**:
   - Client-side actions wrap payloads in a standardized `RequestEnvelope` declaring `taskType` and `reasoningRequirement` (`NONE`, `MINIMAL`, `BALANCED`, `DEEP`).
   - The `DigitalCircuitClock` (30s cycle) batches and latches requests to `POST /api/process`.

2. **Server Hand-off (`server/index.js` → `server/aiExecutor.js`)**:
   - The Express endpoint forwards the envelope to `executeAiRequest(envelope, agentTools)`.

3. **Route Arbitration & Quota Gating (`server/dispatcher.js`)**:
   - Matches envelope type and SLA constraints to active routes (Route A/B/C/D/E/M).
   - Enforces sliding-window constraints (RPM, TPM, RPD) and dynamically estimates token budgets including reasoning token overhead.

4. **Model Resolution (`server/modelRegistry.js`)**:
   - `resolveModelByCapability(criteria, phase, iteration)` selects the concrete model ID or deployment name from the verified inventory.

5. **Normalized Physical Execution (`server/aiExecutor.js`)**:
   - **Reasoning Parameter Translation Matrix**:

| Reasoning Intent | Google Gemini Parameter (`@google/genai`) | Azure Foundry Parameter (REST) |
|---|---|---|
| `NONE` | `thinkingConfig: { thinkingLevel: "none" }` | `reasoning_effort: "none"` |
| `MINIMAL` | `thinkingConfig: { thinkingLevel: "minimal" }` | `reasoning_effort: "minimal"` |
| `BALANCED` | `thinkingConfig: { thinkingLevel: "medium" }` | `reasoning_effort: "medium"` |
| `DEEP` | `thinkingConfig: { thinkingLevel: "high" }` | `reasoning_effort: "high"` |

   - **Gemini Invocations**: Rotates API keys, initializes `GoogleGenAI`, configures tools, thinking level, and thought summaries.
   - **Azure Invocations**: Dispatches to Azure OpenAI REST endpoint with `api-key` header, passing formatted chat completion payloads with `reasoning_effort`.

6. **Unified Telemetry & Adaptive Feedback**:
   - Ingests thought tokens from `usageMetadata.totalThoughtTokens` (Gemini) and `completion_tokens_details.reasoning_tokens` (Azure).
   - Feeds actual usage into Dispatcher sliding windows.
   - Triggers dynamic cooldowns upon 429/503 errors and pivots subsequent requests to alternate provider routes.

---

## 5. Summary Matrix: Task to Execution Mapping

| Task Type | Reasoning Intent | SLA / Constraints | Route | Primary Provider | Fallback Provider | Invocation Channel |
|---|---|---|---|---|---|---|
| `DEEP_REASONING` / `PLANNING` | `DEEP` | Context >= 1M, High Reasoning | **Route A** | Gemini 2.5 Pro (`high`) | Azure GPT-5/4o (`high`) | `@google/genai` SDK |
| `CHAT` / `ANALYSIS` | `BALANCED` | Balanced Latency, Multi-turn | **Route B** | Gemini 2.5 Flash (`medium`) | Azure GPT-4o (`medium`) | `@google/genai` SDK / Azure REST |
| `FOUNDRY_BACKUP` / `CROSS_EVAL` | `BALANCED` | Cross-Provider SLA | **Route C** | Azure GPT-4o | Azure Grok / Claude | Azure REST (`/chat/completions`) |
| `QUICK_ANALYSIS` / `TRIAGE` | `MINIMAL` / `NONE` | Low Latency, Deterministic JSON | **Route D** | Gemini 2.5 Flash-Lite (`minimal` or `none`) | Azure GPT-4o-mini (`none`) | `@google/genai` SDK |
| `TARGETED_FAST_REASONING` | `MINIMAL` / `BALANCED` | Fast Reasoning Loop | **Route E** | Gemini Flash (`minimal`) | Azure Phi-4-mini / Grok Fast | `@google/genai` SDK / Azure REST |
| `EMBEDDING` | `NONE` | Vector Embeddings | **Embedding Route** | `text-embedding-004` | Secondary Embedding | `@google/genai` (`embedContent`) |
| `DELEGATED_MANUAL` | N/A | Human in the Loop | **Route M** | Manual Taskpane UI | Operator Fallback | Outlook Roaming Settings |

---

## 6. Atomic Step-by-Step Implementation Plan

This section provides an actionable, atomic execution plan broken down into granular phases, specific file modifications, prerequisites, verification criteria, and fail-safes.

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                             ATOMIC IMPLEMENTATION PHASES                         │
│                                                                                  │
│  Phase 1: Schema & Inventory Normalization                                       │
│  ├── 1.1 Update scripts/list-models.js (Gemini capability & thinking detection)   │
│  ├── 1.2 Update scripts/Azure_foundry_provisioner.js (Foundry reasoning metadata)│
│  └── 1.3 Generate normalized server/modelInventory.json                          │
│                                                                                  │
│  Phase 2: Predicate-Based Registry Engine (server/modelRegistry.js)              │
│  ├── 2.1 Refactor getModelName() to resolveModelByCapability()                   │
│  ├── 2.2 Define capability predicate matcher functions                          │
│  └── 2.3 Implement multi-phase cross-provider fallback generator                 │
│                                                                                  │
│  Phase 3: Intent-Driven Dispatcher & Quota Accounting (server/dispatcher.js)     │
│  ├── 3.1 Introduce ReasoningIntent enum (NONE, MINIMAL, BALANCED, DEEP)         │
│  ├── 3.2 Update dispatch() route selection based on capability predicates        │
│  └── 3.3 Add reasoning token estimation to sliding-window TPM calculations       │
│                                                                                  │
│  Phase 4: Normalized Execution Layer (server/aiExecutor.js)                      │
│  ├── 4.1 Normalize reasoning parameter mapping (thinkingConfig vs reasoning_eff) │
│  ├── 4.2 Standardize thought token accounting & usage ingestion                  │
│  └── 4.3 Implement multi-provider failover recovery & error classification       │
│                                                                                  │
│  Phase 5: End-to-End Verification & Sanity Testing                               │
│  ├── 5.1 Unit test modelRegistry predicate resolution                            │
│  ├── 5.2 Test Gemini execution with thinking levels (none, minimal, high)        │
│  ├── 5.3 Test Azure Foundry execution with reasoning effort mapping              │
│  └── 5.4 Test simulated 429 failover from Route B to Route C                     │
└──────────────────────────────────────────────────────────────────────────────────┘
```

### Phase 1: Schema & Inventory Normalization
* **Goal**: Establish the multi-dimensional capability inventory without static single-bucket constraints.
* **Atomic Steps**:
  1. **Step 1.1 (`scripts/list-models.js`)**:
     - Update API model parser to extract `supportedThinkingLevels`, `defaultThinkingLevel`, `supportsGenerateContent`, `supportsEmbeddings`, `inputTokenLimit`, and `outputTokenLimit`.
     - Output models as a flat `models: []` array containing full capability tags (`TEXT_GENERATION`, `MULTIMODAL`, `FUNCTION_CALLING`, `REASONING`, `EMBEDDING`).
     - Ensure existing non-Google (Azure Foundry) entries are preserved during sync.
  2. **Step 1.2 (`scripts/Azure_foundry_provisioner.js`)**:
     - Update deployment sync to attach `supportedReasoningEfforts` (`["none", "minimal", "low", "medium", "high", "xhigh"]`), `defaultReasoningEffort`, `capabilities`, and context bounds.
     - Tag family as `GPT`, `CLAUDE`, or `GROK`.
  3. **Step 1.3 (`server/modelInventory.json`)**:
     - Execute discovery script to populate `server/modelInventory.json` with active, live models matching the new schema.
* **Verification Criteria**:
  - `modelInventory.json` contains valid JSON with a root `models` array.
  - Every entry contains explicit `capabilities` and reasoning/thinking properties.
  - Zero hardcoded placeholder models.

### Phase 2: Predicate-Based Registry Engine (`server/modelRegistry.js`)
* **Goal**: Replace rigid single-bucket lookups (`PRO: [...]`, `FLASH: [...]`) with predicate query functions.
* **Atomic Steps**:
  1. **Step 2.1**: Implement `resolveModelByCapability(criteria, phase, iteration)`:
     - `criteria.requiredCapabilities`: Array of capability flags (e.g. `["TEXT_GENERATION", "REASONING"]`).
     - `criteria.minInputTokens`: Minimum input token context window (e.g. `1000000` for Pro).
     - `criteria.maxCostTier`: Filter by cost constraints (`LITE`, `STANDARD`, `PREMIUM`).
     - `criteria.provider`: Target provider (`GOOGLE`, `AZURE_FOUNDRY`, or `ANY`).
  2. **Step 2.2**: Implement permutation generators:
     - Partition matching candidates into `stable`, `preview`, and `latest`.
     - Return deterministic selection based on `phase` and `iteration`.
  3. **Step 2.3**: Backward compatibility bridge:
     - Maintain `getModelName(route, phase, iteration)` as a wrapper around `resolveModelByCapability()` matching standard route predicates (A, B, C, D, E).
* **Verification Criteria**:
  - Calling `getModelName('A', 'preview', 0)` returns a reasoning-capable model with context >= 1M.
  - Calling `getModelName('D', 'stable', 0)` returns a lightweight extraction model.
  - Failover gracefully returns secondary provider if primary provider models are unavailable.

### Phase 3: Intent-Driven Dispatcher & Quota Accounting (`server/dispatcher.js`)
* **Goal**: Incorporate reasoning intent and dynamic token estimation into route scheduling.
* **Atomic Steps**:
  1. **Step 3.1**: Define normalized `ReasoningIntent` enum in dispatcher:
     - `NONE`: No reasoning / thinking. High throughput, zero thought token overhead.
     - `MINIMAL`: Shallow verification / fast extraction.
     - `BALANCED`: Standard conversational and analytical reasoning.
     - `DEEP`: High-effort architectural and multi-step reasoning.
  2. **Step 3.2**: Update `dispatch(envelope)` logic:
     - Map envelope `taskType` + `reasoningRequirement` to route affinities.
     - Route E explicitly designated for fast/targeted dynamic reasoning tasks.
  3. **Step 3.3**: Token accounting enhancements:
     - In `estimateTokens()`, apply dynamic multiplier for requested reasoning level (e.g. +500 tokens for `MINIMAL`, +2000 for `BALANCED`, +8000 for `DEEP`).
     - In `recordTokenUsage()`, track `totalThoughtTokens` separately from standard output tokens in `STATE.tokenUsage[route]`.
* **Verification Criteria**:
  - Envelopes with `reasoningRequirement: 'NONE'` allocate standard token budgets.
  - Route locks and 429 cooldowns trip accurately per route and recover after backoff expires.

### Phase 4: Normalized Execution Layer (`server/aiExecutor.js`)
* **Goal**: Standardize the execution flow across Google and Azure providers with decoupled reasoning configuration.
* **Atomic Steps**:
  1. **Step 4.1**: Standardize parameter mapping in `executeAiRequest()`:
     - For Google Gemini:
       ```javascript
       if (envelope.reasoningRequirement === 'NONE') {
         config.thinkingConfig = { thinkingLevel: 'none' };
       } else if (envelope.reasoningRequirement === 'MINIMAL') {
         config.thinkingConfig = { thinkingLevel: 'minimal' };
       } else if (envelope.reasoningRequirement === 'DEEP') {
         config.thinkingConfig = { thinkingLevel: 'high' };
       } else {
         config.thinkingConfig = { thinkingLevel: 'medium' };
       }
       ```
     - For Azure Foundry:
       ```javascript
       if (envelope.reasoningRequirement === 'NONE') {
         payload.reasoning_effort = 'none';
       } else if (envelope.reasoningRequirement === 'MINIMAL') {
         payload.reasoning_effort = 'minimal';
       } else if (envelope.reasoningRequirement === 'DEEP') {
         payload.reasoning_effort = 'high';
       } else {
         payload.reasoning_effort = 'medium';
       }
       ```
  2. **Step 4.2**: Thought token telemetry ingestion:
     - Extract `usageMetadata.totalThoughtTokens` from Gemini response.
     - Extract `usage.completion_tokens_details.reasoning_tokens` from Azure OpenAI response.
     - Pass complete usage object to `recordTokenUsage(route, usage)`.
  3. **Step 4.3**: Error classification & fallback pivot:
     - On HTTP 429 / 503 or Resource Exhausted, record failure via `reportOutcome(route, false, error)`.
     - Automatically execute next iteration on alternate route (e.g. Route B → Route C).
* **Verification Criteria**:
  - Request with `reasoningRequirement: 'NONE'` executes with thinking disabled.
  - Thought tokens are recorded in dispatcher telemetry.
  - Provider failovers execute cleanly without uncaught exceptions.

### Phase 5: Verification & Integration Testing
* **Goal**: Validate end-to-end multi-provider capability resolution and failover paths.
* **Atomic Steps**:
  1. **Step 5.1**: Run model registry test suite verifying predicate resolution across all routes and capability requirements.
  2. **Step 5.2**: Test Gemini execution path with `thinkingLevel` values (`none`, `minimal`, `medium`, `high`).
  3. **Step 5.3**: Test Azure Foundry execution path with `reasoning_effort` mapping.
  4. **Step 5.4**: Simulate Route B 429 exhaustion and confirm automatic cross-provider fallback to Route C without user-visible system error.
* **Verification Criteria**:
  - Full test suite passes.
  - Application builds cleanly via `compile_applet`.
  - Zero unhandled AI execution exceptions in server logs.
