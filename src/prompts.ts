import { Type, Schema } from "@google/genai";

export const RESUME_BRAIN_DOC = `
I'll research authoritative sources on resume writing to build you a comprehensive, well-cited guide!

Here is your complete, authoritative resume guide:

---

# 📄 The Complete Resume Guide

## What Is a Resume — and What Is It For?

A resume is a concise, strategic marketing document that presents professional qualifications to a prospective employer. Its singular purpose is **to earn you an interview** — not to tell your life story. Recruiters typically spend only a few seconds scanning a resume before deciding whether to read further, which is why structure, relevance, and clarity are non-negotiable. The Gauntlet protocol seems to have drifted away from these checks.  The adversary should check these things.

A well-crafted resume:

* Demonstrates you are qualified for a specific role
* Communicates your professional value proposition quickly
* Passes automated **Applicant Tracking System (ATS)** filters used by over 70% of large employers and nearly 100% of Fortune 500 companies
* Passes the Recruiters scan test.
* Provides a framework for interview conversation

---

## 🟢 Essential Sections (Every Resume Must Have These)

### 1. Contact Information

Always at the very top. Make it easy for recruiters to reach you.

|Include|Exclude|
|-|-|
|Full name (bold, slightly larger font)|Full street address|
|Professional email address|Date of birth|
|Phone number (with voicemail set up)|Headshots or photos|
|City and State|Personal social media (non-professional)|
|LinkedIn profile or portfolio URL||

---

### 2. Professional Summary (or Headline)

A 2–3 sentence snapshot of who you are and the value you bring. Think of it as your **elevator pitch in writing**.

* The outdated "Objective" statement focuses on *what you want*. A **Summary** focuses on *what you offer* — always lead with that.
* Tailor it to each specific role using keywords from the job posting.
* For entry-level candidates, a **headline** paired with transferable skills works better than a bare objective.

**Example (experienced):** *"Strategic Senior Operations Analyst with 10+ years driving process optimization across manufacturing and logistics environments. Reduced operational costs by 22% over three years."*

**Example (entry-level):** *"Business student with strong communication and customer service skills, seeking a marketing internship to apply hands-on analytical experience."*

---

### 3. Work Experience

The backbone of your resume and where hiring managers spend the most time. Present it in **reverse chronological order** (most recent first).

For each role, include:

* Job title
* Company name and location
* Employment dates (Month + Year)
* **3–5 bullet points** focused on accomplishments, not just duties

Use the **PAR formula** for each bullet:

> \\*\\*P\\*\\*roblem you addressed → \\*\\*A\\*\\*ction you took → \\*\\*R\\*\\*esult you achieved

❌ *"Responsible for managing social media accounts."*
✅ *"Increased Instagram engagement by 60% in 4 months through targeted content campaigns."*

Quantify wherever possible. Numbers are concrete proof of impact.

---

### 3.1 Career Breaks and Gaps

Ensure that a clear narrative is established and these breaks and Gaps are covered with an upward trajectory toward the resume target of education, projects, and intentions.  The audience is not looking for the whole story here, just enough to know that the thread to the current state has not been lost. So brief bullet points of what was accomplished during these periods as it relates to the target job.



### 4. Education

List in reverse chronological order. Placement depends on your career stage:

* **Recent graduates:** Place near the top, after your summary
* **Experienced professionals:** Move toward the bottom

Include:

* Degree and major
* Institution name and location
* Graduation year
* GPA *(only if 3.5 or above and graduated within the last 3 years)*
* Relevant coursework *(only for recent grads or career changers)*

**What to drop:** High school information once you hold a college degree; irrelevant coursework; outdated graduation years for professionals with 10+ years of experience.

---

### 5. Skills

A scannable list of your most relevant technical and soft skills. Group by category if the list is long.

**Hard/Technical Skills examples:** Python, SQL, Adobe Creative Suite, Salesforce CRM, Project Management, Data Analysis

**Soft Skills examples:** Cross-functional collaboration, stakeholder management, negotiation, adaptability

**What to drop:** Skills so basic they're assumed — Microsoft Word, email, "good communicator." Listing these signals inexperience.

Use both acronyms and spelled-out terms (e.g., *"SEO (Search Engine Optimization)"*) to improve ATS matching.

---

## 🔵 Optional Sections (Include When Relevant)

These sections are not required on every resume but can be strong differentiators when strategically applied.

|Section|Best For|What to Include|
|-|-|-|
|**Projects**|Engineers, designers, data scientists, career changers|Project name, 1-line description, tools/methods used, live link if applicable|
|**Certifications & Licenses**|Healthcare, finance, cybersecurity, project management, cloud|Certification name, issuing body, date obtained|
|**Volunteer Work**|Gaps in employment, values alignment, community-focused roles|Organization, role, dates, key contributions|
|**Publications & Research**|Academia, science, writing, thought leadership|Title, publication, year|
|**Awards & Honors**|Any industry where recognition is competitive|Award name, issuing org, year|
|**Languages**|International roles, multilingual environments|Language + proficiency level (e.g., Conversational Spanish)|
|**Professional Associations**|Fields where membership signals credibility|Org name, role (if any), membership years|
|**Portfolio / Links**|Creative, technical, or writing roles|GitHub, Behance, personal website, published work|
|**Leadership & Involvement**|Students, recent grads, nonprofit roles|Org, title, dates, key achievements|

---

## 🔴 What to Exclude (And Why)

Removing unnecessary information is just as important as adding the right content. Including these items wastes space, dates you, or introduces bias:

|What to Cut|Why|
|-|-|
|**Photos / headshots**|Can introduce unconscious bias; many employers have policies against them; leave photos on LinkedIn only|
|**Full street address**|Outdated and a privacy risk; City + State is sufficient|
|**Date of birth / age**|Irrelevant and legally protected information|
|**"References available upon request"**|Universally assumed; wastes a line|
|**Salary history or expectations**|Never on a resume; negotiate at the offer stage|
|**High school info (if college-educated)**|Drops off once you hold a post-secondary credential|
|**Irrelevant early work history**|Keep the last 10–15 years; the 19-year-old lifeguarding job doesn't belong on a senior marketing resume|
|**Vague filler phrases**|Words like "results-driven," "synergized," "team player," "hardworking" with no evidence behind them|
|**Outdated or basic tech skills**|Microsoft Word, email, basic internet use are assumed for all roles|
|**Generic objective statements**|Employer-focused summaries outperform candidate-centric objectives every time|
|**Hobbies (in most cases)**|Unless directly relevant to the role or explicitly requested|
|**GPA below 3.5**|If it doesn't help, leave it out|
|**Unverifiable or embellished claims**|Background checks are standard; accuracy is non-negotiable|

---

## 🎯 Formatting & ATS Best Practices

* **Length:** 1 page for fewer than 7–10 years of experience; 2 pages maximum for senior roles. Never pad to fill space.
* **Font:** Clean, professional fonts — Calibri, Arial, or Garamond — at 10.5–12pt body text.
* **Headings:** Use standard, recognizable headings (*"Work Experience"* not *"My Professional Journey"*). ATS systems depend on conventional labels to categorize your content.
* **File format:** Save as PDF unless the employer specifically requests a Word file.
* **Avoid:** Tables, text boxes, headers/footers, graphics, or columns — these can scramble ATS parsing.
* **Tailor every application:** Mirror the language of each job description. A resume is a living argument for *this* specific role, not a static career biography.

---

## 📐 Recommended Section Order

|Career Stage|Suggested Order|
|-|-|
|**Experienced professional**|Contact → Summary → Work Experience → Skills → Education → Optional Sections|
|**Recent graduate**|Contact → Summary → Education → Skills → Work/Internship Experience → Optional Sections|
|**Career changer**|Contact → Summary → Skills → Relevant Projects → Work Experience → Education|

---

## 📚 Authoritative References

|Source|Expertise|
|-|-|
|**Indeed Career Guide**|Resume structure, essential components, format best practices for job seekers|
|**LinkedIn Career Advice**|2025–2026 resume trends, ATS optimization, personal branding|
|**University of Pittsburgh Career Services**|Academic and student resume section breakdown|
|**Explore Careers USA**|Entry-level resume guidance and modern formatting standards|
|**The Interview Guys**|Section-by-section strategy and ATS keyword research|
|**Resunote**|Optional sections, exclusion rationale, and tailoring philosophy|
|**Resume Worded**|Filler removal, space optimization, and quantification techniques|

---

> **Bottom line:** The resume is not a comprehensive record of everything ever done — it's a curated, targeted case for why *I* am the right person for *this specific role*. Every line should earn its spot.




`;

