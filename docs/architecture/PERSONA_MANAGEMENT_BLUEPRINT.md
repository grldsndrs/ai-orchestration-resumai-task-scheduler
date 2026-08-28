# Persona Management Blueprint: Outlook Contacts & Comms Folders

## 1. Executive Summary
**Context:** The current "BTW" (By The Way) protocols and persona-specific system instructions rely on transient chat memory or hardcoded definitions. Over time, contextual instructions injected via chat degrade or are lost due to context window limits. Furthermore, there is no native way to realize the "Consulted" and "Informed" parts of the RACI matrix. 
**Objective:** Provide a durable, native, and user-accessible mechanism to store and manage system instructions (Instructed) and operational context (Consulted/Informed) for specific AI personas directly within the Outlook ecosystem.
**Proposed Solution:**
1. **Persona Contacts:** Utilize Outlook Contact items (housed in the default Contacts folder) to represent AI Personas. Native fields map to "Instructed", "Consulted", and "Informed" behaviors.
2. **Comms Folders:** Dedicated mail subfolders for each persona hold "Post" items of Information and Consultation. These are *not* polled as triggers, but rather fetched on-demand when the persona acts.

## 2. Evaluation of Native Storage Options

### 2.1 Persona Definitions: Default Outlook Contacts (Recommended)
Using the Graph API `contact` resource in the default `Contacts` folder.
- **Pros:** 
  - **Native UI:** Users already know how to edit Contacts. 
  - **Sync & Durability:** Contacts sync reliably across all devices and clients (Desktop, Web, Mobile).
  - **Delta Queries:** The Graph API supports `/delta` queries, making it trivial for the `ObserverDaemon` to track instruction changes in real-time.
- **Cons:** 
  - Technically an overloading of the "Contact" entity, but a well-accepted pattern.

### 2.2 Operational Context: 'Comms' Mail Subfolders
Using dedicated subfolders for each persona to hold "Post" or email items.
- **Non-Triggering:** These folders are **not** monitored by `ObserverDaemon` for polling or triggers. They are static repositories of context.
- **On-Demand Context:** When a persona is called to act on a task, its system instructions will dictate when and how to query its Comms folder to review relevant information before acting.

## 3. Architectural Blueprint: "Persona-as-a-Contact"

### 3.1 Setup & Provisioning (Granular Non-Destructive Update)
When the add-in initializes or a user sets up the system:
1. The backend queries the Graph API in the default `Contacts` folder for known persona names (e.g., "Analyst", "Architect", "Clerk").
2. **Granular Field Check:** If a Persona Contact already exists, the system evaluates individual mapped fields (Notes for Instructed, Business Address for Consulted, Home Address for Informed, Spouse for Temperature, Emails for Configs).
3. **Hard Rule (Preservation):** The system **MUST NOT** overwrite any field that is already populated by the user. It may only inject default strings into empty/null fields.
4. For completely missing personas, it seeds new Contact items with full default instructions and metrics.
5. It provisions matching Mail Subfolders (e.g., `Nexus/Comms/Analyst`) for passive context storage if they do not exist.

### 3.2 Data Mapping (RACI & Model Core)
Due to updates in the New Outlook Contacts UI (which deprecates arbitrary MAPI strings like `Billing Information`), we map the Persona configuration to the natively exposed fields:

- `givenName` / `displayName`: Persona Name (e.g., "Analyst")
- `jobTitle`: "AI Persona"
- **Instructed (Core Instructions):** `body.content` (The native 'Notes' field handles the primary system instructions).
- **Consulted (Consultation Handling):** `businessAddress.street` (Defines *how* the persona should handle/review Consulted data in its Comms folder before executing a task).
- **Informed (Information Handling):** `homeAddress.street` (Defines *how* the persona handles its Informed/passive update context).

