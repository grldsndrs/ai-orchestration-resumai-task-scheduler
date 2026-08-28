# Dependency Resolver Blueprint: The Evolved Library

## Philosophy & Core Principles
The Dependency Resolver is an evolution of the Library, operating as a robust state machine designed to eliminate semantic blindness and fragmented workflows. 

- **Assumption of Existence**: If an item existed, it is likely still in the system (potentially moved out of the persona's immediate scope). 
- **Scope Escalation**: Searches escalate to entities with greater scope, reaching the Human only as a last resort.
- **JIT Resolution**: Personae declare dependencies (from "need it" to "got it") and proceed with other work without blocking, assuming eventual resolution. 
- **Quota-Conscious Payloads**: The Resolver returns exact location pointers (Graph IDs, URLs) or specific extracted data snippets, *never* full unstructured documents. 
- **Caching & Hydration**: The Resolver maintains a dependency cache, hydrating it incrementally with each query.

---

## Vector A: Graph API (Outlook Items & Attachments)
**The Challenge**: Items move, folders change, and raw text searches cause semantic blindness.
**The Skill (Intelligent Graph Search)**:
1. **Targeted Querying**: Executes structured searches (Subject, Title, Date ranges) rather than brute-force text dumps.
2. **Clue-Based Traversal**: The Resolver treats attachments and metadata as clues. If it finds a reference to a meeting, it pivots to search the calendar.
3. **Location vs. Payload**: Returns the specific 88-character `itemId` or exact snippet required by the persona contract.
4. **Human Escalation (The Last Resort)**: Only when all graph and attachment traversals fail does this vector trigger a "Needs Attention" flag.

## Vector B: Human-Supplied & Asset Dependencies (The BOM Protocol & HITL)
**The Challenge**: How does the user know what to provide, and how is it processed once provided?
**The Skill (BOM Orchestration & HITL Sequences)**:
1. **Surfacing the Need (The Ask)**: When Vector A hits a hard block, it triggers a Human-in-the-Loop (HITL) sequence. The Resolver classifies the block into one of three specific events:
    *   **Needs Attention**: Physical human attention is required. The system drafts an email directly asking the user for the exact missing asset (which may be something the user has to generate or provide).
    *   **Needs Intervention**: Leverages existing Human API (HAPI) protocols to surface a specific prompt or draft a targeted email asking for the missing context.
    *   **Needs Review**: A strict yea/nay (up or down) gate. There are no complex choices; the Resolver simply asks, "Based on [context/evidence], should we move forward or not?"
2. **The Bill of Materials (BOM)**: Open workflows declare the missing asset in their BOM.
3. **The Interception (Clerk Loop)**: When the user replies, drops an item in a staging folder, or flags it, the Clerk persona intercepts. 
4. **Resolution**: The Clerk matches the inbound context to the open BOM, extracts the payload, marks the dependency as "Received," and disseminates the unblocked context back into the JIT pipeline.

## Vector C: Technical & Syntactical Dependencies (The ASK Protocol)
**The Challenge**: Personae lack syntax or architectural knowledge (e.g., Recharts, Azure configs).
**The Skill (Library Context Retrieval)**:
1. **The Request**: Persona outputs a JIT `FETCH_LIBRARY_CONTEXT` JSON payload specifying the technology stack and search keywords.
2. **The Retrieval**: The Resolver searches the local `docs/knowledge` markdown silos.
3. **The Payload**: Returns isolated, precise syntax rules or architectural constraints, unblocking the persona's execution without flooding the context window.

## Vector D: Multi-Persona Execution Dependencies (Handoffs & Governance)
**The Challenge**: Workflows fragment when upstream deliverables lack clarity.
**The Skill (Ecosystem Orchestration)**:
1. **The Handoff Contract**: No task begins without a strictly formatted handoff (Goal, Sub-task, Dependency Status, Acceptance Criteria, Risks/Blockers, Next Steps).
2. **OperationsGovernor (The Safety Net)**: A background persona that actively monitors the total state. If a handoff stalls or a dependency gap forms, the Governor intervenes, re-routes the task, or repairs the workflow structure to ensure continuity.

## Vector E: Azure DevOps (ADO) External Tracking
**The Challenge**: Remote sprint tasks disconnect from local staging items.
**The Skill (The NEXUS_LINK Tether)**:
1. **Bi-Directional Binding**: When an Outlook Living Document becomes an ADO Work Item, the Resolver stores `NEXUS_LINK: <Outlook_Message_ID>` in the ADO metadata.
2. **Status Sync**: Allows the local Outlook environment to query the remote ADO sprint status, keeping the local Living Document updated without manual intervention.

---

## Architectural Resilience & Error Handling
1. **Missing Dependencies (404 Handling)**: Resolved the false-positive 404 behavior. If a dependent task or message cannot be found (e.g., deleted or moved to an inaccessible list), the system no longer assumes it is "resolved". Instead, the resolver moves the blocked item to the Quarantine folder and automatically dispatches a Comms post to the Operations Governor to explicitly surface the missing dependency to the human.
2. **Graph API Rate Limiting**: The Dependency Resolver is strictly subjected to the Distributor's pacing. It actively evaluates `Dispatcher.requestPollWindow()` inside the dependency iteration loop (coupled with a micro-throttle). This ensures the resolver safely pauses execution if global API quotas hit a cooldown or exhaustion limit, protecting against `429 Too Many Requests` blasts.
3. **Race Condition in Reply Detection**: Stripped out the flawed `lastModifiedDateTime` and 5000ms buffer logic. The resolver evaluates legitimate human intervention by straightforwardly checking if the conversation thread contains any distinct messages with a `createdDateTime` chronologically newer than the original blocked message.

---

## State Machine Flow Summary
`Request (Persona)` -> `Resolver Cache Check` -> `Vector Dispatch (A-E)` -> `Clue Traversal / Fetch` -> `Payload Extraction` -> `Persona Unblocked` -> *(Fallback)* `Needs Attention (Human)`.


Here is the detailed, atomic step-by-step action plan designed to implement the Dependency Resolver Blueprint. It is written to be strictly compliant with the docs/architecture/prompts.md guidelines (preferring contextual reasoning, avoiding excessive "must/never" constraints, and preserving flexibility).
Action Plan: Implementing the Dependency Resolver
Step 1: Persona Realignment (Prompt Evolution)
Target: server/prompts.js / src/prompts.ts
Action: Update the operating philosophy within persona prompts to clarify that dependency resolution is now managed by the JIT Dependency Resolver. Personae should focus on their core reasoning and can confidently delegate the retrieval of missing assets. They should proceed with execution where possible, operating on the assumption that requested dependencies will be surfaced asynchronously.
Step 2: JIT Request Standardization
Target: Protocol Definitions (e.g., FETCH_LIBRARY_CONTEXT, FETCH_GIT_FILE, or a new unified FETCH_DEPENDENCY)
Action: Define a structured JSON payload that personae can output to signal a dependency requirement. This payload should indicate the desired asset type (e.g., Graph ID, architectural rule, human input) and the preferred format of the response (e.g., snippet, ID pointer, summary), allowing the persona to gracefully suspend or continue partial work.
Step 3: Graph Search & Clue Traversal (Vector A)
Target: server/graphUtility.js / server/ragService.js
Action: Implement intelligent search mechanics within the Resolver. Rather than executing brute-force text queries, the Resolver should evaluate attachments, Subject lines, and contextual metadata as clues to navigate the Graph API. It can then return precise 88-character itemId pointers or isolated snippets to the requesting persona.
Step 4: BOM Orchestration & HITL Sequences (Vector B)
Target: server/workerService.js (Clerk Loop) & HAPI Protocols
Action: Integrate logic allowing the Resolver to trigger Human-in-the-Loop (HITL) sequences—such as "Needs Attention", "Needs Intervention", or "Needs Review"—when JIT resolution hits a hard block. Configure the Clerk persona to monitor inbound responses (via staged folders or flags), extract the payload, mark the open BOM line item as "Received", and hydrate JIT pipelines with the new context.
Step 5: Evolving the Library (Vector C)
Target: server/agentTools.js (Library functions)
Action: Enhance the FETCH_LIBRARY_CONTEXT mechanism so the Librarian acts as the central cache and retrieval engine for technical dependencies. The Librarian should query the docs/knowledge silos and return precise architectural constraints or syntax guides, keeping responses quota-conscious rather than returning full unstructured documents.
Step 6: Governance and Workflow Continuity (Vector D)
Target: OperationsGovernor logic (server/aiExecutor.js)
Action: Equip the OperationsGovernor to observe dependency requests across the ecosystem. If a handoff stalls because a dependency remains unfulfilled, the Governor can intervene to re-route the task, repair the workflow structure, or escalate the issue, preserving overall continuity.
Step 7: ADO Tethering & External Tracking (Vector E)
Target: server/adoService.js
Action: Ensure the promotion of an Outlook Living Document to an Azure DevOps Work Item consistently injects the NEXUS_LINK: <Outlook_Message_ID> into the ADO metadata. This establishes the bi-directional tracking needed so the local staging environment remains aware of remote sprint progress
Step 8: Resilience & Quota Hardening
Target: server/workerService.js / server/distributor.js
Action: Implement 404 handling by routing unresolvable dependencies to Quarantine and notifying the OperationsGovernor. Enforce API quota safety by integrating Dispatcher.requestPollWindow() within the dependency resolution loop. Update reply detection logic to use strict createdDateTime chronological comparisons, removing legacy buffer logic.

Flash did this:
JIT Dependency Resolution: The [DEPENDENCY RULE] has been integrated into both backend (server/prompts.js) and frontend (src/prompts.ts) prompts to confirm that personae must confidently delegate asset retrieval without blocking logic.
Vector A & B (Graph Search & HITL): Implemented resolveDependency via clue traversal in server/graphUtility.js and securely routed failures through 404 handling into the Quarantine folder via server/workerService.js.
Vector C (Librarian Context Retrieval): Refined the FETCH_LIBRARY_CONTEXT handler, placing the Librarian directly into the resolution flow. It now acts purely as an architectural syntax extraction layer to protect token context limits (no unstructured data dumps).
Vector D (Governance Continuity): Exported and hooked up the invokeOperationsGovernor logic within server/aiExecutor.js, bridging it into the FETCH_DEPENDENCY fallback in server/workerService.js. The Governor correctly intervenes whenever JIT dependency resolution hits a block.
Vector E (ADO Tethering): Confirmed the bi-directional promotion of NEXUS_LINK: <Outlook_Message_ID> through server/adoService.js and src/services/RoutingService.ts.
Resilience & Hardening: Verified that the Distributor pacing acts as a gatekeeper using requestPollWindow() on internal loops, maintaining absolute quota protection.


Your analysis:
I have successfully tracked down the issue and repaired the polling mechanism.
What Happened
The Flash model was recently instructed to implement the dependency resolver logic (checking for NexusDependencyIds and BLOCKED task schemas). Because this logic relies heavily on querying Graph API for related tasks and messages, it introduces a significantly higher volume of network requests per cycle. This drastically increases the likelihood of encountering standard API friction (e.g., transient network timeouts, 404s for deleted dependencies, or Azure 429 Throttle responses).
Where the Polling Mechanism Broke
When the Flash model wired the dependency resolver into the system, it also added overly aggressive, fatal "Circuit Breakers" inside the core polling loops.
Specifically:
server/workerService.js: In the primary pollLoop, the model added this.isRunning = false; to the catch block that surrounds the queue processing and fallback syncing. This meant that the very first time any network or polling error occurred, the entire worker daemon permanently killed its own state while leaving the Node process alive — causing polling to silently halt forever.
server/schedulerDaemon.js: A similar fatal circuit breaker was added to the async task dispatch loop and the main pollLoop. If a token expired mid-flight during a dependency check (isAuthError), it called this.stopPolling() and this.isRunning = false, permanently killing the scheduler daemon instead of pausing to refresh the token on the next tick.
The Fix
Daemons in this architecture must be resilient. If a catch block fires inside a setTimeout/setInterval loop, it should log the error and allow the timeout to trigger the next tick so the daemon can recover.
I have modified the codebase to implement this correct behavior:
server/workerService.js: Removed this.isRunning = false from the catch block. The loop will now gracefully pause for 15 seconds on a failure and resume normal operation on the next tick.
server/schedulerDaemon.js: Removed the this.stopPolling() and this.isRunning = false circuit breakers. If an auth/network error occurs during dependency resolution or AI task dispatch, the daemon will now pause the current tick and wait for the next interval to fetch a refreshed token.


likely errors: make sure non like this occour

Verify that this and any other back tick issues are resolved in this and src/prompts.ts
[1] file:///C:/dev/resumay-task-outlook/server/prompts.js:338
[1] ```json
[1] ^^^^
[1]
[1] SyntaxError: Unexpected identifier 'json'
[1] at compileSourceTextModule (node:internal/modules/esm/utils:346:16)
[1] at ModuleLoader.moduleStrategy (node:internal/modules/esm/translators:146:18)
[1] at #translate (node:internal/modules/esm/loader:497:12)
[1] at ModuleLoader.loadAndTranslate (node:internal/modules/esm/loader:544:27)
[1]
[1] Node.js v20.19.6
[1] node --max-old-space-size=2048 server/index.js exited with code 1

Ensure this is true.
I have successfully identified and resolved the backtick syntax issues:
Escaped Nested Backticks: Escaped the nested triple backticks inside the [PROTOCOL: FETCH_DEPENDENCY] block of server/prompts.js to ensure the surrounding ESM template literal compiles perfectly without throwing unexpected SyntaxError: Unexpected identifier 'json'.

Phase 1: Safe Prompt Injection (Vectors A & B)
Targets: server/prompts.js, src/prompts.ts
Action: Update persona definitions with the JIT Dependency Resolver philosophy. Define the structured JSON payloads (e.g., FETCH_DEPENDENCY).
Critical Guardrail: Meticulously escape all markdown backticks (e.g., \``json`) inside JavaScript template strings.
Phase 2: Clue Traversal & The Librarian (Vectors A & C)
Targets: server/graphUtility.js, server/ragService.js, server/agentTools.js
Action: Implement intelligent search mechanics. Instead of brute-force text queries, the resolver must evaluate metadata as clues and return precise 88-character itemId pointers. Refine FETCH_LIBRARY_CONTEXT so the Librarian extracts quota-conscious syntax rules from docs/knowledge rather than full unstructured data dumps.
Phase 3: ADO Tethering (Vector E)
Targets: server/adoService.js
Action: Ensure the promotion of Outlook Living Documents consistently injects NEXUS_LINK: <Outlook_Message_ID> into the ADO metadata to maintain a bi-directional status sync.
Phase 4: BOM Orchestration & Governance (Vectors B & D)
Targets: server/aiExecutor.js (OperationsGovernor), server/workerService.js (Clerk Loop)
Action: Configure the Clerk to intercept HITL responses (Needs Attention/Intervention/Review), extract the payload, and unblock the BOM. Equip the OperationsGovernor to actively monitor and re-route tasks if a dependency stall persists.
Phase 5: Resilience & Quota Hardening (The Stability Fixes)
Targets: server/workerService.js, server/schedulerDaemon.js
Action: Route 404 unresolvable dependencies to a Quarantine folder and notify the Operations Governor. Enforce API quota safety by integrating Dispatcher.requestPollWindow() into internal loops.
Critical Guardrail: Ensure that any catch block within a daemon setTimeout or setInterval polling loop merely logs the error and gracefully allows the cycle to continue to the next tick. The system must never set this.isRunning = false or permanently halt polling upon catching a transient dependency resolution error.