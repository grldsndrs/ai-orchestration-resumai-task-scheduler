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
