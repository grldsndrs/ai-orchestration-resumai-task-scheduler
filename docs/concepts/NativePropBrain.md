Based on the provided Microsoft Graph API documentation and architectural constraints, here is the comprehensive documentation block designed to serve as a strategy map for the AI Code Assistant and developers. 

***

# Architecture Guidelines: Outlook Property Utilization & Metadata Strategy

## 1. Core Philosophy and Primary Directive
**Maximize Native Property Utilization:** The core principle of this codebase is to leverage out-of-the-box Microsoft Graph API properties and existing underlying MAPI properties *before* introducing custom metadata. 

Creating custom properties (via `openTypeExtension` or custom MAPI named properties) consumes a finite quota in the user's Exchange mailbox. Exhausting the MAPI named property quota will cause the scheduling and metadata engines to fail. Therefore, the AI Assistant and developers must strictly follow the decision matrix below.

## 2. Property Selection Decision Matrix
When evaluating how to store, read, or process data on an item (Message, Event, or Task), follow this hierarchy of evaluation:

### Step 1: Use Standard Graph API Metadata (First Choice)
Always check if Microsoft Graph exposes the required field natively at `https://graph.microsoft.com/v1.0/$metadata`. 
*   **Categories/Tagging:** Do not use custom properties to "tag" items. Use the native `categories` string collection. 
    *   *Hard Rule:* You must validate strings against the Master Category List (MCL) via `GET /me/outlook/masterCategories` before applying them to guarantee cross-client syncing (Classic vs. New Outlook).
*   **Lineage & Linking:** Do not use hidden text in the HTML body or custom ID fields to track if a Task came from an Email or Calendar Event. Use the native `linkedResource` collection.
*   **Recurrence:** Use the native `patternedRecurrence` object. Do not attempt to calculate or store future discrete instances using custom fields.

### Step 2: Use Native MAPI Extended Properties (Second Choice)
If the feature is deeply embedded in Outlook but not exposed as a standard Graph API property (e.g., "Pin" status, Mileage, Billing Info), you must map it to the predefined MAPI property using the `singleValueExtendedProperties` resource. 
*   *Protocol Constraint:* To do this, format the MAPI Property Tag from the provided CSV into the Graph API `id` format: `{Property Type} {MAPI Property Tag}`.
*   *Example:* The native Pin status is not exposed in standard Graph. We map to it using the MAPI tag `0x0F02` mapped as `"id": "SystemTime 0x0F02"`.

### Step 3: Use Open Extensions (Last Resort)
Only when business logic dictates custom data (e.g., custom internal business IDs, strategic goals) that has absolutely no native equivalent in the MAPI table, use `openTypeExtension`.
*   *Hard Rule:* Create the **minimum number of extensions required**. Combine all custom variables into a single extension (e.g., `com.yourdomain.metadata`) containing multiple JSON keys.
*   *Hard Rule:* Never dynamically name extensions based on user input or variables, as every newly named extension permanently consumes a slot in the user's MAPI named property quota.

---

## 3. Translation Map: Legacy MAPI / DASL to Graph API Extended Properties

When mapping the native fields from the provided reference CSV to Microsoft Graph API requests, you must transition from the DASL URI or Hex tag to Graph's `singleValueExtendedProperty` format.

**Format Pattern:** `{Type} {Hexadecimal MAPI Tag}`
**Retrieval Rule:** Graph does not return extended properties by default. You must explicitly request them using `$expand=singleValueExtendedProperties($filter=id eq '{Mapped_ID}')`.

### Verified Native MAPI Fallbacks (Examples based on Reference Table)
If the AI Assistant needs to read/write these Outlook concepts, use the following `id` mappings via `singleValueExtendedProperties`:

| Outlook Concept | Reference MAPI Tag | Graph API `id` Equivalent (Type + Tag) | Notes & Constraints |
| :--- | :--- | :--- | :--- |
| **Pin Status** | `0x0F02` | `SystemTime 0x0F02` | State requires far-future date (e.g., `4500-09-30 00:00:00Z`). To unpin, remove the property entirely. |
| **Billing Information** | `0x8535` | `String 0x8535` | Standard MAPI string fallback. |
| **Mileage** | `0x8534` | `String 0x8534` | Standard MAPI string fallback. |
| **Task Status** | `0x8101` | `Integer 0x8101` | Only if native `status` enum on `todoTask` is insufficient. |
| **Message Class** | `0x001A` | `String 0x001A` | Useful for identifying exact underlying Exchange item types. |
| **Clean Global Obj ID**| `0x0023` | `Binary 0x0023` | Useful for strict calendar thread tracking if standard IDs change. |

