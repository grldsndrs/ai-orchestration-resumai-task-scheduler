// @ts-check
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { getModelName, getEmbeddingModelName } from './modelRegistry.js';
import db from './db.js';
import { GraphUtility } from './graphUtility.js';
import { 
    SYSTEM_INSTRUCTION_QUOTA_ARCHITECT, 
    buildSupervisorSystemInstruction 
} from './prompts.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isAzure = !!process.env.WEBSITE_SITE_NAME;
const STATE_FILE = isAzure 
    ? '/home/data/dispatcher-state.json' 
    : path.join(__dirname, '..', 'dispatcher-state.json');

/**
 * @typedef {'A'|'B'|'C'|'D'} RouteId
 */

// === CONFIGURATION (Default Specs & Constraints) ===
const DEFAULT_CONSTRAINTS = {
    A: { min: 10, max: 50, start: 10, daily: 50, tpm: 2000000 },     // Gemini 3 Pro (2M Context)
    B: { min: 5, max: 15, start: 10, daily: 1500, tpm: 1000000 },    // Gemini 2.5 Flash (1M Context)
    C: { min: 10, max: 50, start: 10, daily: 1500, tpm: 128000 },    // GPT-4o (GitHub Models - 128k Context)
    D: { min: 15, max: 30, start: 15, daily: 1500, tpm: 128000 },    // Gemini 2.5 Flash-Lite (128k Context)
    E: { min: 5, max: 15, start: 10, daily: 1500, tpm: 1000000 },    // Gemini Live/Chat
    M: { min: 50, max: 500, start: 100, daily: 5000, tpm: 999999999 },  // Manual Delegation (Human Bottleneck cap - infinite tokens)
    THINKING_DAILY_LIMIT: 15, // Hard cap for "Thinking Mode" on Pro
    THINKING_INTERVAL: 90 * 60 * 1000 // 1.5 Hours in MS (Appointment Spacing)
};

// === EXPORTED COMMANDS ===
export function flushQuotas() {
    console.log(`[Dispatcher] 🚨 MANUAL FLUSH: Resetting all daily quotas, limits, and cooldowns.`);
    for (const key in STATE.rpd) STATE.rpd[key] = 0;
    STATE.thinkingUsed = 0;
    STATE.nextThinkingSlot = 0; // Reset appointment slots too

    for (const key in STATE.adaptiveLimits) {
        STATE.adaptiveLimits[key] = STATE.constraints[key]?.start || DEFAULT_CONSTRAINTS[key]?.start || 10;
    }
    for (const key in STATE.cooldownUntil) {
        STATE.cooldownUntil[key] = 0;
    }

    saveState();
    return { status: 'FLUSHED', rpd: STATE.rpd, adaptiveLimits: STATE.adaptiveLimits };
}

export function getQuotas() {
    return { 
        constraints: STATE.constraints, 
        rpm: STATE.rpm, 
        rpd: STATE.rpd,
        adaptiveLimits: STATE.adaptiveLimits 
    };
}

export function updateQuotas(newConstraints) {
    if (!newConstraints) return { error: 'Invalid constraints' };
    STATE.constraints = { ...STATE.constraints, ...newConstraints };
    saveState();
    return { status: 'UPDATED', constraints: STATE.constraints };
}

/**
 * Reverse calculates the optimal number of RAG chunks to return based on the target route's context window.
 * Formula: ((ContextWindow - Overhead - MessageHistory) / AverageTokensPerChunk)
 * @param {number} estimatedPromptTokens Tokens from prompt and history
 * @param {string} routeId target route
 */
export function reverseCalculateTopK(estimatedPromptTokens, routeId) {
    const limits = STATE.constraints[routeId] || DEFAULT_CONSTRAINTS[routeId];
    // Use a safety floor for context window to ensure we don't return 0
    const contextWindow = limits.tpm || 128000;
    
    // Reserve tokens for output and system instructions
    const tokenBuffer = 4000; 
    const remainingBudget = Math.max(0, contextWindow - estimatedPromptTokens - tokenBuffer);
    
    // Average chunk is 1500 chars which is roughly 400-500 tokens
    const tokensPerChunk = 500;
    
    let optimalK = Math.floor(remainingBudget / tokensPerChunk);
    
    // Safety caps: We never want 0, and we don't want more than 60 in a single payload for network/serialization safety
    if (optimalK > 60) optimalK = 60;
    if (optimalK < 5) optimalK = 5;
    
    console.log(`[Dispatcher] 🧠 Reverse Calculation: Route ${routeId} (Window: ${contextWindow}) -> Suggested topK: ${optimalK} (Budget: ${remainingBudget})`);
    return optimalK;
}

