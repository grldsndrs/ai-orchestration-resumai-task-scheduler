# Data Dissemination Workflow (Status-Triggered Flow via BOM)

## Context

In New Outlook, classic features such as sending rich "status reports" from tasks have been removed, and attaching emails to tasks is no longer natively trivial. To seamlessly bridge the gap, this architecture transforms native task/email/event state (e.g., changing status to "Completed" or "In Progress") into a **direct data dissemination trigger** for the AI workflow.

When a workflow requires human input (e.g., gathering targeted market data for a Featured Section article), the system formalizes a **Bill of Materials (BOM)** inside the active task thread indicating what is awaited (e.g., "Pending: 3 LinkedIn alert emails", "Pending: 1 Company profile clipping").

When the human user accumulates information (like pasting text from a webpage into an event, or flagging an inbox email containing LinkedIn alerts), they simply bump the native status to **In Progress** or **Completed**. The Clerk persona acts as the inventory manager, recognizing inbound evidence, matching it to the correct open BOM, and feeding it into the stalled thread.

## Architectural Pipeline

```mermaid
sequenceDiagram
    participant User as Human User
    participant Outlook as Outlook/To Do Surface
    participant Observer as ObserverDaemon
    participant Worker as WorkerService
    participant Clerk as Clerk Persona (BOM Manager)
    participant Nexus as Target Tasks / BOM Ledger

    Note over User, Nexus: Phase 1: Workflow declares a BOM
    Nexus-->>Nexus: Task blocks awaiting Human Input<br/>(e.g., Status: BOM Pending)
    
    Note over User, Nexus: Phase 2: Human Evidence Submission
    User->>Outlook: Attaches data (emails, PDFs, text) to item<br/>(via Flagged Email, Event, or Task)
    User->>Outlook: Updates Status (Completed, In Progress, or Flagged)
    Outlook-->>Observer: Delta Token Event (Microsoft Graph)
    Observer->>Observer: Evaluates event type
    Observer->>Observer: Condition Matched: HUMAN origin AND Status Changed (Completed/InProgress)
    Observer->>Worker: Forward full item (including payload) to Clerk for Dissemination
    
    activate Worker
    Worker->>GraphAPI: Fetch full item metadata & attachment bytes (if any)
    GraphAPI-->>Worker: Full Item payload (Body + File bytes/content)
    Worker->>Clerk: Process Payload (Extract insights & knowledge)
    
    activate Clerk
    Note right of Clerk: Parses attached information.<br>Queries active threads for open BOMs.<br>Matches item context against BOM requirements.
    Clerk->>Nexus: Disseminate updates (UPDATE_TASK, LOG_KNOWLEDGE)
    Clerk->>Nexus: Update BOM Line Item (Pending -> Received)
    Note right of Clerk: If BOM is fully satisfied,<br>unblock dependent downstream workflows.
    deactivate Clerk
    deactivate Worker
```

## Step-by-Step Breakdown

1. **Human Accumulation:**
   - The user locates an active thread or simply encounters actionable material (e.g., LinkedIn notification emails).
   - Because New Outlook limits direct task attachments, the user routes datasets (forwarded emails, webpage clippings, raw text) by placing them in an accessible Silo (e.g., flagging the email in the Inbox, pasting text into a dedicated "Data Acquisition" calendar event).
   - *Action:* The user updates the status field to `In Progress` or `Completed` (or explicitly marks a Flagged item complete).

2. **Delta Detection (`ObserverDaemon`):**
   - The `ObserverDaemon` detects a delta on the relevant Silo (Tasks, Calendar, Email).
   - The observer registers the change as `modifierOrigin === "HUMAN"`.
   - The daemon checks the status. If the status implies action readiness (`isCompleted` or `isInProgress`), it triggers the asynchronous pipeline.

3. **Data Parsing & Aggregation (`workerService`):**
   - The `ObserverDaemon` actively dispatches the triggered item to `workerService.js` explicitly targeting the `Clerk` persona.
   - `workerService.js` intelligently fetches the relevant attachment bytes depending on source type (Task vs Event vs Email) via `GraphUtility`.
   - The payload is packaged comprehensively, mapping body text and attachments into a consolidated context string.

4. **Clerk Dissemination & BOM Resolution (AI Processing):**
   - The `Clerk` persona evaluates the incoming item against all open threads requiring human input (the BOMs).
   - The AI infers *why* the data was given by context matching (e.g., routing raw text about a startup to an impending article draft or compiling sales data for a weekly review).
   - Using the `UPDATE_TASK` or `CREATE_TASK` protocols, the `Clerk` successfully migrates the user's localized payload out into the broader project workflow.
   - The Clerk updates the BOM state. Once the required materials are "Received", the downstream tasks are unblocked and the workflow resumes naturally.