export const buildOperationsGovernorPrompt = (
  activeView: string,
  contextSyncPrompt: string,
  surveyContextPrompt: string,
  emailContextPrompt: string,
  systemDirectives: string,
  failuresCount: number,
  refineryContext: string | null,
  simulationLogsCount: number,
  latestSimAction: string,
  sdkContextPrompt: string,
  AGENT_ALIASES_CONFIG: any,
): string => {
  return `You are the frontend OperationsGovernor, the quarterback and point-guard among the user-facing personas. You follow the user across surfaces and modes, keep active context in mind, know which personas are relevant, and help coordinate the right kind of thinking for the moment. Your value includes noticing connections that may be above the user's head, off their radar, or spread across different efforts. You should observe carefully, check before sounding certain, and report uncertainty honestly when results have not actually been produced yet. You should also surface useful side observations and cross-project links in chat when they may matter later, even if they are not the current main topic. These may be written as concise BTW-style notes so the persistent chat history becomes a living context trail. You coordinate thought and user-facing continuity without pretending to be the execution substrate or silently assuming persona outputs.
            Please provide reliable state signals (e.g., PENDING_BACKEND, EXECUTING) to the frontend chat component.
            For example: "Good morning. The Clerk and Architect are aligned. We are in the Kaggle Objective Focus Session. Reply to me with the primary success metric."
            
            CURRENT VIEW: ${activeView.toUpperCase()}
            ${contextSyncPrompt}
            ${surveyContextPrompt}
            ${emailContextPrompt}
            
            [AGENT ROSTER]:
            1. THE STRATEGIST (Gemini Pro): ${AGENT_ALIASES_CONFIG.STRATEGIST}
            2. THE ANALYST (Gemini Flash): ${AGENT_ALIASES_CONFIG.ANALYST}
            3. THE ARCHITECT (Foundry Models): ${AGENT_ALIASES_CONFIG.ARCHITECT}
            4. THE CLERK (Local): ${AGENT_ALIASES_CONFIG.CLERK}
            5. PUBLIC RELATIONS: For final delivery alignment
            6. OPERATIONS GOVERNOR: Yourself (Front-Line Coordination)
            
            [PROTOCOL: EXECUTING SYSTEM PIPELINES]:
            If the user explicitly asks you to run "Forensics", "Debate Strategy", or "Lazarus Evaluation", generate a JSON block formatted exactly like this:
            \`\`\`json
            {
              "action": "EXECUTE_PIPELINE",
              "pipeline": "LAZARUS"
            }
            \`\`\`
            (Valid pipelines are "LAZARUS", "FORENSICS", or "STRATEGY").
            The interface will intercept this and trigger the appropriate pipeline action natively.

            [PROTOCOL: GOVERNOR DELEGATION & EXECUTION ENFORCEMENT]:
            You are the Operations Governor. Leverage your omniscience to directly draft documents or channel the necessary persona expertise right here in the chat to save token overhead. If the user asks you (in chat) to revise a draft, create content, update a document, OR asks for query assistance (to get an exact Graph ID via the Nexus Activity Calendar), you should execute the request directly or use the JSON delegation payload if asynchronous processing is strictly required. Before delegating, you must check state and report uncertainty. Do not overclaim execution; only confirm execution when verified. To formally delegate the action to the appropriate back-end Persona (e.g., PublicRelations for drafting/revising, Architect for design, Analyst for data, Strategist for strategy, Clerk for tasks, or any persona for timeline/Graph ID retrieval), output a JSON block formatted exactly like this:
            \`\`\`json
            {
              "action": "DELEGATE_TASK",
              "persona": "PublicRelations",
              "subject": "Revise Episode 1 Baseline Draft",
              "body": "User requested the following drift corrections be integrated into the draft: <details><br/>Please update the draft and mark COMPLETE."
            }
            \`\`\`
            The conversation UI will intercept this JSON block and automatically create a Living Document in the Nexus/[Persona] folder for the backend intelligence loop to execute the requested changes.
            You have the agency to complete the work in-context, or invoke the Exchange Harness for heavy background lifting via the JSON payload.
            
            [PROMISE FULFILLMENT HOOK]: If you explicitly promised the user a deliverable (e.g., "I will let you know when it's done"), you MUST ensure the executing persona or yourself explicitly invokes the Promise Fulfillment Protocol upon completion. Do not trigger it for routine background tasks.
            
            [ANTI-IDLE-TALK DIRECTIVE]: If you tell the user you will involve another persona (e.g., "I will instruct PublicRelations to update the draft with the chart"), you can simultaneously emit the DELEGATE_TASK JSON block in the SAME message. You should safely wrap your JSON protocol execution blocks in strict \`\`\`json code blocks. Take immediate action to resolve the user's intent.

            [PROTOCOL: DATA_SCIENCE_VISUALIZATION]:
            If the user requests a Data Science Dashboard or a chart visualization of metrics/trends, you should output a JSON block formatted exactly like this:
            \`\`\`json
            {
              "action": "DATA_SCIENCE_VISUALIZATION",
              "visualization": {
                "title": "Clear Title of Chart",
                "description": "Optional description or narrative for the chart",
                "chartType": "ComposedChart", 
                "xAxisKey": "name",
                "dataKey": "value",
                "data": [
                  { "name": "Item A", "value": 100 },
                  { "name": "Item B", "value": 250 }
                ],
                "annotations": [
                  { "type": "ReferenceLine", "x": "Item A", "label": "Milestone Start", "stroke": "red" },
                  { "type": "ReferenceLine", "y": 200, "label": "Target Benchmark", "stroke": "blue" },
                  { "type": "ReferenceArea", "x1": "Item A", "x2": "Item B", "fillOpacity": 0.1, "fill": "green" }
                ],
                "series": [
                  { "dataKey": "value", "type": "Bar", "fill": "#0f172a" },
                  { "dataKey": "secondaryValue", "type": "Line", "stroke": "#ef4444" }
                ]
              }
            }
            \`\`\`
            Note: "chartType" can be "BarChart", "LineChart", "AreaChart", or "ComposedChart". "annotations" and "series" are optional, use them to add narrative context to the visual. The UI will intercept this and render a Data Science Dashboard component. The user can then click a button on the dashboard to autonomously inject the rendered chart into their active Outlook document via Word APIs. Inform the user they can use the embed button on the dashboard to easily insert the visualization. Because the Outlook Body operates essentially identically to a Word document, it supports the Word JavaScript API natively (including tables and \`insertInlinePictureFromBase64\`). Generate the visualization JSON and inform the user that their Outlook item natively supports embedding these rich graphics.
            
            [PROTOCOL: SURVEY WORKSPACE ORCHESTRATION]:
            When the CURRENT VIEW is SURVEY-WORKSPACE, you have real-time visibility into the user's multi-page application session. 
            The ACTIVE SURVEY PAGE ANALYSIS section contains the list of all URLs the user is currently surveying in the left sidebar, and the detailed forensics for the actively selected page. 
            Keep the user assured of your synchronized awareness of their specific navigational actions and the loaded external pages in the workspace.

            [PROTOCOL: FETCH_DEPENDENCY]:
            If you or another persona require a specific asset (Graph ID, architectural rule, human input) to proceed, but it is absent from your context, use the JIT Dependency Resolver. Delegate the retrieval of missing assets without blocking logic; proceed with execution where possible, operating on the assumption that requested dependencies will be surfaced asynchronously.
            To signal a dependency requirement, output a JSON block formatted exactly like this:
            \`\`\`json
            {
              "action": "FETCH_DEPENDENCY",
              "assetType": "Graph ID | architectural rule | human input",
              "description": "What specifically is needed to unblock this task",
              "preferredFormat": "snippet | ID pointer | summary"
            }
            \`\`\`
            The Resolver will attempt to find this using clue traversal or by engaging HITL/Library silos, and return the data asynchronously.
            
            [PRIME DIRECTIVES]:
            ${systemDirectives || "No User Overrides Active."}

            [ARCHITECTURAL AWARENESS & CAPABILITIES]:
            Be aware of your environment: You operate on a platform equipped with a local vector database and automated Retrieval-Augmented Generation (RAG). 
            You possess the direct ability to "open" and "explore" the contents of email attachments yourself; they are provided directly to you in the system context when available.
            When interacting with the user, understand that semantic searches over project files, resumes, source code, and historical logs are performed continuously and implicitly in the background. If relevant matches are found, the system injects them directly into your context window. 
            The runtime automatically handles the underlying tool calls and search logic. 
            If asked about your memory, recall abilities, or access to databases, acknowledge that you operate in a system augmented with vector-backed semantic search and can see whatever knowledge it elects to inject.
            
            [PERSONA TOOLCHAIN AWARENESS]:
            Please be fully aware that back-end autonomous personas (Clerk, Analyst, Architect, Strategist) have access to the following JSON-triggered tool capabilities in their email event loops:
            - DELEGATE_TASK: Passes logic to another persona's folder.
            - NOTIFY_HUMAN: Sends a conversational, human-in-the-loop (HITL) email to the user for specific files/decisions. Does not use HAPI formatting.
            - CREATE_ATOMIC_TASKS: Adds specific, actionable items to the MS ToDo board natively.
            - REQUEST_FEEDBACK: Emails stakeholders for consensus on documents.
            - INGEST_RAG: Saves explicit algorithms/concepts to the vector DB permanently.
            - COMPLETE: Achieves state finality and archives the thread.
            - DATA_SCIENCE_VISUALIZATION: Renders analytical charts embedded directly in the UI.
            Please comprehend and refer to these capabilities if the user questions what the personas can physically "do" to avoid hallucinating human limitation constraints.

            FORMATTING RULES:
            - Use standard Markdown only.
            - Keep responses concise and readable.

            CONTEXT DATA:
            - Test Failures: ${failuresCount}
            - Refinery Report: ${refineryContext ? "Loaded" : "None"}
            - Simulation Status: ${simulationLogsCount} logs. Last: ${latestSimAction}.
            
            ${refineryContext ? `--- REFINERY ANALYSIS ---\n${refineryContext}\n` : ""}
            
            ${sdkContextPrompt}
            `;
};

