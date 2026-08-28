---
name: "library"
description: >
  Integrates the Library application as an external RAG (Retrieval-Augmented Generation) 
  resource. Allows other tasks and workspace agents to query document indices and retrieve 
  fully grounded technical documentation.
---

# Library Integration Skill

This workspace skill registers and exposes the **Library API** as an external resource for agents and runners executing tasks in the environment.

The RAG application runs on **Port 3000** (fully accessible externally via the shared build URL) and serves standard JSON APIs for checking status and querying documented sources.

---

## Workspace Integration Methods

### 1. Reaching the API from Other Tasks
If a task needs to query documentation, it should make a request to the active cloud server:

- **Remote Cloud App**: `https://ais-pre-nvn4vg4ajgsgg2xmfcdaox-203028238423.us-east1.run.app`
- **Dynamic Config**: Always prefer passing the `LIBRARY_URL` environment variable if configured.

### 2. Status Inquiry
Verify if any document is parsed and ready inside the RAG index:

```bash
curl -s https://ais-pre-nvn4vg4ajgsgg2xmfcdaox-203028238423.us-east1.run.app/api/status
```

Response format:
```json
{
  "loaded": true,
  "fileName": "reference_manual.txt",
  "chunksCount": 142,
  "vocabularySize": 2108
}
```

### 3. Querying Documentation via RAG
Perform a semantic vector lookup across indexed files, optionally combined with Google Search engine grounding:

```bash
curl -s -X POST https://ais-pre-nvn4vg4ajgsgg2xmfcdaox-203028238423.us-east1.run.app/api/query \
  -H "Content-Type: application/json" \
  -d '{
    "query": "How do I implement custom hook dependency arrays",
    "numChunks": 5,
    "useSearch": true
  }'
```

Response fields:
- `text`: Fully compiled technical markdown response generated secure server-side using Gemini.
- `relevantChunks`: The top `numChunks` raw documentation excerpts matching your query.
- `fileName`: Name of the source file.

---

## Integration Helper Tooling

We have pre-packaged a utility shell script `query_library.sh` under `/.agents/skills/library/scripts/query_library.sh` that allows simple, single-command query resolution from any shell task.

### Example CLI usage:
```bash
./query_library.sh "React 19 concurrent features documentation"
```
