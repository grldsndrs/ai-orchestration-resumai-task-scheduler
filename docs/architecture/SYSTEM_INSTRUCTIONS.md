# SYSTEM INSTRUCTIONS: CRITICAL ARCHITECTURAL RULES

> **IMPORTANT:** This file contains mandatory rules for the AI Assistant and Developers working on this project.

## 1. Environment Variable Source of Truth (`ENV_PATH`)

**Rule:** The application's environment variables (secrets, configuration) are **NOT** stored in the repository root or `server/` directory by default.

**Protocol:**
1.  **ALWAYS** check the system/user environment variable `ENV_PATH` first.
2.  The value of `ENV_PATH` points to the absolute path of the `.env` file (e.g., `C:\Users\redacted\.msa-control-plane\.env`).
3.  Scripts (like `nexus-boot.ps1`) **MUST** prioritize loading from `$env:ENV_PATH` before falling back to local paths.
4.  **NEVER** assume `.env` is in the project root without checking `ENV_PATH`.

## 2. Commit Message Protocol

**Rule:** Ingestion scripts must capture and use user-provided commit messages.

**Protocol:**
1.  `nexus-ingest.ps1` captures the message into `$Global:DeferredCommitMsg`.
2.  `frozen-flow.ps1` reads `$Global:DeferredCommitMsg`.
3.  If the global variable is set, it overrides the default "chore: ..." message.
4.  `nexus-ingest.ps1` must explicitly reset the global variable to `$null` at the start of execution to ensure a fresh prompt for each run.

## 3. Watcher File Protection (`MODWA`)

**Rule:** Do not modify `ai-studio-watcher.ps1` (or its successor `nexus-watcher.ps1`) unless explicitly authorized with the `MODWA` command.

---
*Last Updated: 2026-03-05*