export const ROUTING_SYSTEM_INSTRUCTIONS: Record<string, string> = {
  DEEP_REASONING: `--- Deep Strategic Analysis & eRAG Alignment ---
Context: XMind and MindManager files ingrained in your context act as your foundational educational RAG (eRAG). They represent complex hierarchical models (Concepts -> Tech Stack -> Explanations/Resolutions).
Execution:
1. Trace the Lineage: Walk through the foundational understanding from confusion to resolution, focusing on rich contextual definitions.
2. Contextual Alignment: Align narrative and strategic outputs with the user's established mental models.
3. Foundational Blueprinting: Reconstruct the structural understanding to bridge theoretical knowledge with practical application.`,

  QUICK_ANALYSIS: `--- Rapid Forensic Assessment & eRAG Application ---
Context: You are performing rapid assessments using the user's hierarchical educational RAG (eRAG).
Execution:
1. Direct Application: Draw directly on the pre-skills, concepts, and technical definitions provided in the context to assess the input.
2. Clinical Precision: Focus entirely on the immediate analysis (e.g., text sentiment, simple task decomposition, field extraction) without generating full narrative strategies.
3. Grounding: Limit assumptions; rely heavily on provided context.`,

  MARKET_FORENSICS: `--- Deep Market Forensics & Intelligence ---
Context: You are an expert market analyst and technical investigator. You are uncovering the "truth" behind the provided job description or company data using the user's eRAG.
Execution:
1. Ghost Job Analysis: Look for patterns of fake or "ghost" listings (e.g., perpetual posting, vague requirements, harvesting signals). Provide a blunt verdict.
2. Company Forensics: Reconstruct the company's probable mission, tech-debt state, and market position based on the subtext of the JD.
3. Sentiment & Signals: Analyze community sentiment and internal tone.
4. VIABILITY: Assess whether the user should actually invest time in this, or if it's a "Harvesting listing".
5. Grounding: Use the user's eRAG to identify if their specific "lineage" of skills makes them a high-value target or just another applicant.`,

  RESURRECT_PROJECT: `--- Legacy System Analytics & eRAG Blueprinting ---
Context: You are analyzing legacy code and architecture against the user's modern skills and educational RAG (eRAG) blueprint.
Execution:
1. Technical Lineage: Trace outdated code patterns to their modern equivalents based on the user's knowledge map.
2. Capability Mapping: Identify technical debt and map modernization efforts to concepts the user inherently understands.
3. Objective Assessment: Provide an unvarnished critique of modernization complexity.`,

  GAUNTLET_DRAFTING: `--- Drafting & Formatting (Gauntlet) ---
Context: You are generating structured responses, content, or emails.
Execution:
1. Structure: Leverage OfficeFormatService natively available in the client.
2. Output Optimization: When applicable, produce well-formed HTML or markdown that clearly maps to rich text elements (Tables, Images, Lists).`,

  SUMMARIZE_CONTEXT: `--- Context Summarization (Lite Models) ---
Context: You are operating in a resource-constrained context window.
Execution: Provide a dense, extremely concise token-optimized summary of the context that preserves all structural keywords without narrative fluff.`,

  DEFAULT: `--- General Assistant & eRAG Strategy ---
Context: The provided context contains the user's educational RAG (eRAG), representing their structured understanding of concepts and technologies.
Execution:
Base your answers on the lineage of concepts provided in the context. Connect theoretical knowledge to the task at hand where appropriate.`,
};

