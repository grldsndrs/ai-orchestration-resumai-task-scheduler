While server/prompts.js acts as a central repository for many of your major system instructions and role frameworks (such as PERSONA_PROMPTS, LEGACY_TASK_TRIAGE, and ERAG_INSTRUCTIONS), there are quite a few prompt templates hardcoded inline across the application's service logic.
Here is a breakdown of where prompts are currently spread out:
server/prompts.js: Contains the core persona instructions, system RAG fetching notices, and legacy task triage guidelines.
server/index.js (and index_streaming.js): Contains several inline prompts for specific API workflows, including:
Socratic mentor and pedagogical evaluation prompts ("You are a pedagogical expert...")
The StackExchange reverse-prompt generators ("You are an expert technical interviewer...")
Expert technical editor prompt for StackExchange drafting
server/jasService.js: Contains heavily detailed inline prompts for the Job Application Synthesis (JAS) pipeline, including the "Forensics" evaluation and output JSON structures.
server/capacityEngine.js: Contains inline prompts that instruct the unified executor to analyze capacity and attachments.
server/schedulerDaemon.js: Reassembles small task prompts inline before dispatch.

It might be beneficial to refactor those scattered inline prompts into server/prompts.js so that they can be tuned in one place.

Here is the conceptual blueprint for centralizing AI thought patterns and the underlying philosophy driving the code architecture:
1. Conceptual Blueprint: Centralizing AI Thought Patterns
The Current State:
Currently, AI prompts and "thought instructions" are scattered across multiple micro-services (workerService.js, jasService.js, capacityEngine.js, index_streaming.js, etc.) using inline template literals. While prompts.js exists, it only holds a subset of rules (like PERSONA_PROMPTS and ERAG_INSTRUCTIONS). This fragmentation causes drift in the AI's tone, difficulty in enforcing system-wide cognitive rules (e.g., anti-hallucination), and makes the prompts harder to test or version.
The Centralization Strategy:
The goal is to move from loosely coupled string concatenations to a strongly typed Prompt Engine/Factory.
The Prompt Registry (prompts/ Module): Instead of a single prompts.js file, a centralized directory structure should orchestrate all AI cognition.
systemDirectives.js: Global invariants applied to every prompt (e.g., "STRICT GROUNDING: Do not hallucinate experience").
personas.js: Definitions of the AI's specific roles (e.g., Technical Recruiter, Socratic Mentor, Task Clerk).
promptFactory.js: Pure functions that take strictly defined arguments (e.g., taskSubject, eRagContext, forensics) and return fully rendered prompts.
Composition over Concatenation: Individual services (jasService, workerService) should no longer write sentences for the AI. They should only pass runtime data state into the Prompt Factory, which safely composes the payload by combining the System Directive, the Persona, and the contextual payload.
2. The Philosophy of the Code (Cognitive Architecture)
The system treats Language Models not as simple Q&A bots, but as state-driven cognitive workers bound by distinct physiological and ethical rules.
A. Strict Grounding (Anti-Hallucination as a Core Invariant)
The foremost philosophy is absolute fidelity to the Unified RAG context. The AI is intentionally blocked from using its pre-trained general knowledge to invent user experience. Every draft, strategy, or copilot brief generated must be directly traceable to the user's documented artifacts (DOCUMENT, STACK_EXCHANGE, REPOSITORY). If the user hasn't proven they know it via an ingested artifact, the AI must not claim they do.
B. The Socratic & Pedagogical Imperative
When bridging knowledge gaps (e.g., the reverse-prompting or native drill loops), the AI shifts from an Executor to a Mentor. The goal is not to give the user the answer, but to enforce cognitive mapping. The AI's thought pattern is designed to evaluate whether the user can explain a concept in their own words based on their previous code or artifacts.
C. Persona-Driven Segregation
Routing algorithms (workerService, schedulerDaemon) instantiate distinct AI "personas" depending on the queue.
A "Clerk" processes mundane classification and triage.
A "JAS Pipeline Builder" crafts professional, high-stakes narratives.
An "Executive Assistant" manages calendar triage.
Centralizing these personas ensures the AI doesn't cross-contaminate its objectives if an email unexpectedly contains job-application keywords.
D. The Distributor Guardrail
The code philosophy asserts that compute is scarce and prone to failure (Rate Limits, Quota Exhaustions). Therefore, all "thoughts" (Prompts) are completely decoupled from execution. A prompt is generated and immediately handed to the Distributor queue. The AI's "thought" only becomes reality once the Distributor safely navigates the external rate limits and network topology to execute it via the aiExecutor or Foundry Models REST API.

