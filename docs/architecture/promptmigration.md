Reasoning Strategy & Goal
Goal: Establish a strict, dual-layered single source of truth for all AI instructions—one unified file for the Node.js backend (server/prompts.js) and one for the React frontend (src/prompts.ts).
Strategy:
Scattering prompts inside application logic creates a brittle architecture where cognitive instructions are tightly coupled to execution code. By fully isolating prompts, the architecture enables holistic prompt engineering. AI agents (and human developers) can audit, cross-reference, and refine the application's entire "cognitive footprint" purely by reviewing two distinct files.
Furthermore, this strategy enforces structural integrity by marrying instructions with their required data schemas. Co-locating schemas (or interfaces) next to the prompt builders ensures that the output format evolves strictly alongside the instruction set. Finally, utilizing strict TypeScript in the frontend catalog guarantees that parameter interpolation (injecting dynamic data into the strings) never fails at runtime due to a dropped local variable.

Blueprint: Migrating to src/prompts.ts and consolidating server/prompts.js
1. Discovery and Extraction (Frontend)
The Issue: The frontend currently has inline prompts and personas scattered across src/components/ChatPanel.tsx, src/services/RoutingService.ts, and heavily inside src/services/AIFeatureMan.ts (especially the [SYSTEM: CLINICAL_JSON_ONLY] definitions).
The Resolution:
Create a new file at src/prompts.ts.
Systematically extract all static prompt strings into export const string literals.
For dynamic prompts (ones that use ${variable} template literals), extract them into export const build[Feature]Prompt = (params...) => { ... } functions.
Validation: We will run a final grep -rnI "You are " src/ and grep -rnI "\[SYSTEM:" src/ to prove 100% of the plain-text instructions have been moved.
2. Discovery and Consolidation (Backend)
The Issue: While server/prompts.js already exists and does the heavy lifting, there are still a few stray inline prompts remaining in the server code (e.g., missing ones in server/aiExecutor.js, or the SYSTEM_INSTRUCTION_QUOTA_ARCHITECT in dispatcher.js).
The Resolution:
Audit the remaining files via grep -rnI -E "(systemInstruction\s*=|\bprompt\b\s*=)" server/.
Move the stragglers to server/prompts.js following the same builder-function pattern.
Ensure that no file in the server/ directory declares a prompt string locally.
3. Resolving Parameter Interpolation (The "Loose Ends" Danger)
The Issue: When moving template literals (```) into standalone functions, the highest risk is dropping or mismapping a variable that was previously in the local scope, resulting in the AI receiving "undefined" in the middle of a system message.
The Resolution:
Strict TypeScript typing in src/prompts.ts. Every builder function must define exact types for its parameters (e.g., buildContextConnectivityPrompt(summary: string, timeline: string)).
This ensures that when we replace the inline string in AIFeatureMan.ts with a function call, the TypeScript compiler (npx tsc --noEmit) will instantly fail if we forgot to pass a required variable.
4. Managing Schemas and Zod/Type Definitions
The Issue: Many prompts are strictly married to the JSON schemas they enforce (e.g., the TECHNICAL_INTERVIEWER_SCHEMA). If a prompt is in src/prompts.ts but the schema is defined in AIFeatureMan.ts, changes to one might silently break the other.
The Resolution:
Co-locate the required output structure (interfaces, JSON schemas, or Zod definitions) directly alongside the prompt builder in src/prompts.ts and server/prompts.js.
When a service imports the prompt, it should also import the schema from the exact same file. This provides a single source of truth for "What does the AI need to know, and what shape must it return?"
5. Integration Verification
The Issue: How do we prove the migration didn't break existing functionality before committing?
The Resolution:
Compile Check: Run npx tsc --noEmit to ensure the frontend wiring and parameter passing is type-safe.
Linter Check: Run ESLint to catch unused imports or dangling variables left over from the extraction.
Search Verification: Run a final codebase sweep for common prompt tokens (e.g., You are, Your job is, CRITICAL INSTRUCTION:) across all files except prompts.js/ts. If the search returns empty, the isolation is complete.                     

Atomic Step-by-Step Action Plan
Initialize Frontend Catalog: Create a new src/prompts.ts file to act as the unified cognitive dictionary for the client-side execution.
Extract Frontend Static Prompts: Identify all hardcoded persona instructions and static system directions (found in RoutingService.ts and ChatPanel.tsx) and migrate them into exported constant strings in the new catalog.
Extract Frontend Dynamic Builders: Locate all interpolated prompts—specifically the repeated [SYSTEM: CLINICAL_JSON_ONLY] configurations heavily utilized in AIFeatureMan.ts. Refactor these into strongly-typed exported functions that accept the interpolated values as defined parameters.
Co-locate Frontend Schemas: Move the corresponding JSON schema definitions next to their specific prompt builders within src/prompts.ts.
Refactor Frontend Integration: Update AIFeatureMan.ts, RoutingService.ts, and ChatPanel.tsx to clear out their inline strings, replacing them with imports and calls to the centralized builders.
Audit Backend Stragglers: Perform a recursive search (using grep) across the server/ directory for any lingering "systemInstruction" or "prompt =" declarations.
Consolidate Backend Catalog: Migrate any remaining backend stragglers into the existing server/prompts.js, updating files like dispatcher.js or aiExecutor.js to utilize the imported variables.
Verification Pass (Type Safety): Execute npx tsc --noEmit to validate frontend type safety regarding the newly mapped parameters.
Verification Pass (Sanitization): Execute final grep -rnI "You are " src/ server/ and grep -rnI "\[SYSTEM:" src/ server/ validation commands to definitively prove zero inline AI instructions remain scattered in the business logic.

Based on the provided documentation chunks, here are the hard rules and architecture blueprints regarding centralized prompt management, strict schema co-location, and prompt builder patterns.

### Architecture Blueprint: Centralizing AI Thought Patterns

**The Centralization Strategy**
The goal of the system architecture is to move away from loosely coupled, scattered string concatenations inside functional services or UI views, and instead utilize a strongly typed Prompt Engine/Factory. 

**The Prompt Registry**
Instead of a single file or inline strings scattered across micro-services (like `workerService`, `jasService`, or `index_streaming`), a centralized registry should orchestrate all AI cognition using the following module blueprint:
*   `systemDirectives.js`: Global invariants applied to every prompt (e.g., `"STRICT GROUNDING: Do not hallucinate experience"`).
*   `personas.js`: Definitions of the AI's specific roles and cognitive boundaries (e.g., Technical Recruiter, Socratic Mentor, Task Clerk).
*   `promptFactory.js`: Pure functions that take strictly defined arguments (e.g., `taskSubject`, `eRagContext`, `forensics`) and return fully rendered prompts.

**Composition over Concatenation**
Individual functional services must no longer write sentences or formulate instructions for the AI. Services must only pass runtime data state into the Prompt Factory, which safely composes the payload by combining the System Directive, the Persona, and the contextual data payload.

---

### Hard Rules: Strict Schema Co-Location & Builder Patterns

#### 1. TypeScript / JavaScript Prompt Builder Pattern
To prevent brittle string interpolation and context drift, inline template literals must be transformed into pure factory functions within the centralized registry.
*   **Actionable Strategy:** For every prompt, define an exported factory function that strictly types its dependent variables (e.g., `export const buildJasStrategyPrompt = (forensicsText, resume) => { ... }`).
*   **Separation of Concerns:** This centralizes the "furniture" without changing its function, keeping business and routing logic physically separate from prompt phrasing.

#### 2. Strict Schema Co-Location (The "Traveling Schema" Rule)
When centralizing prompts, JSON Schema constraints must travel alongside the text prompts to prevent mismatches between the AI's natural language instructions and the backend parsing logic.
*   **The Logic Trap Constraint:** If a prompt narrative enforces structured JSON outputs (e.g., `"OUTPUT: JSON Schema"`), the underlying `responseSchema` objects pushed to the AI Executor must perfectly align with those newly centralized text prompts.
*   **Co-Location Rule:** Schema definitions (e.g., `type: Type.OBJECT, properties: {...}`) must be relocated to the prompt registry directly below their respective prompt builders so they remain tightly coupled during exports and function calls. Any structural deviation in the prompt narrative that contradicts the injected Type properties will cause a schema mismatch failure on the backend.

#### 3. JSON Formatting Directives & Clinical Outputs
To avoid token drift and interpolation errors caused by conversational padding during schema generation, prompts expecting strict object maps must adhere to the following rules:
*   **Clinical JSON Directive:** Builders feeding into routes that expect strict JSON (like `performProjectAnalysis` or reverse-prompt generators) must statically prepend the following directive to disable AI internal reasoning:
    `[SYSTEM: CLINICAL_JSON_ONLY]: You are strictly forbidden from "thinking out loud" or echoing internal reasoning into the output. You MUST output ONLY valid JSON.`
*   **Action Extraction Formatting:** LLM outputs meant for system actions (e.g., Delegation, Completion) must perfectly wrap JSON objects within standard Markdown code blocks (````json ... ````) with keys exactly matching expected constants.                                                    