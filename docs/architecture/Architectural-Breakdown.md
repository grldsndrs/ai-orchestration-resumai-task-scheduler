# Multi-Agent Architectural Breakdown: End-to-End AI Orchestrator

_Last updated: 2026-05-06_

This document details the architectural design of the **End-to-End AI Orchestrator and Career Refinery (Outlook Task Scheduler)**. Leveraging multi-agent design patterns, this system establishes a robust, highly resilient control plane capable of asynchronous workflow delegation, retrieval-augmented generation (RAG), and strict execution constraints.

The objective of this document is to bridge the innovative, pragmatic engineering implementations with standard industry terminology—demonstrating how the existing infrastructure aligns with and enhances the core concepts of agentic architecture.

## 1. Executive Summary

This project implements an advanced Multi-Agent Orchestration platform disguised as a Microsoft Outlook Add-in. Rather than relying on rigid, linear pipelines, the application utilizes a decentralized, autonomous agentic fabric consisting of a central **Distributor (Orchestrator)**, a **Multi-Tier Semantic Router**, and a **Resilient Two-Phase RAG Ingestion Pipeline**. It is designed to act as an intelligent gateway, converting raw external context into actionable, persona-driven knowledge nodes while dynamically dodging service limits through proactive "tier jumping" and intelligent queue management.

## 2. Architecture Component Breakdown

Drawing from standard Multi-Agent Reference Architectures, the system separates concerns into discrete bounds.

### User Application (Integration Layer)

Designed within the constraints of the Microsoft Office Add-in `iFrame` sandbox, this layer serves as the primary gateway. It uses React 18, Vite, and strict Microsoft Graph API boundaries. It abstracts the task pane and Ribbon commands, acting as the trigger surface for human overrides and context injections.

### Orchestrator Engine (`Distributor.js / Distributor.ts`)

The `Distributor` serves as the system's central nervous system—conceptually parallel to a Semantic Kernel Orchestrator.

- **Queue Management:** Implements a localized "Leaky Bucket" strategy, utilizing a strict 30-second cycle lock for background processing to mitigate burst traffic and preserve free-tier limits.
- **Task Lifecycle:** Governs state, maintains long-running processes (e.g., massive repository ingestions), and intercepts agent interactions.

### Semantic Classifier & Routing

- **Intent Resolution:** Intercepts tasks and determines if they can be handled by lightweight heuristics.
- **Failover / Escalation:** Dynamically shifts traffic along tiered architectural routes (e.g., Tier 1: Gemini Pro/Flash vs. Tier 2: GitHub Models REST) based on confidence thresholds and quota ceilings.

### Knowledge Layer (RAG & Ingestion)

The architecture diverges into a multi-phase system for grounding facts, mitigating hallucination via high-fidelity context structures.

- **Backend Extraction:** Node.js endpoints strictly parse, chunk, and securely back up raw input directly to localized git storage (`gitStorageService`), eliminating data loss in event of timeout.
- **Vector Upserting:** The system uses targeted endpoints (`/api/vector/upsert`) to map embedded skill entities and contexts dynamically from the central Agent pipeline.

### Integration Layer & Identity

Implements Microsoft Graph API integration via secure OAuth PKCE exchanges to bind agent outputs directly to the user's MS365 Task/Calendar ecosystem, functioning similarly to an MCP (Model Context Protocol) abstraction.

---

## 3. High-Level Architectural Flow

The following sequence details how the robust agentic context is built via the two-phase pipeline pattern.

