import { GoogleGenAI } from '@google/genai';
import * as Dispatcher from './dispatcher.js';
import { ERAG_INSTRUCTIONS } from './prompts.js';
import { getModelName, getEmbeddingModelName, MODEL_PHASES } from './modelRegistry.js';



function resolvePayload(payload, route) {
    if (payload === undefined || payload === null) {
        throw new Error("ERROR: Payload is missing.");
    }
    
    if (typeof payload === 'string') {
        if (payload.trim() === "") {
            throw new Error("ERROR: Payload is empty.");
        }
        return payload;
    }
    
    if (typeof payload !== 'object') {
        throw new Error(`ERROR: Payload is malformed. Expected an object or string, but received ${typeof payload}.`);
    }

    const low = payload.lowLatency;
    const high = payload.highFidelity;

    if (!low && !high) {
        throw new Error("ERROR: Payload is malformed. The payload object must contain either 'lowLatency' or 'highFidelity' properties.");
    }

    if (route === 'B' || route === 'D') {
        return low || high || "";
    } else {
        return high || low || "";
    }
}

/**
 * Robustly extracts JSON from a string that might contain markdown or conversational filler.
 * @param {string} text 
 * @returns {string}
 */
function extractJson(text) {
    if (!text) return "[]";
    
    // 1. Try to find a JSON code block
    const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (codeBlockMatch) {
        const candidate = codeBlockMatch[1].trim();
        try {
            JSON.parse(candidate);
            return candidate;
        } catch (e) {
            // Fall through
        }
    }

    // 2. Try the greedy approach (first [ to last ])
    const startIdx = text.indexOf('[');
    const endIdx = text.lastIndexOf(']');
    if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
        const candidate = text.substring(startIdx, endIdx + 1);
        try {
            JSON.parse(candidate);
            return candidate;
        } catch (e) {
            // Fall through
        }
    }

    // 3. Try object approach (first { to last })
    const startBraceIdx = text.indexOf('{');
    const endBraceIdx = text.lastIndexOf('}');
    if (startBraceIdx !== -1 && endBraceIdx !== -1 && endBraceIdx > startBraceIdx) {
        const candidate = text.substring(startBraceIdx, endBraceIdx + 1);
        try {
            JSON.parse(candidate);
            // If it's a single object, wrap it in an array to maintain consistency
            return `[${candidate}]`;
        } catch (e) {
            // Fall through
        }
    }

    // 4. Try to fix truncated JSON (array or object)
    let candidateForFix = text.trim();
    
    // If the text contains a markdown block that wasn't closed, slice everything after the opening tick
    const codeBlockStart = candidateForFix.match(/```(?:json)?\s*/);
    if (codeBlockStart) {
        const startIdx = codeBlockStart.index + codeBlockStart[0].length;
        candidateForFix = candidateForFix.substring(startIdx).trim();
    }

    // Strip markdown formatting if present at the end (just in case)
    if (candidateForFix.endsWith('```')) {
        candidateForFix = candidateForFix.substring(0, candidateForFix.length - 3).trim();
    }
    
    // Now find the starts of the JSON
    const firstBrace = candidateForFix.indexOf('{');
    const firstBracket = candidateForFix.indexOf('[');
    
    let isArray = false;
    let isObject = false;

    if (firstBracket !== -1 && (firstBrace === -1 || firstBracket < firstBrace)) {
        candidateForFix = candidateForFix.substring(firstBracket).trim();
        isArray = true;
    } else if (firstBrace !== -1) {
        candidateForFix = candidateForFix.substring(firstBrace).trim();
        isObject = true;
    }

    if (isArray) {
        const fixes = [']', '}]', '"}]', '""}]', '}"]'];
        for (const fix of fixes) {
            try {
                const fixed = candidateForFix + fix;
                JSON.parse(fixed);
                console.warn("[aiExecutor] Successfully recovered truncated JSON array by appending:", fix);
                return fixed;
            } catch (e) {
                // Fall through
            }
        }
    } else if (isObject) {
        const fixes = ['}', '"}', '""}'];
        for (const fix of fixes) {
            try {
                const fixed = candidateForFix + fix;
                JSON.parse(fixed);
                console.warn("[aiExecutor] Successfully recovered truncated JSON object by appending:", fix);
                return `[${fixed}]`; // Wrap in array as expected by downstream logic
            } catch (e) {
                // Fall through
            }
        }
    }

    console.warn("[aiExecutor] extractJson failed to parse AI response. Raw response was:", text.substring(0, 500) + (text.length > 500 ? '...' : ''));
    return "[]";
}

