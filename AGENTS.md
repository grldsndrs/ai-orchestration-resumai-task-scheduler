# System Notes & Directives

## Anti-Timeout Directive (Agent Execution)
**Context:** The AI Studio Code Assistant (this agent) is susceptible to platform-level timeouts if it spends too much time in "thought" loops, over-analyzing, or rambling during its execution turns. This is distinct from application-level timeouts (e.g., Office Add-in network requests).

**Directive:** 
- **Action Over Analysis:** Prioritize decisive tool execution over prolonged internal deliberation.
- **Concise Thinking:** Keep internal reasoning brief and focused strictly on the immediate next step. Avoid rambling thought patterns or extended "epiphanies" that artificially inflate the turn duration.
- **Fail Fast, Iterate:** If a solution isn't immediately obvious, take a small, verifiable step rather than trying to compute the entire perfect architecture in a single massive thought block.

## Outlook Add-in State Handoff & Process Segregation
**Context:** Outlook Add-ins have strict sandbox isolation between different components, unlike Excel, Word, or PowerPoint.
**Hard Rules:**
- **No Shared Runtime:** The Taskpane, Ribbon function commands (`ExecuteFunction`), and event-based tasks operate in completely separate, isolated runtimes. They do not share a single JavaScript runtime, global variables, or DOM.
- **Storage Isolation:** `localStorage` and `sessionStorage` CANNOT be used to pass state between Ribbon Commands and the Taskpane. They operate across distinct boundaries and will fail silently.
- **Roaming Settings Protocol:** To share data between isolated runtimes in Outlook (e.g., from a Ribbon command to the Taskpane), you MUST use `Office.context.roamingSettings`.
- **Mandatory `saveAsync()`:** When setting a property via `roamingSettings.set()`, you MUST explicitly call `roamingSettings.saveAsync()` before completing the event/function. Failure to do so prevents the other runtime from fetching the updated state.

## Distributor Priority & Queue Management
**Context:** The application uses a custom `Distributor` to manage AI request queues and rate limits.
**Hard Rules:**
- **No CRITICAL Status:** The code assistant is strictly FORBIDDEN from assigning the `'CRITICAL'` priority status to any AI requests (e.g., in `callDistributor` or `d.dispatch`). All requests must default to standard priority to respect the queue.
- **No forceFlush:** The code assistant is strictly FORBIDDEN from triggering `forceFlush()` programmatically in standard application logic. The queue must be allowed to process naturally via its internal clock.

## Ingestion Architecture Blueprint: Resilient Task Requeuing & Unified Frontend
**Context:** The application ingests data from multiple sources (Local Files, URLs, Azure DevOps, StackExchange, etc.) and converts them into vector embeddings for RAG.
**Philosophy & Intent:**
To ensure resilience, respect rate limits, and provide a unified user experience, the system separates the *extraction* of data from the *embedding* of data.
**The Blueprint:**
1. **Backend Extraction (The "What"):** Backend API endpoints (e.g., `/api/ingest/file`, `/api/vso/ingest`) are strictly responsible for fetching raw data, parsing it, chunking the text, and storing a backup in the local Git storage (`gitStorageService`). They **DO NOT** generate embeddings or interact with the vector database directly. They return the array of `chunks` to the frontend.
2. **Frontend Dispatch (The "How"):** The frontend receives the chunks from the backend and dispatches each chunk to the `Distributor` queue as an `EMBEDDING` task.
3. **Resilient Requeuing (The "When"):** The `Distributor` manages the queue, batching, and rate limits (via its 30s clock cycle). If an embedding fails or hits a rate limit, the Distributor handles the requeuing and retry logic automatically.
4. **Vector Upsert (The "Where"):** Once the `Distributor` successfully returns an embedding for a chunk, the frontend makes a standard API call to `/api/vector/upsert` to save the ID, text, metadata, and embedding vector into the database.
**Rule:** All new and existing ingestion pipelines MUST follow this blueprint. Never generate embeddings directly in the backend ingestion routes.

## Source-Aware Triage Strategy
**Context:** The `TRIAGE` phase of ingestion extracts skills from raw text. Different data sources require different extraction strategies to yield high-fidelity skill nodes.
**Hard Rules:**
- **`sourceType` Parameter:** All `TRIAGE` dispatches via the `Distributor` MUST include a `sourceType` property in the `metadata` object.
- **Supported Types:**
  - `DOCUMENT`: Used for prose, resumes, and PDFs. Focuses on explicit claims of experience and business outcomes.
  - `STACK_EXCHANGE`: Used for Q&A threads. Focuses on applied problem-solving and specific code snippets.
  - `REPOSITORY`: Used for code files and diffs (GitHub, Azure DevOps). Focuses on architectural decisions and raw coding capabilities.
- **Dynamic Prompts:** `server/aiExecutor.js` dynamically alters the system prompt based on the `sourceType` to ensure the AI acts as the appropriate persona (e.g., Technical Recruiter vs. Senior Code Reviewer).