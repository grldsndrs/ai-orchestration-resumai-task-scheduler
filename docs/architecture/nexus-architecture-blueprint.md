# MSA Nexus Architecture Blueprint

## The Vision: Career Operations & Personal Execution Cockpit

The MSA Nexus add-in transcends simple email enhancement. It transforms Outlook into a centralized command center for career operations and personal execution. 

### Core Capabilities
*   **Job Search Strategy:** Planning and executing targeted career moves.
*   **Application Materials:** Generating, tailoring, and reviewing resumes and cover letters.
*   **Time Management (Life Foci):** Allocating time and attention across personal and professional domains.
*   **Goal Execution:** Translating high-level objectives into scheduled, actionable tasks.
*   **Professional Identity:** Maintaining and updating professional profiles and portfolios.
*   **Project Evolution:** Coordinating complex, multi-step workflows (e.g., JAS, Lazarus).
*   **Background Autonomous Scheduling:** A multi-process backend topology containing `workerService` (email intake) and `schedulerDaemon` (autonomous Calendar management).
*   **Application Physics Engine (Scheduler Daemon):** An algorithmic burnout-preventer that treats time as a discrete resource block (`BusBar`) applying constraints based on AI-extracted Voltage (Priority), Amperage (Duration with Pessimistic Buffers), and Gravity (Time of Day preferences). This system maps parsed Todo items natively onto the Outlook Calendar autonomously via background loops.

### Architectural Synthesis
To achieve this, the architecture seamlessly blends:
1.  **Native Outlook Primitives:** Deep integration with Calendar, Tasks (To Do), Reminders, Drafts, and Email.
2.  **Custom AI Surfaces:** Guided flows, stateful workspaces, and structured review interfaces for specialized AI-driven tasks.

---

## The Superior UI Paradigm: Tiered Interaction

To bypass the limitations of the new Outlook (Monarch) client—specifically the inability to pin sideloaded add-ins—we adopt a **Tiered Interaction Model**. This leverages Edge's split-screen capabilities and native Outlook UI surfaces to provide the right tool for the right context.

### 1. The Message Action Bar (The Control Board)
*   **Purpose:** Quick, low-friction actions that execute in the background without breaking user flow.
*   **Mechanism:** Buttons placed on the email's action bar (or `...` overflow menu in Monarch) trigger headless JavaScript functions (`ExecuteFunction`).
    *   **Validated Success:** Complex, nested XML menus (using `<Control xsi:type="Menu">`) have been proven to render correctly within the New Outlook (Monarch) "Apps" dropdown. These native menu items successfully trigger background `ExecuteFunction` payloads (via `commands.html`) without requiring a taskpane to open, confirming this tier's viability.
*   **Feedback:** Uses the native Outlook Notification Bar (`notificationMessages.replaceAsync`) to provide instant, non-blocking feedback (e.g., "✅ Assimilated: 3 Entities Extracted").
*   **Use Cases:**
    *   Assimilate (Micro Ingestion)
    *   Sync StackExchange / GitHub / ADO
    *   Quick Task Creation (from email to To Do)

### 2. The Living Document (Forward-to-Persona Ingestion)
*   **Purpose:** To provide immediate, native visibility of an item's workflow status without violating Exchange's email immutability rules, while maintaining a clean "Inbox Zero" triage flow.
*   **Mechanism:** 
    *   The Inbox is strictly for *new ingestion*.
    *   When an email needs processing (e.g., JAS or Project Evolution), the user forwards it to a specific AI Persona (or uses an Action Bar button that triggers this backend flow).
    *   The backend processes the email and generates a **new** email deposited directly into a dedicated Nexus folder (e.g., `_Nexus_JAS` or `_Nexus_Projects`).
    *   This new system-generated email contains a styled HTML "Status Card" prepended to the original thread.
    *   **Categories** (e.g., `MSA: JAS`) are applied to the new item for quick visual scanning in the folder list.
    *   **Native Flagging:** For items requiring processing quarantine, the system utilizes native Outlook message **Flags** (`flagStatus === 'flagged'`) and specific subfolders rather than legacy extended properties. This prevents infinite unpin/re-pin looping loops and message modification spamming.
*   **Result:** The original inbox remains clean. The dedicated folders act as Kanban boards filled with "Living Documents"—emails that natively display their AI-generated status and next steps right in the Outlook reading pane.

### 3. The Taskpane (The Contextual Workbench)
*   **Purpose:** Focused, single-item workflows requiring contextual AI assistance.
*   **Mechanism:** A ribbon button opens the taskpane alongside the active email or calendar event.
*   **Use Cases:**
    *   Drafting specific email replies with AI context.
    *   Reviewing extracted entities from a single job description.
    *   Quickly categorizing an email into a "Life Focus".

### 4. The Split-Screen Bridge (The Command Center)
*   **Purpose:** True persistence, massive screen real estate, and complex multi-step workflows (e.g., Resume tailoring, Project Evolution).
*   **Mechanism (Server-Side State):**
    *   The user opens Outlook Web on the left side of an Edge split-screen.
    *   The user opens the full MSA Control Plane web app on the right side.
    *   *Hard Rule Compliance:* Due to modern browser Storage Partitioning, `BroadcastChannel` cannot be used across the `outlook.office.com` iframe boundary. Instead, the architecture relies on a **Server-Side Source of Truth**.
    *   When the user opens the add-in taskpane on an email, the add-in sends a context update (e.g., `itemId`) to the Node.js backend.
    *   The standalone web app (right) is connected to the backend via WebSockets (or polling). It instantly receives the new context, fetches the data via the Graph API, and updates its expansive UI.
