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
2. **Native Capture & Scheduling:** The user utilizes native Microsoft Outlook features (Flagging, Categorizing, or adding to 'My Day') to capture, save, and schedule work. The system preserves the AI context so it is ready when the user opens the item later.
3. **Living Document Creation:** Creates a "Living Document" (an email with the AI status card prepended) in the correct pipeline folder (e.g., `_JAS_Pipeline`).
4. **Original Cleanup:** Moves or deletes the original raw email from the Inbox to keep it clean.

### Phase 3: Deep Work (The "Read/Deep Work")
1. User checks their schedule (ADO) or opens their `_JAS_Pipeline` folder.
2. User selects the Living Document.
3. The pinned Add-in instantly recognizes the item, reads its Extended Properties, and loads the context-aware UI (e.g., `JasForm.tsx` pre-loaded with the Viability Score, Word Cloud, and Spin Strategy tools).
4. User executes deep work directly from the Add-in.

### Phase 4: Strategy & Orchestrator Comparison (The "Orchestrator")
1. The Orchestrator compares the Market Forensics against the user's **Unified RAG**. This RAG is an isolated hierarchical structure containing:
    *   **eRAG:** The subpart focused on learning (MindMaps, structured concepts).
    *   **ADO Repos:** Past project commits and work items (Proof of Execution/Work).
    *   **StackExchange Items:** Q&A threads and applied problem-solving (The bridge between "What I know how to do" and "What I have actually done").
    *   **EXTERNAL_INSPIRATION (Auxiliary Silo):** Third-party techniques, social/web elements (e.g., LinkedIn posts, web trends). This silo is strictly isolated to prevent the AI from claiming or citing external/third-party work as the user's authentic, pre-existing experience.
2. **Accessing the Silos (The Inspiration Protocol):**
    *   Standard queries to the Vector Store (Unified RAG) strictly filter out `EXTERNAL_INSPIRATION` results by default.
    *   To leverage external insights or structural techniques, the AI MUST explicitly output the structured JSON protocol command `FETCH_INSPIRATIONS` with a targeted search string (e.g., `{ "action": "FETCH_INSPIRATIONS", "query": "adversarial negotiation" }`).
    *   This invokes a dedicated backend retrieval on the isolated `EXTERNAL_INSPIRATION` database silo and embeds the highly scored findings back into the session context.
3. It assesses the precise overlap between the Job Description requirements and the user's documented abilities and past work found in the Unified RAG.
4. The Orchestrator outputs strategic advice identifying gaps, spin opportunities, and validation flags before writing the resume.

### Phase 5: Adversarial Honing (The "Crystal Resume")
1. The user initiates the creation of the **Crystal Resume** within the Add-in or Refinery.
2. The Orchestrator triggers an **Adversarial Honing (Debate)** process between specialized AI roles.
3. This involves a back-and-forth dialogue where one role acts as the "Ghostwriter / Advocate" trying to position the user, while the other acts as the "Skeptical Technical Recruiter" pushing back on unsubstantiated claims or buzzwords.
4. The resume drafts are iteratively refined and synthesized into a final, bulletproof "Crystal Resume".
5. The result strictly draws from the **Unified RAG** (eRAG, ADO, and StackExchange evidence) to ensure the user can defend every bullet point on the spot.

### Phase 6: Skill Reinforcement (The "Stack Drills")
1. The tail end of the workflow focuses on long-term growth.
2. **Weakness Identification:** The gaps identified in Phase 4 and 5 are flagged for resolution.
3. **Drill Execution:** The system triggers **Stack Drills**—focused practice sessions that build up weak skills by leaning on the user's strong skills.
4. **Contextual Grounding:** These drills utilize StackExchange items and applied Q&A contexts as the foundation for the learning exercises.

---

## 2. Architectural Blueprint: Current vs. Future State

### Current Setup (The Disconnect)
*   **UI:** Ribbon buttons run silent background scripts. The Taskpane (`JasForm.tsx`) is a disconnected "sandbox" that requires manual copy-pasting.
*   **Backend Ingest (`/api/jas/ingest`):** Creates a Living Document as a *Draft* (which hides it in the Drafts folder), does *not* create an ADO task, and does *not* clean up the original email.
*   **Worker Service:** Polls persona folders, auto-processes, creates ADO tasks, moves items to `Completed`, and **deletes** the original email, leaving pipeline folders empty.

### Future Setup (The Unified Pipeline)
*   **UI:** Pinned Taskpane is context-aware. It reads the `itemId` of the currently selected email. If it's a Living Document, it loads the saved state. Reading Pane buttons trigger the backend and refresh the UI.
*   **Backend Ingest:** Upgraded to handle the full transaction: AI Analysis -> Visible Living Document Creation -> Original Email Cleanup.
*   **Worker Service:** Upgraded to act as a true staging processor. It will no longer delete emails. It will process them, sync to the Unified RAG, and leave the Living Document in the appropriate pipeline folder for the user to pick up in the Add-in.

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
