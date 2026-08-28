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
  - `EXTERNAL_INSPIRATION`: Used for third-party ideas, social media, and structural techniques. Strictly isolated to prevent hallucinating external concepts as the user's authentic skills.
- **Dynamic Prompts:** `server/aiExecutor.js` dynamically alters the system prompt based on the `sourceType` to ensure the AI acts as the appropriate persona (e.g., Technical Recruiter vs. Senior Code Reviewer).

### Git Storage Parameter Sanitization
**Context:** When attempting to fetch files via the orchestrated `FETCH_GIT_FILE` protocol, AI models occasionally hallucinate compound paths (e.g. `lineage/expertise:skill-rag-pipeline-design.json`) by blending the branch lineage with the filename in the JSON parameter.
**Hard Rules:**
- **Sanitization Check**: The backend `gitStorageService` must strictly sanitize all inbound filename requests using `.split(':').pop()` (or equivalent strict trimming) prior to executing `grep` or `ls-tree`.
- **Git Fast-Fail**: Unsanitized branch inclusion in target parameters natively breaks the `git show <tree-ish>:<path>` boundary string format, leading to "path does not exist" failures on valid files.

## Unified RAG Hierarchy & No Hallucination Directive
**Context:** The application synthesizes tailored Job Application Materials (Crystal Resumes). It is critical that output materials do not hallucinate non-existent experience.
**Hard Rules:**
- **No Hallucination:** If a claim in the Crystal Resume cannot be traced directly to a Silo (eRAG, Execution, Applied) within the Unified RAG, it MUST be explicitly flagged for the user as "Unverified" or excluded entirely.
- **Unified Hierarchy:**
  - `STACK_EXCHANGE` (Applied Knowledge)
  - `REPOSITORY` (Execution/Code)
  - `DOCUMENT` (eRAG/Prose)
  - `NATIVE_DRILL` (Pedagogical User Loop)
  - `EXTERNAL_INSPIRATION` (Technique mapping, MUST NOT be cited as authentic experience)

## XML Manifest Integrity (v2.0)
**Context:** Uses legacy XML manifests (`manifest.xml` for dev, `manifest.prod.xml` for prod). Be meticulous; manifest edits are highly cache-sensitive.
**Hard Rules:**
- **Mirror rule:** Any structural change/permission addition/version bump in `manifest.xml` MUST be applied identically to `manifest.prod.xml` (keep perfect structural sync; do not reorder elements).
- **Absolute Localhost Ban (manifests):** You are STRICTLY FORBIDDEN from using `localhost` anywhere in `manifest.xml`. You MUST use `127.0.0.1` for all local URLs. `localhost` vs `127.0.0.1` mismatches cause fatal validation errors.
- **Resource URI Domain Match:** All URLs in the `<Resources>` section MUST perfectly match the domain and subdomain of the `<Resource>` element under `<WebApplicationInfo>`. 
  - **Dev Manifest (`manifest.xml`):** The App Resource MUST be `api://127.0.0.1:3000/...` (NEVER `api://localhost:`). 
  - **Prod Manifest (`manifest.prod.xml`):** The App Resource MUST use the production domain consistently across all nodes.
- **Version bump:** Every manifest edit MUST increment `<Version>` (cache prevention).
- **HTTPS only:** All URLs in `<AppDomains>`, `<SourceLocation>`, `<bt:Url>`, and `<bt:Image>` must be absolute `https://` URLs.
- **Validation (required):** Always validate manifests after modifying using `npx -y office-addin-manifest validate manifest.xml` and `npx -y office-addin-manifest validate -p manifest.prod.xml`.

## Pinned Protocol
**Context:** When the system processes a task and email artifacts are produced, the system must sort through the chain of actions, decide what is next, and pin the email that best represents that next step. This is an existing, backend-orchestrated automation, not a manual user action. Do not attempt to reimplement this logic in the prompts or code unless specifically requested.