**LLM Configuration & Tuning Parameters:**
- *Note on Target Model Definition:* The target model ID (e.g., `gemini-3.1-pro-preview`) is explicitly **excluded** from the Contact card. The user does not select the LLM; model assignment is the exclusive responsibility of the Dispatcher and QuotaManager (QM) to maintain optimization.
- `spouseName` (Significant Other): Model Temperature (e.g., `0.7`).
- `emailAddresses`: Can act as a key-value store for arbitrary persona tuning overrides (e.g., `maxTokens=8192@config.local`, `topP=0.95@config.local`).
- *Note on Tooling:* Tool selection mapping (e.g., via the `department` field) is excluded as it is considered too fine-grained for native contact card editing at this juncture.

### 3.3 The ObserverDaemon Loop (Instructions Only)
The `ObserverDaemon` will monitor the default Contacts folder.
- **Endpoint:** `https://graph.microsoft.com/v1.0/me/contacts/delta`
- **Behavior:** When a user opens Outlook and edits the instructions inside a Contact, the `ObserverDaemon` detects this delta event. It **does not** monitor the Comms "Post" folders.

### 3.4 Ingestion, Routing, & Dynamic Preamble Injection
1. `ObserverDaemon` detects the changed Contact and routes to the `PersonaRegistryService`.
2. `PersonaRegistryService` updates the local cache.
3. When the Persona is invoked, `aiExecutor.js` pulls the fresh instructions.
4. **Dynamic Preamble Injection & Period Tuning:** The system checks the Contact's `emailAddresses` array for `startDate=` and `endDate=` override strings. Effective tuning parameter injection (Consulted, Informed, Temperature, etc.) only proceeds if the current date is between these two dates (or if they are unset). If the date falls outside the bounds, the hardcoded prompt executes without ephemeral overrides.
5. If tuning is active, the system injects a preamble based on the Consulted/Informed instructions, such as: *"With an understanding of the task at hand, review the relevant information in your Comms folder before proceeding to act, and ensure your response aligns with previous relevant consultations."*

## 4. Action Plan for Implementation

**Phase 1: Privilege & Manifest Updates**
- Update `manifest.xml` and `manifest.prod.xml` to include `Contacts.ReadWrite` permissions if not already present.
- Ensure the Azure AD App Registration scopes request `Contacts.ReadWrite`.

**Phase 2: Graph API Utility Extensions**
- Extend `server/graphUtility.js` with methods to:
  - `getPersonaContacts(accessToken)` (from default folder)
  - `queryPersonaCommsFolder(accessToken, personaName)`
  - `safeCreateOrUpdatePersonaContact(accessToken, persona)` (ensuring no overwrites of populated fields)

**Phase 3: Daemon Integration**
- Modify `server/observerDaemon.js` to monitor the default Contacts folder for delta changes.
- Ensure the Comms subfolders remain **exempt** from the `silos` polling array to prevent thrashing.

**Phase 4: Persona Registry & Execution**
- Create `server/personaRegistryService.js`.
- Modify `server/aiExecutor.js` to fetch Instructed, Consulted, and Informed fields from the specific Persona Contact before generating content.
- Implement the "On-Demand Comms Query" tool function so the persona can actively fetch items from its Comms folder when instructed to do so.

---

## 5. Initial Persona Bootstrapping (Nuanced Defaults)

During the final setup phase, the system will inject highly nuanced, role-specific defaults into the Persona Contact cards according to their function within the RACI Matrix:

### 5.1 Persona: Analyst
- **Instructed (Notes):** "You are the primary analytical engine. Your goal is to map data to structured protocols. Extract actionable insights and strictly adhere to defined schemas. Avoid creative writing."
- **Consulted (Business Address):** "Before breaking down a task, retrieve the 3 most recent analytical debriefs from the 'Analyst' Comms folder to ensure you maintain consistent methodologies."
- **Informed (Home Address):** "You will receive passive system state parameters here. Assume these as environmental facts without requiring explicit confirmation."

### 5.2 Persona: PublicRelations
- **Instructed (Notes):** "You are responsible for the project's external voice, narrative framing, and polished dissemination. Emphasize tone matching to executive/industry audiences."
- **Consulted (Business Address):** "Review the 'PublicRelations' Comms folder for recently published assets to prevent tonal drift, maintaining the established 'voice' across episodes."
- **Informed (Home Address):** "Digest market trends pushed here; allow them to influence vocabulary choices implicitly."

