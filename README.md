
# End-to-End AI Orchestrator & Career Refinery (Outlook Task Scheduler)

Welcome to the **End-to-End AI Orchestrator**, a state-of-the-art intelligent system disguised as a Microsoft Outlook Add-in. This project acts as a "Velvet Rope" proxy and control plane for your digital life, protecting your Deep Work slots by intercepting, analyzing, and scheduling incoming tasks using Agentic AI workflows.

By ingesting your code, documents, and communication history, the Orchestrator doesn't just manage your calendar—it acts as a **Career Refinery**, actively transforming your static output into dynamic, highly viable professional narratives.

## 🌟 Key Features

### 1. Multi-Dimensional AI Orchestration
The system utilizes a custom `Distributor` and `aiExecutor` to route tasks optimally across different AI tiers, protecting free-tier limits and maximizing performance.
* **Tier 1 (Google Gemini Free Tier)**: Leverages `gemini-3-pro-preview` and `gemini-3-flash-preview` for high-volume tasks, extraction, and RAG contextualization. Includes built-in quota tracking (RPM/TPM).
* **Tier 2 (GitHub Models Direct REST - Route C)**: A fallback integration with Azure's `gpt-4o` via GitHub Models, specifically designed to handle "Cross-Route Tier Jumps" when primary routes exhaust their 429 quota limits or require deep 4D architecture planning.
* **Tier 3 (Route M - Manual User Override)**: Escapes infinite loops and handles ambiguous delegation by breaking the 4th wall and presenting a "Manual Delegation Panel" to the human owner.

### 2. Intelligent Ingestion Pipeline (RAG)
Bring your own context. The application ingests massive amounts of data to provide a "Neural Link" between the AI and your exact capabilities.
* **Supported Sources**: Raw text, PDFs, GitHub Repositories, Azure DevOps Boards, and StackExchange threads.
* **Process**: Data undergoes a resilient extraction strategy. The backend parses chunks and stashes backups in a `gitStorageService`, while the frontend dispatches the chunks dynamically to an `EMBEDDING` task queue to generate high-fidelity vector data mapping to your exact skill nodes.

### 3. Career Refinery & Outlook Graph Integration
The system seamlessly merges the semantic understanding of your skills with your actual MS365 working environment.
* **Contextual Delegation**: Automatically analyzes inputs and issues `DELEGATE_TASK` action blocks, drafting new Outlook tasks matching specific virtual "Personas" (e.g., Nexus Clerk, Technical Analyst).
* **Graph API Secure**: Uses safe Microsoft identity exchange (OBO and PKCE where supported) to inject events and tasks directly into your live Outlook application without exposing credentials.

### 4. Advanced System Defense
* **Breather Protocol**: Mandates 15-minute buffers between cognitively heavy tasks, ensuring high-voltage periods are followed by wind-down states before context switches.
* **Quota Architect Loop**: A background heartbeat that constantly evaluates network stability, shifting baseline AI models between Stability/Preview/Latest branches to maintain 100% uptime, effectively dodging service drops.
* **Leaky Bucket Queue**: The `Distributor` employs a strict 30-second cycle lock for chunk processing via background processing tabs, eliminating simultaneous traffic spikes.

## 🏗️ Architecture & Stack

* **Frontend**: React 18, Vite, Tailwind CSS, Lucide Icons. Designed for constraints under Office Add-in `iFrame` sandboxing.
* **Backend**: Node.js/Express. Provides secure relays, RAG vector upserts, chunk extraction, and AI telemetry logging.
* **Integrations**: `@google/genai` (Official Google AI SDK for TypeScript), Azure inference APIs, Microsoft Graph API.

## 🚀 Setup & Installation

### Local Development Environment
1. **Clone the Repository**:
   ```bash
   git clone <your-repo-url>
   cd resumay-task-outlook
   ```
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Environment Setup**:
   Copy `.env.example` to `.env` and fill out your specific tokens.
   * `GEMINI_API_KEY`: Google AI Studio Token
   * `GITHUB_TOKEN`: Used for the Route C (gpt-4o) Azure relay.
   * `MICROSOFT_CLIENT_ID` / `MICROSOFT_CLIENT_SECRET`: For Outlook Graph connectivity.
4. **Run the Development Server**:
   ```bash
   npm run dev
   ```
   *The server binds exclusively to `127.0.0.1:3000` to satisfy Microsoft Add-in domain matching constraints while preserving "Loopback Shield" public network immunity.*

### Deployment Notes
The underlying system relies on `Distributor.getInstance().dispatch()` to funnel all tasks through central telemetry. If the Azure App Service deployment falls asleep or stops unexpectedly, check the WebJob dashboard (`App_Data/jobs/triggered/CleanupJob`) or trigger a deployment sync update.

## 🛡️ Security Posture
* **No Hardcoded Secrets**: Built from the ground up for public distribution. The codebase is thoroughly audited to retrieve all keys via `process.env`.
* **Zero Trust RAG**: Local vectors prioritize user-sanctioned text extraction. AI tools are strictly scoped via robust system instructions that never emit `.env` states to the client.

## 🤝 Contributing
Updates to `.ps1` scripts, manifests, or automated compilation tools require the specific `MODWA` command protocol to unlock the protected `frozen-flow` watcher integrity locks. See the underlying logic in `aiExecutor.js` for extending AI model routing capabilities.