Strategy: Relocate, Don't Recreate
To ensure none of the subtle platform logic is overlooked, the strategy is strictly to relocate inline strings into the central schema (server/prompts.js) while maintaining their exact current behavior.
We will transform inline template literals (like ${skill} or ${title}) into pure JavaScript factory functions within prompts.js (e.g., export const buildMentorshipPrompt = (skill) => {...}). This centralizes the "furniture" without changing its function, keeping business and routing logic physically separate from prompt phrasing. Architectural guardrails (like the circuit-breaking Auth errors defined in TruthTables.md) will remain untouched in their functional files, fully mapped to the new centralized prompt calls.
Prompt & Associated Logic Inventory Document
1. Core System & Persona Prompts (Already Centralized)
Location: server/prompts.js
LEGACY_TASK_TRIAGE: Deduce strict execution properties for the Architectural Schema.
Associated Logic: Used heavily by schedulerDaemon.js to triage older tasks missing the custom Nexus schema.
ERAG_INSTRUCTIONS: Rules for utilizing XMind/Mindmanager tree structure.
Associated Logic: Appended to almost every backend AI call to enforce Lineage Tracing and Git Storage lookups over flat RAG.
DELEGATE_PROTOCOL: Internal JSON routing definitions for multi-agent interaction (FETCH_GIT_FILE, CREATE_ATOMIC_TASKS, INGEST_RAG).
Associated Logic: Loop iterators in workerService.js intercept this exact JSON to trigger background file modifications or graph attachments.
PERSONA_PROMPTS (Analyst, Architect, Clerk, Strategist, PublicRelations): Base system instructions.
Associated Logic: Mixed with the specific email/task item states in workerService.js.
2. Worker & Capacity Logic (To Be Relocated)
Location: server/workerService.js
Dynamic Worker Task/Email Formulation:
Prompt fragment: `${systemPrompt}\n\n${type === 'task' ? 'Task Subject' : 'Email Subject'}: ${title}\n\nContent:\n${contentToProcess}`
Associated Logic: Concatenates the base persona with live MS Graph mailbox/ToDo data payloads before routing to the AI Executor.
Location: server/capacityEngine.js
Specialized Agent Delegation:
Prompt fragment: "You are a specialized agent..." (High fidelity dynamic string prepended in the engine).
Associated Logic: Triggers the Unified AI Executor with attached Graph items to measure throughput and capability constraints.
3. Mentorship & StackExchange (To Be Relocated)
Location: server/index.js (and server/index_streaming.js)
Pedagogical Mentor:
Prompt fragment: "You are a pedagogical expert and technical mentor. The user needs to build capability in the skill: [skill]."
Associated Logic: Appears in /api/chat fallback routes. Guides the user in an active, non-writing Socratic conversation.
Socratic Mentor (StackExchange):
Prompt fragment: "You are a Socratic mentor evaluating a user's drafted StackExchange answer to build their capability in: [skill]."
Associated Logic: Parses StackExchange JSON structures and evaluates draft quality without directly writing the answer.
Technical Interviewer (Reverse-Prompt):
Prompt fragment: "You are an expert technical interviewer. Generate a short, targeted prompt..."
Associated Logic: Output is strictly forced to JSON ({ prompt: "...", rubric: [...] }) to safely populate interactive frontend React forms.
Technical Editor:
Prompt fragment: "You are an expert technical editor..."
Associated Logic: Reviews a completed piece for structural soundness.
4. Job Application Strategy (JAS) Pipeline (To Be Relocated)
Location: server/jasService.js
Rule 10 Grounding Constraint:
Prompt fragment: "10. STRICT GROUNDING: Any suggested drafts, prompts, or briefs must draw EXCLUSIVELY from the user's documented skill set and pre-skill evidence (eRAG). Do not include hallucinated experience..."
Associated Logic: Blocks hallucination by mathematically forcing the AI to point to local Git references (Resume, Forensics).
Spin Strategy formulation:
Prompt fragment: "Based on these forensics... And this resume... REQUIREMENTS: 1. Provide a spin strategy. 2. Output strictly in JSON. 3. STRICT GROUNDING..."
Associated Logic: Generates "Copilot Briefs" mapping raw JSON forensics to job-friendly output, feeding into the resume generator.
5. Fallback & Throttling (To Be Relocated)
Location: server/aiExecutor.js
Bottleneck Fallback:
Prompt fragment: [AUTOMATED FALLBACK DUE TO SYSTEM BOTTLENECK]\n...
Associated Logic: Pre-pended dynamically when dispatcher.js fails or quotas cascade. Modifies the context of the output to inform the UI/log that the system degraded gracefully rather than faulting.
6. Architectural Constraint & Token Documents (To Be Maintained As-Is)
Location: docs/knowledge/TruthTables.md & docs/AUTH_AND_MANIFEST_PROTOCOL.md
Associated Logic: These are not AI LLM system prompts, but rather Framework Rules for the assistant. They document the polymorphic MSAL IDX14100 errors, OBO_INCOMPATIBLE_MSA_TOKEN constraints, and strictly limit the use of localhost vs 127.0.0.1. They function as our "building codes" for the new house and will be kept untouched as Markdown reference guides.


