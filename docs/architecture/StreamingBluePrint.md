Blueprint: Large File (250MB CSV) Processing Architecture
Based on the official constraints and protocols retrieved from the Library, the system architecture for handling massive datasets (like a 250MB CSV) must bypass Exchange email attachments and memory-bound flat file reads.
1. Storage & Reference (The "Where"):
Location: The 250MB CSV must reside in OneDrive or SharePoint. It cannot be attached to an Exchange message (which has a hard limit of 150MB).
Persona Awareness: The Operations Governor and personas will be made aware of the file via a OneDrive DriveItem ID or a sharing link included in the context or email body, rather than looking for a native email attachment.
2. Safe Retrieval (The "How"):
Streaming Download: The Node.js backend (graphUtility.js) will query the DriveItem to obtain the @microsoft.graph.downloadUrl or use the /contentStream endpoint.
Memory Shield: We will strictly use a Node Readable stream to fetch the data. We will not use standard await response.text() or buffer the file into memory, which would crash the V8 engine (OOM).
3. Stream Parsing (The "Processing"):
PapaParse Node Streaming: We will integrate papaparse and pipe the HTTP response stream directly into Papa.parse(Papa.NODE_STREAM_INPUT).
Garbage Collection: Data will be processed row-by-row via the data event listener.
Context Distillation: Because we cannot pass 250MB of raw text to the LLM context window, the stream parser will aggregate a statistical summary (headers, row counts, sample data, distinct values) or extract a truncated subset. This "distilled context" is what the personas will actually read and act upon.
### Step-by-Step Action Plan (Adjusted for Protocol Constraints)

1. Dependency Installation & Environment Check:
Run `npm install papaparse` to add the required streaming CSV parser to `package.json`.
Ensure the Node.js runtime is v17.0.0+ to natively support `stream.Readable.fromWeb()`.

2. Extend GraphUtility for OneDrive Streaming:
Add a new method `getDriveItemStream(accessToken, driveId, itemId)` in `server/graphUtility.js` that fetches the DriveItem metadata.
*Constraint Handling:* Explicitly check for `@microsoft.graph.downloadUrl`. If missing (e.g., due to sensitivity labels in app-only contexts), throw a structured error to the persona.
*Stream Conversion:* Once the `fetch()` request is made to the download URL, convert the returned Web Stream (`response.body`) into a Node stream using `stream.Readable.fromWeb(response.body)`.

3. Implement CSV Stream Aggregator:
Create a specialized parsing function (e.g., in `server/csvService.js`) that takes the converted Node `Readable` stream and pipes it into `Papa.parse(Papa.NODE_STREAM_INPUT, config)`.
Implement row-by-row logic via the `data` event to capture column headers, count total rows, and keep a sample of the first 50 rows.

4. Update Operations Governor (OG) Ingestion:
Modify the OG's context ingestion logic to recognize OneDrive links or specific DriveItem IDs in the email body.
*Robust Link Resolution:* Because simple regex extraction can be fragile, implement Graph API sharing link resolution (`/shares/{base64-encoded-url}`) to reliably resolve unstructured links to explicit DriveItem IDs.
When detected, trigger the CSV Stream Aggregator instead of the standard attachment parser.

5. Inject Distilled Context & Dynamic Querying:
Format the resulting CSV summary (Headers, Row Count, Data Sample) into markdown and append it to the active context passed to the personas.
*Deep Query Fallback:* Acknowledge that a 50-row sample is insufficient for deep analytics. Introduce a specialized tool or backend route (e.g., `QUERY_CSV_DATA`) that allows the AI persona to request specific filtering or row-seeking on the backend, which will re-stream the file and return targeted results without choking on the full 250MB payload.

Based on the provided documentation, here are the relevant protocol constraints and hard rules regarding Microsoft Graph large file retrieval, PapaParse streaming on Node.js, and stream conversion:

### Protocol Constraints & Hard Rules

#### 1. Microsoft Graph API: Large File Retrieval (OneDrive DriveItem)
*   **Download URL Constraint:** Query the `DriveItem` metadata to extract the `@microsoft.graph.downloadUrl` property. The Node.js backend must then make an HTTP GET request to this specific pre-authenticated URL. 
*   **Memory Constraint:** Attempting to retrieve a 250MB file using a standard `GET /content` call that buffers directly into memory will trigger a memory overflow/timeout crash.

#### 2. Node.js Backend: Stream Parsing Large CSV Files
*   **Hard Rule (PapaParse Node Streaming):** If `PapaParse` is utilized for CSV ingestion on the Node.js backend, the standard browser `file` or string parsing methods must be bypassed. Parsing a 250MB CSV string into memory simultaneously will cause the Node.js V8 engine to hit heap limits and result in an Out-of-Memory (OOM) crash.
*   **Implementation Protocol:** The backend must pass a Readable Stream (sourced directly from the Microsoft Graph download request) into the parser using the designated constant: `Papa.parse(Papa.NODE_STREAM_INPUT, config)`. This explicitly enables **Node stream processors**. 

