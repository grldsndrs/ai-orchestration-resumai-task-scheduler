# Major Upgrade Preparation Blueprint

## 1. Operations Governor (OG) Context Enhancements
*   **Dynamic Focus Refresh:** The OG MUST be wired to automatically ingest the active context (selected emails/tasks) from the Nexus-Addin upon invocation, ensuring it is always aware of the user's current focal point.
*   **Attachment Consumption:** Extend the OG's ingestion pipeline to parse and read attachments attached to the focused items.
*   **Item Naming Fix:** Resolve the `[object Object]` string interpolation bug in the OG's reporting module so it correctly reads item subjects/titles.

## 2. Route M (Manual) & External AI (Copilot) Synergy
*   **Payload Deconstruction:** Cease monolithic Route M escalations. Large tasks MUST be broken down into readable, step-wise sections that can be resolved piecemeal.
*   **Attachment Omission:** Drop raw attachments from Route M outputs, relying on Copilot's native ability to read email context.
*   **Natural Language Prompts:** Strip verbose persona preambles from Route M tickets. Replace them with natural language role-play prompts (e.g., *"Act as a Data Miner..."*) optimized for easy copy-pasting to Copilot. *(Note: These generated prompts for the Nexus ecosystem should align with the flexible philosophy in `prompts.md`.)*
*   **Sweeper Integration:** Update the sweeper protocol to ingest piecemeal artifacts returned by Copilot, unblocking the Nexus system incrementally. Implement logic to automatically pick up delayed Route M items when API quota opens up. With the new deconstruction pipeline in play, the sweeper will feed these parsed pieces back to the personae for piecemeal resolution.

## 3. Intent Communications System (Outlook Native Flags)
*   **Draft Injection Ban:** STRICTLY PROHIBIT the system from injecting the strings "[Draft]" or "[Completed]" into email subjects or bodies. Rely natively on the Graph API `isDraft` property and folder placement.
*   **Bottom-Up Sorting:** Implement `FlagBrain.md` principles. Utilize Outlook's native `flagStatus` (`notFlagged`, `flagged`, `complete`) to signal intent.
*   **Bi-Directional Signaling:** Use distinct flag properties (sender vs. receiver flags, custom "Flag to:" text) to establish a clean communication protocol between the system and the user, complementing top-down Categories.

## 4. Failure Log Triage & Stability Hardening
*   **WorkerService Scope Fix:** Resolve the `ReferenceError: Cannot access 'newSubject' before initialization` in `server/workerService.js` (near line 2771) by fixing the lexical scoping of task variable assignments during execution/error handling.
*   **API Quota Resilience (403/Concurrency):** Update `aiExecutor` to gracefully handle `403 PERMISSION_DENIED` and `CONCURRENCY_LIMIT` errors. Route tasks to a delayed queue or Route M with a specific "API Blocked" tag instead of failing fatally.
*   **Graph API Throttling (429):** Throttle the Activity Log calendar view requests to respect Exchange rate limits.
*   **Token Fast-Failing (401 IDX14100):** Enforce the `AUTH_AND_MANIFEST_PROTOCOL.md` fast-fail rule. Background loops MUST immediately abort and pause upon encountering opaque MSAL token expiration, rather than swallowing the error and looping indefinitely.