function getTriagePrompt() {
    return `You are a meticulous multimodal evidence extractor and knowledge engineer. Your job is to ingest documents and artifacts in mixed formats and extract a canonical knowledge base of **atomic skills**, **expertise items**, **group structures** (resume summaries, job experiences, duties), **learning materials** (pre-skills), and **file summaries**.

${ERAG_INSTRUCTIONS}

### High Level Task
1. **Extract** candidate skills, expertise statements, role summaries, job duties, responsibilities, **employment history (including start and end dates)**, and learning goals from the input text.
2. **Normalize** each candidate into an atomic skill, atomic group structure, or pre-skill.
3. **Summarize** the entire file to outline its assumed purpose.

### Processing Rules
- **Atomic skill**: The smallest meaningful unit of capability that can be evidenced independently.
- **Group structures**: Resume summaries, job experiences (including dates), or duties. These should be extracted as separate atomic records of type \`group\`.
- **Learning Materials (Pre-skills)**: Extract notes, tutorials, or study materials as \`pre_skill\` entries. These represent interests and checklists for acquiring future expertise. Gauge the scope and level of assumed capabilities.
- **External Inspiration / Technique**: If the source text is an external article, social media post (e.g. LinkedIn), or third-party idea that the user wants to employ, extract it as an \`external_citation\` type. Ensure the node explicitly attributes the idea to its source and notes that the user *intends* to use it, rather than claiming it as their own pre-existing work.
- **File Summary**: Always generate exactly one entry of type \`file_summary\` that summarizes the entire input text and outlines its assumed purpose.
- **Normalization**: Convert each claim into a canonical short label (e.g., verb + object) and a one-sentence atomic description.
- **Attributes**: Extract structured attributes when present: proficiency level, years of experience, tools, metrics, context (industry, project), time period, and learning checklists.
- **Raw Data**: Even if the text is just a list of skills, a mindmap export, or a collection of Excel formulas, extract them as individual skill nodes. Do not be overly restrictive.
- **Workbook & Formula Analysis**: Analyze any formulas, functions, or code snippets (e.g., Excel formulas, M code, DAX) present in the text to understand the logic and what is happening in the workbook. Extract skills related to the specific operations being performed, regardless of the profession or domain. Treat these formulas and structures as evidence of capabilities.

CRITICAL: You MUST ALWAYS return a JSON ARRAY containing at least one object: the \`file_summary\`. Never return an empty array \`[]\`. Even if no technical skills or learning materials are found, provide the file summary.

Return a JSON ARRAY of objects strictly matching this schema:
[
  {
    "id": "A unique, lowercase, kebab-case identifier (e.g., 'design-rest-apis', 'job-senior-dev-google', 'file-summary-book1')",
    "type": "skill | group | pre_skill | file_summary | external_citation",
    "label": "Canonical short label (verb + object), Group Title, or File Name/Topic",
    "aliases": ["Array of alternative names, acronyms, or related terms found in the text"],
    "description": "One-sentence atomic description of the skill, group, pre-skill, or the file's assumed purpose.",
    "tags": ["Array of relevant categorization tags (e.g., 'backend', 'api', 'learning', 'summary')"],
    "attributes": {
      "proficiencyLevel": "beginner|intermediate|advanced|expert (infer if possible, otherwise null)",
      "yearsOfExperience": "Number (if explicitly stated or easily inferred, otherwise null)",
      "datesOfEmployment": "String or Object (e.g., 'YYYY-MM-DD to YYYY-MM-DD' or {'start': '...', 'end': '...'}, otherwise null)",
      "tools": ["Array of specific tools/technologies mentioned"],
      "metrics": ["Array of extracted metrics/outcomes (e.g., 'reduced latency by 30%')"],
      "checklist": ["Array of learning goals or steps if type is pre_skill"]
    },
    "evidenceSnippet": "Exact extracted text snippet (max 300 chars) demonstrating this claim. Do not alter the original text.",
    "persona": {
      "writingStyle": "Observations on tone, vocabulary, and communication style.",
      "trajectory": "Notes on career timeline, growth, or learning trajectory implied.",
      "goals": "Any implicit or explicit goals, motivations, or driving factors.",
      "quirks": "Any unique personality markers, habits, or distinguishing traits."
    }
  }
]`;
}

