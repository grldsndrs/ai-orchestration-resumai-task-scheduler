
# Resumay_I: Engineering AI Autonomy

**A Showcase of End-to-End AI Orchestration and Enterprise Integration**

## 🚀 The Mission
This repository serves as a public mirror and technical proof-of-concept for the **Resumay_I Task Scheduler**. The core innovation here is not just the application itself, but the **process of its creation**: a fully functional, production-ready Microsoft Outlook Add-in developed and deployed through high-granularity AI System Instructions. 

This project acts as a "Velvet Rope" proxy and control plane for your digital life, protecting your Deep Work slots by intercepting, analyzing, and scheduling incoming tasks using Agentic AI workflows. By ingesting your code, documents, and communication history, it acts as a **Career Refinery**, actively transforming your static output into dynamic, highly viable professional narratives.

## 🧠 The Innovation: AI Governance as Code
Unlike traditional projects, this repository was architected by leveraging advanced **System Prompting (Gemini Series)** to guide an AI through the entire Software Development Lifecycle (SDLC).

### Key Technical Pillars:
*   **Precision AI Governance:** Utilizing a custom-engineered System Instruction framework to maintain AI control, creativity, and consistency across complex development cycles.
*   **Autonomous SDLC:** From "Nothing to Deployed"—executing code generation, debugging, and environment hardening using natural language guardrails.
*   **Enterprise Integration:** A deep-integrated Office JS solution that bridges LLM logic with Microsoft Outlook and the Microsoft Graph API.
*   **Production MLOps:** Built and deployed within an Azure DevOps (ADO) CI/CD environment, hosted on Azure, and hardened for public network resistance.

## 🌟 Key Functional Features

### 1. Multi-Dimensional AI Orchestration
The system utilizes a custom `Distributor` and `aiExecutor` to route tasks optimally across different AI tiers, protecting free-tier limits and maximizing performance.
* **Tier 1 (Google Gemini Free Tier)**: Leverages `gemini-3-pro-preview` and `gemini-3-flash-preview` for high-volume tasks, extraction, and RAG contextualization.
* **Tier 2 (GitHub Models Direct REST - Route C)**: A fallback integration with Azure's `gpt-4o` via GitHub Models, specifically designed to handle "Cross-Route Tier Jumps" when primary routes exhaust their 429 quota limits.
* **Tier 3 (Route M - Manual User Override)**: Escapes infinite loops and handles ambiguous delegation by breaking the 4th wall and presenting a "Manual Delegation Panel" to the human owner.

### 2. Intelligent Ingestion Pipeline (RAG)
Bring your own context. The application ingests massive amounts of data to provide a "Neural Link" between the AI and your exact capabilities.
* **Supported Sources**: Raw text, PDFs, GitHub Repositories, Azure DevOps Boards, and StackExchange threads.
* **Resilient Extraction**: The backend parses chunks and stashes backups in a `gitStorageService`, while the frontend dispatches the chunks dynamically to an `EMBEDDING` task queue for high-fidelity vector mapping.

### 3. Career Refinery & Outlook Graph Integration
The system seamlessly merges the semantic understanding of your skills with your actual MS365 working environment.
* **Contextual Delegation**: Automatically analyzes inputs and issues `DELEGATE_TASK` action blocks, drafting new Outlook tasks matching specific virtual "Personas" (e.g., Nexus Clerk, Technical Analyst).
* **Graph API Secure**: Uses safe Microsoft identity exchange (OBO and PKCE where supported) to inject events and tasks directly into your live Outlook application.

### 4. Advanced System Defense
* **Breather Protocol**: Mandates 15-minute buffers between cognitively heavy tasks, ensuring high-voltage periods are followed by wind-down states.
* **Quota Architect Loop**: A background heartbeat that constantly evaluates network stability, shifting baseline AI models between Stability/Preview/Latest branches to maintain uptime.
* **Leaky Bucket Queue**: The `Distributor` employs a strict 30-second cycle lock for chunk processing via background tabs, eliminating simultaneous traffic spikes.

## 🛠️ Tech Stack & Architecture

*   **Intelligence:** Google Gemini (Custom System Instructions), Microsoft Copilot
*   **Infrastructure:** Azure Web Apps, Azure DevOps (CI/CD)
*   **Integration:** Office JS (Outlook), Microsoft Graph API
*   **Frontend**: React 18, Vite, Tailwind CSS. Designed for constraints under Office Add-in `iFrame` sandboxing.
*   **Backend**: Node.js/Express. Provides secure relays, RAG vector upserts, chunk extraction, and AI telemetry logging.
*   **Automation:** PowerShell scripts for environment hardening, manifestation integrity, and production boot-up.

## 📁 Repository Context & Security
*Note: This is a public-facing, read-only mirror. The active development and deployment pipelines reside within a private Azure DevOps organization.*

The included **System Instructions** document is the "brain" of this project. It defines the rules for code freezing, loopback shields, manifest integrity, and high-latency resilience that made autonomous deployment possible.

### Security Posture
* **No Hardcoded Secrets**: Built from the ground up for public distribution. All keys are retrieved via `process.env`.
* **Zero Trust RAG**: Local vectors prioritize user-sanctioned text extraction. AI tools are strictly scoped via robust system instructions that never emit `.env` states to the client.

## 🚀 Developer Setup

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
   Copy `.env.example` to `.env` and fill out your specific tokens (`GEMINI_API_KEY`, `MICROSOFT_CLIENT_ID`, etc.).
4. **Run the Development Server**:
   ```bash
   npm run dev
   ```
   *The server binds exclusively to `127.0.0.1:3000` to satisfy Microsoft Add-in domain matching constraints while preserving "Loopback Shield" public network immunity.*

## 🤝 Contributing
Updates to `.ps1` scripts, manifests, or automated compilation tools require the specific `MODWA` command protocol to unlock the protected `frozen-flow` watcher integrity locks.

---
**Architected & Orchestrated by [Your Name]**  
*Bridging the gap between Physical Data Acquisition and Cognitive AI Systems.*