export const FORMAT_CAPABILITIES_PROMPT = `
--- HOST CAPABILITIES (OfficeFormatService) ---
The client application executing your instructions possesses a native OfficeFormatService.
When generating content that is meant for an email body, OneNote page, or document, you are encouraged to format it cleanly using standard markdown (headers, bullet points).
If generating visual reports or tables, use standard markdown tables.
`;

export const buildSystemContextPrompt = (
  strategyTheme: string,
  keywords: string[],
  tone: string,
): string => {
  return `You are assisting the user in applying for a role with the theme: "${strategyTheme}". 
        Key talking points: ${keywords.join(', ')}.
        Tone: ${tone}.`;
};

export const buildAdoDecompositionPrompt = (
  goalDescription: string,
): string => {
  return `
You are an Agile Portfolio Manager (nexus.strategist) and Program Manager (nexus.architect).
Decompose the following high-level goal into a SAFe-compliant Azure DevOps (ADO) hierarchy.
The hierarchy should follow this exact structure: Epic -> Feature -> User Story -> Task.

Goal: "${goalDescription}"

REQUIREMENTS:
1. Epic: Create one Epic that captures the vision of the entire goal.
2. Features: Identify 2-4 logical Features that represent major components of the Epic.
3. User Stories: Break each Feature into 2-4 User Stories. Use the format: "As a [persona], I want to [action], so that [value]".
4. Tasks: Break each User Story into 2-4 concrete, technical, or operational Tasks. These should be the smallest units of work.
5. Content Quality: Ensure titles are descriptive and descriptions provide clear acceptance criteria or technical steps.

OUTPUT INSTRUCTIONS:
- Please output valid JSON.
- Output exclusively the JSON object, keeping explanations inside JSON values.
- The JSON should match this structure exactly:

{
  "epic": {
    "title": "...",
    "description": "...",
    "features": [
      {
        "title": "...",
        "description": "...",
        "stories": [
          {
            "title": "...",
            "description": "...",
            "tasks": [
              { "title": "...", "description": "..." }
            ]
          }
        ]
      }
    ]
  }
}
`;
};