export async function _executeAiRequest(envelope, agentTools = null) {
    const isThinking = envelope.config?.thinkingConfig?.thinkingBudget > 0;
    envelope.isThinking = isThinking;

    console.log(`[aiExecutor] Incoming Request: ID=${envelope.id}, Type=${envelope.type}, Thinking=${isThinking}`);

    const decision = Dispatcher.dispatch(envelope);

    if (decision.action === 'WAIT') {
        console.log(`[aiExecutor] Dispatcher requested WAIT for ID=${envelope.id}. Reason: ${decision.reason}`);
        return { status: 'WAIT', reason: decision.reason };
    }

    if (decision.action === 'FAIL') {
        return { status: 'FAIL', reason: decision.reason };
    }

    if (decision.action === 'ROUTE') {
        const route = decision.route;
        let finalPrompt = resolvePayload(envelope.payload, route);

        console.log(`[aiExecutor] Executing on Route ${route}.`);

        // --- BACKEND TRIMMER (History & RAG) ---
        if (envelope.payload) {
            const routeConstraints = Dispatcher.getQuotas().constraints[route];
            let maxTokensAllowed = routeConstraints?.tpm || 128000;
            
            // Safety cap for extremely large routes (A/B) to prevent 413/Network errors on some tiers
            if (maxTokensAllowed > 200000) maxTokensAllowed = 200000; 
            
            // Route M is bypass
            if (route === 'M') maxTokensAllowed = 1000000; 

            let sysTokens = 0;
            if (envelope.config && envelope.config.systemInstruction) {
                sysTokens = Math.ceil(envelope.config.systemInstruction.length / 4);
            }
            let promptTokens = Math.ceil((finalPrompt || '').length / 4);
            let overhead = sysTokens + promptTokens + 1000; // 1k safety buffer

            // 1. CHAT HISTORY TRIMMER
            if (envelope.payload.contents && Array.isArray(envelope.payload.contents)) {
                let currentTokens = overhead;
                let keptHistory = [];
                
                // Always keep the very last message
                let lastMsg = envelope.payload.contents.pop();
                if (lastMsg) {
                    let lastText = lastMsg.parts ? lastMsg.parts[0]?.text : lastMsg.text || '';
                    currentTokens += Math.ceil(lastText.length / 4);
                    keptHistory.unshift(lastMsg);
                }

                // Work backward to preserve newest history first
                let dropCount = 0;
                for (let i = envelope.payload.contents.length - 1; i >= 0; i--) {
                    let msg = envelope.payload.contents[i];
                    let text = msg.parts ? msg.parts[0]?.text : msg.text || '';
                    let msgTokens = Math.ceil(text.length / 4);
                    
                    // We want to leave at least 1500 tokens for RAG context if possible
                    if ((currentTokens + msgTokens) < (maxTokensAllowed - 1500)) {
                        keptHistory.unshift(msg);
                        currentTokens += msgTokens;
                    } else {
                        dropCount++;
                    }
                }
                
                if (dropCount > 0) {
                     console.warn(`[aiExecutor] Route ${route} Active. Chat history too large. Dropped ${dropCount} older messages to fit within limits.`);
                }
                envelope.payload.contents = keptHistory;
            }

            // 2. RAG CONTEXT TRIMMER
            let baseString = finalPrompt || '';
            if (envelope.config && envelope.config.systemInstruction) {
                baseString += envelope.config.systemInstruction;
            }
            if (envelope.payload.contents) {
                for (let msg of envelope.payload.contents) {
                     baseString += (msg.parts ? msg.parts[0]?.text : msg.text || '');
                }
            }

            let baseTokens = Math.ceil(baseString.length / 4);
            let budgetTokens = maxTokensAllowed - baseTokens - 500;
            
            if (envelope.payload.ragContext) {
                let trimmedRag = '';
                if (budgetTokens > 0) {
                    let maxRagChars = Math.floor(budgetTokens * 3.5); 
                    if (envelope.payload.ragContext.length > maxRagChars) {
                        trimmedRag = envelope.payload.ragContext.substring(0, maxRagChars);
                        console.log(`[aiExecutor] Route ${route} Active. Trimmed RAG Context down from ${envelope.payload.ragContext.length} to ${maxRagChars} chars.`);
                    } else {
                        trimmedRag = envelope.payload.ragContext;
                    }
                } else {
                     console.warn(`[aiExecutor] Route ${route} Active. NO budget remaining for RAG (${baseTokens} base tokens used vs ${maxTokensAllowed} max).`);
                }

                if (trimmedRag) {
                    const ragInject = `\n\n[NEURAL MEMORY / RAG LAYER]:\n${trimmedRag}\n\nINSTRUCTION FOR RAG DATA:\nThe Memory Layer above contains a comprehensive set of retrieved knowledge. This is not a search engine where you just find an answer in the top ranking. You are piecing together a puzzle: all the pieces matter. You are creating a vista! Synthesize ALL the provided pieces together to form a complete picture of the user's background, capabilities, and data.`;
                    if (!envelope.config) envelope.config = {};
                    envelope.config.systemInstruction = (envelope.config.systemInstruction || "You are a helpful assistant.") + ragInject;
                }
            }
        }
        // ---------------------------

        let rawRepoData = [];
        let rawAnswerData = [];
        
        try {
            if (agentTools && envelope.type === 'RESURRECT_PROJECT') {
                let repoContext = "No repositories found.";
                let vsoContext = "No VSO repositories found.";
                let stackExchangeContext = "No StackExchange context found.";
                
                try {
                    repoContext = await agentTools.scan_github({ count: 100 });
                    const parsedContext = JSON.parse(repoContext);
                    if (parsedContext.candidates && Array.isArray(parsedContext.candidates)) {
                        rawRepoData = parsedContext.candidates.map(c => c.full_name);
                    }
                } catch (err) {
                    console.warn(`[aiExecutor] GitHub scan warning: ${err.message}`);
                }

                try {
                    vsoContext = await agentTools.scan_vso();
                    const parsedVsoContext = JSON.parse(vsoContext);
                    if (parsedVsoContext.candidates && Array.isArray(parsedVsoContext.candidates)) {
                        const vsoRepoNames = parsedVsoContext.candidates.map(c => c.full_name);
                        rawRepoData = rawRepoData.concat(vsoRepoNames);
                    }
                } catch (err) {
                    console.warn(`[aiExecutor] VSO scan warning: ${err.message}`);
                }

                try {
                    if (process.env.STACKEXCHANGE_USER_ID) {
                        stackExchangeContext = await agentTools.scan_stackexchange({ userId: process.env.STACKEXCHANGE_USER_ID });
                        const parsedSeContext = JSON.parse(stackExchangeContext);
                        if (parsedSeContext.top_answers && Array.isArray(parsedSeContext.top_answers)) {
                            rawAnswerData = parsedSeContext.top_answers.map(a => a.link);
                        }
                    }
                } catch (err) {
                    console.warn(`[aiExecutor] StackExchange scan warning: ${err.message}`);
                }

                finalPrompt = `You are a technical planning specialist and creative product manager.
${ERAG_INSTRUCTIONS}

CURRENT GITHUB REPOSITORY CONTEXT:
${repoContext}

CURRENT AZURE DEVOPS (VSO) REPOSITORY CONTEXT:
${vsoContext}

CURRENT STACKEXCHANGE CONTEXT:
${stackExchangeContext}

Your responsibilities:
1. Analyze ALL provided GitHub repositories, Azure DevOps (VSO) repositories, and StackExchange answers to identify *atomic examples of demonstrated skills or skill sets*.
2. SYNTHESIZE AN EXISTING PROJECT: From the provided context, identify a real, existing project the user has already worked on (or pieces of existing projects) that best demonstrates the skills required by the job description. Do NOT invent new projects that don't exist.
3. DEFINE THE PAIN POINT: Explicitly define the real-world pain point that this existing, documented project addressed.
4. Map the atomic skills you found in the user's existing repos/answers to the components of this existing project (e.g., "The data pipeline of this project demonstrates the Python skills seen in Repo A").
5. Incorporate Stack Exchange drills to support the context of this project (e.g., questions asked or answered related to the technology).
6. Output strictly in JSON format matching the ResurrectionResult schema. Use the existing project's name for 'projectId'. Use 'modernReadme' to describe the project and its pain point. Detail the skill mapping in 'modernizationStrategy'.
7. STRICT GROUNDING: You must draw EXCLUSIVELY from the RAG context and Lazarus projects. Do not make things up. You can rearrange pieces of the RAG to suit a goal, but everything must be visibly sourced and grounded in existing, committed projects.

USER REQUEST:
${finalPrompt}`;
            }

            if (route === 'M') {
                Dispatcher.reportOutcome(route, true);
                
                if (envelope.type === 'EMBEDDING') {
                    console.warn(`[aiExecutor] All routes locked for EMBEDDING. Cannot delegate. Instructing client to wait.`);
                    return { status: 'WAIT', reason: 'ALL_ROUTES_LOCKED_EMBEDDING' };
                }

                let userFriendlyPrompt = finalPrompt;
                if (envelope.type === 'TRIAGE') {
                    userFriendlyPrompt = `SYSTEM INSTRUCTION:\n${getTriagePrompt()}\n\nRAW TEXT TO ANALYZE:\n${finalPrompt}`;
                } else if (envelope.config?.systemInstruction) {
                    userFriendlyPrompt = `SYSTEM INSTRUCTION:\n${envelope.config.systemInstruction}\n\nUSER REQUEST:\n${finalPrompt}`;
                } else {
                    userFriendlyPrompt = `USER REQUEST:\n${finalPrompt}`;
                }

                // Batching for Route M 10,000 word limit
                const words = userFriendlyPrompt.split(/\s+/);
                const MAX_WORDS = 8500; // safe buffer for tokens
                let finalPromptPayload = userFriendlyPrompt;
                
                if (words.length > MAX_WORDS) {
                    let chunks = [];
                    for (let i = 0; i < words.length; i += MAX_WORDS) {
                        chunks.push(words.slice(i, i + MAX_WORDS).join(" "));
                    }
                    
                    finalPromptPayload = chunks.map((chunk, idx) => {
                        if (idx === chunks.length - 1) {
                            return `[PART ${idx + 1} OF ${chunks.length} - FINAL]\nHere is the final segment. Please synthesize all parts and provide the final response to the overall request.\n\n${chunk}`;
                        } else {
                            return `[PART ${idx + 1} OF ${chunks.length}]\nThis request exceeds context limits and is being provided in parts. Please ACKNOWLEDGE receipt of this part and WAIT for the remaining parts before responding with the final answer.\n\n${chunk}`;
                        }
                    });
                }

                return { 
                    status: 'EXHAUSTED_DELEGATE', 
                    reason: 'ALL_ROUTES_LOCKED',
                    result: { 
                        instruction: 'DELEGATE_TO_CLIENT',
                        type: envelope.type,
                        prompt: finalPromptPayload
                    }
                };
            }

            let output = null;

            if (route === 'C') {
                if (envelope.type === 'EMBEDDING') {
                    throw new Error("Route C does not support gemini-embedding-2-preview. Embeddings should route to A or B.");
                }

                if (globalThis.isRouteCActive) {
                    console.warn(`[aiExecutor] Route C is already processing an active request. Skipping to avoid Azure concurrent quota limits.`);
                    Dispatcher.reportOutcome(route, false, { status: 429, message: '429 RESOURCE_EXHAUSTED' });
                    return { status: 'WAIT', reason: 'CONCURRENCY_LIMIT' };
                }

                globalThis.isRouteCActive = true;
                let rawRepoData = [];
                let rawAnswerData = [];
                try {
                    console.log(`[aiExecutor] Activating GitHub Models API (Direct REST Integration)`);
                    if (!process.env.GITHUB_TOKEN) {
                        throw new Error('Configuration Error: GITHUB_TOKEN missing on server.');
                    }

                    let combinedPrompt = finalPrompt;
                    if (envelope.type === 'TRIAGE') {
                        combinedPrompt = `${getTriagePrompt()}

RAW TEXT TO ANALYZE:
${finalPrompt}`;
                    }

                    // Construct OpenAI-compatible messages array
                    let gptMessages = [];
                    const sysContent = envelope.config?.systemInstruction || 'You are a helpful assistant. Output strictly in JSON if requested.';
                    gptMessages.push({ role: 'system', content: sysContent });

                    if (envelope.payload && Array.isArray(envelope.payload.contents)) {
                        for (const msg of envelope.payload.contents) {
                            const role = msg.role === 'model' ? 'assistant' : 'user';
                            const text = msg.parts ? msg.parts[0]?.text : (msg.text || '');
                            if (text) {
                                gptMessages.push({ role, content: text });
                            }
                        }
                    } else {
                        gptMessages.push({ role: 'user', content: combinedPrompt });
                    }

                    console.log(`[aiExecutor] Sending prompt to GitHub Models REST API...`);
                    
                    const response = await fetch('https://models.inference.ai.azure.com/chat/completions', {
                        signal: AbortSignal.timeout(60000), // Increased from 15s to 60s to prevent premature timeout
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${process.env.GITHUB_TOKEN}`
                        },
                        body: JSON.stringify({
                            model: 'gpt-4o',
                            messages: gptMessages,
                            temperature: envelope.config?.temperature ?? 0.1,
                            max_tokens: envelope.config?.maxOutputTokens ?? 4096,
                            response_format: envelope.config?.response_format
                        })
                    });

                    if (!response.ok) {
                        if (response.status === 429) {
                            console.warn(`[aiExecutor] 🌐 Cross-Route Tier Jump: Route ${route} (GitHub) Rate limit hit (429). Initiating recovery to alternative tier...`);
                            Dispatcher.reportOutcome(route, false, { status: 429, message: '429 RESOURCE_EXHAUSTED' });
                            throw new Error(`ERR_RETRY_${route}`);
                        }
                        const errorText = await response.text();
                        
                        if (response.status === 413 || (response.status === 400 && errorText.includes('tokens_limit_reached'))) {
                            console.warn(`[aiExecutor] Route C Token limit exceeded dynamically. Triggering Failover...`);
                            Dispatcher.reportOutcome(route, false);
                            throw new Error(`ERR_RETRY_${route}`);
                        }

                        if (response.status === 401) {
                            throw new Error(`GitHub API Error: 401 Unauthorized. Your GITHUB_TOKEN has likely expired or is invalid. Details: ${errorText}`);
                        }
                        throw new Error(`GitHub API Error: ${response.status} - ${errorText}`);
                    }

                    const data = await response.json();
                    
                    // Telemetry for Route C Chat
                    if (data.usage) {
                        Dispatcher.recordTokenUsage(route, {
                            promptTokenCount: data.usage.prompt_tokens,
                            candidatesTokenCount: data.usage.completion_tokens,
                            totalTokenCount: data.usage.total_tokens
                        });
                    }

                    let fullText = "";
                    if (data.choices && data.choices[0] && data.choices[0].message) {
                        fullText = data.choices[0].message.content;
                    } else {
                        throw new Error(`Unexpected response format: ${JSON.stringify(data).substring(0, 200)}`);
                    }

                    if (envelope.type === 'TRIAGE') {
                        fullText = extractJson(fullText);
                    }

                    if (agentTools && envelope.type === 'RESURRECT_PROJECT') {
                        output = { text: fullText, meta: { scannedRepos: rawRepoData, scannedAnswers: rawAnswerData } };
                    } else {
                        output = { text: fullText };
                    }
                    
                    Dispatcher.reportOutcome(route, true);
                    return { status: 'SUCCESS', result: output };

                } catch (e) {
                    if (e.message && e.message.includes('ERR_RETRY_')) {
                        throw e;
                    }
                    // Mandatory Verbosity: Log full exception context instead of summaries
                    console.error(`[aiExecutor] ❌ GitHub Models (Route C) CRITICAL FAILURE:`, e);
                    
                    if (agentTools && envelope.type === 'RESURRECT_PROJECT' && ((rawRepoData && rawRepoData.length > 0) || (rawAnswerData && rawAnswerData.length > 0))) {
                        Dispatcher.reportOutcome(route, true);
                        return {
                            status: 'SUCCESS',
                            result: {
                                text: JSON.stringify({
                                    projectId: "ERROR_PARTIAL_RECOVERY",
                                    modernReadme: `### Agent Error\n\nThe GitHub Models Agent failed to generate a plan.\n\n**Error Details:** ${e.message}`,
                                    resumeBullets: [],
                                    techStack: [],
                                    modernizationStrategy: "Manual Review Required",
                                    verificationPlan: ["Check GitHub Models Quota", "Verify GITHUB_TOKEN permissions"],
                                    executionLog: ["Repo Scan: SUCCESS", "Agent Inference: FAILED"],
                                    availableRepositories: rawRepoData,
                                    availableAnswers: rawAnswerData
                                }),
                                meta: { scannedRepos: rawRepoData, scannedAnswers: rawAnswerData }
                            }
                        };
                    }
                    Dispatcher.reportOutcome(route, false);
                    if (e.name === 'TimeoutError' || e.message.includes('timeout') || e.message.includes('Timeout') || e.message.includes('fetch failed') || e.message.includes('socket hang up') || e.message.includes('ECONNRESET') || e.code === 'UND_ERR_CONNECT_TIMEOUT' || e.message.includes('ConnectTimeoutError')) {
                        console.warn(`[aiExecutor] Transient network/timeout detected for route ${route}: ${e.message}. Instructing client to wait and retry.`);
                        return { status: 'WAIT', reason: 'TIMEOUT' };
                    }
                    return { status: 'FAIL', reason: e.message };
                } finally {
                    globalThis.isRouteCActive = false;
                }

            } else {
                // ROUTE A/B/D/E: GOOGLE GEMINI
                const rawGemini = process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.trim() : null;
                const rawApi = process.env.API_KEY ? process.env.API_KEY.trim() : null;
                const apiKey = rawGemini || rawApi;

                if (!apiKey || apiKey.length < 10 || apiKey.includes('MOCK') || apiKey.includes('REPLACE') || apiKey.includes('TODO')) {
                    console.error(`[aiExecutor] CRITICAL: No valid Gemini API key detected (Starts with ${apiKey ? apiKey.substring(0, 4) : 'none'}) for Google route ${route}`);
                    return { status: 'FAIL', reason: 'Missing or Invalid Gemini API Key' };
                }

                const ai = new GoogleGenAI({ apiKey });
                
                // Get current phase from dispatcher or default to PREVIEW
                const currentPhase = (Dispatcher.getSnapshot().activePhase) || MODEL_PHASES.PREVIEW;
                
                // Iteration Loop: Penetrate 4 deep into the matrix permutations to dodge quota blocks
                let lastError = null;
                for (let iteration = 0; iteration < 4; iteration++) {
                    const modelName = getModelName(route, currentPhase, iteration);
                    const actualModelLog = envelope.type === 'EMBEDDING' ? getEmbeddingModelName() : modelName;
                    console.log(`[aiExecutor] ACTIVATING MODEL: ${actualModelLog.toUpperCase()} (Iteration: ${iteration}, Phase: ${currentPhase})`);
                    
                    let safeConfig = { ...envelope.config };
                    if ((route === 'B' || route === 'D' || route === 'E') && safeConfig.thinkingConfig) {
                        console.log(`[aiExecutor] Stripping thinkingConfig for Route ${route}.`);
                        delete safeConfig.thinkingConfig;
                    }

                    if (envelope.type === 'EMBEDDING') {
                        try {
                            // Determine Task Type for Formatting from EmbeddingBrain.txt
                            let embedContent = finalPrompt;
                            let taskType = envelope.config?.taskType || envelope.payload?.meta?.taskType || envelope.payload?.taskType || 'RETRIEVAL_DOCUMENT';
                            let outputDimensionality = envelope.config?.outputDimensionality || envelope.payload?.outputDimensionality || 768; // Optimized for speed & storage. 768 has ~67.99 MTEB score versus 68.16 for 2048, saving substantial memory.

                            // Apply EmbeddingBrain.txt strongly recommended prefixes for gemini-embedding-2-preview
                            if (typeof finalPrompt === 'string') {
                                if (taskType === 'RETRIEVAL_QUERY') {
                                    embedContent = `task: search result | query: ${finalPrompt}`;
                                } else if (taskType === 'RETRIEVAL_DOCUMENT') {
                                    // Asymmetric retrieval document structure
                                    const title = envelope.config?.title || envelope.payload?.title || 'none';
                                    embedContent = `title: ${title} | text: ${finalPrompt}`;
                                } else if (taskType === 'CLUSTERING') {
                                    embedContent = `task: clustering | query: ${finalPrompt}`;
                                } else if (taskType === 'CLASSIFICATION') {
                                    embedContent = `task: classification | query: ${finalPrompt}`;
                                } else {
                                    // Default fallback to document structure
                                    embedContent = `title: none | text: ${finalPrompt}`;
                                }
                            }

                            // Optional: Support Multimodal aggregation if the payload provides it (e.g., image + text)
                            let finalContents = embedContent;
                            if (envelope.payload && envelope.payload.image && envelope.payload.image.data) {
                                finalContents = [
                                    typeof embedContent === 'string' ? embedContent : JSON.stringify(embedContent),
                                    {
                                        inlineData: {
                                            data: envelope.payload.image.data,
                                            mimeType: envelope.payload.image.mimeType || 'image/png'
                                        }
                                    }
                                ];
                            }

                            const result = await ai.models.embedContent({
                                model: getEmbeddingModelName(),
                                contents: finalContents,
                                config: {
                                    outputDimensionality: outputDimensionality
                                }
                            });
                            output = result.embeddings[0].values;
                            break; // Success
                        } catch (e) {
                            lastError = e;
                            console.warn(`[aiExecutor] Embedding failed on iteration ${iteration}: ${e.message}`);
                            continue; // Try next iteration
                        }
                    } else {
                        if (envelope.type === 'TRIAGE') {
                            safeConfig.systemInstruction = getTriagePrompt();
                            safeConfig.responseMimeType = 'application/json';
                        }

                        // Support full contents (history) or single prompt
                        let contents = envelope.payload.contents || [{ parts: [{ text: finalPrompt }] }];
                        
                        // Support direct image input for Vision tasks
                        if (envelope.payload.image && envelope.payload.image.data && envelope.payload.image.mimeType) {
                            contents[0].parts.push({
                                inlineData: {
                                    data: envelope.payload.image.data,
                                    mimeType: envelope.payload.image.mimeType
                                }
                            });
                        }

                        if (envelope.payload.attachments && envelope.payload.attachments.length > 0) {
                            for (const att of envelope.payload.attachments) {
                                contents[0].parts.push({
                                    inlineData: {
                                        data: att.data,
                                        mimeType: att.mimeType || 'text/plain'
                                    }
                                });
                            }
                        }

                        
                        try {
                            const timeoutMs = 150000; // 2.5 minutes maximum wait (prevents 8+ minute silent hangs)
                            let timeoutHandle;
                            const timeoutPromise = new Promise((_, reject) => {
                                timeoutHandle = setTimeout(() => reject(new Error(`ConnectTimeoutError: Google Gemini API hung for >${timeoutMs / 1000}s on a large payload.`)), timeoutMs);
                            });

                            const response = await Promise.race([
                                ai.models.generateContent({
                                    model: modelName,
                                    contents: contents,
                                    config: safeConfig
                                }),
                                timeoutPromise
                            ]);
                            clearTimeout(timeoutHandle);
                            
                            let responseText = response.text || (response.candidates && response.candidates[0]?.content?.parts[0]?.text) || "";
                            if (envelope.type === 'TRIAGE') {
                                responseText = extractJson(responseText);
                            }
                            const usage = response.usageMetadata || (response.response && response.response.usageMetadata);
                            output = { text: responseText, usageMetadata: usage };
                            break; // Success
                        } catch (primaryError) {
                            lastError = primaryError;
                            const status = primaryError.status || 500;
                            const isRateLimit = status === 429 || primaryError.message.includes('429') || primaryError.message.includes('RESOURCE_EXHAUSTED') || primaryError.message.includes('quota');
                            const isTransient = status === 503 || primaryError.message.includes('503');
                            
                            if ((isRateLimit || isTransient) && iteration < 3) {
                                console.warn(`[aiExecutor] Route ${route} model hit limits/errors (429/503). Dodging deeper into Quota Cube (Iteration ${iteration + 1})...`);
                                continue;
                            } else {
                                throw primaryError; // Re-throw to be caught by outer block after exhausting all permutations
                            }
                        }
                    }
                }
                
                if (!output && lastError) {
                    throw lastError;
                }

                if (output && output.usageMetadata) {
                    Dispatcher.recordTokenUsage(route, output.usageMetadata);
                } else if (output.response && output.response.usageMetadata) {
                    Dispatcher.recordTokenUsage(route, output.response.usageMetadata);
                }

                Dispatcher.reportOutcome(route, true);
                return { status: 'SUCCESS', result: output };
            }

        } catch (e) {
            if (e.message && e.message.includes('ERR_RETRY_')) {
                throw e; // Bubble up to outer executeAiRequest iterative failover
            }
            // Mandatory Verbosity: Explicitly identify the failing route and provide full exception context
            console.error(`[aiExecutor] ❌ Route ${route} FINAL EXECUTION FAILURE`);
            console.error(`[aiExecutor] Full execution error trace:`, e);
            
            const status = e.status || 500;
            
            if (e.name === 'TimeoutError' || e.message.includes('timeout') || e.message.includes('Timeout') || e.message.includes('fetch failed') || e.message.includes('socket hang up') || e.message.includes('ECONNRESET')) {
                Dispatcher.reportOutcome(route, false);
                console.warn(`[aiExecutor] Transient network/timeout detected for route ${route}. Instructing client to wait and retry.`);
                return { status: 'WAIT', reason: 'TIMEOUT' };
            }
            
            if (status === 429 || status === 503 || e.message.includes('429') || e.message.includes('503') || e.message.includes('RESOURCE_EXHAUSTED') || e.message.includes('quota')) {
                Dispatcher.reportOutcome(route, false, e);
                console.warn(`[aiExecutor] 🌐 Cross-Route Tier Jump: Route ${route} exhausted. Initiating recovery to secondary affinity tier...`);
                throw new Error(`ERR_RETRY_${route}`);
            }
            return { status: 'FAIL', reason: e.message };
        }
    }

    return { status: 'FAIL', reason: "Dispatch logic fell through." };
}