// === REGISTERS (System State) ===
let STATE = {
    constraints: DEFAULT_CONSTRAINTS,
    windowStart: Date.now(),
    dayStart: Date.now(),
    
    /** @type {Record<string, number>} Current RPM Limits (Adaptive) */
    adaptiveLimits: {
        A: DEFAULT_CONSTRAINTS.A.start,
        B: DEFAULT_CONSTRAINTS.B.start,
        C: DEFAULT_CONSTRAINTS.C.start,
        D: DEFAULT_CONSTRAINTS.D.start,
        E: DEFAULT_CONSTRAINTS.E.start,
        M: DEFAULT_CONSTRAINTS.M.start
    },

    /** @type {Record<string, number>} Current TPM Limits (Adaptive) */
    adaptiveTpmLimits: {
        A: DEFAULT_CONSTRAINTS.A.tpm,
        B: DEFAULT_CONSTRAINTS.B.tpm,
        C: DEFAULT_CONSTRAINTS.C.tpm,
        D: DEFAULT_CONSTRAINTS.D.tpm,
        E: DEFAULT_CONSTRAINTS.E.tpm,
        M: DEFAULT_CONSTRAINTS.M.tpm
    },

    /** @type {Record<string, number>} Current Timeout Multipliers/Values */
    adaptiveTimeouts: {
        A: 300000,
        B: 150000,
        C: 150000,
        D: 150000,
        E: 150000,
        M: 150000
    },

    /** @type {Record<string, number>} Current Token Heuristic Padding */
    adaptivePadding: {
        A: 0.5,
        B: 0.5,
        C: 0.5,
        D: 0.5,
        E: 0.5,
        M: 0.5
    },

    /** @type {string} Active Model Phase (preview, latest, stable) */
    activePhase: 'preview',

    /** @type {Record<string, number>} Current RPM Usage */
    rpm: { A: 0, B: 0, C: 0, D: 0, E: 0, M: 0 },
    
    /** @type {Record<string, number>} Current Tokens Per Minute Usage */
    tpm: { A: 0, B: 0, C: 0, D: 0, E: 0, M: 0 },
    
    /** @type {Record<string, number>} Current Daily Usage */
    rpd: { A: 0, B: 0, C: 0, D: 0, E: 0, M: 0 },

    /** @type {number} Specific counter for Thinking Mode requests (subset of Route A) */
    thinkingUsed: 0,
    
    /** @type {number} Timestamp of the next available appointment for Thinking Mode */
    nextThinkingSlot: 0,

    /** @type {number} Timestamp of the last full system audit report */
    lastAuditReport: 0,

    /** @type {Record<string, number>} Consecutive successes for AIMD algorithm */
    successStreak: { A: 0, B: 0, C: 0, D: 0, E: 0, M: 0 },
    
    /** @type {Record<string, { input: number, output: number, total: number }>} Token Ledger */
    tokenUsage: {
        A: { input: 0, output: 0, total: 0 },
        B: { input: 0, output: 0, total: 0 },
        C: { input: 0, output: 0, total: 0 },
        D: { input: 0, output: 0, total: 0 },
        E: { input: 0, output: 0, total: 0 },
        M: { input: 0, output: 0, total: 0 }
    },

    /** @type {Record<string, number>} Timestamp until which the route is locked */
    cooldownUntil: { A: 0, B: 0, C: 0, D: 0, E: 0, M: 0 }
};

// --- PERSISTENCE ---
function saveState() {
    try {
        fs.writeFileSync(STATE_FILE, JSON.stringify(STATE, null, 2));
    } catch (e) {
        // Mandatory Verbosity: Log full error instead of summary
        console.error(`[Dispatcher] Failed to save state to ${STATE_FILE}:`, e);
    }
}

function loadState() {
    try {
        if (fs.existsSync(STATE_FILE)) {
            const data = fs.readFileSync(STATE_FILE, 'utf8');
            const saved = JSON.parse(data);
            
            // Robust Deep Merge: Ensure that individual sub-properties (e.g. constraints keys)
            // aren't wiped out if they are missing from the legacy saved file.
            for (const key in STATE) {
                // Do not restore adaptiveLimits or cooldowns from disk; let them start fresh
                if (key === 'adaptiveLimits' || key === 'cooldownUntil') continue;

                if (saved[key] !== undefined) {
                    if (typeof STATE[key] === 'object' && STATE[key] !== null && !Array.isArray(STATE[key])) {
                        STATE[key] = { ...STATE[key], ...saved[key] };
                    } else {
                        STATE[key] = saved[key];
                    }
                }
            }
            console.log(`[Dispatcher] 💾 State loaded and merged from disk.`);
        }
    } catch (e) {
        // Mandatory Verbosity: Log full error instead of summary
        console.warn(`[Dispatcher] Failed to load state from ${STATE_FILE}:`, e);
    }
}

// Initial Load
loadState();

// === INTERNAL CLOCK (Quota Reset) ===
setInterval(() => {
    const now = Date.now();
    let changed = false;
    
    // 1. Minute Window Reset (RPM)
    if (now - STATE.windowStart > 60000) {
        console.log(`[Dispatcher] 🔄 WINDOW RESET. Usage: ${JSON.stringify(STATE.rpm)} | TPM: ${JSON.stringify(STATE.tpm)}`);
        for (const key in STATE.rpm) {
            STATE.rpm[key] = 0;
            if (STATE.tpm) STATE.tpm[key] = 0;
        }
        STATE.windowStart = now;
        changed = true;
    }

    // 2. Daily Window Reset (RPD)
    if (now - STATE.dayStart > 86400000) {
        console.log(`[Dispatcher] ☀️ DAILY RESET. Previous RPD: ${JSON.stringify(STATE.rpd)} | Thinking: ${STATE.thinkingUsed}`);
        for (const key in STATE.rpd) STATE.rpd[key] = 0;
        STATE.thinkingUsed = 0;
        // We do NOT reset nextThinkingSlot here to ensure spacing persists across the midnight boundary
        STATE.dayStart = now;
        changed = true;
    }

    if (changed) saveState();

    // 3. Hourly System Audit
    if (now - STATE.lastAuditReport > 3600000) {
        console.log(`[Dispatcher] 🕒 Triggering Hourly System Audit (Wise Choice Analysis)...`);
        optimizeQuotas(true); // Force audit mode
        STATE.lastAuditReport = now;
        saveState();
    }
}, 1000);

