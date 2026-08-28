# Blueprint: Activity Flow via Observer Daemon (Delta Queries) & Hybrid Indexing

## 1. Executive Summary
To solve the "Great Wall of Text" context-bloat issue and empower the Public Relations (PR) persona to weave coherent narratives without drowning in raw artifacts, the Nexus architecture implements a robust **Observer Daemon Pattern** paired with a **Hybrid Indexing System**. 

Instead of relying on AI agents to explicitly self-report their actions or forcing the PR persona to brute-force search the entire system, the Observer Daemon uses Microsoft Graph API's Delta Query capabilities to natively monitor changes within the user's "hot silos." It classifies these changes using programmatic breadcrumbs and projects them into a highly compressed, Event-Sourced Materialized View (a Chronological Ledger). The PR persona then uses a highly efficient Two-Pass Retrieval workflow to aggregate final deliverables.

## 2. Core Mechanism 1: The Observer Daemon & Hot Silos
The system maintains continuous, perfect situational awareness by monitoring Delta links across the user's primary hot silos:
- **User's Main Calendar** (`/me/events/delta`)
- **User's Task List** (`/me/outlook/tasks/delta` or `/todo/lists/{id}/tasks/delta`)
- **User's Mail Drafts** (`/me/mailFolders/{id}/messages/delta` or dedicated active project folders)

**Critical Delta Constraint (Collection-Level Events):** Changes made anywhere in these silos trigger the Observer Daemon. However, delta tracking operates at the *collection* level, not just the message/item level. The Daemon must explicitly filter out folder-level synchronization events that do not stem from actual content changes, such as read/unread state toggles or `@removed` (when an item is deleted or moved).

## 3. Core Mechanism 2: Programmatic Breadcrumbs (Solving the Attribution Flaw)
When receiving a Delta payload indicating a modification, the Daemon faces an attribution ambiguity: was this changed by an AI agent or by the human user?

Relying on timing envelopes (e.g., "the AI was running at 2:00 PM") is flawed and vulnerable to race conditions if the human acts concurrently. Instead, we use explicit **Programmatic Breadcrumbs** via native Microsoft extended properties.

**The Strategy:**
- Whenever an AI persona modifies an item, it must batch a programmatic breadcrumb (`com.nexus.aistate` `openTypeExtension` or a static `singleValueExtendedProperty`) into the identical HTTP `PATCH`/`POST` request.
- **Quota Safety Constraints:** Each unique open extension in Outlook is stored in a MAPI named property, which is a finite resource. Each extension is limited to 2 KB of data. To prevent quota exhaustion over thousands of tasks/drafts, the system must use exactly one unified extension namespace (`com.nexus.aistate`) universally.
- **Data Structure:** Included in the breadcrumb is a unique `executionId` and a `lastModifier` persona tag.
- **The Origin Decision Matrix (Deterministic ETag/ChangeKey Tracking):**
  - *Hard Rule:* Relying on `lastModifiedDateTime` and fuzzy-logic sync drift tolerances is **fundamentally unreliable** due to unquantified Exchange asynchronous latencies. We must use deterministic validation instead.
  - **Breadcrumb Missing:** 100% **Human-driven change**. The human interacted with the item naturally.
  - **AI-driven change base recognition:** When an AI mutates an item via a unified `PATCH`, it captures the resulting `changeKey` (ETag) returned by the Graph API and logs it internally.
  - **Human-driven override:** When a Delta payload arrives, if it contains an AI's `com.nexus.aistate` extension, but the item's `changeKey` has mutated past the universally logged ETag from the AI's `PATCH` response, it signifies that a human modified the artifact *after* the AI touched it.

## 4. Core Mechanism 3: The Event-Sourced Materialized View (The Ledger)
Once the Observer Daemon processes and classifies a delta event, it must provide the PR persona with a readable, searchable index. This is where hybrid indexing takes over dynamically.

The Daemon acts as a sync engine. It takes the classified change and writes it to a centralized **Event-Sourced Materialized View**. This is implemented natively via a dedicated **"Nexus Activity Log" Calendar** (treating MS Calendar as a time-series DB) OR a master Git Document (`DDS_Index.md`).

