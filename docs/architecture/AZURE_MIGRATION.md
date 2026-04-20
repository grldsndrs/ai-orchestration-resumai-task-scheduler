# Azure SQL Migration Plan: Delta-RAG Architecture

This document outlines the strategy for migrating the current in-memory JSON vector cache (`knowledge.json`) to a production-grade **Azure SQL Database**, while preserving the **Delta-RAG Git Morphology** as the absolute source of truth.

## The Delta-RAG Paradigm

In this architecture, Azure SQL is **NOT** the system of record. It acts strictly as a high-performance, query-triggered vector cache.

1.  **Source of Truth (The Trunk):** A local or remote Git repository (`.nexus`) stores all ingested data as atomic JSON components.
2.  **Lineage & Branching (The Shoots):** Git branches represent different component types or lineages. Commits represent chronological versions of those components.
3.  **Delta Embeddings (The Leaves):** We do not embed entire documents. We only generate vector embeddings for the *diffs* (changes) between commits.
4.  **The Cache (Azure SQL):** The database stores these diff embeddings, along with metadata pointing back to the specific Git commit hash and component ID.

## Phase 1: Azure Infrastructure Setup
- [ ] **Create Azure SQL Database**
  - Log in to [Azure Portal](https://portal.azure.com).
  - Create a new SQL database (e.g., `nexus-vector-db`) on a Serverless compute tier.
- [ ] **Configure Networking**
  - Enable "Allow Azure services and resources to access this server".
- [ ] **Retrieve Connection String**
  - Store the ADO.NET connection string securely in the `ENV_PATH` configuration.

## Phase 2: Schema Definition (Delta-RAG Optimized)

The SQL schema must map vector embeddings back to their Git lineage.

```sql
CREATE TABLE DeltaEmbeddings (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    CommitHash VARCHAR(40) NOT NULL,      -- The Git commit where this diff originated
    ComponentId VARCHAR(255) NOT NULL,    -- The ID of the atomic JSON component
    DiffContent NVARCHAR(MAX) NOT NULL,   -- The actual text of the diff that was embedded
    Embedding VECTOR(768),                -- The vector embedding of the DiffContent (using Azure SQL Vector support)
    CreatedAt DATETIMEOFFSET DEFAULT SYSDATETIMEOFFSET(),
    
    -- Indexes for fast lineage lookups
    INDEX IX_CommitHash (CommitHash),
    INDEX IX_ComponentId (ComponentId)
);

-- A table to track the last processed Git HEAD to avoid redundant processing
CREATE TABLE CacheState (
    BranchName VARCHAR(255) PRIMARY KEY,
    LastProcessedCommit VARCHAR(40) NOT NULL,
    UpdatedAt DATETIMEOFFSET DEFAULT SYSDATETIMEOFFSET()
);
```

## Phase 3: Code Implementation (The Query-Triggered Cache)

- [ ] **Database Service Layer (`server/db.js`)**
  - Refactor `db.js` to connect to Azure SQL using `tedious` or `mssql`.
  - Implement the `rebuildCacheIfNecessary()` logic:
    1. Query Git for the current `HEAD` hash of the relevant branch.
    2. Query `CacheState` in Azure SQL for the `LastProcessedCommit`.
    3. If they differ, ask `gitStorageService` for the diffs between `LastProcessedCommit` and `HEAD`.
    4. Generate embeddings for these new diffs.
    5. Insert the new embeddings into `DeltaEmbeddings` and update `CacheState`.
- [ ] **Semantic Retrieval**
  - Update the similarity search to use Azure SQL's native vector search capabilities (e.g., `VECTOR_DISTANCE`).
  - The query should return the `CommitHash` and `ComponentId`, allowing the system to retrieve the full, reconstructed atomic JSON from Git if needed.

## Phase 4: Data Migration
- [ ] **Initial Git Sync**
  - Write a deployment script that traverses the existing `.nexus` Git repository from the initial commit to `HEAD`, generating diffs, embedding them, and populating the Azure SQL database for the first time.

---
*Status: Architecture Planned. Awaiting Implementation.*