*   **Result:** A persistent, context-aware workspace that completely bypasses Monarch's UI limitations and provides the necessary canvas for a "Personal Execution Cockpit."

---

## Action Plan

### Phase 1: Resurrecting the Action Bar (Quick Actions)
1.  **Vite Configuration:** Ensure `vite.config.ts` compiles both `index.html` (Taskpane) and `commands.html` (Background Functions). *(Completed)*
2.  **Commands Implementation:** Create/fix `commands.html` and `src/commands/commands.ts` to properly initialize `Office.onReady()` and register functions via `Office.actions.associate()`. *(Completed)*
3.  **Notification Feedback:** Implement `notificationMessages` for all background functions to provide instant user feedback. *(Completed)*
4.  **Menu Structure Validation:** Prove that nested XML menus (`<Control xsi:type="Menu">`) and `ExecuteFunction` actions render and execute correctly in the New Outlook (Monarch) "Apps" dropdown. *(Completed - Validated via test-manifest.xml)*
5.  **Cache Clearance:** Run `olk.exe --devtools` locally to clear the Monarch webview cache and force the `ExecuteFunction` buttons to appear in the message action bar.

### Phase 2: The Split-Screen Bridge (Deep Work)
1.  **Server-Side Context Sync:** Implement an API endpoint or WebSocket channel on the backend to hold the "Active Outlook Context" for the user session.
2.  **Taskpane Trigger:** Update the add-in taskpane to push its current `itemId` to the backend immediately upon loading. *(Note: Because unpinned taskpanes are destroyed on item change, the user must explicitly open the taskpane to sync a new email to the split-screen).*
3.  **Standalone Web App Routing:** Ensure the React application listens to the backend for context changes and routes to a dedicated "Command Center" view when opened outside the Outlook iframe.

### Phase 3: Native Integration (The Cockpit)
1.  **Forward-to-Persona Engine:** Implement the backend ingestion logic to process forwarded emails, generate the HTML Status Card wrapper, deposit the "Living Document" into dedicated folders, and apply Graph API Categories.
2.  **Graph API Deepening:** Expand Graph API services to interact with Outlook Calendar (Events) and Tasks (To Do).
3.  **Workflow Orchestration:** Build the UI flows for converting emails to tasks, scheduling focus time based on Life Foci, and generating application drafts directly into the Outlook compose window.

---

## 5. The Native State Graph (LangGraph Alternative)

While formal AI state-machine libraries (e.g., LangGraph JS) are standard for complex agent orchestration, introducing them into this environment creates synchronization risks. LangGraph excels at managing state in memory or dedicated persistence layers (like Redis/Postgres). However, our architecture requires **high resilience without a third-party state engine that might lose sync with MS Graph upon server restarts.**

### The MS Exchange-as-a-Database Paradigm
To architect the Chain/Graph execution for multi-step goals without breaking Exchange quotas or constraints, we treat Microsoft Exchange itself as the database. The agentic state is inherently stored in the folders, categories, and extended properties of emails and tasks, forming a robust distributed graph.

#### 1. Forward Linkage (Goal -> Child Items)
To link spawned AI tasks or sub-events back to a parent "Goal" item, we utilize the property decision matrix:
*   **For To-Do Tasks:** We strictly use the native `linkedResource` collection for lineage, pointing the task back to the parent Goal's WebLink or ID.
*   **For Mail & Calendar Items (or MAPI Tasks):** To conserve custom `openTypeExtension` quota, we hijack standard MAPI string fallbacks for Goal ID tracking:
    *   Billing Information (Mapped as `String 0x8535`)
    *   Mileage (Mapped as `String 0x8534`)
    *   Companies (Mapped as `String 0x3A16`)
    By injecting the Parent Goal ID into Billing Information, it acts as a permanent, indexable relational key on the child item without consuming any dynamic named property quota.

#### 2. State Preservation (Search Folders)
Moving items between physical Exchange folders incurs massive synchronization overhead. Instead, we preserve active state by utilizing native Search Folders mapping to specific categories or flag statuses:
*   Apply a native Category (validated against the Master Category List).
*   Update the Flag Request (`PR_FLAG_REQUEST`) to "In-Progress".
The Search Folders automatically aggregate these states in Outlook, ensuring state preservation matches the user's active view.

#### 3. Reverse Propagation via Polling (Child Items -> Goal)
When the AI or Human completes a child task, the system bubbles up that completion to the parent Goal draft via the backend polling loops (`WorkerService` / `SchedulerDaemon`).
*   **Polling Queries:** The system periodically loops over active items running Graph API delta queries or periodic checks:
    *   **Tasks:** Filter where status `eq 'completed'` (or `Integer 0x8101`).
    *   **Flagged Emails:** Filter based on `PR_FLAG_STATUS` (`Integer 0x1090 = Complete/Cleared`) and `PR_FLAG_COMPLETE_TIME` (`SystemTime 0x1092`).
    *   **Calendar Events:** Query events where the end time has passed and our Goal ID is present in Billing Information (`String 0x8535`).
*   **The Write-Back (Stale Data Avoidance Constraint):** When returning propagated status to the parent Goal item (e.g., updating the body to say *"Progress: 2 of 4 tasks complete"*), the script executes a fresh `GET` to obtain the latest `changeKey` (ETag) of the Goal draft. This avoids `412 ErrorIrresolvableConflict` errors when multiple child tasks are completed in rapid succession, successfully mutating the Graph without causing collision locks.
