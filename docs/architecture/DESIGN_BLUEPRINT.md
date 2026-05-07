# Design Blueprint: Resum-AI Task Scheduler

This document provides a comprehensive design blueprint for the Resum-AI Task Scheduler, synthesizing the architecture, data models, and migration strategy as outlined in the project documentation.

## 1. System Architecture

The system follows a "Velvet Rope" architecture, ensuring secure and controlled access to the Copilot Agentic Runtime and the underlying Application Physics.

### 1.1 Velvet Rope Proxy (VRP)
- **Role**: Entry point for all external requests (Outlook Add-in, Web UI).
- **Implementation**: Express.js server (`server/index.js`).
- **Security**: SSL termination at Azure App Service, CORS restricted to `127.0.0.1` in development and the production domain in Azure.
- **Responsibilities**:
    - Authentication and Authorization (Firebase Auth).
    - Request validation and sanitization.
    - Routing to the Copilot Runtime or Capacity Engine.


### 1.3 Application Physics (The Engine)
- **Role**: The core logic for task scheduling and capacity management.
- **Implementation**: `server/capacityEngine.js`.
- **Responsibilities**:
    - Calculating task durations and deadlines.
    - Managing "Task Blocks" and "Buffer Time".
    - Interacting with Microsoft Graph API for calendar synchronization.


## 3. Azure Infrastructure Blueprint

The application is designed for deployment to Microsoft Azure, leveraging the following services:

- **Azure App Service**: Hosts the Express.js server and the Vite-built frontend.
- **Azure WebJobs**: Handles background tasks (e.g., periodic calendar syncing, notification processing).
- **Azure Key Vault**: Manages secrets (Firebase API keys, Microsoft Graph Client Secret).
- **Azure Monitor / Application Insights**: Provides logging and performance monitoring.

## 4. Implementation Strategy (Phase 3)

As per the `AZURE_MIGRATION.md` outline, the implementation will follow these steps:

1.  **VRP Hardening**: Ensure the Express server correctly handles Azure-specific headers (e.g., `X-Forwarded-For`) and environment variables.
2.  **CAR Integration**: Finalize the interface between the Express server and the GPT4.0 CLI.
3.  **Engine Activation**: Enable the Microsoft Graph API integration in `server/capacityEngine.js`.
4.  **WebJob Scaffolding**: Create the background worker scripts for Azure WebJobs.

## 5. Security & Compliance

- **Data Privacy**: No PII exposure in public collections.
- **Network Security**: "Loopback Shield" protocol for local development.

---
*Note: This blueprint is a living document and should be updated as the implementation progresses.*