**Taxonomy & Metadata:**
To keep temporal queries lightning-fast, the materialized view stores structured metadata:
- **Date/Time (ISO):** Automatically native to Calendar events or timestamped entries.
- **Domain Subject:** Tagged via categories (e.g., `[JARGON_BRIDGE]`).
- **Status:** Tagged via state flags (e.g., `[COMPLETED]`, `[HUMAN_OVERRIDE]`).
- **Pointers (Referential Lineage):** Graph IDs and WebLinks mapping back to the original artifacts are primarily stored within the unified `openTypeExtension` wrapper to maintain strict referential lineage. However, since this Activity Calendar is a utility tool rather than a user-facing silo, injecting these pointers directly into the HTML body is also perfectly reasonable and encouraged if it clarifies or simplifies the retrieval process.

## 5. Core Mechanism 4: Two-Pass Retrieval (PR Persona Strategy)
Because the operational state is perfectly indexed and compressed, the PR Persona workflow becomes completely surgical:

- **Pass 1 (Structured Metadata Timeline):** The PR persona queries the Materialized Ledger (e.g., "Get all activity log events for the last 3 days for category [JARGON_BRIDGE]"). The context window stays incredibly small and efficient because it only reads timeline markers, status outcomes, and artifact IDs.
- **Pass 2 (Targeted Semantic Fetch):** The PR persona plucks the specific Graph IDs of the completed heavy drafts/tasks it needs and uses `FETCH_NEXUS_CONTEXT` or explicit Graph retrievals to pull *only* those specific raw artifacts for final synthesis.

This permanently eliminates the "Great Wall of Text" failure mode.

***

# Action Plan: Step-by-Step Implementation

### Phase 1: Breadcrumb Injection Logic (Backend APIs)
1. **Define Architecture:** Establish the `com.nexus.aistate` extension schema or `singleValueExtendedProperty` namespace.
2. **Prompts & Engine Updates:** Update `server/prompts.js` and `server/aiExecutor.js` so AI generation payloads structurally define the breadcrumb object on any destructive/constructive action mapping to calendars, tasks, or drafts.
3. **GraphUtility Enhancement & Concurrency Control:** Modify native Graph update/create functions in `server/graphUtility.js` to securely bundle the AI's metadata breadcrumb seamlessly in the exact same `PATCH/POST` payload sent to Microsoft Graph. This prevents optimistic concurrency (`ErrorIrresolvableConflict` / HTTP 412) penalties. The utility must return and persist the new `changeKey` ETag locally after each successful mutation.

### Phase 2: Observer Daemon Foundation
4. **Build Daemon Loop:** Set up `server/observerDaemon.js` that loops on a webhook subscription or scheduled polling interval using MS Graph Delta links.
5. **Token State Management:** Persist `$deltaToken` / `@odata.deltaLink` pointers in local storage, SQLite, or an environment safe key-value cache per user and silo.
6. **Diff & Attribution Engine:** Implement the `Origin Decision Matrix` within the daemon using deterministic ETag comparisons. Instead of relying on unreliable `lastModifiedDateTime` comparisons, the daemon evaluates if the incoming payload's `changeKey` matches the internally logged AI `changeKey` to definitively bucket Human overrides versus AI operations.

### Phase 3: The Materialized View Construction
7. **Activity Ledger Setup:** Programmatically ensure a "Nexus Activity Log" calendar exists. Ensure custom domain categories (e.g., `[COMPLETED]`, `[DOMAIN_TAG]`) are safely registered in the user's Master Category List to prevent UI "category soup".
8. **Daemon Sink:** Configure the Observer Daemon to write its classified delta events (both Human actions and AI actions) as clean, structured timeline entries into the Activity Ledger. Maintain referential lineage by storing target artifact IDs deeply within the unified `openTypeExtension` wrapper, while optionally duplicating them in the HTML body to simplify debugging or processing.

### Phase 4: Persona Retrieval Upgrade
9. **PR Workflow Adjustment:** Update the `PublicRelations` persona instructions. Ban brute-force search requests. Enforce the Two-Pass logic (Pass 1: Query Ledger for state timeline -> Pass 2: Fetch specific artifact IDs).
10. **Human Override Interruption:** Ensure any Delta flagged as a `Human-driven override` immediately fires a high-priority context event to the Context Ingestion Bus, alerting the active AI planning sessions that the human has constrained or updated the playing field.