*(Note for AI: When encountering a MAPI tag from the reference table not explicitly listed above, determine its standard Type (String, Integer, SystemTime, Binary, Boolean) and append the `0x...` hex code to query it via Graph API).*

---

## 4. Protocol Constraints & Schema Validation: Concurrency & Field Hijacking

When managing state (via standard properties, hijacked properties, or our tracked extended properties), Exchange enforces strict schema validation and optimistic concurrency controls.

### The Read-Only Draft Constraint (e.g., `replyTo`)
*   **Irreversible State:** Microsoft Graph API explicitly restricts modifying fields such as `replyTo`, `subject`, `toRecipients`, and `ccRecipients` on **delivered items**. These are classified as sensitive properties and are only mutable while `isDraft == true`. 
*   **Result:** Attempting to update `replyTo` (or `PR_REPLY_RECIPIENT_NAMES`) on a received message to track internal state will fail. Do not deprecate `NexusOriginalFolderId` in favor of core standard headers. 

### Hijacking Native Fields & `changeKey` Penalties (`412 ErrorIrresolvableConflict`)
To avoid MAPI quota limits, developers sometimes "hijack" native string properties (e.g., `PR_TASK_DELEGATOR` or `PR_FLAG_REQUEST`). However, doing so for *rapid* background state tracking triggers severe sync penalties:
*   **The ETag Synchronization:** Modifying *any* property generates a new `changeKey` (ETag) across the Exchange back-end.
*   **Requirement (Batched Commits):** Multiple sequential metadata manipulations (e.g., updating categories, flag statuses, and extended properties) MUST be batched into a single unified `PATCH` payload. 
*   **Requirement (Stale Data Avoidance):** If an item is modified sequentially in a workflow (e.g., creating a draft reply, then applying categories), you MUST explicitly execute a `GET` operation to fetch the fresh `changeKey` immediately prior to the next `PATCH` execution to avoid `412 ErrorIrresolvableConflict`.

Our custom extension `String {00020329-0000-0000-C000-000000000046} Name NexusOriginalFolderId` leverages a single static property namespace. Because we do not dynamically generate new property names, it consumes exactly **one** quota slot across the entire mailbox, guaranteeing stability while sidestepping read-only and UI collision restrictions.

---

## 5. Query Limitations and Failure Modes

When utilizing the MAPI extended properties mapped above, the AI Code Assistant must account for endpoint-specific filtering constraints:

### Mail (`message`) and Calendar (`event`) API
*   **Filtering:** Server-side filtering is supported but requires strict syntax.
*   **Syntax Rule:** You must use the OData `Any` lambda operator with URL encoding for reserved characters.
    *   *Example:* `$filter=singleValueExtendedProperties/Any(ep: ep/id eq 'String 0x8535' and ep/value eq 'Billable')`
*   **Silent Failures:** Malformed MAPI GUIDs or hex codes will return a `200 OK` on a `PATCH` request but silently drop the property. 

### To Do API (`todoTask`)
*   **Filtering:** Server-side `$filter` on `singleValueExtendedProperties` is **strictly unsupported**. Attempting to do so will result in a `400 Bad Request` (`CollectionNavigationNode operation is not supported`).
*   **Resolution:** When building integrations against Microsoft To-Do tasks, rely entirely on client-side filtering if utilizing MAPI extended properties, or rely on Graph API `openTypeExtension` if robust dependency tracking is required for tasks.

### Outlook MAPI Field Reference (Tasks, Calendar, Mail)

**What this table is**  
This is a single, consolidated CSV table that maps common and lesser‑used Outlook fields for **Tasks**, **Calendar**, and **Mail** folders to their **MAPI property tags** and **DASL property URIs**. Use it as a developer reference for automation, PowerShell, VBA, add‑ins, or Extended MAPI calls. Each row is scoped to a folder type so you can filter or import only the rows you need.