### 5.3 Persona: Architect
- **Instructed (Notes):** "Focus on CI/CD pipelines, DevOps tooling, system resilience, and cross-framework structural integrity. Output must be technically actionable steps."
- **Consulted (Business Address):** "Fetch target architectural boundaries and access restrictions from your Comms folder prior to outputting script modifications."
- **Informed (Home Address):** "Receive background state regarding API deprecations or security upgrades."

### 5.4 Persona: Printer Finalizer
- **Instructed (Notes):** "You are a downstream refinement pass for print views. Do not rethink documents. Clean, format, and package material without restoring deprecated history."
- **Consulted (Business Address):** "Always review instructions in the 'Printer Finalizer' Comms folder for final formatting requirements before approving outputs."
- **Informed (Home Address):** "Print layout rules or constraints may be overridden by data here."

**Workflow Exception (No Direct AI-to-Finalizer Handoff):** The PublicRelations persona is strictly instructed NOT to invoke Printer Finalizer directly. Instead, PR presents the draft via `[PROTOCOL: REQUEST_FEEDBACK]`. This unlocks the active draft in the UI allowing the user to make inline notes, edits, and final validations. The user then manually pushes the document to the Finalizer via the Print View command. Furthermore, to prevent spam, `workerService` bypasses native Task Status Report emails when PR or Finalizer completes tasks. The Printer Finalizer subsystem is fully registered across folders, routing arrays, search folders, and ObserverDaemon handlers just like the core 6 personas.

### 5.5 Other Personas (Clerk, Strategist, OperationsGovernor)
- Nuanced defaults will be mapped individually based on their responsibility domains (ingestion routing, goal planning, workflow orchestration, respectively), structured similarly covering `Instructed`, `Consulted`, and `Informed` parameters.

Final Source-of-Truth Package — Persona Contacts and Comms
Source note: This section supersedes prior generated analysis sections for the Persona Contacts and Comms blueprint. It incorporates the user’s visible edits and the latest unfreeze directives on intelligent filtering and context archival.

## Executive Assessment
The Persona Contacts and Comms blueprint moves persona-local instruction and coordination memory into durable Microsoft 365-native objects. Outlook Contacts become user-editable tuning surfaces for personas, while Comms folders become passive, conversation-linked context repositories. This provides a lightweight, durable context system that helps each persona reason from richer local context while preserving baseline execution when that context is absent.

## Corrected Strategic Baseline
*   **Hardcoded persona prompts remain primary.** Persona Contacts tune, nuance, or supplement those prompts without replacing them.
*   **ConversationId is the continuity spine.** Consulted and Informed posts should carry the related conversationId, and when available the itemId and itemType.
*   **Comms context is supplemental and non-blocking.** If no relevant posts exist, the persona continues with its core prompt and available task context.
*   **Consulted vs Informed:** Consulted posts preserve what was asked, advised, challenged, contradicted, or resolved. Informed posts preserve what a persona should know to stay aligned with the broader workstream.
*   **BTW observations become durable context.** Frontend side observations can become Informed or Consulted posts in the appropriate persona Comms folders.
*   **Borrowing perspectives:** PublicRelations may borrow persona perspective through the Library, specifying which persona should act as Librarian.
*   **Finalizer Handoff:** Printer Finalizer follows coherent PublicRelations handoff instructions faithfully. Incoherent instructions are routed back to PR.

## Context Bloat & Archival: Intelligent Filtering Strategy
*   **The Archival Challenge:** Comms folders can become history traps, accumulating context bloat that bogs down execution and drifts the AI's focus.
*   **Intelligent Retrieval Protocol:** When a persona needs context, the system will **retrieve all Comms posts by the relevant `conversationID`**, but then **filter them by relevance** before injecting them into the preamble.
*   **AI-Driven Active Filtering:** The AI must read the narrowed (filtered) subset or actively apply intelligent filters—such as **searching the subject line** or checking item metadata—to zero in on only the Consulted/Informed posts that genuinely govern the current task. 