// === INTELLIGENT QUOTA OPTIMIZATION ===
let isOptimizing = false;
async function optimizeQuotas(forceAudit = false) {
    if (isOptimizing) return;
    isOptimizing = true;
    let selectedOptRoute = null;
    
    try {
        // Ensure ENV_PATH is respected as the source of truth before checking secrets (Requirement 12)
        const envPath = process.env.EXTERNAL_ENV_PATH || process.env.ENV_PATH;
        if (envPath && fs.existsSync(envPath)) {
            dotenv.config({ path: envPath, override: true });
        } else if (!isAzure) {
            // Fallback for local dev if ENV_PATH is missing
            const homeEnv = path.join(os.homedir(), '.msa-control-plane', '.env');
            if (fs.existsSync(homeEnv)) dotenv.config({ path: homeEnv, override: true });
        }

        const rawGemini = process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.trim() : null;
        const rawApi = process.env.API_KEY ? process.env.API_KEY.trim() : null;
        
        const apiKey = rawGemini || rawApi;

        if (!apiKey || apiKey.length < 10 || apiKey.includes('MOCK') || apiKey.includes('REPLACE') || apiKey.includes('TODO')) {
            console.warn(`[Dispatcher] ⚠️ No valid Gemini API key detected (Key starts with ${apiKey ? apiKey.substring(0, 4) : 'none'}). Skipping AI optimization.`);
            isOptimizing = false;
            return;
        }

        const ai = new GoogleGenAI({ apiKey });
        const snapshot = getSnapshot();

        const now = Date.now();
        const isDeepThinkingActive = STATE.lastDeepThoughtAt && (now - STATE.lastDeepThoughtAt < 5 * 60 * 1000); // 5 min cooldown
        const jobType = isDeepThinkingActive ? 'QUOTA_SUPERVISOR' : 'QUOTA_ARCHITECT';

        // Get an authorized route using the dispatcher
        const decision = dispatch({ id: `quota-opt-${now}`, type: jobType });

        if (decision.action !== 'ROUTE' || decision.route === 'M') {
            console.warn(`[Dispatcher] 🛑 AI Quota ${jobType} deferred by its own limits or global exhaustion. Emergency fallback to User/Copilot accepted.`);
            isOptimizing = false;
            return;
        }

        const optRoute = decision.route;
        selectedOptRoute = optRoute;
        const optModel = getModelName(optRoute, 'preview');
        console.log(`[Dispatcher] 🤖 AI Quota Manager attempting optimization via ${optRoute} (${optModel}). Mode: ${jobType}`);

        let systemInstruction = "";
        let tools = undefined;

        if (jobType === 'QUOTA_ARCHITECT') {
            systemInstruction = SYSTEM_INSTRUCTION_QUOTA_ARCHITECT;

            tools = [{
                functionDeclarations: [
                    {
                        name: 'fileClerkReport',
                        description: 'File a detailed documentation report for the Nexus Clerk. Call this when significant baseline shifts or phase changes are made.',
                        parameters: {
                            type: "object",
                            properties: {
                                subject: { type: "string", description: "Short summary of the change" },
                                content: { type: "string", description: "Detailed Markdown reasoning and metrics" }
                            },
                            required: ["subject", "content"]
                        }
                    },
                    {
                        name: 'FETCH_LIBRARY_CONTEXT',
                        description: 'Fetch strategy guidance from the Library silo when encountering anomalous 429 thrashing or queue flooding.',
                        parameters: {
                            type: "object",
                            properties: {
                                technologyStack: { type: "string", description: "The technology stack or system component (e.g., 'QuotaManager', 'Dispatcher')" },
                                failureMode: { type: "string", description: "The failure mode or symptom (e.g., '429 Thrashing', 'Queue Flooding')" },
                                keywordQuery: { type: "string", description: "Specific keywords to search for." }
                            },
                            required: ["technologyStack", "failureMode", "keywordQuery"]
                        }
                    }
                ]
            }];
        } else {
            // SUPERVISOR MODE: Read Architect's notes locally.
            const clerkFile = isAzure ? '/home/data/clerk-reports.json' : path.join(__dirname, '..', 'clerk-reports.json');
            let shiftNotes = "No shift notes available.";
            if (fs.existsSync(clerkFile)) {
                try {
                    const reports = JSON.parse(fs.readFileSync(clerkFile, 'utf8'));
                    if (reports.length > 0) shiftNotes = reports[0].content;
                } catch(e) {}
            }
            
            systemInstruction = buildSupervisorSystemInstruction(shiftNotes);
            // Strip tools for maximum speed and constraint.
            tools = undefined;
        }

        const queryContent = `CURRENT STATE:\n${JSON.stringify(snapshot, null, 2)}`;
        let response = null;
        let lastOptimizationError = null;
        
        // Track usage and success for the Quota Manager itself
        let responseText = "";

        if (optRoute === 'C') {
            if (globalThis.isRouteCActive) {
                console.warn("[Dispatcher] ⚠️ Route C is currently active serving a user request. The 4th Dimensional Architect (GPT) will skip this optimization cycle to protect Azure concurrent quotas.");
                isOptimizing = false;
                return;
            }
            globalThis.isRouteCActive = true;
            
            try {
                // ==========================================
                // ROUTE C: GITHUB MODELS (GPT-4o) EXECUTION
                // ==========================================
                if (!process.env.GITHUB_TOKEN) {
                    console.warn("[Dispatcher] ⚠️ GITHUB_TOKEN missing. The 4th Dimensional Architect (GPT) cannot generate shift notes. Administrator must provide GITHUB_TOKEN to enable deep orchestration.");
                    isOptimizing = false;
                    return;
                }

                // 1. Translate Gemini Tools to OpenAI Format
            let openaiTools = undefined;
            if (tools && tools[0] && tools[0].functionDeclarations) {
                openaiTools = tools[0].functionDeclarations.map(fn => ({
                    type: "function",
                    function: {
                        name: fn.name,
                        description: fn.description,
                        parameters: fn.parameters
                    }
                }));
            }

            let messages = [
                { role: 'system', content: systemInstruction },
                { role: 'user', content: queryContent }
            ];

            const fireGpt = async (msgs) => {
                const res = await fetch('https://models.inference.ai.azure.com/chat/completions', {
                    signal: AbortSignal.timeout(60000), // Protect against Azure API hangs
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${process.env.GITHUB_TOKEN}` },
                    body: JSON.stringify({ model: 'gpt-4o', messages: msgs, tools: openaiTools, temperature: 0.7 })
                });
                if (!res.ok) throw new Error(`Route C API Error: ${res.status}`);
                return await res.json();
            };

            const data = await fireGpt(messages);
            reportOutcome(optRoute, true);
            recordTokenUsage(optRoute, {
                promptTokenCount: data.usage.prompt_tokens,
                candidatesTokenCount: data.usage.completion_tokens,
                totalTokenCount: data.usage.total_tokens
            });

            console.log(`[Dispatcher] ✅ Optimization prompt accepted by Route C (gpt-4o).`);
            const msgObj = data.choices[0].message;
            responseText = msgObj.content || "";

            if (msgObj.tool_calls && msgObj.tool_calls.length > 0) {
                messages.push(msgObj); // Append assistant's tool_call response
                
                for (const tc of msgObj.tool_calls) {
                    if (tc.type === 'function') {
                        const args = JSON.parse(tc.function.arguments || "{}");
                        let docsText = "Execution failed.";
                        
                        // Execute tool logic
                        if (tc.function.name === 'fileClerkReport') {
                            const { subject, content } = args;
                            console.log(`[Dispatcher] 📄 Filing system documentation to Nexus Clerk: ${subject}`);
                            try {
                                const clerkFile = isAzure ? '/home/data/clerk-reports.json' : path.join(__dirname, '..', 'clerk-reports.json');
                                let reports = [];
                                if (fs.existsSync(clerkFile)) {
                                    try { reports = JSON.parse(fs.readFileSync(clerkFile, 'utf8')); } catch(e){}
                                }
                                reports.unshift({ timestamp: new Date().toISOString(), subject, content });
                                if (reports.length > 50) reports = reports.slice(0, 50);
                                fs.writeFileSync(clerkFile, JSON.stringify(reports, null, 2));
                                docsText = JSON.stringify({ status: "SUCCESS", method: "LocalDisk" });
                            } catch (e) {
                                console.error('[Dispatcher] Error filing report to disk:', e);
                                docsText = JSON.stringify({ status: "ERROR", message: e.message });
                            }
                        } else if (tc.function.name === 'FETCH_LIBRARY_CONTEXT') {
                            const { technologyStack, failureMode, keywordQuery } = args;
                            const queryStr = `${technologyStack || ''} ${failureMode || ''} ${keywordQuery || ''}`.trim();
                            console.log(`[Dispatcher] 📚 Fetching Library recipes via ASK protocol for: ${queryStr}`);
                            try {
                                const embedResponse = await ai.models.embedContent({
                                    model: getEmbeddingModelName(),
                                    contents: queryStr || "429 thrashing fallback strategies"
                                });
                                
                                if (embedResponse && embedResponse.embeddings && embedResponse.embeddings[0]) {
                                    const filterProps = { 'metadata.sourceType': 'INTERNAL_LIBRARY' };
                                    const results = await db.queryVectors(embedResponse.embeddings[0].values, 5, filterProps);
                                    if (results && results.length > 0) {
                                        let contextStr = results.map(r => `Score: ${r.score}\nContent: ${r.text}`).join('\n\n---\n\n');
                                        docsText = JSON.stringify({ status: "SUCCESS", results: contextStr });
                                    } else {
                                        docsText = JSON.stringify({ status: "SUCCESS", message: "No relevant strategies found in the Library silo. Proceed with current knowledge." });
                                    }
                                } else {
                                     docsText = JSON.stringify({ status: "ERROR", message: "Failed to generate query embedding" });
                                }
                            } catch (e) {
                                console.error('[Dispatcher] Error fetching library context:', e);
                                docsText = JSON.stringify({ status: "ERROR", message: e.message });
                            }
                        }

                        // Append tool result
                        messages.push({
                            role: 'tool',
                            tool_call_id: tc.id,
                            content: docsText
                        });
                    }
                }

                // 2nd Pass to resolve tool results
                console.log(`[Dispatcher] 🕒 Azure Free-Tier Buffer: Pausing 2000ms prior to tool-return execution...`);
                await new Promise(r => setTimeout(r, 2000));
                
                const followUpData = await fireGpt(messages);
                recordTokenUsage(optRoute, {
                    promptTokenCount: followUpData.usage.prompt_tokens,
                    candidatesTokenCount: followUpData.usage.completion_tokens,
                    totalTokenCount: followUpData.usage.total_tokens
                });
                responseText = followUpData.choices[0].message.content || "";
            }

            } finally {
                globalThis.isRouteCActive = false;
            }

        } else {
            // ==========================================
            // GOOGLE GEMINI EXECUTION (Route A, B, D, E)
            // ==========================================
            const response = await ai.models.generateContent({
                model: optModel,
                contents: queryContent,
                config: { systemInstruction: systemInstruction, tools: tools, temperature: 0.7 }
            });
            
            reportOutcome(optRoute, true);
            if (response.usageMetadata) recordTokenUsage(optRoute, response.usageMetadata);
            else if (response.response && response.response.usageMetadata) recordTokenUsage(optRoute, response.response.usageMetadata);
            
            console.log(`[Dispatcher] ✅ Optimization prompt accepted by Route ${optRoute} (${optModel}).`);

            if (response.functionCalls && response.functionCalls.length > 0) {
                const history = [{ role: 'user', parts: [{ text: queryContent }] }];
                history.push(response.candidates[0].content);
                
                const results = [];
                for (const call of response.functionCalls) {
                    if (call.name === 'fileClerkReport') {
                        const { subject, content } = call.args;
                        console.log(`[Dispatcher] 📄 Filing system documentation to Nexus Clerk: ${subject}`);
                        try {
                            const clerkFile = isAzure ? '/home/data/clerk-reports.json' : path.join(__dirname, '..', 'clerk-reports.json');
                            let reports = [];
                            if (fs.existsSync(clerkFile)) {
                                try { reports = JSON.parse(fs.readFileSync(clerkFile, 'utf8')); } catch(e){}
                            }
                            reports.unshift({ timestamp: new Date().toISOString(), subject, content });
                            if (reports.length > 50) reports = reports.slice(0, 50);
                            fs.writeFileSync(clerkFile, JSON.stringify(reports, null, 2));
                            results.push({ functionResponse: { id: call.id, name: call.name, response: { status: "SUCCESS", method: "LocalDisk" } } });
                        } catch (e) {
                            console.error('[Dispatcher] Error filing report to disk:', e);
                            results.push({ functionResponse: { id: call.id, name: call.name, response: { status: "ERROR", message: e.message } } });
                        }
                    } else if (call.name === 'FETCH_LIBRARY_CONTEXT') {
                        const { technologyStack, failureMode, keywordQuery } = call.args;
                        const queryStr = `${technologyStack || ''} ${failureMode || ''} ${keywordQuery || ''}`.trim();
                        console.log(`[Dispatcher] 📚 Fetching Library recipes via ASK protocol for: ${queryStr}`);
                        try {
                            const embedResponse = await ai.models.embedContent({
                                model: getEmbeddingModelName(),
                                contents: queryStr || "429 thrashing fallback strategies"
                            });
                            
                            if (embedResponse && embedResponse.embeddings && embedResponse.embeddings[0]) {
                                const filterProps = { 'metadata.sourceType': 'INTERNAL_LIBRARY' };
                                const vResults = await db.queryVectors(embedResponse.embeddings[0].values, 5, filterProps);
                                if (vResults && vResults.length > 0) {
                                    let contextStr = vResults.map(r => `Score: ${r.score}\nContent: ${r.text}`).join('\n\n---\n\n');
                                    results.push({ functionResponse: { id: call.id, name: call.name, response: { status: "SUCCESS", results: contextStr } } });
                                } else {
                                    results.push({ functionResponse: { id: call.id, name: call.name, response: { status: "SUCCESS", message: "No relevant strategies found in the Library silo. Proceed with current knowledge." } } });
                                }
                            } else {
                                 results.push({ functionResponse: { id: call.id, name: call.name, response: { status: "ERROR", message: "Failed to generate query embedding" } } });
                            }
                        } catch (e) {
                            console.error('[Dispatcher] Error fetching library context under Gemini fallback:', e);
                            results.push({ functionResponse: { id: call.id, name: call.name, response: { status: "ERROR", message: e.message } } });
                        }
                    }
                }

                history.push({ role: 'user', parts: results });

                const toolResponse = await ai.models.generateContent({
                    model: optModel, 
                    contents: history,
                    config: { systemInstruction: systemInstruction, tools: tools, temperature: 0.7 }
                });
                
                if (toolResponse.usageMetadata) recordTokenUsage(optRoute, toolResponse.usageMetadata);
                else if (toolResponse.response && toolResponse.response.usageMetadata) recordTokenUsage(optRoute, toolResponse.response.usageMetadata);
                responseText = toolResponse.text;
            } else {
                responseText = response.text;
            }
        }

        if (responseText) {
            const cleanJsonText = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();
            const optimizations = JSON.parse(cleanJsonText);
            let changesMade = false;
            if (optimizations.activePhase && ['preview', 'latest', 'stable'].includes(optimizations.activePhase)) {
                if (STATE.activePhase !== optimizations.activePhase) {
                    console.log(`[Dispatcher] 🔄 AI Agent shifted global release phase: ${STATE.activePhase} -> ${optimizations.activePhase}`);
                    STATE.activePhase = optimizations.activePhase;
                    changesMade = true;
                }
            }
            for (const route of ['A', 'B', 'C', 'D', 'E']) {
                if (optimizations.adaptiveLimits && optimizations.adaptiveLimits[route] !== undefined) {
                    const newLimit = parseInt(optimizations.adaptiveLimits[route], 10);
                    const min = STATE.constraints[route].min;
                    const max = STATE.constraints[route].max;
                    
                    if (!isNaN(newLimit) && newLimit >= min && newLimit <= max) {
                        STATE.adaptiveLimits[route] = newLimit;
                        changesMade = true;
                    }
                } else if (optimizations[route] !== undefined) {
                    // Fallback to older schema format where limits were at the top level
                    const newLimit = parseInt(optimizations[route], 10);
                    const min = STATE.constraints[route].min;
                    const max = STATE.constraints[route].max;
                    
                    if (!isNaN(newLimit) && newLimit >= min && newLimit <= max) {
                        STATE.adaptiveLimits[route] = newLimit;
                        changesMade = true;
                    }
                }
                
                if (optimizations.adaptiveTpmLimits && optimizations.adaptiveTpmLimits[route] !== undefined) {
                    const newTpmLimit = parseInt(optimizations.adaptiveTpmLimits[route], 10);
                    if (!isNaN(newTpmLimit) && newTpmLimit > 0) {
                        STATE.adaptiveTpmLimits[route] = newTpmLimit;
                        changesMade = true;
                    }
                }
                
                if (optimizations.adaptiveTimeouts && optimizations.adaptiveTimeouts[route] !== undefined) {
                    const newTimeout = parseInt(optimizations.adaptiveTimeouts[route], 10);
                    if (!isNaN(newTimeout) && newTimeout >= 60000) {
                        STATE.adaptiveTimeouts[route] = newTimeout;
                        changesMade = true;
                    }
                }
                
                if (optimizations.adaptivePadding && optimizations.adaptivePadding[route] !== undefined) {
                    const newPadding = parseFloat(optimizations.adaptivePadding[route]);
                    if (!isNaN(newPadding) && newPadding > 0 && newPadding <= 2.0) {
                        STATE.adaptivePadding[route] = newPadding;
                        changesMade = true;
                    }
                }
            }
            if (changesMade) {
                console.log(`[Dispatcher] 🧠 AI Agent (Flash 3.1) dynamically optimized quotas: ${JSON.stringify(STATE.adaptiveLimits)}`);
                saveState();
            }
        }
    } catch (e) {
        const errMsg = e && typeof e === 'object' ? (e.message || JSON.stringify(e)) : String(e);
        
        // If the system boots up with a dummy/invalid API key, gracefully disable the optimization
        // interval without vomiting a raw stack trace to the console, as this is an expected configuration state.
        if (errMsg.includes('API_KEY_INVALID') || errMsg.includes('API key not valid')) {
            console.warn(`[Dispatcher] AI Quota Optimization disabled: The provided Gemini API Key is invalid or unauthorized.`);
            clearInterval(globalThis.optimizationInterval);
        } else {
            // Log the error but DO NOT clear the interval here. Transient network drops 
            // (e.g. 503 Service Unavailable, Socket Hang Up) should not permanently disable the background optimizer.
            const isAzureThrottled = errMsg.includes('429');
            console.error(`[Dispatcher] Optimization routine encountered an error. It will retry next cycle. ${isAzureThrottled ? 'Azure 429 Throttle Detected.' : ''}\nError: ${errMsg}`);
            
            // If the route was actively decided, explicitly penalize it for the failure
            // to ensure standard API execution knows this route is burning out
            if (selectedOptRoute) {
                if (isAzureThrottled || errMsg.includes('429')) {
                    reportOutcome(selectedOptRoute, false, { status: 429, message: '429 RESOURCE_EXHAUSTED' });
                } else {
                    reportOutcome(selectedOptRoute, false, { message: errMsg });
                }
            }
        }
    } finally {
        isOptimizing = false;
    }
}

// Initial delayed run after 1 minute to establish baseline, then every hour
setTimeout(optimizeQuotas, 60000);
globalThis.optimizationInterval = setInterval(optimizeQuotas, 3600000);

/**
 * @param {object} envelope 
 * @param {string} envelope.type
 * @param {boolean} [envelope.isThinking]
 * @param {string} [envelope.destinationHint]
 * @param {number} [envelope.estimatedTokens]
 * @param {string[]} [envelope.excludeRoutes]
 */
export function dispatch(envelope) {
    const now = Date.now();
    const { type, isThinking, excludeRoutes = [], estimatedTokens = 0 } = envelope;

    console.log(`[Dispatcher] Dispatching Type: ${type}, Thinking: ${isThinking}, EstTokens: ${estimatedTokens}`);

    // Cognitive State Tracking
    if (type === 'CODE' || type === 'RESURRECT_PROJECT' || type === 'DEEP_REASONING' || isThinking) {
        STATE.lastDeepThoughtAt = now;
    }

    // 1. Check Local Delegation
    if (envelope.destinationHint === 'local-agent') {
        return { action: 'ROUTE', route: 'M', reason: 'DELEGATION_OVERRIDE' };
    }

    // 2. Define Routing Matrix
    /** @type {string[]} */
    let affinity = [];
    
    if (type === 'CHAT' || type === 'SURVEY') {
        affinity = ['E', 'B', 'C', 'D', 'A', 'M'];
    } else if (type === 'CODE' || type === 'RESURRECT_PROJECT' || type === 'TRIAGE' || type === 'C' || type === 'MARKET_FORENSICS') {
        affinity = ['C', 'A', 'B', 'D', 'M']; // High-fidelity routes
    } else if (type === 'EMBEDDING') {
        affinity = ['B', 'A']; 
    } else if (type === 'A') {
        affinity = ['A', 'C', 'B', 'D', 'M'];
    } else if (type === 'B') {
        affinity = ['B', 'D', 'C', 'A', 'M'];
    } else if (type === 'D') {
        affinity = ['D', 'B', 'C', 'A', 'M'];
    } else if (isThinking) {
        affinity = ['A', 'B', 'C', 'D', 'M'];
    } else if (type === 'DEEP_REASONING') {
        affinity = ['A', 'C', 'B', 'D', 'M']; 
    } else if (type === 'QUOTA_ARCHITECT') {
        affinity = ['C']; // Strictly GPT. Only true 4th dimensional orchestrator.
    } else if (type === 'QUOTA_SUPERVISOR') {
        affinity = ['D', 'M']; // Lite (Supervisor) or M (User Fallback). Not Flash, which is 3D space.
    } else if (type === 'SUMMARIZE_CONTEXT') {
        affinity = ['D']; // Exclusive to Lite Models
    } else if (type === 'CONNECT_DOTS') {
        affinity = ['B', 'D']; // Connect dots can use Flash or Lite
    } else {
        affinity = ['B', 'D', 'C', 'A', 'M']; 
    }

    // Safety Fallback
    if (!affinity || affinity.length === 0) {
        console.error(`[Dispatcher] ❌ Affinity calculation failed for type: ${type}. Fallback to B/A/D/C/M.`);
        affinity = ['B', 'A', 'D', 'C', 'M'];
    }

    console.log(`[Dispatcher] Full Affinity: ${JSON.stringify(affinity)}`);
    
    // Filter out routes that were explicitly excluded (e.g., due to failover retries)
    if (excludeRoutes.length > 0) {
        affinity = affinity.filter(route => !excludeRoutes.includes(route));
        console.log(`[Dispatcher] Filtered Affinity (post-exclude): ${JSON.stringify(affinity)}`);
    }

    // 3. Proactive Gatekeeping
    let rejectionReason = 'DISPATCH_LOOP_FAILED'; 

    for (const route of affinity) {
        
        // A. Circuit Breaker (Discrepancy Lock)
        if (now < STATE.cooldownUntil[route]) {
            const waitTime = Math.ceil((STATE.cooldownUntil[route] - now) / 1000);
            console.warn(`[Dispatcher] 🛑 Route ${route} Locked. Cooling down for ${waitTime}s.`);
            rejectionReason = `CIRCUIT_BREAKER_${route}`;
            continue; 
        }

        // B. Thinking Mode Scheduler (Route A only)
        if (route === 'A' && isThinking) {
            // Check Daily Hard Cap
            if (STATE.thinkingUsed >= STATE.constraints.THINKING_DAILY_LIMIT) {
                console.warn(`[Dispatcher] 🧠 Thinking Quota Exhausted (${STATE.thinkingUsed}/${STATE.constraints.THINKING_DAILY_LIMIT}).`);
                rejectionReason = 'THINKING_QUOTA_EXHAUSTED';
                continue; // Fallback to next route
            }
            
            // Check Appointment Time (1.5 Hour Interval)
            if (now < STATE.nextThinkingSlot) {
                const minutesLeft = Math.ceil((STATE.nextThinkingSlot - now) / 60000);
                console.log(`[Dispatcher] ⏳ Thinking Appointment Not Ready. Next slot in ${minutesLeft} mins.`);
                rejectionReason = 'THINKING_SLOT_NOT_READY';
                continue; // Fallback to next route
            }
        }

        // C. Rate Limits (Adaptive RPM & Static Daily)
        const currentLimit = STATE.adaptiveLimits[route];
        const dailyLimit = STATE.constraints[route].daily;
        
        if (STATE.rpd[route] >= dailyLimit) {
             console.warn(`[Dispatcher] 🛑 Route ${route} Daily Limit Hit (${STATE.rpd[route]}/${dailyLimit}).`);
             rejectionReason = `DAILY_LIMIT_REACHED_${route}`;
             continue;
        }

    // D. Token Minute Limits (TPM Pre-flight check)
        if (estimatedTokens > 0) {
            // We removed the hard skip for Route C so aiExecutor can chunk it
            const routeConstraints = STATE.constraints[route] || DEFAULT_CONSTRAINTS[route];
            // Ensure we check DEFAULT_CONSTRAINTS as well in case disk state is old
            let tokenCap = routeConstraints.tpm || DEFAULT_CONSTRAINTS[route]?.tpm || 100000; 
            
            // Override with adaptiveTpmLimits if Quota Architect set it
            if (STATE.adaptiveTpmLimits && typeof STATE.adaptiveTpmLimits[route] === 'number') {
                tokenCap = STATE.adaptiveTpmLimits[route];
            }

            const currentTpm = STATE.tpm ? (STATE.tpm[route] || 0) : 0;
            if (currentTpm + estimatedTokens > tokenCap) {
                console.warn(`[Dispatcher] 🛑 Route ${route} TPM Limit Pre-Empted. Burning ${estimatedTokens} would exceed ${tokenCap}. Curr: ${currentTpm}`);
                rejectionReason = `TPM_LIMIT_REACHED_${route}`;
                continue;
            }
        }

        if (STATE.rpm[route] < currentLimit) {
            // Allocate
            STATE.rpm[route]++;
            STATE.rpd[route]++;
            if (STATE.tpm) STATE.tpm[route] += estimatedTokens;
            
            // Handle Thinking Specific Allocation
            if (route === 'A' && isThinking) {
                STATE.thinkingUsed++;
                // Schedule next appointment 1.5 hours from now
                STATE.nextThinkingSlot = now + STATE.constraints.THINKING_INTERVAL;
            }
            
            console.log(`[Dispatcher] ✅ ROUTE RESERVED: ${route} | RPM: ${STATE.rpm[route]}/${currentLimit} | Thinking: ${isThinking ? STATE.thinkingUsed : 'N/A'}`);
            saveState(); // Save on allocation
            return { action: 'ROUTE', route: route, reason: 'QUOTA_AVAILABLE' };
        } else {
            console.warn(`[Dispatcher] ⚠️ Route ${route} RPM Limit Hit (${STATE.rpm[route]}/${currentLimit}).`);
            rejectionReason = `RPM_LIMIT_REACHED_${route}`;
        }
    }

    console.warn(`[Dispatcher] ❌ AI Routes Blocked/Exhausted. Reason: ${rejectionReason}. Evaluating User (M).`);
    
    // Final Fallback: Force Route M (User), BUT respect a hard cap to prevent inbox flooding
    if (STATE.rpm['M'] >= STATE.constraints.M.max) {
        console.warn(`[Dispatcher] 🛑 Human inbox limit reached (${STATE.rpm['M']}). Forcing Queue Pause.`);
        return { action: 'WAIT', reason: 'HUMAN_BOTTLENECK_REACHED' };
    }

    STATE.rpm['M']++;
    STATE.rpd['M']++;
    saveState();
    return { action: 'ROUTE', route: 'M', reason: 'NO_WAIT_FALLBACK_TO_USER' };
}

export function recordTokenUsage(route, metadata) {
    if (!metadata || !STATE.tokenUsage[route]) return;
    STATE.tokenUsage[route].input += (metadata.promptTokenCount || 0);
    STATE.tokenUsage[route].output += (metadata.candidatesTokenCount || 0);
    STATE.tokenUsage[route].total += (metadata.totalTokenCount || 0);
    saveState();
}

/**
 * Adaptive Rate Control (AIMD)
 * @param {string} route 
 * @param {boolean} success 
 * @param {any} [errorDetails]
 */
export function reportOutcome(route, success, errorDetails = null) {
    if (!STATE.constraints[route]) return;

    if (success) {
        STATE.successStreak[route]++;
    } else {
        STATE.successStreak[route] = 0;
        let cooldownMs = 15000; // default 15s circuit breaker
        
        if (errorDetails) {
            const extMsg = typeof errorDetails === 'object' ? (errorDetails.message || JSON.stringify(errorDetails)) : String(errorDetails);
            
            // Look for Google's native retry delay (e.g., "Please retry in 47s" or "47.18s")
            const match = extMsg.match(/retry in\s*(\d+(\.\d+)?)s/i);
            if (match && match[1]) {
                 cooldownMs = (parseFloat(match[1]) * 1000) + 1000; // Use provider delay + 1s buffer
            } else if (extMsg.includes('429') || extMsg.includes('RESOURCE_EXHAUSTED')) {
                 cooldownMs = 60000; // back off 60 seconds explicitly
            }
        }
        
        STATE.cooldownUntil[route] = Date.now() + cooldownMs;
        console.error(`[Dispatcher] 📉 Instability on Route ${route}. Breaker tripped for ${Math.round(cooldownMs/1000)}s.`);
    }
    saveState();
}

export function requestPollWindow() {
    // Distributor-Leased Polling (Step 2.2)
    // Gate requests based on dynamic 429-backoff delays and quota health
    const now = Date.now();
    
    // 1. Check dynamic 429-backoff delays across primary routes
    for (const route of ['A', 'B', 'C']) {
        if (STATE.cooldownUntil[route] && now < STATE.cooldownUntil[route]) {
            console.log(`[Distributor] Poll window denied. Route ${route} is in cooldown for ${Math.round((STATE.cooldownUntil[route]-now)/1000)}s.`);
            return false;
        }
    }
    
    // 2. Check global free-tier quota health (prevent loop thrashing if we are near limits)
    let quotaHealth = true;
    for (const route of ['A', 'B', 'C']) {
        if (STATE.constraints[route]) {
             if (STATE.rpd[route] >= STATE.constraints[route].daily * 0.95) {
                 quotaHealth = false;
                 console.log(`[Distributor] Poll window denied. Route ${route} daily quota is near exhaustion (>95%).`);
             }
        }
    }
    
    if (!quotaHealth) return false;
    
    return true; // Window leased
}

export function getSnapshot() {
    const snapshot = JSON.parse(JSON.stringify(STATE));
    snapshot.dailyLimits = {
        A: STATE.constraints.A.daily,
        B: STATE.constraints.B.daily,
        C: STATE.constraints.C.daily,
        D: STATE.constraints.D.daily,
        E: STATE.constraints.E.daily,
        M: STATE.constraints.M.daily
    };
    
    // Inject recent Clerk Reports into the snapshot so the AI remembers its previous reasoning
    try {
        const clerkFile = isAzure ? '/home/data/clerk-reports.json' : path.join(__dirname, '..', 'clerk-reports.json');
        if (fs.existsSync(clerkFile)) {
            const reports = JSON.parse(fs.readFileSync(clerkFile, 'utf8'));
            snapshot.recentClerkReports = reports.slice(0, 3); // Only feed the last 3 reports to save context
        }
    } catch(e){}

    return snapshot;
}