```mermaid
sequenceDiagram
    title Multi-Agent Workflow: Two-Phase RAG and Delegation

    participant User
    participant Frontend as Frontend (Taskpane)
    participant Backend as Backend Ingestion Route
    participant GitStore as Local Git Store
    participant Dist as Orchestrator (Distributor)
    participant AI as AI Executor (Multi-Tier)
    participant VectorDB as Vector Database

    User->>Frontend: Upload file / URL / Sync Repo
    Frontend->>Backend: Post Raw Payload
    Backend->>Backend: Chunk Payload
    Backend->>GitStore: Stash raw chunks (.nexus lineage)
    GitStore-->>Backend: Backup successful
    Backend-->>Frontend: Return chunk array

    loop Dynamic Chunk Processing
        Frontend->>Dist: Dispatch TRIAGE task (Chunk)
        Dist->>AI: Evaluate Persona (e.g., Recruiter vs Engineer)
        AI-->>Dist: Return Extracted Skill Nodes

        loop For Each Skill Node
            Dist->>AI: Dispatch EMBEDDING Task
            AI-->>Dist: Return Float Vector
            Dist->>VectorDB: /api/vector/upsert
            VectorDB-->>Dist: Success
        end
    end

    Frontend->>User: RAG Grounding Complete
```

---

## 4. Key Design Patterns & Intentional Deviations

The architecture utilizes standardized Multi-Agent Patterns but injects crucial context-specific deviations (enhancements) to ensure unparalleled fault tolerance.

### Pattern 1: Asynchronous Two-Phase RAG Ingestion (Intentional Deviation)

**Standard Pattern:** RAG (Retrieval-Augmented Generation) pipeline handles indexing simultaneously with entity resolution on the backend.
**Architectural Deviation:** The system _separates the extraction of data from the semantic embedding of data_. Backend extraction creates a bulletproof local backup (`gitStorageService`). The backend then offloads classification and embedding back to the Frontend's `Distributor` queue.
**Why:** This completely averts hard VM timeout boundaries caused by processing heavily-nested GitHub Repositories. If an embedding throttles, the `Distributor` intelligently requeues the task, allowing for "catch-up" background processing while retaining all previously extracted chunks locally.

### Pattern 2: Tiered Semantic Routing with Fallback ("Cross-Route Tier Jumping")

**Standard Pattern:** Semantic Router with LLM Fallback.
**Implementation:** Implements a dynamic failover matrix.

- **Tier 1:** Routes high volume RAG processing requests to Gemini free-tier limits.
- **Tier 2 (Route C):** Routes highly complex, logic-heavy planning requests to Azure `gpt-4o` integrations utilizing GitHub Models Direct REST calls.
  This tiered hierarchy allows for granular quota preservation—saving heavy GPU resources for localized logic validation and reserving cost-effective models for large document indexing.

### Pattern 3: Conversation-Aware Orchestration and "Breather Protocols"

**Standard Pattern:** Cognitive buffer allocation.
**Implementation:** Recognizes the computational load on biological counterparts (human users) by deploying "Breather Protocols"—mandatory 15-minute buffered wind-down periods generated following complex event delegation. The context is retained within long-term agent stores, optimizing user-machine pacing.

### Pattern 4: Layered Integration (Onion Architecture) with Strict Process Segregation

**Standard Pattern:** Separation of Concerns via Onion Architecture.
**Implementation:** Microsoft Outlook strictly enforces completely segregated runtimes between Ribbon UI commands and Taskpane applications. To overcome this, the architecture employs a localized state messaging protocol utilizing the `Office.context.roamingSettings` layer. The Orchestrator guarantees unified cross-runtime coordination through synchronized `saveAsync()` triggers, acting as an implicit distributed ledger for disjointed UI elements.

## 5. Security & Governance

- **Zero-Trust Access Management:** Agent APIs never output standard variables directly to client scopes. The AI pipeline is tightly guarded by "Route M" Manual User Overrides—forcing physical approvals if task delegation criteria encounter extreme ambiguity.
- **Public Network Immunity:** Manifest structures explicitly route via robust bindings limiting internal IP leaks by utilizing `127.0.0.1` locally with Loopback Shields, transitioning seamlessly to 0.0.0.0 strictly per Production `NODE_ENV` configuration.
- **Watcher Lock Mechanisms:** Hardened local scripts lock the baseline workflow integrity via the `MODWA` command protocol. Structural modifications to agent environments process through verification gates ensuring continuous compilation capabilities aren't unknowingly fractured.

Through purposeful orchestration of models, defensive deployment schemas, and resilient architectural blueprints, this Agentic Workflow establishes an advanced benchmark for resilient task-focused enterprise assistants.