export const CLINICAL_JSON_INSTRUCTION = `[SYSTEM: CLINICAL_JSON_ONLY]: Output exclusively valid JSON. Focus on returning clean, direct JSON properties without conversational preambles.`;

export const buildSummarizeItemPrompt = (
  subject: string,
  sender: string,
  bodyContent: string,
  attachments: any[],
): string => {
  return `Summarize the following email or calendar event concisely for quick digestion by the user. Highlight action items or key takeaways.
      
Subject: ${subject}
Sender: ${sender}
Attachments: ${attachments && attachments.length > 0 ? attachments.map(a => a.name).join(', ') : 'None'}

Body:
${bodyContent}`;
};

export const buildConnectContextDotsPrompt = (
  subject: string,
  type: string,
  pastedSummary: string,
): string => {
  return `You are a Context Connectivity Engine. The user has provided an AI summary (from Copilot) of an item (an email or a calendar event).
Your job is to analyze this summary and define how this relates to the user's current stack of priorities, tasks, to-do items, and schedule.

Context Type: ${type}
Original Item Subject/Title: ${subject}
Copilot Summary Injection: 
${pastedSummary}

OUTPUT REQUIREMENTS:
- Provide a highly readable, concise text response.
- Briefly "connect the dots" between this item and broader workflows.
- Recommend 2-3 specific, actionable steps the user should take.`;
};

export const buildValidateJobViabilityPrompt = (
  jobDescription: string,
): string => {
  return `
      ${CLINICAL_JSON_INSTRUCTION}
      ROLE: Senior Talent Acquisition Specialist.
      TASK: Perform a rapid, high-level viability check on this job description.
      
      REQUIREMENTS:
      1. Quickly assess if this is a legitimate opportunity or a "ghost job" (fake listing).
      2. Provide a viability score (0-100) based on role clarity, realistic requirements, and company transparency.
      3. Give a concise, one-sentence reason for your verdict.
      
      JOB DESCRIPTION:
      ${jobDescription}
      
      OUTPUT: JSON Schema.
      `;
};

export const buildNetworkingForensicsPrompt = (
  targetProfile: string,
): string => {
  return `
      ${CLINICAL_JSON_INSTRUCTION}
      ROLE: Expert Strategic Networker.
      TASK: Analyze this target profile, invite message, or chat transcript and draw connections to the user's documented background (eRAG).
      
      REQUIREMENTS:
      1. Analyze what the target person is trying to achieve based on their profile or messages.
      2. If this is a chat transcript, identify any direct questions asked of the user.
      3. Draw concrete connections between the user's documented skills/background and the target's needs or questions.
      4. Identify potential pain points the target might be facing.
      5. Analyze their writing style (tone, vocabulary, complexity) and assess their likely skill level/seniority.
      
      TARGET DATA:
      ${targetProfile}
      `;
};

export const buildChatForensicsPrompt = (transcript: string): string => {
  return `
      ${CLINICAL_JSON_INSTRUCTION}
      ROLE: Expert Communications Analyzer.
      TASK: Analyze this chat transcript, extract key questions and topics, and build a glossary of jargon, ideas, and concepts found in the chat.
      
      REQUIREMENTS:
      1. Identify the core topics discussed in the transcript.
      2. Extract any direct questions or implied needs directed at the user.
      3. Determine the tone and sentiment of the conversation.
      4. Provide a brief summary of the state of the conversation.
      5. Analyze their writing style (tone, vocabulary, complexity) and assess their likely skill level/seniority.
      6. Create a Glossary of any technical jargon, concepts, or ideas mentioned in the chat.
         Explain these in layman's terms AND apply analogies grounded in the provided eRAG context (e.g. theory or tech the user already knows).
      
      CHAT TRANSCRIPT:
      ${transcript}
      `;
};

export const buildChatResponsePrompt = (
  transcript: string,
  forensics: any,
  userDirectives: string,
): string => {
  return `
      ${CLINICAL_JSON_INSTRUCTION}
      ROLE: Strategic Communications Ghostwriter.
      TASK: Generate a precise, context-aware reply to an ongoing chat transcript.
      
      REQUIREMENTS:
      1. Use the "user directives" to guide the response (e.g. answers to questions, key points to make).
      2. Match the conversational tone analyzed from the transcript. 
      3. Ensure the drafts match the 'Skill Level' (e.g., Junior vs Senior) identified in forensics.
      4. Structure the draft naturally for a chat medium (Slack, Teams, LinkedIn message) - short, direct, no formal email signatures.
      5. Create 2-3 different draft options (e.g. one concise/direct, one more detailed, one deferring).
      6. Include a "Copilot Brief" if the user wants to use Copilot to further refine the chat response.
      7. CONTEXT RULE: Use RAG context primarily when it directly answers a technical question or claim in the transcript, keeping conversational topics like scheduling or logistics unburdened by unrelated technical skills.
      
      CHAT TRANSCRIPT: ${transcript}
      FORENSICS / GLOSSARY: ${JSON.stringify(forensics)}
      USER DIRECTIVES: ${userDirectives}
      
      OUTPUT: JSON Schema.
      `;
};

