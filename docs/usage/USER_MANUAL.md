# MSA Control Plane: User's Manual & Workflow Guide

Welcome to your personalized MSA Control Plane. This add-in has been architected as a modern Single Page Application (SPA) running natively inside New Outlook. It is divided into four primary "Hubs," each designed to handle a specific phase of your professional lifecycle—from daily time management to job applications and codebase evolution.

---

## 1. The Application Hub (Career & Identity)
*Your starting point for establishing your professional baseline and generating Job Application Materials (JAM).*

### Use Case 1: Memory Ingestion & RAG Population
**When to use:** At the very beginning of your process, or when you have new historical data.
*   **The Workflow:** Navigate to the **Application Hub** and locate the **Memory Ingestion Wizard**. Drag and drop your old resumes, cover letters, and portfolios here. 
*   **What it does:** This populates your personal Retrieval-Augmented Generation (RAG) database. By doing this early, the AI persona learns your history, enabling it to answer personal questions and generate highly personalized, accurate outputs moving forward.

### Use Case 2: Identity Sync & Public Profiles
**When to use:** When setting up or updating your presence across the web.
*   **The Workflow:** Use the **Identity Sync** dashboard. Treat your LinkedIn profile as the "Source of Truth." 
*   **What it does:** When you enter a target site (e.g., GitHub, Stack Exchange), the AI will generate the appropriate profile fields, suggest tailored content, and provide instructions on how to configure features that make you visible to recruiters.

### Use Case 3: The Gauntlet (JAM Generation & Market Fit)
**When to use:** When you are ready to apply for a specific role or initiate outreach.
*   **The Workflow:** 
    1. **Target Acquisition:** Paste a specific job posting URL or company profile into the Gauntlet.
    2. **Market Fit Analysis:** The AI cross-references the labor market, your geographic location, and your RAG to determine how well your skills fit the role.
    3. **Select Endpoint:** Choose your channel (e.g., Cold Outreach, Recruiter InMail, Formal Application).
    4. **Generate JAM:** The system tailors the Job Application Materials specifically for that endpoint and context.

---

## 2. Validation & Review Matrix
*Your environment for verifying strategies and polishing materials to their final form.*

### Use Case 4: Stack Exchange Validation (JAS)
**When to use:** When you have a generated JAM or strategy but want to verify its soundness before proceeding.
*   **The Workflow:** During a Job Application Session (JAS), use the **Stack Exchange Validation** panel. 
*   **What it does:** This provides a native interface to query career-oriented communities. You can ask questions, consult experts on gray areas of your JAM, and validate your overall approach without leaving Outlook.

### Use Case 5: ADO "Crystal" Editor
**When to use:** When your JAM needs human review, iteration, and tracking.
*   **The Workflow:** Send your generated JAM to the **ADO "Crystal" Editor**. 
*   **What it does:** This leverages Azure DevOps (ADO) rich text (RTF) capabilities. You can view, edit, and iterate on your resumes and documents, moving back and forth until the material reaches its final, perfected "Crystal" form. Once validated and crystallized, you can confidently send the JAM or schedule remaining artifacts.

---

## 3. The Command Center (Time & Task Orchestration)
*Your daily operating model for managing time, goals, and execution.*

### Use Case 6: Goal Seeking & Decomposition
**When to use:** When you have a high-level objective (e.g., "Complete application package for Company X") that needs to be broken down.
*   **The Workflow:** Enter your objective into the **Goal Decomposer** chat interface.
*   **What it does:** Through a progressive dialogue, the AI breaks the goal down into actionable, "atomic" tasks. You can then verify that the projected completion dates align realistically with your life structure.

### Use Case 7: Life Foci Scheduling
**When to use:** To allocate your atomic tasks into your actual life schedule.
*   **The Workflow:** Use the **Foci Canvas**. Your life is divided into recurring categories: *Work*, *Social*, and *Play*. 
*   **What it does:** These Foci act as recurring time slots (e.g., a shifting part-time cook schedule, or disjunct slots for swimming). You drag your atomic tasks into the matching category slots. The system integrates with your calendar (replacing manual GrindA setups) and allows you to disable native Outlook reminders for these specific flow-state slots.

### Use Case 8: Day-to-Day Operating Model (Morning/Evening)
**When to use:** Every morning to plan, and every evening to reconcile.
*   **Morning Briefing:** Wake up, open the Command Center, and review the calendar. Concretize the plan for the day by adjusting goal-related tasks and parameters.
*   **Intra-day:** Keep the atomic task list open. Check tasks off as done, partially done, rescheduled, or dropped. The schedule updates dynamically.
*   **Evening Reconciliation:** At the end of the day, switch to Evening mode to reconcile everything accomplished, process dropped/rescheduled items, and set the baseline for tomorrow.

---

## 4. The Lazarus Hub (Project Evolution)
*Your interface for interacting with your codebases and spinning up new architectures.*

### Use Case 9: Repo-Chat (Talking to Projects)
**When to use:** When you need to update, refactor, or understand an existing repository.
*   **The Workflow:** Open the **Repo-Chat** interface and reference a specific project (e.g., "Update *faceTracker* to modern code").
*   **What it does:** The AI queries your codebase RAG and returns actionable guidance—identifying specific modules, files, and function entry points that need work, along with a rationale. You can instantly convert these findings into atomic tasks and send them to your Command Center to be scheduled into your Life Foci.

### Use Case 10: Lazarus Protocols & Copilot Handoff
**When to use:** When the "Spin Doctor" initiates a Project Remix or a brand new architecture.
*   **The Workflow:** 
    1. Use the **Project Remix Wizard** to define the project in detail, making architectural choices that the persona records.
    2. The system generates the boilerplate code.
    3. The system compiles a highly structured, single-prompt handoff for GitHub Copilot to execute the full implementation.
    4. Once implemented, the code is ready to be uploaded to an AI Studio environment via your `Wake_Up_Call` pipelines.

---

## 5. Background Operations

### Use Case 11: Email Persona Triggers
**When to use:** When you are away from the dashboard or prefer an email-driven workflow.
*   **The Workflow:** Send an email to the system using predefined templates.
*   **What it does:** The Graph API listeners intercept these emails to engage the persona, initiate recurring actions, or log quick thoughts directly into your RAG or task backlog without requiring you to open the add-in UI.
