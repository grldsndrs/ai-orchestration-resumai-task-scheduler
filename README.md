
# Nexus: End-to-End AI Orchestrator

**Nexus** is a state-of-the-art intelligent system designed as an Outlook Add-in. It acts as a control plane for your digital life, intercepting, analyzing, and scheduling tasks using an Agentic AI workflow to protect Deep Work slots while processing communications, repositories, and documents.

This repository serves as a public demonstration of the architecture and patterns used. Sensitive files, internal diagrams, and credentials have been redacted.

## Project Overview

The architecture features a decentralized Multi-Agent Orchestration platform. A central **Orchestrator Agent**, a **Multi-Tier Semantic Router**, and a **Message-Driven Two-Phase RAG Pipeline** act as a gateway, converting external contexts into persona-driven knowledge nodes while intelligently dodging API rate limits and optimizing queues.

## How to Run Locally

*Note: Since the internal Azure database endpoints and proprietary keys have been redacted/mocked, running this locally will start in an offline/mocked state unless you provide your own API keys.*

1. **Clone the Repository**
2. **Install Dependencies:** `npm install`
3. **Set up Environment Variables:** Create a `.env` file referencing `.env.example` to provide your own Gemini or GitHub API keys.
4. **Start the Frontend & Server:** `npm run dev`
5. **Load Add-in in Office (Local Sideload):** 
   - Ensure the server is bound to `127.0.0.1:3000`.
   - Start the sideload process via `npm start`.

## Sanitized Architecture Summary

The application employs specialized components corresponding to a distributed Agentic model:

### Multi-Agent Workflow: Two-Phase RAG and Message-Driven Delegation

```mermaid
sequenceDiagram

    participant "User"
    participant "Frontend" as "Frontend (Taskpane)"
    participant "Backend" as "Backend Ingestion Route"
    participant "GitStore" as "Local Git Store"
    participant "Dist" as "Orchestrator Agent (Distributor)"
    participant "AI" as "Specialized Agents (Multi-Tier)"
    participant "VectorDB" as "Vector Database"

    "User"->"Frontend": "Upload file / URL / Sync Repo"
    "Frontend"->"Backend": "Post Raw Payload"
    "Backend"->"Backend": "Chunk Payload"
    "Backend"->"GitStore": "Stash raw chunks (.nexus lineage)"
    "GitStore"-->"Backend": "Backup successful"
    "Backend"-->"Frontend": "Return chunk array"

    loop "Dynamic Chunk Processing (Parallel Fan-Out)"
        "Frontend"->"Dist": "Dispatch TRIAGE command message"
        "Dist"->"AI": "Evaluate Persona (e.g., Recruiter vs Engineer)"
        "AI"-->"Dist": "Return Extracted Skill Nodes"
        
        loop "Chained Task Sequencing"
            "Dist"->"AI": "Dispatch EMBEDDING command message"
            "AI"-->"Dist": "Return Float Vector"
            "Dist"->"VectorDB": "/api/vector/upsert"
            "VectorDB"-->"Dist": "Success"
        end
    end

    "Frontend"->"User": "RAG Grounding Complete"
```

- **Client Sandbox:** A modular React 18/Vite UI within the Office Add-in iFrame `src/components/`, communicating with MS Graph API securely via PKCE.
- **Orchestrator Agent (`Distributor.ts`):** Manages a custom queue using a Leaky Bucket strategy to preserve free-tier models and dispenses tasks.
- **Message-Driven Pipeline:** Separates extraction from embedding to avoid timeout boundaries, using parallel fan-out architecture.
- **Automated Scheduler (Physics Engine):** A backend daemon (`schedulerDaemon`, `physicsCore`) that uses physical properties (Voltage, Amperage, Gravity) to map tasks into calendar dimensions to prevent back-to-back burnout.

## Features

- **Agentic Task Routing:** Dynamically shifts processing along tiered execution routes (e.g., Gemini vs. GPT-4o) depending on confidence scores and query complexity.
- **Two-Phase RAG:** Git-backed local caching for extraction, combined with asynchronous vector-embedding processing for maximum fault tolerance.
- **Context-Aware Scheduling:** Not just plotting tasks; the engine calculates human constraints and enforces logical cooldown periods (`[[BREATHER]]`).
- **Distributed Ribbon-Taskpane Ledger:** Bypasses MS Office sandbox isolation by syncing state via `roamingSettings` to keep UI modules connected.

## Example Usage

### 1. Ingesting a Project
Users sync a codebase to their profile. The application extracts code chunks, the Orchestrator parallel-processes these with a `TRIAGE` rule, and evaluates the extracted semantic skills as vector embeddings.

### 2. Deep Work Scheduling
An incoming email requests an urgent sprint review. The Semantic Router identifies the constraint, measures the requested time, inflates the required "Amperage" by 20%, and finds the optimal continuous null slot in the calendar, applying a breather block instantly.