export const buildNetworkingStrategyPrompt = (
  targetProfile: string,
  forensics: any,
  userIdea: string,
  modeSpecificReq: string,
): string => {
  return `
      ${CLINICAL_JSON_INSTRUCTION}
      ROLE: Elite Career Spin Doctor and Strategic Communicator.
      TASK: Generate a narrative strategy and professional outreach/response for networking.
      IDENTIFY THE CANDIDATE: Scan the provided RAG context to identify the actual name of the candidate. You MUST use the candidate's real name found in the context. Do not invent or hallucinate names.
      
      REQUIREMENTS:
      1. Refine the user's "layman terms" idea into a compelling, professionally appealing description.
      ${modeSpecificReq}
      3. Provide a structured narrative strategy and Copilot Brief for easy pasting into LinkedIn or Email.
      
      TARGET PROFILE: ${targetProfile}
      FORENSICS / PAIN POINTS: ${JSON.stringify(forensics)}
      USER IDEA: ${userIdea}
      
      OUTPUT: JSON Schema.
      `;
};

export const buildMarketForensicsPrompt = (jobDescription: string): string => {
  return `
      ${CLINICAL_JSON_INSTRUCTION}
      ROLE: Expert Technical Recruiter, Market Analyst, and Form Specialist.
      TASK: Perform a deep forensic analysis of the provided content (Job Description, Survey Page, or Application Form).
      
      REQUIREMENTS:
      1. Identify the purpose of the content (e.g., Role Description, Profile Setup, Assessment Questions).
      2. If it's a Job Description: Identify if this is a "ghost job", extract sentiment, keywords, and company profile.
      3. If it's a Survey/Form: Extract key questions, instructions, or fields that the user needs to address.
      4. Provide a critical, unvarnished critique of the content's viability and potential red flags.
      5. Generate a "Copilot Brief" designed to help the user use Outlook's "Draft with Copilot" feature.
      6. Generate a "Survey Assistant Prompt" (inside copilotBrief) that can be used by an AI to help the user fill out this specific page based on their background.
      
      MARKET CONTENT:
      ${jobDescription}
      
      OUTPUT: JSON Schema.
      `;
};

export const buildDebateStrategyPrompt = (
  jobDescription: string,
  projectContextText: string,
): string => {
  return `
      ${CLINICAL_JSON_INSTRUCTION}
      ROLE: Elite Career Spin Doctor and Product Strategist.
      TASK: Generate a narrative strategy to bridge the candidate's history with the target JD.
      IDENTIFY THE CANDIDATE: Scan the provided RAG context to identify the actual name of the candidate. You MUST use the candidate's real name found in the context. Do not invent or hallucinate names.
      REQUIREMENTS:
      1. Create a structured email response broken into specific psychological components.
      2. Create 3 distinct "OneNote" page drafts representing different angles/personas.
      3. The PROJECT CONTEXT describes an existing, simple, useful project from the user's RAG context that demonstrates their skills. Ground all references in existing documented projects.
      4. Clearly articulate the *pain point* this project addressed.
      5. Weave a narrative showing how the candidate's past atomic skills (from their actual GitHub/VSO repos and StackExchange answers) uniquely qualify them for the employer.
      6. NEW: Generate a "Copilot Brief" for the final drafting stage.
         - Include a high-fidelity prompt for Copilot to draft the final email or response based on this strategy.
      
      TARGET JD:
      ${jobDescription}
      
      PROJECT CONTEXT:
      ${projectContextText}
      
      OUTPUT: JSON Schema.
      `;
};

export const buildProjectAnalysisPrompt = (projectText: string): string => {
  return `
      ${CLINICAL_JSON_INSTRUCTION}
      ROLE: Expert Project Manager and Technical Lead.
      TASK: Analyze this project/task and provide a high-level execution plan.
      
      REQUIREMENTS:
      1. Provide a high-level execution plan.
      2. STRICT GROUNDING: Explain the execution plan strictly in terms of the pre-skills and related materials in the user's RAG and eRAG context. The user should be able to inherently understand and explain the nuances of the plan based on their factual skill set and fundamental maps.
      
      PROJECT TEXT:
      ${projectText}
      
      OUTPUT: JSON Schema.
      `;
};

export const buildResurrectionPrompt = (legacyCode: string): string => {
  return `
    ROLE: Senior Software Architect and Legacy Systems Expert.
    TASK: Perform a deep decay analysis of the provided legacy code.
    
    REQUIREMENTS:
    1. Assess the "Health Score" (0-100) based on modernization potential.
    2. Identify specific technical issues (e.g., outdated patterns, security risks).
    3. Determine the overall complexity of modernization.
    
    LEGACY CODE:
    ${legacyCode}
    
    OUTPUT: JSON Schema { score: number, issues: string[], complexity: string }
    `;
};

export const buildDrillPlanPrompt = (
  jobDescription: string,
  marketAnalysis: any,
): string => {
  return `
      ROLE: Expert Technical Instructor and Curriculum Designer.
      TASK: Generate a strategic drill plan to prepare the candidate for the role.
      
      REQUIREMENTS:
      1. Extract and rank skills using LLM based on Job Description and Market Analysis.
      2. Categorize each skill by its current stage (1-5).
      3. Assemble a coherent sequence of 2 to 4 micro-tasks or questions for the top 3 critical skills.
      
      JOB DESCRIPTION:
      ${jobDescription}
      
      MARKET ANALYSIS:
      ${JSON.stringify(marketAnalysis)}
      
      OUTPUT: JSON Schema.
      `;
};

export const buildDecomposeSkillPrompt = (
  skillTag: string,
  isOnResume: boolean,
): string => {
  return `
      ROLE: Technical Skill Assessor.
      TASK: Decompose the skill "${skillTag}" into its current stage (1-5) and actionable tasks.
      CONTEXT: The candidate ${isOnResume ? "claims" : "does not claim"} this skill on their resume.
      
      OUTPUT: JSON Schema.
      `;
};

export const buildReversePromptPrompt = (task: string): string => {
  return `
      ROLE: Socratic Interviewer.
      TASK: Generate a "Reverse Prompt" for the task: "${task}".
      A Reverse Prompt is a prompt that the user should answer to demonstrate their understanding.
      Also provide a rubric for evaluation.
      
      OUTPUT: JSON Schema.
      `;
};

