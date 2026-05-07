# Nexus Workflow Blueprint v2.0: Ingestion to Schedule

## 1. The Workflow Outline (Ingestion to Schedule)

This workflow leverages the new "Sticky" Pinned Taskpane and Reading Pane Actions, while preserving the "Folder Drop" as a fallback staging mechanism.

### Phase 1: Ingestion & Intention (The "Glance")
**Path A: The UI Fast-Track (Primary)**
1. User reads an email in the Inbox.
2. User clicks the Reading Pane Action (e.g., `JAS Workflow -> Ingest`) OR clicks "Tag as Job Search" in the pinned Add-in taskpane.
3. *Intention is captured instantly.*

**Path B: The Folder Drop (Backup/Mobile/Classic)**
1. User drags an email into a staging folder (e.g., `Nexus/Clerk` or `_JAS_Pipeline`).
2. The background `workerService.js` detects the new item.
3. *Intention is inferred by the folder it was dropped into.*

### Phase 2: Automation & Scheduling (The "Skim")
Regardless of whether Path A or Path B was used, the backend executes the following transaction:
1. **AI Processing:** Runs initial forensics/analysis based on the intention.
2. **ADO Sync (The Schedule):** Creates an Azure DevOps Work Item (Task/Epic) containing the summary. *This places the item on the user's schedule.*
3. **Living Document Creation:** Creates a "Living Document" (an email with the AI status card prepended) in the correct pipeline folder (e.g., `_JAS_Pipeline`).
4. **Original Cleanup:** Moves or deletes the original raw email from the Inbox to keep it clean.

### Phase 3: Deep Work (The "Read/Deep Work")
1. User checks their schedule (ADO) or opens their `_JAS_Pipeline` folder.
2. User selects the Living Document.
3. The pinned Add-in instantly recognizes the item, reads its Extended Properties, and loads the context-aware UI (e.g., `JasForm.tsx` pre-loaded with the Viability Score, Word Cloud, and Spin Strategy tools).
4. User executes deep work directly from the Add-in.

---

## 2. Architectural Blueprint: Current vs. Future State

### Current Setup (The Disconnect)
*   **UI:** Ribbon buttons run silent background scripts. The Taskpane (`JasForm.tsx`) is a disconnected "sandbox" that requires manual copy-pasting.
*   **Backend Ingest (`/api/jas/ingest`):** Creates a Living Document as a *Draft* (which hides it in the Drafts folder), does *not* create an ADO task, and does *not* clean up the original email.
*   **Worker Service:** Polls persona folders, auto-processes, creates ADO tasks, moves items to `Completed`, and **deletes** the original email, leaving pipeline folders empty.

### Future Setup (The Unified Pipeline)
*   **UI:** Pinned Taskpane is context-aware. It reads the `itemId` of the currently selected email. If it's a Living Document, it loads the saved state. Reading Pane buttons trigger the backend and refresh the UI.
*   **Backend Ingest:** Upgraded to handle the full transaction: AI Analysis -> ADO Task Creation -> Visible Living Document Creation -> Original Email Cleanup.
*   **Worker Service:** Upgraded to act as a true staging processor. It will no longer delete emails. It will process them, sync to ADO, and leave the Living Document in the appropriate pipeline folder for the user to pick up in the Add-in.

---

## 3. Atomic Step Action Plan

### Step 1: Fix Living Document Visibility (Graph API)
*   **Action:** Modify `GraphUtility.createLivingDocument` in `server/graphUtility.js`.
*   **Details:** Currently, it creates a message without sending it, which Exchange flags as a hidden Draft. We need to ensure the `isDraft` flag is handled correctly or use the `move` API to ensure it appears as a standard read email in the target folder (`_JAS_Pipeline`).

### Step 2: Upgrade Backend Ingestion Routes
*   **Action:** Update `/api/jas/ingest` and `/api/projects/ingest` in `server/index.js`.
*   **Details:** 
    *   Inject the `AdoService` to create the ADO task during ingestion.
    *   Add logic to move/delete the original email from the Inbox once the Living Document is successfully created in the pipeline folder.

### Step 3: Refactor the Worker Service (Stop Deleting)
*   **Action:** Modify `server/workerService.js`.
*   **Details:** Remove the `DELETE` Graph API call (line 303). Change the routing logic so that instead of moving everything to `Completed`, it routes items to their respective pipeline folders (`_JAS_Pipeline`, `_Brain_Ingest`) based on the persona/intention, leaving them there for manual review.

### Step 4: Make the Add-in Context-Aware
*   **Action:** Refactor `JasForm.tsx` and the main Add-in routing.
*   **Details:** 
    *   Use `Office.context.mailbox.item` to get the currently selected email.
    *   Check if it has the `Nexus.JAS.MarketAnalysis` extended property.
    *   If yes, load the data into the UI. If no, show the "Tag as Job Search" ingestion buttons.

### Step 5: Wire up the Reading Pane Actions
*   **Action:** Update `src/commands/commands.ts`.
*   **Details:** Ensure the `runJASForensics` and `ingestProject` functions call the upgraded backend routes and trigger a UI refresh in the pinned taskpane so the user gets immediate visual feedback.