## 16 Workspace Cleanup Protocol Ŝ
**Context:** Over time, the repository may accumulate unneeded test scripts, logs, temporary files, and experimental directories.
**Trigger:** When the user invokes `Ŝ` or explicitly requests a workspace cleanup, execute the following protocol:
- **Active State File Preservation:** Keep all files that are actively employed by the system for operational state tracking (e.g., `activity-log.json`, `delta-state.json`). Do NOT delete these files, even if the system is capable of auto-regenerating them, to prevent state or progress loss.
- **Directory and File Cleanup:**
  - Recursively delete the `/tests` folder and all its contents (including `tests/e2e-simulation.js`, `tests/shutdown-ui.txt`, `tests/shutdown.txt`, `tests/ui-e2e.spec.js`, `tests/verify-services.js`).
  - Recursively delete the `/tmp` folder and all its contents.
  - Recursively delete the `/playwright-report` and `/test-results` folders and their contents.
  - Delete root-level helper scripts and temporary or manifest utilities, specifically `find_target.cjs`, `fix_commands_manifest.cjs`, `fix_manifest.cjs`, `replace.cjs`, and `/server-logs.txt`.
  - Delete experimental public test beds, specifically `/public/github-sync-dialog.html`.
  - Recursively delete the `/workspace` folder if present.
## 17 Explanatory Code Changes Directive (???)
**Trigger:** When the user issues a prompt matching the pattern `???`:
- **Mandatory Explanation:** Any time you change the code, you MUST explain in detail what you did and why you did it.
- **Content:** The explanation should clearly outline the rationale, the files modified, and the specific logic altered to achieve the goal, ensuring the user understands the context and intent behind every modification.


## 18 Dev Server Management (AI Studio Environment)
**Context:** The preview is NOT used in this AI Studio cloud environment. The application is running locally from the user's own instantiation (which is why port 3000 is often already in use).
**Hard Rules:**
- **Do NOT attempt to run the dev server:** You are strictly forbidden from manually starting the server (e.g. `npm run dev`, `node server/index.js`, or restarting the dev server) to troubleshoot "address already in use 0.0.0.0:3000" or similar issues.
## 19 Public Release Sanitization Protocol ©
**Context:** The project needs to be periodically sanitized and prepared for public open-source consumption by removing internal testing artifacts, sensitive data, and reorganizing documentation.
**Trigger:** When the user invokes `©` or explicitly requests the full sanitization protocol, execute the following protocol:
- **Information Mocking/Sanitization:**
  - Scan the codebase for hardcoded and sensitive email addresses (e.g., `nexus.*@outlook.com` persona aliases and primary emails, specifically in `src/engine/constants.ts` and other configuration files).
  - Replace them with standard, sanitized versions (e.g., `redacted-user@example.com`, `redacted.strategist@example.com`).
  - Identify and redact proprietary business logic, highly valuable internal architectures, and private system configurations, replacing them with generic structural mocks or interface stubs to protect intellectual property.
- **Clean Unnecessary / Scratch Files:**
  - Remove drafting, test, and system artifacts including `.txt` files (e.g., `gat.txt`, `tmp.txt`, `user_json.txt`), `activity-log.json`, `DEPLOYNOW.txt`, and `INGESTNOW.txt`.
  - Delete residual build and test data directories, including `test-results/`, `playwright-report/`, and `.azurite/` (including its internal databases).
  - Refine `/.gitignore` to ensure these system/scratchpad and data folders are explicitly prevented from pushing.
- **Reorganize and Purify docs/:**
  - Delete the ideation (`docs/knowledge`) and internal (`docs/setup`) directories.
  - Clean out internal testing schedules and reporting markdown files that are not public-facing.
  - Transform the directory into a classic public structure by creating `docs/architecture/`, `docs/concepts/`, `docs/usage/`, and `docs/examples/`.
  - Move and organize the remaining robust architecture explanations inside these new folders.
  - Generate a clean `docs/README.md` guiding users to these directories.
- **Codebase Standardization:**
  - Instantiate a standard MIT `LICENSE` file.
  - Create a foundational `CONTRIBUTING.md` guideline setting up developer workflows.
  - Create a comprehensive `CODE_OF_CONDUCT.md` to foster a welcoming open-source community.
  - Integrate the "Resumay_I: Engineering AI Autonomy" mission statement into the top-level `README.md`, ensuring the context of high-granularity prompt architectures conveys correctly to a public audience.