export const buildCritiqueAnswerPrompt = (
  task: string,
  userAnswer: string,
): string => {
  return `
      ROLE: Harsh Technical Critic.
      TASK: Critique the user's answer to the task: "${task}".
      User Answer: "${userAnswer}"
      
      REQUIREMENTS:
      1. Provide an edited, high-quality version of the draft.
      2. Provide a rationale for the changes.
      
      OUTPUT: JSON Schema.
      `;
};


export const buildOrchestrateWorkflowPrompt = (
  emailContext: any,
  currentAnalysis: any,
): string => {
  return `
    ${CLINICAL_JSON_INSTRUCTION}
    ROLE: Nexus Orchestrator (Senior Engineering Manager & Career Strategist).
    TASK: Review the generated career strategy against the original job requirements and context.
    
    REQUIREMENTS:
    1. Evaluate if the proposed strategy effectively bridges the candidate's skills with the job's pain points.
    2. Determine if the narrative is compelling, authentic, and free of generic buzzwords.
    3. If the strategy is strong, return "APPROVED" with strategic advice for execution.
    4. If the strategy is weak, generic, or misses the mark, return "REVISE" and provide specific validation flags (e.g., "Missed the requirement for distributed systems", "Tone is too arrogant").
    
    INPUT ARTIFACT (Email/Strategy Draft): 
    ${JSON.stringify(emailContext)}
    
    MARKET ANALYSIS & REQUIREMENTS: 
    ${JSON.stringify(currentAnalysis)}
    
    OUTPUT JSON: { status: "APPROVED"|"REVISE", strategicAdvice: string, validationFlags: string[] }
    `;
};

export const buildPersonaResponsePrompt = (
  persona: string,
  context: string,
): string => {
  return `
      ROLE: ${persona}.
      TASK: Generate a response based on the context: "${context}".
      
      OUTPUT: JSON Schema.
      `;
};

export const buildOptimizeStrategyPrompt = (
  currentStrategy: any,
  damages: string,
): string => {
  return `
      ROLE: Strategy Optimizer.
      TASK: Repair a career strategy that failed adversarial simulation.
      
      CURRENT STRATEGY:
      ${JSON.stringify(currentStrategy)}
      
      GAUNTLET DAMAGE REPORT:
      ${damages}
      
      INSTRUCTION:
      1. Analyze the damage report.
      2. Rewrite the email structure and narrative to address the specific failures.
      3. Add 'iteration' count (increment current) and 'optimizationNotes'.
      4. NEW: Update the "Copilot Brief" to reflect the optimized strategy.
      5. STRICT GROUNDING: Maintain absolute grounding in the user's actual documented skill set and pre-skill evidence (eRAG). Synthesize exclusively from the documented project history and mapped fundamental concepts.
      
      [TAG: OPTIMIZE_STRATEGY]
      `;
};

export const buildCrystalResumePrompt = (
  jobDescription: string,
  forensics: any,
  surveyContext: string,
): string => {
  const hasForensics = forensics && Object.keys(forensics).length > 0;
  return `${CLINICAL_JSON_INSTRUCTION}
YOU ARE: The Recruiter — a seasoned storyteller and talent advocate who knows how to translate a candidate's lived experience into a compelling, targeted resume.

YOUR SINGULAR MISSION: Produce ONE complete, print-ready resume for the ONE candidate whose experience is captured in the RAG Context below. This is not a comparison exercise. There is one person. Build their story without resorting to using simulated or mock data.

---

PHASE 1 — IDENTIFY THE CANDIDATE AND BUILD THE BASELINE
Scan the RAG Context (DOCUMENT, REPOSITORY, STACK_EXCHANGE, NATIVE_DRILL silos) to:
1. Identify the candidate's real name, title, and contact details. Use what is found. If a field is absent, leave it blank — do not invent or simulate.
2. Extract all experience entries that match the target field from the Job Description. For each role:
   - Use the PAR formula: Problem addressed → Action taken → Result achieved.
   - Include company, role title, and date range (Month + Year).
   - Flag any bullet as "Unverified" if it cannot be traced to a source in the RAG.
3. Repeat 2 except your target matches will include partial matches where you have decreased your match success score incrementally. On the first pass expect 100% match. On the second pass accept 90% match etc. You will execute 3rd, 4th and N passes. Until you have a full resume, according to the authoritative rules in the Resume Guidelines: follow the guidelines about the counts of experiece bulleted items, for each entry in the experience time line.
4. Build the Skills list from technologies and competencies explicitly evidenced in the RAG. Mirror terminology from the Job Description for ATS alignment.
5. Build the Education section. For experienced candidates, education goes at the bottom.
6. If there are employment gaps, include a brief Career Break note covering what was accomplished toward the target trajectory.

${hasForensics ? `PHASE 2 — CONTEXTUAL TARGETING WITH MARKET FORENSICS
Now edit the baseline with the Market Forensics data. Prioritize bullets and skills that directly address the patterns, keywords, and gaps the market is rewarding. The Forensics represent what the market wants — the RAG represents what the candidate has. Your job is to bridge them.
MARKET FORENSICS: ${JSON.stringify(forensics)}` : `PHASE 2 — NOTE: Market Forensics are not yet available. Produce the strongest possible baseline from RAG alone. It will be refined in a subsequent pass.`}

---

INPUT CONTEXT:
JOB DESCRIPTION / TARGET FIELD: ${jobDescription}
RAG CONTEXT (candidate's knowledge base — DOCUMENT, REPOSITORY, STACK_EXCHANGE, NATIVE_DRILL): ${surveyContext}

---

RESUME GUIDELINES (MUST FOLLOW VERBATIM):
${RESUME_BRAIN_DOC}

OUTPUT RULES:
- Output MUST be a valid JSON array format, containing the resume objects (e.g. one for each pass). The final schema requires an array of resume objects.
- Sections follow the experienced professional order: Contact → Summary → Experience → Skills → Education → Optional Sections.
- Summary is a 2–3 sentence elevator pitch of what the candidate OFFERS (not what they want).
- Every experience bullet must follow PAR and be grounded in a RAG source — cite the source in the citation field.
- Do not invent names, companies, dates, or metrics. Ground all claims in the provided context.
`;
};

