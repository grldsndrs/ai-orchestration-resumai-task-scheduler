# ResumAI Scheduler

## Overview
ResumAI Scheduler is a Microsoft Outlook Add-in and backend service designed to serve as an AI-driven task orchestrator. It intercepts, analyzes, and schedules tasks leveraging Multi-Agent architectures to prevent schedule burnout and maximize deep work.

*Note: This repository has been sanitized for public release. Internal diagrams and sensitive configurations have been redacted.*

## Features
- **Multi-Agent Orchestration**: Tiered semantic routing for handling complex schedules and ingestion streams.
- **RAG Ingestion**: Convert documents and history into a searchable vector database.
- **Physics-Based Scheduling Engine**: Time is treated as a finite resource, ensuring automatic buffers (breathers) between intensive tasks.
- **Outlook Native Integration**: Operates seamlessly within the Microsoft Office Add-in sandbox (`iFrame`).

## Architecture
This project utilizes a multi-tier agent structure:
1. **Frontend (React/Vite)**: Runs securely within Outlook taskpanes.
2. **Orchestrator Backend (Node.js/Express)**: Handles logic, caching, and rate limit protections.
3. **Multi-Agent RAG**: A two-phase asynchronous RAG pipeline that handles ingestion routing and LLM triage.
4. **Graph Integration**: Communicates directly with Microsoft Graph for To-Do and Calendar operations.

## How to run locally

### Prerequisites
- Node.js >= 18
- Microsoft Office Add-in developer certificates configured (`npx office-addin-dev-certs install`)

### Setup
1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```
2. Build the project:
   ```bash
   npm run build:local
   ```
3. Start the local development server:
   ```bash
   npm run dev
   ```
4. Load the `manifest.xml` locally in Outlook to begin using the Add-in.

## Example Usage
- **Ingestion**: Drag and drop `.docx` or `.pdf` files into the task pane to begin indexing past work into your local Vector representation.
- **Routing**: Send a complex paragraph to the orchestrator via the UI; the AI will break it down and return specific tasks mapped directly to your Microsoft To-Do list.

## License
MIT License. See [LICENSE](LICENSE) for more details.

## Contributing
See [CONTRIBUTING.md](CONTRIBUTING.md) for more details.
