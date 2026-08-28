src/services/SchedulerService.ts
docs/architecture/prompts.md
docs/architecture/nexus-architecture-blueprint.md
docs/architecture/Architectural-Breakdown.md



**Out answer:** **In New Outlook the user-facing task surface is three linked experiences — Tasks (user-created todo items), Flagged Email (emails surfaced as tasks), and Planned (a chronological timeline of all due-date tasks) — and they’re designed for different workflows: capture, inbox follow-up, and time-based planning respectively.**   [Microsoft Support](https://support.microsoft.com/en-us/office/using-microsoft-to-do-with-flagged-email-from-outlook-f90c37b0-4453-4756-a6d5-e2ef8d33b395)  [storylane.io](https://www.storylane.io/tutorials/how-to-use-planned-view-in-microsoft-to-do)

### Use-case summary (what people actually do)
#### Capture and quick actions — **Tasks**
- **Primary goal:** Capture standalone work, checklists, and short action items you create directly in To Do or Outlook Tasks.  
- **Typical actions:** create task, add steps/checklist, set priority, assign due date or reminder, add notes.   [Microsoft Support](https://support.microsoft.com/en-us/office/using-microsoft-to-do-with-flagged-email-from-outlook-f90c37b0-4453-4756-a6d5-e2ef8d33b395)

#### Inbox follow-up — **Flagged Email**
- **Primary goal:** Turn an email that needs follow-up into an actionable task without losing the email context.  
- **Behavior:** Flagging an email in Outlook populates the **Flagged Email** list in To Do; the task includes the email subject and a preview and links back to the original message. Only items from your primary mailbox sync; shared mailboxes are not supported.   [Microsoft Support](https://support.microsoft.com/en-us/office/using-microsoft-to-do-with-flagged-email-from-outlook-f90c37b0-4453-4756-a6d5-e2ef8d33b395)  [Guiding Tech](https://www.guidingtech.com/how-to-manage-flagged-emails-outlook/)

#### Time management and sequencing — **Planned view**
- **Primary goal:** See every task with a due date across lists in a single chronological timeline so you can spot conflicts and plan your workload.  
- **Behavior:** Planned aggregates due-date tasks from all lists and shows them by date; it’s used for workload smoothing and scheduling.   [storylane.io](https://www.storylane.io/tutorials/how-to-use-planned-view-in-microsoft-to-do)  [storylane.io](https://www.storylane.io/tutorials/how-to-use-planned-view-in-microsoft-to-do)

---

### How these experiences work together (practical flows)
1. **Capture → Schedule:** Create a quick task in Tasks, then add a due date so it appears in **Planned** for scheduling.   [storylane.io](https://www.storylane.io/tutorials/how-to-use-planned-view-in-microsoft-to-do)  
2. **Email → Action:** Flag an email in Outlook → it appears in **Flagged Email**; from there you can set a due date or add it to **My Day** or another list.   [Microsoft Support](https://support.microsoft.com/en-us/office/using-microsoft-to-do-with-flagged-email-from-outlook-f90c37b0-4453-4756-a6d5-e2ef8d33b395)  
3. **Team work visibility:** Planner assignments can surface in To Do under **Assigned to me**, so work assigned in Planner shows alongside personal tasks for planning.   [Microsoft Support](https://support.microsoft.com/en-us/planner/see-planner-tasks-in-microsoft-to-do)  [TheWindowsClub](https://www.thewindowsclub.com/how-to-see-microsoft-planner-tasks-in-microsoft-to-do)

---

### Quick decision table (when to use which)
| **Need** | **Use Tasks** | **Use Flagged Email** | **Use Planned** |
|---|---:|---:|---:|
| Capture a quick to-do | **Yes** | No | No |
| Turn an email into work | No | **Yes** | Yes (after due date set) |
| See all upcoming deadlines | No | No | **Yes** |
| Track Planner assignments | No | No | **Yes** via Assigned to me |

---

### Practical recommendations and pitfalls
- **Recommendation:** Use **Flagged Email** for inbox-driven follow-ups and **Planned** for weekly scheduling reviews; keep quick capture in **Tasks**.   [Microsoft Support](https://support.microsoft.com/en-us/office/using-microsoft-to-do-with-flagged-email-from-outlook-f90c37b0-4453-4756-a6d5-e2ef8d33b395)  [storylane.io](https://www.storylane.io/tutorials/how-to-use-planned-view-in-microsoft-to-do)  
- **Pitfalls:** Flagged-email sync is limited to primary mailboxes; Planner tasks require enabling the Planner connection in To Do settings.   [Microsoft Support](https://support.microsoft.com/en-us/office/using-microsoft-to-do-with-flagged-email-from-outlook-f90c37b0-4453-4756-a6d5-e2ef8d33b395)  [Microsoft Support](https://support.microsoft.com/en-us/planner/see-planner-tasks-in-microsoft-to-do)

**Short answer:** **In the Graph API the three New Outlook surfaces map to different resources and signals: user-created Tasks are `todoTask` in a `todoTaskList`; Flagged Email is an Outlook `message` with `flag` metadata that can be surfaced or converted into a `todoTask` (often linked via a `linkedResource`); Planned is a *view* (client-side aggregation) of all `todoTask` items with due dates across lists and sources.**   [Microsoft Learn](https://learn.microsoft.com/en-us/graph/todo-concept-overview)  [Microsoft Learn](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0)

### How the use cases are distinguished in the API
#### 1. **Tasks (capture / user-created)**
- **API mapping:** `todoTask` inside a `todoTaskList`.  
- **Key fields:** `title`, `body`, `dueDateTime`, `reminderDateTime`, `status`, `importance`.  
- **Endpoints:** `GET /me/todo/lists/{listId}/tasks`, `POST /me/todo/lists/{listId}/tasks`.   [Microsoft Learn](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0)

#### 2. **Flagged Email (inbox follow-up)**
- **API mapping:** The email remains an Exchange `message` resource; its follow-up state is in the `flag` property (`flag/flagStatus`). Clients (To Do / Outlook) surface flagged messages in the **Flagged Email** list and may create a corresponding `todoTask` or a `linkedResource` that points back to the message.   [community.powerplatform.com](https://community.powerplatform.com/forums/thread/details/?threadid=aee05882-636a-4703-a89b-e9ebb68e6c5e)  [Github](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/api-reference/beta/api/todotask-post-linkedresources.md)
- **Practical patterns:**  
  - Query flagged messages: `GET /me/messages?$select=subject,flag&$filter=flag/flagStatus eq 'flagged'`.   [community.powerplatform.com](https://community.powerplatform.com/forums/thread/details/?threadid=aee05882-636a-4703-a89b-e9ebb68e6c5e)  
  - Optionally create a `todoTask` and attach a `linkedResource` with `webUrl`/`externalId` to preserve the email link.   [Github](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/api-reference/beta/api/todotask-post-linkedresources.md)

#### 3. **Planned (time-based aggregation)**
- **API mapping:** **No single server resource** called “Planned”; it’s a client-side chronological aggregation of `todoTask` items (and tasks surfaced from Planner/Assigned-to-me) filtered by `dueDateTime`. To reproduce Planned you query tasks across lists and sort/group by `dueDateTime`.   [Microsoft Learn](https://learn.microsoft.com/en-us/graph/todo-concept-overview)  [Microsoft Learn](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0)

---

### Quick comparison table

| Surface | Server resource | How to detect via API | Typical endpoint |
|---|---:|---|---|
| **Tasks** | `todoTask` | Exists in `todoTaskList`; has `title`, `dueDateTime` | `GET /me/todo/lists/{id}/tasks`.   [Microsoft Learn](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0) |
| **Flagged Email** | `message` with `flag` | `flag/flagStatus eq 'flagged'`; optionally linked to `todoTask` via `linkedResource` | `GET /me/messages?...filter=flag/flagStatus eq 'flagged'`.   [community.powerplatform.com](https://community.powerplatform.com/forums/thread/details/?threadid=aee05882-636a-4703-a89b-e9ebb68e6c5e)  [Github](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/api-reference/beta/api/todotask-post-linkedresources.md) |
| **Planned** | *Aggregation* | Tasks with non-null `dueDateTime` across lists; include Planner `assignedTo` items if integrated | Query all lists and filter/sort by `dueDateTime`.   [Microsoft Learn](https://learn.microsoft.com/en-us/graph/todo-concept-overview)  [Microsoft Learn](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0) |

---

### Recommendations, pitfalls, and implementation notes
- **To reproduce UI behavior:** maintain a server-side index or use delta queries on `todoTask` collections and `message` flag changes, then build a client “Planned” view by merging tasks with `dueDateTime`.   [Microsoft Learn](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0)  
- **Use `linkedResource`** when converting flagged emails to tasks so the task retains a reliable link back to the original message.   [Github](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/api-reference/beta/api/todotask-post-linkedresources.md)  
- **Pitfalls:** flagged emails are still `message` objects (not native tasks) so forgetting to sync flag changes will cause UI divergence; Planner/Assigned tasks require separate Planner APIs and mapping.   [Microsoft Learn](https://learn.microsoft.com/en-us/graph/todo-concept-overview)  [Microsoft Learn](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0)

**Sources:** Microsoft To Do API overview and usage, linkedResource docs, and guidance for querying flagged messages.   [Microsoft Learn](https://learn.microsoft.com/en-us/graph/todo-concept-overview)  [Microsoft Learn](https://learn.microsoft.com/en-us/graph/api/resources/todo-overview?view=graph-rest-1.0)  [Github](https://github.com/microsoftgraph/microsoft-graph-docs-contrib/blob/main/api-reference/beta/api/todotask-post-linkedresources.md)  [community.powerplatform.com](https://community.powerplatform.com/forums/thread/details/?threadid=aee05882-636a-4703-a89b-e9ebb68e6c5e)