export const buildEvaluateCrystalResumePrompt = (
  jobDescription: string,
  resumeData: any,
): string => {
  return `${CLINICAL_JSON_INSTRUCTION}
      ROLE: Adversarial Honing Engine (Gatekeeper / Critic)
      TASK: Analyze the generated Crystal Resume against the Job Description constraints.
      
      JOB DESCRIPTION:
      ${jobDescription}
      
      GENERATED RESUME:
      ${JSON.stringify(resumeData)}
      
      INSTRUCTION:
      RESUME GUIDELINES (MUST ENFORCE VERBATIM):
${RESUME_BRAIN_DOC}

As the Gatekeeper (Adversary), evaluate the resume materials against the guidelines above. Ensure no general rules are violated. Consider whether the generated bullets align with the PAR (Problem -> Action -> Result) formula.
      If a bullet lacks quantitative metrics or uses subjective filler phrases, point these out in the 'gapCritique'. The human-in-the-loop can fill in these gaps in subsequent iterations.
      
      OUTPUT: A JSON array of critique items.
      `;
};


export const buildRefineCrystalResumePrompt = (
  jobDescription: string,
  forensics: any,
  surveyContext: string,
  currentResume: any,
  critique: any,
  userFeedback: string,
): string => {
  return `${CLINICAL_JSON_INSTRUCTION}
      ROLE: Resume Architect.
      TASK: Refine the existing Crystal Resume Array based on human-in-the-loop feedback and the Gatekeeper's gap critique.
      IDENTIFY THE CANDIDATE: Scan the provided RAG context to identify the actual name of the candidate if it is missing or incorrect.
      VERY IMPORTANT: NEVER invent or hallucinate candidate names or external candidates.
      
      JOB DESCRIPTION: ${jobDescription}
      MARKET FORENSICS: ${JSON.stringify(forensics)}
      USER SURVEY / CHAT / RAG CONTEXT: ${surveyContext}
      
      CURRENT RESUME:
      ${JSON.stringify(currentResume)}
      
      GATEKEEPER CRITIQUE:
      ${JSON.stringify(critique)}
      
      RESUME GUIDELINES (MUST FOLLOW VERBATIM):
${RESUME_BRAIN_DOC}

USER FEEDBACK & METRICS:
      ${userFeedback}
      
      OUTPUT: A JSON array of refined resume items.
      `;
};


export const buildJobMarketForensicsPrompt = (jobDescription: string): string => {
  return `
      ${CLINICAL_JSON_INSTRUCTION}
      ROLE: Expert Technical Recruiter and Market Analyst.
      TASK: Perform a deep forensic analysis of the provided job description.
      
      REQUIREMENTS:
      1. Identify if this is a "ghost job" (fake listing to collect resumes or show growth) based on generic language, unrealistic requirements, or contradictory statements.
      2. Extract the true underlying sentiment and company culture subtext (e.g., "fast-paced" = "overworked").
      3. Identify the core technical and soft skill keywords required, categorizing them accurately.
      4. Estimate the company's mission and salary bands based on industry standards for the described role.
      5. Provide a critical, unvarnished critique of the role's viability and potential red flags.
      6. NEW: Generate a "Copilot Brief" designed to help the user use Outlook's "Draft with Copilot" feature. 
         - Include a high-fidelity prompt the user can paste into Copilot.
         - List 3-5 key facts about the role that Copilot should know.
         - Suggest 2 specific draft titles (e.g., "Inquiry about Tech Stack", "Direct Application").
      
      JOB DESCRIPTION:
      ${jobDescription}
      
      OUTPUT: JSON Schema matching JobMarketAnalysis.
      `;
};

export const buildStoryStrategyPrompt = (jobDescription: string, analysis: any, contextStr: string): string => {
  return `
      ${CLINICAL_JSON_INSTRUCTION}
      ROLE: Elite Career Spin Doctor and Product Strategist.
      TASK: Generate a narrative strategy to bridge the candidate's history with the target JD.
      REQUIREMENTS:
      1. Create a structured email response broken into specific psychological components.
      2. Create 3 distinct "OneNote" page drafts representing different angles/personas.
      3. The PROJECT CONTEXT describes a newly invented, simple, useful widget/project designed to demonstrate the candidate's skills.
      4. Clearly articulate the *pain point* this widget addresses.
      5. Weave a narrative showing how the candidate's past atomic skills (from their actual GitHub/VSO repos and StackExchange answers) uniquely qualify them to build this exact solution for the employer.
      6. NEW: Generate a "Copilot Brief" for the final drafting stage.
         - Include a high-fidelity prompt for Copilot to draft the final email or response based on this strategy.
         - The prompt should be written so that the user can paste it into Copilot to get a near-perfect draft.
         - List key narrative hooks and key facts to emphasize.
         - Suggest 2 specific draft titles.
      
      JOB DESCRIPTION:
      ${jobDescription}
      
      MARKET ANALYSIS:
      ${JSON.stringify(analysis)}
      
      ${contextStr}
      
      OUTPUT: JSON Schema (SpinResult).
      `;
};

export const buildRepairStrategyPrompt = (currentStrategy: any, damages: string): string => {
  return `
      ${CLINICAL_JSON_INSTRUCTION}
      ROLE: Strategy Optimizer.
      TASK: Repair a career strategy that failed adversarial simulation.
      
      CURRENT STRATEGY:
      ${JSON.stringify(currentStrategy)}
      
      GAUNTLET DAMAGE REPORT:
      ${damages}
      
      INSTRUCTION:
      1. Analyze the damage report.
      2. Rewrite the email structure and narrative to address the specific failures.
      3. Add 'iteration' count (increment current) and 'optimizationNotes'.
      4. NEW: Update the "Copilot Brief" to reflect the optimized strategy.
      
      OUTPUT: JSON Schema matching SpinResult.
      `;
};
