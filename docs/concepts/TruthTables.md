# Truth Tables: Outlook Token Ecosystem & Expiration Constraints

## Core Discovery: The False Positive MSA Opaque Token
Historically, `OBO_INCOMPATIBLE_MSA_TOKEN` exceptions were thrown based solely on heuristic token checks (e.g. `!isJwt()`). A "Fast-Path Ping" to `https://graph.microsoft.com/v1.0/me/mailFolders/inbox` was introduced to safely discern if an opaque (`Ew...`) token was natively accepted.

**The Cascade Failure Incident:**
Tokens retrieved from MSAL (fallback flows) for Personal Microsoft Accounts *also* begin with `Ew...` and are inherently opaque. These tokens successfully pass the Fast-Path Ping and successfully execute Read/Mutate operations on Graph. **However*, when an `Ew...` token naturally expires (typically 60 minutes), Microsoft Graph APIs exhibit polymorphic rejection patterns based on the exact scope of the call:
1. `GET /me/mailFolders/...` (Read API) yields `401 Unauthorized`.
2. `POST /me/messages/{id}/attachments` (Write Platform) sometimes surfaces structural identity errors (`IDX14100: JWT is not well formed`), because failing opaque validation falls back to parsing as a generic Token Format, cascading into an incorrect error message constraint.

## Simplified Token Evaluation Table

| Token Source | Format Type | `getMessagesFromFolder` | `addHtmlItemAttachment` | Expiration Error Trace | System Action required |
|---|---|---|---|---|---|
| Native Add-in SSO | `eyJ...` (JWT) | ✅ (If Graph Scope) | ✅ (If Graph Scope) | `401 Unauthorized` | Attempt OBO Refresh |
| Native Add-in SSO (Personal Account) | `EwB...` (Opaque) | ❌ (Scope: `api://localhost`) | ❌ | `401 Unauthorized` | Throw `OBO_INCOMPATIBLE_MSA_TOKEN` |
| MSAL Fallback (Personal Account) | `EwB...` (Opaque) | ✅ Natively | ✅ Natively | `401` OR `IDX14100: JWT is not well formed` | Pause loops, trigger Client `Worker_Start` prompt for new OBO |

## Worker Loop Boolean Reduction (The Circuit Breaker)
To resolve the cascade of cascading JWT structural errors:

1. **Stop Swallowing 401s in Arrays:** 
   Background loop iterators (like `WorkerService.processItem` arrays) previously caught iteration failures, logged them, and continued to the next message. If an MSAL Fallback token expires mid-loop, every sequential `Graph.updateMessage`, `Graph.moveMessage`, or `Graph.addHtmlItemAttachment` logs a massive stack trace of `IDX14100`. 

2. **The Boolean Reduction:**
   ```javascript
   const isAuthError = err.message.includes('401') || err.message.includes('InvalidAuthenticationToken') || err.message.includes('IDX14100') || err.message.includes('OBO_INCOMPATIBLE_MSA_TOKEN');
   
   if (isAuthError) {
       throw err; // Escalate out of loop array
   }
   ```
   **Immediate Abortion:** Background loop sequences must now immediately detect the `401 / InvalidAuthenticationToken` signature on an individual iteration and cleanly "throw upward", skipping the remaining tasks for that tick and returning the system to a clean paused state.

## Conclusion
The `AUTH_AND_MANIFEST_PROTOCOL.md` remains authoritative. The MSA `Ew...` opaque tokens are still valid when explicitly sourced from MSAL, and the fast path ping correctly identifies them. The architectural shift is protecting the active loop from the specific polymorph `IDX14100` error thrown during write-backs at the exact instant an opaque MSAL fallback token expires.

---

## Git Storage Retrieval & Namespace Sanitization Protocol

To prevent AI hallucination and execution freezes during background `FETCH_GIT_FILE` events, the engine conforms to the following state and failure prevention rules:

### 1. Inbound Parameter Mutation & Sanitization
* **The Threat:** The AI mistakenly outputs branch namespaces inside the filename string parameter (e.g., `lineage/expertise:skill-rag-pipeline-design.json`). 
* **The Failure:** If un-sanitized, direct git-show commands (`git show lineage/expertise:skill-rag-pipeline-design.json`) parse `lineage/expertise` as a valid Git tree/branch, but because the target file resides nested within folders, it throws a fatal `path does not exist` error.
* **The Rule:** The `gitStorageService` must sanitarily split the parameter via `filename.includes(':') ? filename.split(':').pop() : filename` prior to running path lookups.

### 2. Execution Buffer Limits & Process Locks
* **The Threat:** Standard Node.js `child_process.execSync` enforces a default `1MB` buffer size (`maxBuffer`). Sequences of large document or JSON chunk lookups can burst this limit, throwing `ENOBUFS` exceptions and killing the worker.
* **The Rule:** The `runGitCmd` wrapper must allocate up to `50MB` (`50 * 1024 * 1024`) of buffer space to ensure infinite safe execution buffers for enterprise-scale files.

### 3. Log Flooding & System Congestion Avoidance
* **The Threat:** Using advanced git show scanning commands across every file of every branch triggers the system's "Mandatory Verbosity Protocol", dumping entire text files into console stdout, accumulating 200,000+ line logs and freezing the terminal event loop.
* **The Rule:** The scan phase must use a checkout-first protocol and read file contents using Node's standard `fs.readFileSync`. Because native `fs` bypasses the `runGitCmd` verbosity wrapper, it executes silently in-memory without logging file content, maintaining total terminal responsiveness.