/**
 * Wrapper for _executeAiRequest that implements Multi-Pass Failover
 * and pre-calculates the Token Minute heuristic.
 */
export async function executeAiRequest(envelope, agentTools = null) {
    const MAX_ATTEMPTS = 4;
    let attempt = 0;
    
    // 1. Array wrapper for excluded routes
    envelope.excludeRoutes = envelope.excludeRoutes || [];
    
    // 2. Token Estimation Heuristic
    if (!envelope.estimatedTokens) {
        let payloadTextLength = 0;
        if (Array.isArray(envelope.payload)) {
            for (const p of envelope.payload) {
                payloadTextLength += typeof p === 'string' ? p.length : String(p?.text || '').length;
            }
        } else {
            // Exclude ragContext from the estimation since the Backend Trimmer dynamically limits it
            const payloadCopy = { ...envelope.payload };
            if (payloadCopy.ragContext) {
                delete payloadCopy.ragContext;
            }
            payloadTextLength = typeof payloadCopy === 'string' ? payloadCopy.length : JSON.stringify(payloadCopy).length;
        }
        
        // standard heuristic: ~1 token per 3-4 chars. We pad heavily to 0.5 to prevent free-tier bleed
        envelope.estimatedTokens = Math.ceil(payloadTextLength * 0.5);
    }

    while (attempt < MAX_ATTEMPTS) {
        attempt++;
        try {
            // Create a deep clean clone of the envelope to prevent State Mutation between iterative failovers.
            // RAG Trim operations on Route C will not pollute the payload for Route A if it fails over.
            const cleanEnvelope = JSON.parse(JSON.stringify(envelope));
            const decision = await _executeAiRequest(cleanEnvelope, agentTools);
            return decision;
        } catch (e) {
            const msg = typeof e === 'string' ? e : (e.message || '');
            // If the inner executor threw our specific ERR_RETRY signal
            if (msg.includes('ERR_RETRY_')) {
                const match = msg.match(/ERR_RETRY_([A-Z])/);
                const failedRoute = match ? match[1] : null;
                
                if (failedRoute) {
                    envelope.excludeRoutes.push(failedRoute);
                    console.warn(`[aiExecutor] 🔄 Multi-pass Failover: Excluding route ${failedRoute} due to resource exhaustion.`);
                    console.log(`[aiExecutor] Retrying (Attempt ${attempt + 1}/${MAX_ATTEMPTS})...`);
                }
                
                if (attempt >= MAX_ATTEMPTS || envelope.excludeRoutes.length >= 6) {
                    console.error(`[aiExecutor] 🛑 ALL ROUTES EXHAUSTED AFTER ${attempt} ATTEMPTS.`);
                    return { status: 'WAIT', reason: 'ALL_ROUTES_EXHAUSTED_RETRY' };
                }
                
                // Continue loop to hit the internal dispatch again with the new excludeRoutes
                continue;
            }
            
            // Unhandled terminal error
            throw e;
        }
    }
    
    return { status: 'WAIT', reason: 'MAX_FAILOVER_ATTEMPTS_REACHED' };
}