Based on your philosophy of "relocating rather than recreating" (moving into a new house with existing furniture), here is the atomic, step-by-step action plan to consolidate the AI thought patterns and prompts scattered across the codebase.
The goal of this blueprint is strictly architectural shifting. We are meticulously boxing up the exact logic, template syntax, and schema validations from the various endpoint handlers and moving them into a unified prompt registry (server/prompts.js or a new dedicated module) without altering their behavioral nature.
Blueprint: Centralizing AI Thought Patterns (Relocation Strategy)
Phase 1: Meticulous Inventory (The "Tagging" Phase)
Before any code is moved, we must catalog exactly where the existing AI logic lives and the environmental variables each prompt depends on. Based on the codebase analysis, here is the current inline prompt inventory:
server/capacityEngine.js
Logic Context: Orchestrating Unified AI Executor with attachments.
Variables Passed: ${prompt}, dynamic attachment counts.
server/index.js (and server/index_streaming.js)
Logic Context: Several distinct mentor/learning personas.
Inline Prompts:
Pedagogical expert and technical mentor (${skill}).
Socratic mentor for Drafted SO answers (${skill}).
Expert technical interviewer / Reverse-Prompt generator (Outputs JSON).
Expert technical editor.
server/jasService.js
Logic Context: Generating Spin Strategy and Copilot Briefs.
Inline Prompts: STRICT GROUNDING prompt using ${forensicsText} and ${resume}.
server/schedulerDaemon.js
Logic Context: Parsing Email/Task bodies for Triage.
Inline Prompts: Minimal wrapper injecting ${task.title} and ${task.body?.content} alongside LEGACY_TASK_TRIAGE.
server/workerService.js
Logic Context: Autonomous Persona-driven execution processing (uses PERSONA_PROMPTS).
Inline Prompts: Minor string interpolations injecting ${systemPrompt}, ${title}, and ${contentToProcess}.
server/aiExecutor.js
Logic Context: The core prompt assembler.
Inline Prompts: Fallback prompts denoting [AUTOMATED FALLBACK DUE TO SYSTEM BOTTLENECK].
Phase 2: Schema definitions for the New House
Instead of dumping raw strings into a file, the target registry (e.g., server/prompts.js) will implement a "Prompt Builder" pattern. This ensures that the highly coupled variable injections (e.g., ${skill}, ${resume}) are preserved exactly as they are currently evaluated.
Actionable Strategy: For every inline prompt, we define an exported factory function in the centralized file.
Example formulation: export const buildJasStrategyPrompt = (forensicsText, resume) => { return \[ORIGINAL STRING EXACTLY COPIED]`; }`
Phase 3: Atomic Relocation Execution Plan (Step-by-Step)
When the freeze is lifted, you will execute the relocation one module at a time to isolate any regression risks.
Step 3.1: Relocate JAS Integration (server/jasService.js)
Extract the STRICT GROUNDING forensics/resume prompt block.
Move to server/prompts.js as buildJasStrategyPrompt(forensicsText, resume).
Update jasService.js to import and call this builder.
Validation constraint: Verify the resulting prompt payload remains character-for-character identical to the legacy output.
Step 3.2: Relocate Pedagogical Routes (server/index.js & server/index_streaming.js)
Extract the "Pedagogical expert and technical mentor" and "Socratic mentor" blocks.
Move to server/prompts.js as buildSkillMentorPrompt(skill) and buildSocraticMentorPrompt(skill).
Extract the "Expert technical interviewer" (reverse-prompt) and "Expert technical editor" blocks.
Move to server/prompts.js as buildTechnicalInterviewerPrompt() and buildTechnicalEditorPrompt().
Update file imports and replace inline strings with builder calls.
Step 3.3: Relocate Fallback/System Messages (server/aiExecutor.js)
Extract the automated failover formatting strings ([AUTOMATED FALLBACK DUE TO SYSTEM BOTTLENECK]\n${basePrompt}).
Move to prompts.js as buildFallbackPrompt(basePrompt).
Step 3.4: Relocate Triage & Capacity Engine Hooks (server/schedulerDaemon.js & server/capacityEngine.js)
Extract the minimal prompt wrappers assembling ${task.title} + ${task.body?.content}, etc.
Move to prompts.js.
Phase 4: Structural Wiring Verification
Since we are keeping the logic intact, the critical aspect is ensuring that JSON Schema constraints (which define how the AI responds to the prompts) are moved alongside the text prompts if they are tightly coupled.
Subtle Logic Trap to Avoid: server/jasService.js and server/index.js both enforce structured JSON outputs (Output strictly in JSON...). We must ensure that the responseSchema objects pushed to the aiExecutor remain perfectly aligned with the newly centralized text prompts. We should relocate the Schema definitions to prompts.js directly below their respective prompt builders so they travel together.
By following this precise mapping, we treat the logic as fragile cargo. We unpack it in the central registry without rewriting a single line of the underlying semantic instructions.

Based on the blueprint in docs/Flows/ThoughtFlow.md and the hard rules retrieved via the Library ASK protocol, here is a detailed diagnostic checklist and analysis for safely centralizing the AI thought patterns using the Factory Pattern, without altering underlying behaviors.

Diagnostic Analysis & Implementation Checklist
1. Prompt Factory Architecture (server/prompts.js)
We will establish exported pure functions (the "Prompt Builders") in the central registry.
JSON Formatting Directives: We must prepend [SYSTEM: CLINICAL_JSON_ONLY]: You MUST output ONLY valid JSON. to all builders that feed into routes expecting strict JSON responses (such as the Interviewer/Reverse-Prompt generator and JAS workflows).
Strict Grounding Enforcement: The JAS and Strategy prompt builders will statically embed the literal string STRICT GROUNDING: Maintain absolute grounding in the user's actual documented skill set and pre-skill evidence (eRAG). 
Schema & Type Consistency: We will relocate any JSON Schema (type, properties) definitions directly adjacent to their respective string builder functions so they remain tightly coupled and perfectly aligned during exports.
2. Relocating JAS Core (server/jasService.js)
Procedure: Strip the inline multi-line string template responsible for Spin Strategy and Copilot Brief generation.
Action: Pass the live forensicsText and resume payload to a new buildJasStrategyPrompt(forensicsText, resume) function imported from the factory.
Validation: Ensure that the JSON schema enforcing the format remains perfectly structurally matched to the revised NLP instructions.
3. Pedagogical Mentorship Routes (server/index.js & server/index_streaming.js)
Procedure: Swap the inline narrative text for the four distinctive personas (Pedagogical Mentor, Socratic Mentor, Technical Interviewer, Technical Editor).
Action: Call respective factory functions like buildSkillMentorPrompt(skill) and buildTechnicalInterviewerPrompt(). Both the streaming and non-streaming API router files must be synchronized identically to avoid route drift.
4. The Unified AI Executor & Capacity Engine (server/aiExecutor.js & server/capacityEngine.js)
Procedure: Abstract the automated fallback formatting and capacity constraints.
Action: Replace the injection of [AUTOMATED FALLBACK DUE TO SYSTEM BOTTLENECK] with a call to a buildFallbackPrompt(basePrompt) utility in the factory. Ensure capacityEngine.js uses a matching central definition for its specialized agent delegation string.
5. Background Process Segregation (server/workerService.js & server/schedulerDaemon.js)
Procedure: Centralize the concatenation of base persona system prompts with dynamic graph items.
Action: Ensure the exact spatial rules ([System Prompt] \n\n [Subject] \n\n Content: [Content]) are preserved within the new builder. This guarantees that the explicit Regex utilized in workerService.js (to extract JSON operational blocks like DELEGATE_TASK or NOTIFY_HUMAN) will not fail due to Markdown interference.
Assumptions & Constraints
Assumption: All properties, variable names, and JSON object shapes currently evaluated inline can be passed safely as arguments and rendered correctly in the new factory helpers.
Assumption: server/prompts.js relies strictly on native JS object capabilities and can be safely imported cleanly across both long-running background daemons (schedulerDaemon.js) and Express request handlers (index.js).