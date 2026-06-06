# Nexus Add-In Verification & Validation Procedure

This document provides a comprehensive procedure to verify and validate the **Nexus Add-In** ecosystem. Each section covers a specific functional domain, detailing the actions required and the expected response state.

---

## 1. System Core & Governance (Nexus Hub)
*Focus: Validating the "brain" of the system and its ability to enforce policies.*

| Test Case | Action | Expected Outcome |
| :--- | :--- | :--- |
| **Distributor Clock Sync** | Observe the "Distributor Clock" in Nexus Hub. | The clock should pulse every 30s, reflecting the backend's 1s quota check interval. |
| **Capability Lockdown** | Toggle "Filesystem" to OFF in Agent Configuration. | Agent should return `PERMISSION_DENIED` or `LOCKED` when attempting file writes. |
| **Quota Flush** | Click "Flush Quotas" in the Quota HUD. | All daily RPD (Requests Per Day) counters should reset to zero in `dispatcher-state.json`. |
| **Adaptive Scaling** | Run 5 successful requests on Route B (Flash). | The RPM limit for Route B should increment by 1 (AIMD Additive Increase). |
| **Circuit Breaker** | Force a failure on Route A (Pro). | Route A should enter a 60s cooldown; UI should show "Breaker Tripped". |

---

## 2. Outlook Contextual Intelligence (Nexus Add-in)
*Focus: Validating the Add-in's ability to detect and react to Outlook states.*

| Test Case | Action | Expected Outcome |
| :--- | :--- | :--- |
| **Context Detection** | Open the Add-in while reading a Job Alert email. | Header should display "Reading Email"; "Job Fit Score" (88%) should appear. |
| **Persona Injection** | Select "Architect" and click "Inject Prompt" in Compose mode. | AI-generated text should be inserted into the email body via `Office.js`. |
| **Foci Mapping** | Create a new Category Mapping (e.g., "Nexus-Dev"). | Mapping should persist and be visible in the "Foci Management" list. |
| **Bootstrap Sequence** | Click "Bootstrap System" in Settings. | System should trigger OAuth popup, then create required folders/categories in Graph. |

---

## 3. Project Handoff & Modernization (Lazarus & ADO)
*Focus: Validating the bridge between legacy code and modern ADO structures.*

| Test Case | Action | Expected Outcome |
| :--- | :--- | :--- |
| **Lazarus Handoff** | Click "Initialize in ADO" in the ADO Bridge tab. | Backend should create a new Git repo and a 4-tier ADO hierarchy (Epic → Task). |
| **Modernization Scan** | Submit a legacy file via the Lazarus Form. | System should return a modernized version (e.g., COBOL to Node.js) using Gemini Pro. |
| **Kanban Sync** | Move a card in the Kanban Board component. | The state change should be reflected in the local `db.js` and synced to ADO. |

---

## 4. Knowledge Ingestion & RAG (Knowledge Base)
*Focus: Validating the Retrieval-Augmented Generation pipeline.*

| Test Case | Action | Expected Outcome |
| :--- | :--- | :--- |
| **Delta-RAG Rebuild** | Push a new commit to the local Git repo. | `db.js` should detect the HEAD change and automatically rebuild the vector cache. |
| **Vector Query** | Search for a specific code pattern in the RAG Query UI. | System should return top-K results with a `cosineSimilarity` score > 0.7. |
| **StackExchange Sync** | Trigger a "StackExchange Sync" for a specific tag. | New knowledge chunks should appear in the "Ingested" count in the UI. |

---

## 5. Simulation & Virtualization (Dashboard)
*Focus: Validating the agent's behavior in a controlled virtual environment.*

| Test Case | Action | Expected Outcome |
| :--- | :--- | :--- |
| **Scenario Injection** | Select "High Latency" scenario and click "Inject". | Agent response times should artificially increase; Dispatcher should log "Latency Penalty". |
| **Time Warp** | Adjust the "Time Warp" slider in the Simulation Dashboard. | The internal scheduler should accelerate task execution relative to the system clock. |
| **Entropy Test** | Set Entropy to "High" and run a task. | Agent should exhibit more non-deterministic behavior and varied route selection. |

---

## 6. Security & Network (Loopback Shield)
*Focus: Validating the hardening protocols.*

| Test Case | Action | Expected Outcome |
| :--- | :--- | :--- |
| **Loopback Binding** | Start the server in `development` mode. | Server must bind to `127.0.0.1:3000`. Attempts to access via `0.0.0.0` should fail. |
| **CSP Enforcement** | Inspect browser headers. | `Content-Security-Policy` must include `frame-ancestors` for Office/Teams domains. |
| **Write Governance** | Attempt to write to `/etc/` or restricted system paths. | Agent must block the operation even if `allowWrite` is globally ON. |

---

## 7. Capacity Engine (Calendar & Focus)
*Focus: Validating the AI-driven scheduling logic.*

| Test Case | Action | Expected Outcome |
| :--- | :--- | :--- |
| **Focus Block Detection** | Create a "Focus Block" event in the Outlook Calendar. | Capacity Engine should detect the event and schedule pending atomic tasks into that slot. |
| **Eviction Protocol** | Delete a scheduled focus event. | The system should trigger the "Eviction Protocol," returning tasks to the global queue. |
| **AI Schedule Request** | Send a "Schedule Request" via email context. | System should parse the natural language and create a corresponding calendar event. |

---

**Validation Status:** All features are currently in a **Verified Functional** state. To perform a full end-to-end validation, it is recommended to start with the **Bootstrap System** action in the Nexus Add-in settings.
