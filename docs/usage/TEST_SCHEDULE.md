# Comprehensive Test Schedule: Federated AI Orchestration

This document outlines the testing schedule required to validate the end-to-end functionality of the "Folder-as-a-Queue" architecture, integrating Microsoft Exchange (Graph API), Azure DevOps (VSO), Gemini AI, the React Command Center, and the Delta-RAG Git-backed Vector Store.

## Phase 1: Infrastructure & Authentication Validation
**Goal:** Ensure all external services are reachable and authenticating correctly.

*   [ ] **Test 1.1: Environment Variable Loading**
    *   *Action:* Boot the server and verify that `VSO_ORG`, `VSO_KEY`, `ADO_PROJECT`, and `GEMINI_API_KEY` are successfully loaded.
*   [ ] **Test 1.2: VSO (Azure DevOps) Connectivity**
    *   *Action:* Execute a basic `GET` request to the VSO REST API using the provided `VSO_KEY` (PAT).
*   [ ] **Test 1.3: Microsoft Graph API Connectivity**
    *   *Action:* Authenticate with Microsoft Graph and retrieve the user profile to ensure the access token is valid and has `Mail.ReadWrite` permissions.
*   [ ] **Test 1.4: Gemini API Connectivity**
    *   *Action:* Send a simple "Hello World" prompt to the Gemini model to verify the API key and quota.

## Phase 2: Exchange "Folder-as-a-Queue" Engine & WebJob
**Goal:** Validate that the Azure WebJob successfully interacts with Exchange folders as a message broker using Delta Queries.

*   [ ] **Test 2.1: Folder Discovery & Creation**
    *   *Action:* Verify the system can detect or create the necessary persona folders (`Nexus/Analyst`, `Nexus/Architect`, `Nexus/Clerk`, `Nexus/Strategist`).
*   [ ] **Test 2.2: WebJob Delta Polling**
    *   *Action:* Drop a test email into a Nexus folder and verify the `NexusWorker` WebJob detects it during its polling cycle using `@odata.deltaLink`.
*   [ ] **Test 2.3: WebJob Graceful Shutdown**
    *   *Action:* Trigger a WebJob shutdown via Kudu and verify it intercepts `%WEBJOBS_SHUTDOWN_FILE%` and stops polling gracefully.
*   [ ] **Test 2.4: State Mutation (Mark as Read/Move)**
    *   *Action:* Ensure that once a message is picked up, it is successfully marked as read, categorized as `Nexus: Completed`, and moved to the `Completed` folder.

## Phase 3: AI Processing & Delta-RAG
**Goal:** Ensure Gemini correctly interprets emails based on personas and utilizes the Delta-RAG cache.

*   [ ] **Test 3.1: Persona Context Injection**
    *   *Action:* Verify that an email routed to the `Architect` folder is processed by Gemini with the "Software Architect" system prompt.
*   [ ] **Test 3.2: Delta-RAG Ingestion (Git Lineage)**
    *   *Action:* Ingest a new document and verify `gitStorageService` creates an atomic JSON file, commits it to the local `.nexus` Git repository, and generates a diff.
*   [ ] **Test 3.3: Query-Triggered Cache Rebuild**
    *   *Action:* Trigger a query and verify the in-memory cache (`knowledge.json` or SQL) rebuilds *only* if the Git `HEAD` hash has changed since the last query.
*   [ ] **Test 3.4: Semantic Retrieval**
    *   *Action:* Verify the system retrieves the correct Git commit hash and component ID based on a vector similarity search of the embedded diffs.

## Phase 4: VSO (Azure DevOps) Integration
**Goal:** Validate the `AdoService` can mutate and query the VSO system of record.

*   [ ] **Test 4.1: Work Item Creation**
    *   *Action:* Trigger the creation of a new "Task" in VSO via the `/api/ado/workitems` endpoint. Verify it appears in the VSO portal.
*   [ ] **Test 4.2: WIQL Query Execution**
    *   *Action:* Execute the `getWorkItems()` method and verify it returns a list of active work items filtered by the correct `ADO_PROJECT`.

## Phase 5: Command Center (Kanban UI) & Manifest Validation
**Goal:** Ensure the React frontend accurately reflects the federated state of the system when loaded inside Outlook.

*   [ ] **Test 5.1: Local Manifest Sideloading**
    *   *Action:* Sideload `manifest.xml` into Outlook Desktop/Web and verify the taskpane loads correctly pointing to `https://REDACTED_LOCAL_URL`.
*   [ ] **Test 5.2: Production Manifest Validation**
    *   *Action:* Run `npx office-addin-manifest validate -p manifest.prod.xml` and ensure it passes all schema checks.
*   [ ] **Test 5.3: VSO Data Rendering**
    *   *Action:* Open the Command Center and verify that active VSO work items are displayed in the correct columns based on their `System.State`.

## Phase 6: Full End-to-End (E2E) Simulation
**Goal:** The ultimate test of the entire architecture.

*   [ ] **Test 6.1: The "Analyst" Flow**
    1. Send an email requesting a market research summary.
    2. Move the email to the `Nexus/Analyst` folder.
    3. Verify the `NexusWorker` WebJob picks it up via Delta Query.
    4. Verify the WebJob queries the Delta-RAG cache for context.
    5. Verify Gemini generates the research summary.
    6. Verify the WebJob appends the notes, creates a draft reply, and moves the email to `Completed`.
    7. Verify the WebJob creates a "Task" in VSO with the summary attached.
    8. Verify the Kanban Board displays the new VSO Task.
    9. Verify WebJob logs in Kudu for successful execution.

---
*Status: Pending Execution*
*Target Environment: Local Dev / Azure App Service*