#### 3. Node.js API: Converting Web Streams to Node Streams
Because `Papa.NODE_STREAM_INPUT` expects a standard Node.js `stream.Readable`, and modern Node.js web APIs (such as global `fetch()`) return Web Streams (`ReadableStream`), the documentation specifies the required conversion utility:

**`stream.Readable.fromWeb(readableStream[, options])`**
*   **`readableStream`** [`<ReadableStream>`] (A Web Stream)
*   **`options`** [`<Object>`]
    *   `encoding` [`<string>`]
    *   `highWaterMark` [`<number>`]
    *   `objectMode` [`<boolean>`]
    *   `signal` [`<AbortSignal>`]
*   **Returns:** [`<stream.Readable>`] (A Node.js stream)

*(Source: Node.js Streams & Process Management API Documentation)*

Based on the provided context and official documentation, here is the technical documentation addressing the listed assumptions.

### Infrastructure & Environment Assumptions

**Node.js Version & Web Streams Conversion**
The documentation confirms that modern Web Streams (such as those returned by the native `fetch()` API) can be converted into standard Node.js streams required by processors like PapaParse. This is done using the `stream.Readable.fromWeb(readableStream[, options])` utility. The API was introduced in Node.js v17.0.0 and is marked as a stable API in versions v22.17.0 and v24.0.0.

**Storage Ecosystem**
The Microsoft Graph API handles large file retrieval using the `driveItem` resource type. The native storage platforms explicitly supported by `driveItem` capabilities are OneDrive (Consumer and Business), SharePoint Online, and SharePoint Server 2016.

---

### Authentication & API Assumptions

**Graph API Permissions**
To access the content or metadata of a `driveItem`, the Microsoft Graph API requires specific permissions depending on the authentication flow. For both delegated (work/school accounts) and application-only (client credentials) contexts, the least privileged permissions required to read file data are `Files.Read` and `Files.Read.All`. Higher privileged permissions such as `Files.ReadWrite.All`, `Sites.Read.All`, and `Group.Read.All` are also supported.

**Predictable Metadata (`@microsoft.graph.downloadUrl`)**
Querying a `driveItem` returns a `@microsoft.graph.downloadUrl` property, which acts as a pre-authenticated URL for direct file downloads.
*   **Validity Constraint:** The URL is short-lived, valid for a brief period (1 hour) before it is invalidated, and it cannot be cached. Removing file permissions for a user might not immediately invalidate the URL.
*   **Missing URL Constraints (App-Only Context):** The documentation notes that `@microsoft.graph.downloadUrl` is not standard static metadata; it is generated on-demand. In app-only contexts, tenant-side enforcement layers can suppress this field even if `Files.ReadWrite.All` is fully consented. For example, files uploaded with sensitivity labels and encryption disable certain processing features in SharePoint, preventing the service from generating the download URL.

---

### Application Logic & Parsing Assumptions

**Library Compatibility (PapaParse & Event Loop Blocking)**
*   **Execution Model:** The documentation states that `PapaParse` is async by default and utilizes callbacks or workers to avoid blocking the event loop and to keep the main thread free.
*   **Streaming Implementation:** In a Node.js environment, `PapaParse` can parse a `Readable` Stream directly. Instead of reading the 250MB string into memory, the backend must pipe the stream to the parser using `Papa.parse(Papa.NODE_STREAM_INPUT, options)`. The application intercepts the data efficiently by registering standard stream event listeners: `stream.on('data', callback)` and `stream.on('end', callback)`.

**Reliable Link Detection**
The provided documentation and sources do not contain specific information, constraints, or protocols regarding the use of regular expressions to extract `DriveItem` IDs or sharing links from unstructured email bodies. 

---

### AI & Context Assumptions

**Sufficient Distillation (Sampling vs. Full Data Access)**
The documentation acknowledges the constraints of trying to parse or load large datasets (e.g., 250MB+ CSV files) directly into an AI context window or native UI:
*   **Upload Limits:** Native Copilot interfaces strictly cap file uploads significantly below 250MB (frequently 1MB to 50MB). 
*   **Grid Limits:** A 250MB CSV file fundamentally exceeds Excel's native row limits. Attempting to load a dataset of this size triggers the warning: *"This data set is too large for the Excel grid."*
*   **Deep Querying (e.g., finding row 100,000):** If an AI persona requires data outside of a 50-row distilled sample, relying on client-side or prompt-based distillation will fail. The documented architectures for handling this are:
    1.  **Cloud Analytics:** Utilizing "Python in Excel" (Microsoft 365 Family/Personal), which leverages `pandas`/`numpy` to run queries, grouping, and analytics in the Microsoft Cloud rather than locally.
    2.  **Custom Backend Processing:** Building a standalone application operating outside the chat interface that handles the stream parsing (via PapaParse) in the backend. It can execute dynamic queries over the entire dataset and return only the requested anomaly or summarized output back to the persona.