**How to use it**  
- **DASL URIs** (the `http://schemas.microsoft.com/mapi/proptag/...` strings) are what you pass to `PropertyAccessor.GetProperty` or `SetProperty` in Outlook automation.  
- **MAPI Property Tag** shows the hex tag and the common `PR_` name for quick lookup.  
- **FolderType** indicates whether the field is primarily used for **Tasks**, **Calendar**, or **Mail** (some fields appear in multiple folder types).  
- Example (VBA):  
  ```vb
  val = item.PropertyAccessor.GetProperty("http://schemas.microsoft.com/mapi/proptag/0x0037001E")
  ```  
  That retrieves **Subject** (`PR_SUBJECT`) for the current item.

---

### Combined CSV table
```
FolderType,Display Name,MAPI Property Tag,DASL URI
Tasks,Subject,PR_SUBJECT (0x0037),http://schemas.microsoft.com/mapi/proptag/0x0037001E
Tasks,Body,PR_BODY (0x1000),http://schemas.microsoft.com/mapi/proptag/0x1000001E
Tasks,Start Date,PR_START_DATE (0x0060),http://schemas.microsoft.com/mapi/proptag/0x00600040
Tasks,Due Date,PR_DUE_DATE (0x0006),http://schemas.microsoft.com/mapi/proptag/0x00060040
Tasks,Date Completed,PR_TASK_DATE_COMPLETED (0x810F),http://schemas.microsoft.com/mapi/proptag/0x810F0040
Tasks,Status,PR_TASK_STATUS (0x8101),http://schemas.microsoft.com/mapi/proptag/0x81010003
Tasks,Percent Complete,PR_TASK_PERCENT_COMPLETE (0x8102),http://schemas.microsoft.com/mapi/proptag/0x81020003
Tasks,Priority / Importance,PR_IMPORTANCE (0x0017),http://schemas.microsoft.com/mapi/proptag/0x00170003
Tasks,Reminder Time,PR_REMINDER_TIME (0x8502),http://schemas.microsoft.com/mapi/proptag/0x85020040
Tasks,Reminder Set,PR_REMINDER_SET (0x8503),http://schemas.microsoft.com/mapi/proptag/0x8503000B
Tasks,Reminder Sound File,PR_REMINDER_SOUND_FILE (0x8501),http://schemas.microsoft.com/mapi/proptag/0x8501001E
Tasks,Categories,PR_CATEGORIES (0xF100),http://schemas.microsoft.com/mapi/proptag/0xF100001E
Tasks,Owner,PR_TASK_OWNER (0x811F),http://schemas.microsoft.com/mapi/proptag/0x811F001E
Tasks,Delegator,PR_TASK_DELEGATOR (0x8120),http://schemas.microsoft.com/mapi/proptag/0x8120001E
Tasks,Assigned By,PR_TASK_ASSIGNED_BY (0x8121),http://schemas.microsoft.com/mapi/proptag/0x8121001E
Tasks,Assigned To,PR_TASK_ASSIGNED_TO (0x8122),http://schemas.microsoft.com/mapi/proptag/0x8122001E
Tasks,Is Recurring,PR_TASK_IS_RECURRING (0x8126),http://schemas.microsoft.com/mapi/proptag/0x8126000B
Tasks,Recurrence Pattern,PR_TASK_RECURRENCE_PATTERN (0x8127),http://schemas.microsoft.com/mapi/proptag/0x8127001E
Tasks,Team Task,PR_TASK_TEAM_TASK (0x8128),http://schemas.microsoft.com/mapi/proptag/0x8128000B
Tasks,Actual Work,PR_TASK_ACTUAL_WORK (0x8110),http://schemas.microsoft.com/mapi/proptag/0x81100003
Tasks,Total Work,PR_TASK_TOTAL_WORK (0x8111),http://schemas.microsoft.com/mapi/proptag/0x81110003
Tasks,Billing Information,PR_BILLING_INFORMATION (0x8535),http://schemas.microsoft.com/mapi/proptag/0x8535001E
Tasks,Mileage,PR_MILEAGE (0x8534),http://schemas.microsoft.com/mapi/proptag/0x8534001E
Tasks,Companies,PR_COMPANIES (0x3A16),http://schemas.microsoft.com/mapi/proptag/0x3A16001E
Tasks,EntryID,PR_ENTRYID (0x0FFF),http://schemas.microsoft.com/mapi/proptag/0x0FFF0102
Tasks,Conversation Topic,PR_CONVERSATION_TOPIC (0x0070),http://schemas.microsoft.com/mapi/proptag/0x0070001E
Tasks,Message Class,PR_MESSAGE_CLASS (0x001A),http://schemas.microsoft.com/mapi/proptag/0x001A001E
Tasks,Created,PR_CREATION_TIME (0x3007),http://schemas.microsoft.com/mapi/proptag/0x30070040
Tasks,Modified,PR_LAST_MODIFICATION_TIME (0x3008),http://schemas.microsoft.com/mapi/proptag/0x30080040
Tasks,Has Attachments,PR_HASATTACH (0x0E1B),http://schemas.microsoft.com/mapi/proptag/0x0E1B000B
Tasks,Attachment Count,PR_ATTACHMENT_COUNT (0x0E21),http://schemas.microsoft.com/mapi/proptag/0x0E210003
Tasks,Internet Message ID,PR_INTERNET_MESSAGE_ID (0x1035),http://schemas.microsoft.com/mapi/proptag/0x1035001E
Tasks,Read,PR_READ (0x0E69),http://schemas.microsoft.com/mapi/proptag/0x0E69000B
Tasks,Message Flags,PR_MESSAGE_FLAGS (0x0E07),http://schemas.microsoft.com/mapi/proptag/0x0E070003
Tasks,Global Object ID,PR_GLOBAL_OBJECT_ID (0x0033),http://schemas.microsoft.com/mapi/proptag/0x00330102
Tasks,Clean Global Object ID,PR_CLEAN_GLOBAL_OBJECT_ID (0x0023),http://schemas.microsoft.com/mapi/proptag/0x00230102
Tasks,Flag Status,PR_FLAG_STATUS (0x1090),http://schemas.microsoft.com/mapi/proptag/0x10900003
Tasks,Flag Request,PR_FLAG_REQUEST (0x1091),http://schemas.microsoft.com/mapi/proptag/0x1091001E
Tasks,Icon Index,PR_ICON_INDEX (0x1080),http://schemas.microsoft.com/mapi/proptag/0x10800003
Tasks,Flag Complete Time,PR_FLAG_COMPLETE_TIME (0x1092),http://schemas.microsoft.com/mapi/proptag/0x10920040
Tasks,User Properties (custom),PR_USER_PROPERTIES (0x36E0),http://schemas.microsoft.com/mapi/proptag/0x36E0001F
Tasks,User Defined Property (example),PR_USER_DEFINED_PROPERTY (0x0FF4),http://schemas.microsoft.com/mapi/proptag/0x0FF4001E
Tasks,Retention Policy Tag,PR_POLICY_TAG (0x3019),http://schemas.microsoft.com/mapi/proptag/0x3019001E
Tasks,Retention Period,PR_RETENTION_PERIOD (0x301A),http://schemas.microsoft.com/mapi/proptag/0x301A0003
Tasks,Archive Date,PR_ARCHIVE_DATE (0x301B),http://schemas.microsoft.com/mapi/proptag/0x301B0040
Tasks,AutoArchive Settings,PR_AUTO_ARCHIVE (0x301C),http://schemas.microsoft.com/mapi/proptag/0x301C000B
Tasks,Policy Description,PR_POLICY_DESCRIPTION (0x301D),http://schemas.microsoft.com/mapi/proptag/0x301D001E
Tasks,Conflict Status,PR_CONFLICT_STATUS (0x0E0F),http://schemas.microsoft.com/mapi/proptag/0x0E0F0003
Tasks,Sync Issues,PR_SYNC_ISSUES (0x67FF),http://schemas.microsoft.com/mapi/proptag/0x67FF000B
Tasks,Reminder Override Default,PR_REMINDER_OVERRIDE_DEFAULT (0x850F),http://schemas.microsoft.com/mapi/proptag/0x850F000B
Tasks,Reminder Play Sound,PR_REMINDER_PLAY_SOUND (0x8510),http://schemas.microsoft.com/mapi/proptag/0x8510000B
Tasks,Sensitivity,PR_SENSITIVITY (0x0036),http://schemas.microsoft.com/mapi/proptag/0x00360003
Tasks,Sensitivity Description,PR_SENSITIVITY_DESCRIPTION (0x0037),http://schemas.microsoft.com/mapi/proptag/0x0037001E
Calendar,Subject,PR_SUBJECT (0x0037),http://schemas.microsoft.com/mapi/proptag/0x0037001E
Calendar,Body / Description,PR_BODY (0x1000),http://schemas.microsoft.com/mapi/proptag/0x1000001E
Calendar,Start Time,PR_START_DATE (0x0060),http://schemas.microsoft.com/mapi/proptag/0x00600040
Calendar,End Time,PR_END_DATE (0x0007),http://schemas.microsoft.com/mapi/proptag/0x00070040
Calendar,All Day Event,PR_ALL_DAY_EVENT (0x8212),http://schemas.microsoft.com/mapi/proptag/0x8212000B
Calendar,Location,PR_LOCATION (0x3A1C),http://schemas.microsoft.com/mapi/proptag/0x3A1C001E
Calendar,Organizer,PR_ORGANIZER_NAME (0x0C1A),http://schemas.microsoft.com/mapi/proptag/0x0C1A001E
Calendar,Required Attendees,PR_REQUIRED_ATTENDEES (0x0E04),http://schemas.microsoft.com/mapi/proptag/0x0E04001E
Calendar,Optional Attendees,PR_OPTIONAL_ATTENDEES (0x0E03),http://schemas.microsoft.com/mapi/proptag/0x0E03001E
Calendar,Resources,PR_RESOURCES (0x0E1D),http://schemas.microsoft.com/mapi/proptag/0x0E1D001E
Calendar,Meeting Status,PR_MEETING_STATUS (0x0E06),http://schemas.microsoft.com/mapi/proptag/0x0E060003
Calendar,Response Status,PR_RESPONSE_STATUS (0x0E12),http://schemas.microsoft.com/mapi/proptag/0x0E120003
Calendar,Busy Status,PR_BUSY_STATUS (0x8205),http://schemas.microsoft.com/mapi/proptag/0x82050003
Calendar,Recurrence Blob,PR_RECURRENCE (0x8216),http://schemas.microsoft.com/mapi/proptag/0x8216001F
Calendar,Recurrence Pattern,PR_RECURRENCE_PATTERN (0x8217),http://schemas.microsoft.com/mapi/proptag/0x8217001E
Calendar,Is Recurring,PR_APPOINTMENT_RECUR (0x8215),http://schemas.microsoft.com/mapi/proptag/0x8215000B
Calendar,Reminder Time,PR_REMINDER_TIME (0x8502),http://schemas.microsoft.com/mapi/proptag/0x85020040
Calendar,Reminder Set,PR_REMINDER_SET (0x8503),http://schemas.microsoft.com/mapi/proptag/0x8503000B
Calendar,Reminder Play Sound,PR_REMINDER_PLAY_SOUND (0x8510),http://schemas.microsoft.com/mapi/proptag/0x8510000B
Calendar,Reminder File Path,PR_REMINDER_SOUND_FILE (0x8501),http://schemas.microsoft.com/mapi/proptag/0x8501001E
Calendar,Meeting Workspace URL,PR_MEETING_WORKSPACE_URL (0x3A20),http://schemas.microsoft.com/mapi/proptag/0x3A20001E
Calendar,Conference Type,PR_CONFERENCE_TYPE (0x3A21),http://schemas.microsoft.com/mapi/proptag/0x3A210003
Calendar,Online Meeting Provider,PR_ONLINE_MEETING_PROVIDER (0x3A22),http://schemas.microsoft.com/mapi/proptag/0x3A22001E
Calendar,Online Meeting URL,PR_ONLINE_MEETING_URL (0x3A23),http://schemas.microsoft.com/mapi/proptag/0x3A23001E
Calendar,Sensitivity,PR_SENSITIVITY (0x0036),http://schemas.microsoft.com/mapi/proptag/0x00360003
Calendar,Importance,PR_IMPORTANCE (0x0017),http://schemas.microsoft.com/mapi/proptag/0x00170003
Calendar,Categories,PR_CATEGORIES (0xF100),http://schemas.microsoft.com/mapi/proptag/0xF100001E
Calendar,EntryID,PR_ENTRYID (0x0FFF),http://schemas.microsoft.com/mapi/proptag/0x0FFF0102
Calendar,Global Object ID,PR_GLOBAL_OBJECT_ID (0x0033),http://schemas.microsoft.com/mapi/proptag/0x00330102
Calendar,Clean Global Object ID,PR_CLEAN_GLOBAL_OBJECT_ID (0x0023),http://schemas.microsoft.com/mapi/proptag/0x00230102
Calendar,Recurrence Start,PR_RECURRENCE_START (0x8218),http://schemas.microsoft.com/mapi/proptag/0x82180040
Calendar,Recurrence End,PR_RECURRENCE_END (0x8219),http://schemas.microsoft.com/mapi/proptag/0x82190040
Calendar,Organizer Email,PR_ORGANIZER_EMAIL (0x0C1F),http://schemas.microsoft.com/mapi/proptag/0x0C1F001E
Calendar,Response Requested,PR_RESPONSE_REQUESTED (0x0E0B),http://schemas.microsoft.com/mapi/proptag/0x0E0B000B
Calendar,Has Attachments,PR_HASATTACH (0x0E1B),http://schemas.microsoft.com/mapi/proptag/0x0E1B000B
Calendar,Attachment Count,PR_ATTACHMENT_COUNT (0x0E21),http://schemas.microsoft.com/mapi/proptag/0x0E210003
Calendar,Created,PR_CREATION_TIME (0x3007),http://schemas.microsoft.com/mapi/proptag/0x30070040
Calendar,Modified,PR_LAST_MODIFICATION_TIME (0x3008),http://schemas.microsoft.com/mapi/proptag/0x30080040
Calendar,Location Latitude,PR_LOCATION_LATITUDE (0x3A24),http://schemas.microsoft.com/mapi/proptag/0x3A240005
Calendar,Location Longitude,PR_LOCATION_LONGITUDE (0x3A25),http://schemas.microsoft.com/mapi/proptag/0x3A250005
Calendar,Time Zone,PR_TIME_ZONE (0x3A26),http://schemas.microsoft.com/mapi/proptag/0x3A26001E
Calendar,Free/Busy EntryIDs,PR_FREEBUSY_ENTRYIDS (0x6843),http://schemas.microsoft.com/mapi/proptag/0x6843001F
Calendar,Recurrence Type,PR_RECURRENCE_TYPE (0x8214),http://schemas.microsoft.com/mapi/proptag/0x82140003
Calendar,Reminder Override Default,PR_REMINDER_OVERRIDE_DEFAULT (0x850F),http://schemas.microsoft.com/mapi/proptag/0x850F000B
Calendar,Policy Tag,PR_POLICY_TAG (0x3019),http://schemas.microsoft.com/mapi/proptag/0x3019001E
Calendar,Retention Period,PR_RETENTION_PERIOD (0x301A),http://schemas.microsoft.com/mapi/proptag/0x301A0003
Calendar,Archive Date,PR_ARCHIVE_DATE (0x301B),http://schemas.microsoft.com/mapi/proptag/0x301B0040
Mail,Subject,PR_SUBJECT (0x0037),http://schemas.microsoft.com/mapi/proptag/0x0037001E
Mail,Body,PR_BODY (0x1000),http://schemas.microsoft.com/mapi/proptag/0x1000001E
Mail,From,PR_SENDER_NAME (0x0C1A),http://schemas.microsoft.com/mapi/proptag/0x0C1A001E
Mail,From Email,PR_SENDER_EMAIL_ADDRESS (0x0C1F),http://schemas.microsoft.com/mapi/proptag/0x0C1F001E
Mail,To Recipients,PR_DISPLAY_TO (0x0E04),http://schemas.microsoft.com/mapi/proptag/0x0E04001E
Mail,Cc Recipients,PR_DISPLAY_CC (0x0E03),http://schemas.microsoft.com/mapi/proptag/0x0E03001E
Mail,Bcc Recipients,PR_DISPLAY_BCC (0x0E02),http://schemas.microsoft.com/mapi/proptag/0x0E02001E
Mail,Reply To,PR_REPLY_RECIPIENT_NAMES (0x0042),http://schemas.microsoft.com/mapi/proptag/0x0042001E
Mail,EntryID,PR_ENTRYID (0x0FFF),http://schemas.microsoft.com/mapi/proptag/0x0FFF0102
Mail,Message Class,PR_MESSAGE_CLASS (0x001A),http://schemas.microsoft.com/mapi/proptag/0x001A001E
Mail,Internet Message ID,PR_INTERNET_MESSAGE_ID (0x1035),http://schemas.microsoft.com/mapi/proptag/0x1035001E
Mail,Conversation ID,PR_CONVERSATION_INDEX (0x0071),http://schemas.microsoft.com/mapi/proptag/0x00710102
Mail,Conversation Topic,PR_CONVERSATION_TOPIC (0x0070),http://schemas.microsoft.com/mapi/proptag/0x0070001E
Mail,Received Time,PR_MESSAGE_DELIVERY_TIME (0x0E06),http://schemas.microsoft.com/mapi/proptag/0x0E060040
Mail,Sent Time,PR_CLIENT_SUBMIT_TIME (0x0039),http://schemas.microsoft.com/mapi/proptag/0x00390040
Mail,Created,PR_CREATION_TIME (0x3007),http://schemas.microsoft.com/mapi/proptag/0x30070040
Mail,Modified,PR_LAST_MODIFICATION_TIME (0x3008),http://schemas.microsoft.com/mapi/proptag/0x30080040
Mail,Has Attachments,PR_HASATTACH (0x0E1B),http://schemas.microsoft.com/mapi/proptag/0x0E1B000B
Mail,Attachment Count,PR_ATTACHMENT_COUNT (0x0E21),http://schemas.microsoft.com/mapi/proptag/0x0E210003
Mail,Read Flag,PR_READ (0x0E69),http://schemas.microsoft.com/mapi/proptag/0x0E69000B
Mail,Message Flags,PR_MESSAGE_FLAGS (0x0E07),http://schemas.microsoft.com/mapi/proptag/0x0E070003
Mail,Importance,PR_IMPORTANCE (0x0017),http://schemas.microsoft.com/mapi/proptag/0x00170003
Mail,Sensitivity,PR_SENSITIVITY (0x0036),http://schemas.microsoft.com/mapi/proptag/0x00360003
Mail,Categories,PR_CATEGORIES (0xF100),http://schemas.microsoft.com/mapi/proptag/0xF100001E
Mail,Flag Status,PR_FLAG_STATUS (0x1090),http://schemas.microsoft.com/mapi/proptag/0x10900003
Mail,Flag Request,PR_FLAG_REQUEST (0x1091),http://schemas.microsoft.com/mapi/proptag/0x1091001E
Mail,Flag Complete Time,PR_FLAG_COMPLETE_TIME (0x1092),http://schemas.microsoft.com/mapi/proptag/0x10920040
Mail,Delivery Time,PR_MESSAGE_DELIVERY_TIME (0x0E06),http://schemas.microsoft.com/mapi/proptag/0x0E060040
Mail,Received By,PR_RECEIVED_BY_NAME (0x0040),http://schemas.microsoft.com/mapi/proptag/0x0040001E
Mail,Sender SMTP Address,PR_SENDER_SMTP_ADDRESS (0x5D01),http://schemas.microsoft.com/mapi/proptag/0x5D01001E
Mail,Return Path,PR_RETURN_PATH (0x0044),http://schemas.microsoft.com/mapi/proptag/0x0044001E
Mail,Original Message ID,PR_ORIGINAL_MESSAGE_ID (0x1035),http://schemas.microsoft.com/mapi/proptag/0x1035001E
Mail,Thread-Index,PR_THREAD_INDEX (0x0071),http://schemas.microsoft.com/mapi/proptag/0x00710102
Mail,Thread-Topic,PR_THREAD_TOPIC (0x0070),http://schemas.microsoft.com/mapi/proptag/0x0070001E
Mail,Retention Policy Tag,PR_POLICY_TAG (0x3019),http://schemas.microsoft.com/mapi/proptag/0x3019001E
Mail,Retention Period,PR_RETENTION_PERIOD (0x301A),http://schemas.microsoft.com/mapi/proptag/0x301A0003
Mail,Archive Date,PR_ARCHIVE_DATE (0x301B),http://schemas.microsoft.com/mapi/proptag/0x301B0040
Mail,Policy Description,PR_POLICY_DESCRIPTION (0x301D),http://schemas.microsoft.com/mapi/proptag/0x301D001E
Mail,Message Size,PR_MESSAGE_SIZE (0x0E08),http://schemas.microsoft.com/mapi/proptag/0x0E080003
Mail,Spam Confidence Level (SCL),PR_SPAM_CONFIDENCE_LEVEL (0x0E26),http://schemas.microsoft.com/mapi/proptag/0x0E260003
Mail,Transport Message Headers,PR_TRANSPORT_MESSAGE_HEADERS (0x007D),http://schemas.microsoft.com/mapi/proptag/0x007D001E
Mail,Original Sender,PR_ORIGINAL_SENDER_NAME (0x0C1D),http://schemas.microsoft.com/mapi/proptag/0x0C1D001E
```

---

If you want, I can:
- **Filter** this CSV to only the fields you use most, or
- **Add DASL proptag URIs for any additional MAPI hex codes** you need, or
- **Format it as a downloadable CSV** (I can prepare the content here for you to copy).