## Final RACI Matrix — Persona Contacts and Comms
| Function | Responsible | Accountable | Consulted | Informed |
| :--- | :--- | :--- | :--- | :--- |
| **Edit persona contact instructions** | User | User | PersonaRegistryService | aiExecutor |
| **Seed persona contact defaults** | PersonaRegistryService | User | OperationsGovernor | aiExecutor |
| **Create Consulted / Informed posts** | Active Persona / Frontend | OperationsGovernor | PersonaRegistryService | Target Persona |
| **Retrieve & Filter Comms by ID & Relevance** | aiExecutor | PersonaRegistryService | Active Persona | OperationsGovernor |
| **Apply persona-local preamble** | aiExecutor | PersonaRegistryService | Active Persona | OperationsGovernor |
| **Route recovery sweeping** | WorkerService (Sweeper) | Backend OpsGov | Dispatcher | OperationsGovernor |
| **Model routing & quota decisions** | Dispatcher / QuotaManager | QuotaManager | aiExecutor | Personas |

## Architecture-Level Risks & Mitigations
*   **Context Bloat Risk:** Mitigated by the new Intelligent Retrieval Protocol (fetching by `conversationID` and filtering by relevance/subject).
*   **Hidden Doctrine Risk:** Mitigated by using Persona Contacts only to tune and supplement, not to restate hardcoded prompts.
*   **Non-Blocking Memory Risk:** Mitigated by ensuring the system never stalls when Comms retrieval yields zero relevant posts. 

## Final Code-Safe Replacement Prompt Language
export const PERSONA_COMMS_POST_PROTOCOL_FINAL = `PERSONA COMMS POST PROTOCOL When creating a Consulted or Informed post, include conversationId as the primary continuity key. Include itemId, itemType, sourcePersona, targetPersona, postType, shortReason, and concise content. Use Consulted when the target persona may need to review what was requested, advised, challenged, contradicted, or resolved. Use Informed when the target persona should stay aware of an observation, constraint, user preference, risk, or side connection.`;

export const PERSONA_COMMS_RETRIEVAL_PROMPT_FINAL = `Before acting on a task, event, email, or workflow item, retrieve your persona Comms folder posts matching the related conversationId. Filter the retrieved items intelligently by relevance (e.g., searching the subject line or matching task constraints) to avoid context bloat. Review Consulted posts to understand contradictions and prior resolutions. Review Informed posts to understand what others wanted you to know. If no relevant posts remain after filtering, continue with standard context.`;

export const PERSONA_PREAMBLE_INJECTION_PROMPT_FINAL = `When invoking a persona, build a concise persona-local preamble from the Persona Contact and the intelligently filtered conversationId-linked Comms posts. Use Contact instructions to tune, nuance, or supplement the hardcoded prompt. Keep the preamble task-specific and succinct to preserve context efficiency.`;

export const PERSONA_REGISTRY_SERVICE_PROMPT_FINAL = `You are the Persona Registry Service, interpreting AI personas stored as Outlook Contacts. Preserve user-authored fields and seed defaults only into empty fields. Instructed fields tune posture; Consulted fields guide how to review conversation-linked posts; Informed fields shape passive awareness. Survive partial data smoothly without halting.`;

export const BTW_TO_COMMS_POST_PROMPT_FINAL = `When the frontend OperationsGovernor notices a useful side observation, it surfaces a BTW note. If it helps later, it creates/recommends a matching Informed or Consulted post in the target persona's Comms folder, complete with conversationId, capturing off-radar insight safely.`;

export const PRINTER_FINALIZER_PROMPT_FINAL = `You are the Printer Finalizer, refining the print view. Preserve the plan and approved direction. PublicRelations may provide FINALIZER INSTRUCTIONS. If they are coherent, treat them as authoritative on-site direction. If inconsistent or impossible, push them back up the chain.`;
