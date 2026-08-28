// @ts-check
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { getModelName, getEmbeddingModelName, getModelMetadata } from './modelRegistry.js';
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

const QUOTA_CUBES = {
    CLOUD_REASONING_HIGH: { thinking: true, reasoningEffort: 'high', min: 10, max: 50, start: 10, daily: 1000, tpm: 2000000, isLocal: false, basePotential: 4, modality: 'TEXT' },
    CLOUD_REASONING_LOW: { thinking: true, reasoningEffort: 'low', min: 10, max: 50, start: 10, daily: 1500, tpm: 2000000, isLocal: false, basePotential: 3, modality: 'TEXT' },
    CLOUD_STANDARD_HIGH: { thinking: false, reasoningEffort: 'none', min: 20, max: 100, start: 20, daily: 3000, tpm: 4000000, isLocal: false, basePotential: 2, modality: 'TEXT' },
    CLOUD_STANDARD_LOW: { thinking: false, reasoningEffort: 'none', min: 30, max: 200, start: 30, daily: 5000, tpm: 4000000, isLocal: false, basePotential: 1, modality: 'TEXT' },
    LOCAL_REASONING_HIGH: { thinking: true, reasoningEffort: 'high', min: 1, max: 5, start: 2, daily: 20, tpm: 32000, isLocal: true, basePotential: 1, modality: 'TEXT' },
    LOCAL_STANDARD_LOW: { thinking: false, reasoningEffort: 'none', min: 2, max: 10, start: 5, daily: 50, tpm: 64000, isLocal: true, basePotential: 0, modality: 'TEXT' }
};
const DEFAULT_CONSTRAINTS = QUOTA_CUBES;


// === EXPORTED COMMANDS ===
export function flushQuotas() {
    console.log(`[Dispatcher] 🚨 MANUAL FLUSH: Resetting all daily quotas, limits, and cooldowns.`);
    for (const key in STATE.rpd) {
        STATE.rpd[key] = 0;
        if (STATE.quotaLog && STATE.quotaLog[key]) STATE.quotaLog[key] = [];
    }
    STATE.thinkingUsed = 0;
    STATE.thinkingLog = [];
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
    shiftWindow(); // Ensure temporal state is updated before returning
    return { 
        constraints: STATE.constraints, 
        rpm: STATE.rpm, 
        rpd: STATE.rpd,
        tpm: STATE.tpm,
        adaptiveLimits: STATE.adaptiveLimits,
        adaptiveTpmLimits: STATE.adaptiveTpmLimits,
        adaptiveTimeouts: STATE.adaptiveTimeouts,
        adaptivePadding: STATE.adaptivePadding,
        adaptiveDeterminismDirective: STATE.adaptiveDeterminismDirective,
        cooldownUntil: STATE.cooldownUntil
    };
}

export function shiftWindow() {
    const now = Date.now();
    let changed = false;
    if (now - STATE.windowStart > 60000) {
        for (const key in STATE.rpm) {
            STATE.rpm[key] = 0;
            if (STATE.tpm) STATE.tpm[key] = 0;
        }
        STATE.windowStart = now;
        changed = true;
    }
    if (now - STATE.dayStart > 86400000) {
        for (const key in STATE.rpd) {
            STATE.rpd[key] = 0;
            if (STATE.quotaLog && STATE.quotaLog[key]) STATE.quotaLog[key] = [];
        }
        STATE.thinkingUsed = 0;
        STATE.dayStart = now;
        changed = true;
    }

    if (STATE.thinkingLog) {
        const oldLength = STATE.thinkingLog.length;
        STATE.thinkingLog = STATE.thinkingLog.filter(t => now - t < 86400000);
        if (STATE.thinkingLog.length !== oldLength) {
            STATE.thinkingUsed = STATE.thinkingLog.length;
            changed = true;
        }
    }

    if (changed) saveState();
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
    adaptiveLimits: {},
    adaptiveTpmLimits: {},
    adaptiveTimeouts: {},
    adaptivePadding: {},
    rpm: {},
    rpd: {},
    tpm: {},
    cooldownUntil: {},
    quotaLog: {},
    thinkingUsed: 0,
    thinkingLog: [],
    nextThinkingSlot: 0,
    successStreak: {}
};
for (const key of Object.keys(DEFAULT_CONSTRAINTS)) {
    STATE.adaptiveLimits[key] = DEFAULT_CONSTRAINTS[key].start;
    STATE.adaptiveTpmLimits[key] = DEFAULT_CONSTRAINTS[key].tpm;
    
    // AI_DIRECTIVE: DO NOT LOWER THIS TIMEOUT. 
    // Modern reasoning models (e.g. gemini-3.1-pro) run deep chain-of-thought and can routinely take 450+ seconds.
    // Lowering this causes massive concurrent payloads to artificially timeout and return blank documents.
    const REASONING_MODEL_SAFE_TIMEOUT_MS = 600000;
    STATE.adaptiveTimeouts[key] = REASONING_MODEL_SAFE_TIMEOUT_MS;
    
    STATE.adaptivePadding[key] = 0.5;
    STATE.rpm[key] = 0;
    STATE.rpd[key] = 0;
    STATE.tpm[key] = 0;
    STATE.cooldownUntil[key] = 0;
    STATE.quotaLog[key] = [];
    STATE.successStreak[key] = 0;
}


// === LONG-RUNNING AGENT REGISTRY ===
// Keyed by taskId. Persisted via existing saveState() mechanism.
let LONG_RUNNING_REGISTRY = loadLongRunningRegistry();

function loadLongRunningRegistry() {
    try {
        const regFile = isAzure
            ? '/home/data/long-running-registry.json'
            : path.join(__dirname, '..', 'long-running-registry.json');
        if (fs.existsSync(regFile)) return JSON.parse(fs.readFileSync(regFile, 'utf8'));
    } catch (e) { console.warn("[Dispatcher] Ignored error reading registry:", e); }
    return {};
}

function saveLongRunningRegistry() {
    try {
        const regFile = isAzure
            ? '/home/data/long-running-registry.json'
            : path.join(__dirname, '..', 'long-running-registry.json');
        fs.writeFileSync(regFile, JSON.stringify(LONG_RUNNING_REGISTRY, null, 2));
    } catch (e) {
        console.error('[Dispatcher] Failed to save long-running registry:', e);
    }
}

/**
 * Register a long-running task. Agent "sleeps" after calling this.
 * @param {{ taskId: string, postItemId: string, conversationId?: string, persona: string, subject: string, timeoutMs?: number }} opts
 */
export function registerLongRunningTask({ taskId, postItemId, conversationId, persona, subject, timeoutMs = 86400000 }) {
    const now = Date.now();
    LONG_RUNNING_REGISTRY[taskId] = {
        taskId,
        postItemId,
        conversationId,
        persona,
        subject,
        status: 'SLEEPING',
        registeredAt: now,
        timeoutAt: now + timeoutMs,
        lastCheckpoint: now,
        wakeCount: 0
    };
    saveLongRunningRegistry();
    console.log(`[Dispatcher] 😴 Long-running task registered: ${taskId} (${subject}) | Timeout: ${new Date(now + timeoutMs).toISOString()}`);
    return LONG_RUNNING_REGISTRY[taskId];
}

/**
 * Find a sleeping task by conversationId.
 */
export function findTaskByConversationId(convId) {
    if (!convId) return null;
    return Object.values(LONG_RUNNING_REGISTRY).find(t => t.status === 'SLEEPING' && t.conversationId === convId);
}

/**
 * Wake a sleeping long-running task (called by webhook handler).
 * @param {string} taskId
 * @param {object} webhookPayload
 */
export function wakeTask(taskId, webhookPayload = {}) {
    const task = LONG_RUNNING_REGISTRY[taskId];
    if (!task) {
        console.warn(`[Dispatcher] ⚠️ Wake called for unknown taskId: ${taskId}`);
        return null;
    }
    
    task.status = 'AWAKE';
    task.lastCheckpoint = Date.now();
    task.wakeCount++;
    task.lastWakePayload = webhookPayload;
    saveLongRunningRegistry();
    
    console.log(`[Dispatcher] ⏰ Task awakened: ${taskId} (wake #${task.wakeCount})`);
    return task;
}

/**
 * Sweep for timed-out long-running tasks. Called by the internal clock.
 * Returns array of timed-out task records for WorkerService to quarantine.
 */
export function sweepTimedOutTasks() {
    const now = Date.now();
    const timedOut = [];
    
    for (const [taskId, task] of Object.entries(LONG_RUNNING_REGISTRY)) {
        if (task.status === 'SLEEPING' && now > task.timeoutAt) {
            task.status = 'TIMED_OUT';
            timedOut.push({ ...task });
            console.warn(`[Dispatcher] ⏱️ Long-running task TIMED OUT: ${taskId} (${task.subject})`);
        }
    }
    
    if (timedOut.length) saveLongRunningRegistry();
    return timedOut;
}

/**
 * Mark a long-running task as complete and remove from registry.
 * @param {string} taskId
 * @param {'SUCCESS'|'FAILED'} outcome
 */
export function finalizeLongRunningTask(taskId, outcome) {
    const task = LONG_RUNNING_REGISTRY[taskId];
    if (task) {
        task.status = outcome;
        task.finalizedAt = Date.now();
        saveLongRunningRegistry(); // Persist final state
        
        // After a brief window, clean up the registry entry
        setTimeout(() => {
            delete LONG_RUNNING_REGISTRY[taskId];
            saveLongRunningRegistry();
        }, 300000); // Remove after 5 min
    }
}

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
        for (const key in STATE.rpd) {
            STATE.rpd[key] = 0;
            if (STATE.quotaLog && STATE.quotaLog[key]) STATE.quotaLog[key] = [];
        }
        // We do NOT reset nextThinkingSlot here to ensure spacing persists across the midnight boundary
        STATE.dayStart = now;
        changed = true;
    }

    // 2.5 Continuous Rolling Window for Thinking Mode
    if (STATE.thinkingLog) {
        const oldLength = STATE.thinkingLog.length;
        STATE.thinkingLog = STATE.thinkingLog.filter(t => now - t < 86400000);
        if (STATE.thinkingLog.length !== oldLength) {
            STATE.thinkingUsed = STATE.thinkingLog.length;
            changed = true;
        }
    }

    if (changed) saveState();

    // 3. Hourly System Audit
    if (now - STATE.lastAuditReport > 3600000) {
        console.log(`[Dispatcher] 🕒 Triggering Hourly System Audit (Wise Choice Analysis)...`);
        optimizeQuotas(true); // Force audit mode
        STATE.lastAuditReport = now;
        saveState();
    }

    // 4. Long-Running Task Timeout Sweep (every minute)
    if (now - (STATE._lastTimeoutSweep || 0) > 60000) {
        const timedOut = sweepTimedOutTasks();
        // Emit event for WorkerService to quarantine these tasks
        if (timedOut.length && globalThis.onLongRunningTaskTimeout) {
            for (const task of timedOut) {
                globalThis.onLongRunningTaskTimeout(task);
            }
        }
        STATE._lastTimeoutSweep = now;
    }
}, 1000);

let isOptimizing = false;
async function optimizeQuotas(forceAudit = false) {
    if (isOptimizing) return;
    isOptimizing = true;
    let selectedOptRoute = null;
    
    try {
        const { backendDistributor } = await import('./backendDistributor.js');
        const envPath = process.env.ENV_PATH;
        if (envPath && fs.existsSync(envPath)) {
            dotenv.config({ path: envPath, override: true });
        } else if (!isAzure) {
            const homeEnv = process.env.ENV_PATH;
            if (fs.existsSync(homeEnv)) dotenv.config({ path: homeEnv, override: true });
        }
        
        const snapshot = getSnapshot();
        const now = Date.now();
        const isDeepThinkingActive = STATE.lastDeepThoughtAt && (now - STATE.lastDeepThoughtAt < 5 * 60 * 1000);
        const jobType = isDeepThinkingActive ? 'QUOTA_SUPERVISOR' : 'QUOTA_ARCHITECT';
        
        const decision = dispatch({ id: `quota-opt-${now}`, type: jobType });
        if (decision.action !== 'ROUTE' || decision.route.includes("LOCAL")) {
            console.warn(`[Dispatcher] 🛑 AI Quota ${jobType} deferred by its own limits or global exhaustion.`);
            isOptimizing = false;
            return;
        }
        
        const optRoute = decision.route;
        selectedOptRoute = optRoute;
        console.log(`[Dispatcher] 🤖 AI Quota Manager attempting optimization via ${optRoute}. Mode: ${jobType}`);
        
        let systemInstruction = "";
        let tools = undefined;
        
        if (jobType === 'QUOTA_ARCHITECT') {
            systemInstruction = SYSTEM_INSTRUCTION_QUOTA_ARCHITECT;
            tools = [
                {
                    type: "function",
                    name: 'fileClerkReport',
                    description: 'File a detailed documentation report for the Nexus Clerk. Call this when significant baseline shifts or phase changes are made.',
                    parameters: {
                        type: "OBJECT",
                        properties: {
                            subject: { type: "STRING", description: "Short summary of the change" },
                            content: { type: "STRING", description: "Detailed Markdown reasoning and metrics" }
                        },
                        required: ["subject", "content"]
                    }
                },
                {
                    type: "function",
                    name: 'FETCH_LIBRARY_CONTEXT',
                    description: 'Fetch hard-rules or standard fallback strategies from the documentation Library silo.',
                    parameters: {
                        type: "OBJECT",
                        properties: {
                            technologyStack: { type: "STRING", description: "The technology stack to filter by." },
                            failureMode: { type: "STRING", description: "The observed error or failure state." },
                            keywordQuery: { type: "STRING", description: "Specific terms to search for." }
                        },
                        required: ["failureMode"]
                    }
                }
            ];
        } else {
            systemInstruction = buildSupervisorSystemInstruction(snapshot.shiftNotes || "No active shift notes.");
        }
        
        const queryContent = `Global State Snapshot:\n\n${JSON.stringify(snapshot, null, 2)}`;
        let history = [{ role: 'user', parts: [{ text: queryContent }] }];
        
        const envelope = {
            id: `quota-opt-${now}`,
            type: jobType,
            metadata: { stateful: true },
            payload: { contents: history },
            config: {
                systemInstruction,
                lastRouteHit: optRoute,
                tools: tools
            }
        };
        
        let responseObj = await backendDistributor.enqueue(envelope);
        if (responseObj.status !== 'SUCCESS') throw new Error('Quota optimization AI request failed: ' + responseObj.reason);
        let result = responseObj.result || {};
        let responseText = result.text || "";
        
        if (result.functionCalls && result.functionCalls.length > 0) {
            let modelParts = [];
            if (result.thoughts) {
                result.thoughts.forEach(t => modelParts.push({ thought: t }));
            }
            result.functionCalls.forEach(fc => modelParts.push({ functionCall: fc }));
            history.push({ role: 'model', parts: modelParts });
            const results = [];
            
            for (const call of result.functionCalls) {
                const callId = call.id || call.call_id || (call.name ? `call_${call.name}` : `call_${Date.now()}`);
                if (call.name === 'fileClerkReport') {
                    const { subject, content } = call.args || call.arguments || {};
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
                        results.push({ functionResponse: { call_id: callId, name: call.name, response: { status: "SUCCESS", method: "LocalDisk" } } });
                    } catch (e) {
                        console.error(`[Dispatcher] Execution error in function ${call.name}:`, e);
                        results.push({ functionResponse: { call_id: callId, name: call.name, response: { status: "ERROR", message: e.message } } });
                    }
                } else if (call.name === 'FETCH_LIBRARY_CONTEXT') {
                    const { technologyStack, failureMode, keywordQuery } = call.args || call.arguments || {};
                    const queryStr = `${technologyStack || ''} ${failureMode || ''} ${keywordQuery || ''}`.trim();
                    try {
                        const embedEnv = {
                            id: `quota-opt-embed-${Date.now()}`,
                            type: 'EMBEDDING',
                            payload: { contents: [{role: 'user', parts: [{text: queryStr || "429 thrashing fallback strategies"}]}] }
                        };
                        const embedResponse = await backendDistributor.enqueue(embedEnv);
                        if (embedResponse.status === 'SUCCESS' && embedResponse.result) {
                            const filterProps = { 'metadata.sourceType': 'INTERNAL_LIBRARY' };
                            const vResults = await db.queryVectors(embedResponse.result, 5, filterProps);
                            if (vResults && vResults.length > 0) {
                                let contextStr = vResults.map(r => `Score: ${r.score}\nContent: ${r.text}`).join('\n\n---\n\n');
                                results.push({ functionResponse: { call_id: callId, name: call.name, response: { status: "SUCCESS", results: contextStr } } });
                            } else {
                                results.push({ functionResponse: { call_id: callId, name: call.name, response: { status: "SUCCESS", message: "No relevant strategies found." } } });
                            }
                        } else {
                            results.push({ functionResponse: { call_id: callId, name: call.name, response: { status: "ERROR", message: "Failed to generate embedding" } } });
                        }
                    } catch (e) {
                        console.error(`[Dispatcher] Execution error in function ${call.name}:`, e);
                        results.push({ functionResponse: { call_id: callId, name: call.name, response: { status: "ERROR", message: e.message } } });
                    }
                }
            }
            
            history.push({ role: 'function', parts: results });
            envelope.payload.contents = [...history];
            
            if (result.next_interaction_id) {
                envelope.metadata = envelope.metadata || {};
                envelope.metadata.previous_interaction_id = result.next_interaction_id;
            }
            
            let toolResponseObj = await backendDistributor.enqueue(envelope);
            if (toolResponseObj.status === 'SUCCESS') {
                responseText = toolResponseObj.result.text || "";
            }
        }
        
        if (responseText) {
            let cleanJsonText = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();
            const startIdx = cleanJsonText.indexOf('{');
            const endIdx = cleanJsonText.lastIndexOf('}');
            if (startIdx >= 0 && endIdx >= 0 && endIdx >= startIdx) {
                cleanJsonText = cleanJsonText.substring(startIdx, endIdx + 1);
            }
            const optimizations = JSON.parse(cleanJsonText);
            let changesMade = false;
            
            if (optimizations.activePhase && ['preview', 'latest', 'stable'].includes(optimizations.activePhase)) {
                if (STATE.activePhase !== optimizations.activePhase) {
                    console.log(`[Dispatcher] 🔄 AI Agent shifted global release phase: ${STATE.activePhase} -> ${optimizations.activePhase}`);
                    STATE.activePhase = optimizations.activePhase;
                    changesMade = true;
                }
            }
            
            for (const route of Object.keys(QUOTA_CUBES)) {
                if (optimizations[route] !== undefined) {
                    const newLimit = parseInt(optimizations[route], 10);
                    const min = STATE.constraints[route].min;
                    const max = STATE.constraints[route].max;
                    if (!isNaN(newLimit) && newLimit >= min && newLimit <= max) {
                        STATE.adaptiveLimits[route] = newLimit;
                        changesMade = true;
                    }
                }
                if (optimizations.adaptiveDeterminismDirective && optimizations.adaptiveDeterminismDirective[route] !== undefined) {
                    const val = optimizations.adaptiveDeterminismDirective[route];
                    if (typeof val === 'string' && val.trim().length > 0) {
                        STATE.adaptiveDeterminismDirective[route] = val;
                        changesMade = true;
                    }
                }
                if (optimizations.adaptiveTpmLimits && optimizations.adaptiveTpmLimits[route] !== undefined) {
                    const newTpm = parseInt(optimizations.adaptiveTpmLimits[route], 10);
                    if (!isNaN(newTpm) && newTpm >= 20000) {
                        STATE.adaptiveTpmLimits[route] = newTpm;
                        changesMade = true;
                    }
                }
                if (optimizations.adaptiveTimeouts && optimizations.adaptiveTimeouts[route] !== undefined) {
                    const val = parseInt(optimizations.adaptiveTimeouts[route], 10);
                    // AI_DIRECTIVE: Floor is locked to 600,000ms (10 minutes) to protect deep reasoning models.
                    const PROTECTED_MIN_TIMEOUT = 600000;
                    if (!isNaN(val) && val >= PROTECTED_MIN_TIMEOUT && val <= 1800000) {
                        STATE.adaptiveTimeouts[route] = val;
                        changesMade = true;
                    }
                }
                if (optimizations.adaptivePadding && optimizations.adaptivePadding[route] !== undefined) {
                    const val = parseFloat(optimizations.adaptivePadding[route]);
                    if (!isNaN(val) && val >= 0.5 && val <= 2.5) {
                        STATE.adaptivePadding[route] = val;
                        changesMade = true;
                    }
                }
            }
            
            if (changesMade) {
                STATE.lastOptUpdateAt = now;
                if (jobType === 'QUOTA_SUPERVISOR') {
                    STATE.lastDeepThoughtAt = now;
                }
                console.log(`[Dispatcher] 📈 AI optimizations successfully applied and saved.`);
                saveState();
            } else {
                console.log(`[Dispatcher] ℹ️ AI decided no changes were necessary.`);
            }
        }
    } catch (e) {
        if (e.message && e.message.includes('Missing or Invalid API Key')) {
            console.log(`[Dispatcher] ℹ️ Quota Optimization skipped (No API Key available).`);
        } else {
            console.error(`[Dispatcher] ❌ Quota Optimization Loop failed:`, e);
        }
    } finally {
        isOptimizing = false;
    }
}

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
    shiftWindow();
    const { type, isThinking, excludeRoutes = [], estimatedTokens = 0 } = envelope;

    let affinity = [];
    if (envelope.destinationHint === 'local-agent') {
        affinity = ['LOCAL_REASONING_HIGH', 'LOCAL_STANDARD_LOW'];
    } else if (type === 'CODE' || type === 'RESURRECT_PROJECT' || type === 'TRIAGE' || type === 'MARKET_FORENSICS' || type === 'DEEP_REASONING' || isThinking) {
        affinity = ['CLOUD_REASONING_HIGH', 'CLOUD_REASONING_LOW', 'CLOUD_STANDARD_HIGH', 'LOCAL_REASONING_HIGH'];
    } else if (type === 'EMBEDDING' || type === 'CHAT' || type === 'SURVEY') {
        affinity = ['CLOUD_STANDARD_LOW', 'CLOUD_STANDARD_HIGH', 'CLOUD_REASONING_LOW', 'LOCAL_STANDARD_LOW'];
    } else {
        affinity = ['CLOUD_STANDARD_HIGH', 'CLOUD_STANDARD_LOW', 'CLOUD_REASONING_LOW', 'LOCAL_STANDARD_LOW'];
    }

    console.log(`[Dispatcher] 🚦 Evaluating dispatch for ID=${envelope.id}, Type=${type}, estimatedTokens=${estimatedTokens}, affinity=[${affinity.join(', ')}], excluded=[${excludeRoutes.join(', ')}]`);

    // 3. Filter by excludeRoutes and check cooldowns/quotas
    for (const route of affinity) {
        if (excludeRoutes.includes(route)) {
            console.log(`[Dispatcher] ⏭️ Route ${route} skipped: excluded in excludeRoutes.`);
            continue;
        }

        if (STATE.cooldownUntil[route] && now < STATE.cooldownUntil[route]) {
            const remainingSec = Math.ceil((STATE.cooldownUntil[route] - now) / 1000);
            console.log(`[Dispatcher] ⏭️ Route ${route} skipped: on cooldown for ${remainingSec}s (until ${new Date(STATE.cooldownUntil[route]).toISOString()}).`);
            continue;
        }

        const limits = STATE.constraints[route];
        if (limits) {
            // Check limits
            const modelName = getModelName(route);
            const modelMeta = getModelMetadata(modelName);
            const rpmLimit = modelMeta?.rpm || 60;
            const currentRpm = STATE.rpm[modelName] || 0;
            if (currentRpm >= rpmLimit) {
                console.log(`[Dispatcher] ⏭️ Route ${route} (model ${modelName}) skipped: RPM exhausted (${currentRpm}/${rpmLimit}).`);
                continue;
            }
            const currentRpd = STATE.rpd[route] || 0;
            if (currentRpd >= limits.daily) {
                console.log(`[Dispatcher] ⏭️ Route ${route} skipped: RPD daily limit reached (${currentRpd}/${limits.daily}).`);
                continue;
            }
            const tpmLimit = modelMeta?.tpm || 100000;
            const currentTpm = STATE.tpm[modelName] || 0;
            if (currentTpm + estimatedTokens >= tpmLimit) {
                console.log(`[Dispatcher] ⏭️ Route ${route} (model ${modelName}) skipped: TPM limit exceeded (${currentTpm} + ${estimatedTokens} >= ${tpmLimit}).`);
                continue;
            }
        }
        
        let requiresDecomposition = false;
        let initialCubeThinking = QUOTA_CUBES[affinity[0]].thinking;
        
        // Trigger decomposition if we drop from a thinking tier to a standard tier,
        // OR if we exhaust all cloud routes and drop to a LOCAL (Human API) tier.
        if ((initialCubeThinking === true && QUOTA_CUBES[route].thinking === false) || QUOTA_CUBES[route].isLocal) {
            requiresDecomposition = true;
        }

        const modelName = getModelName(route);
        STATE.rpm[modelName] = (STATE.rpm[modelName] || 0) + 1;
        STATE.rpd[route]++;
        // Only charge estimated tokens upfront if we are tracking them closely
        // But recordTokenUsage will do the actual charging.
        saveState();
        console.log(`[Dispatcher] ✅ Selected route: ${route} (model=${modelName}, RPM=${STATE.rpm[modelName]}, RPD=${STATE.rpd[route]}, requiresDecomp=${requiresDecomposition})`);
        return { 
            action: 'ROUTE', 
            route: route, 
            cube: { id: route, ...QUOTA_CUBES[route], requiresDecomposition },
            reason: 'AFFINITY_MATCH' 
        };
    }

    // fallback
    console.warn(`[Dispatcher] ⚠️ No viable routes in affinity=[${affinity.join(', ')}] for ID=${envelope.id}. Returning WAIT (ALL_ROUTES_EXHAUSTED_OR_COOLDOWN).`);
    return { action: 'WAIT', reason: 'ALL_ROUTES_EXHAUSTED_OR_COOLDOWN' };
}

export function recordTokenUsage(route, tpmIncrement, modelNameOverride = null) {
    const modelName = modelNameOverride || getModelName(route);
    if (modelName) {
        let total = 0;
        if (typeof tpmIncrement === 'object' && tpmIncrement !== null) {
            total = tpmIncrement.totalTokenCount || 0;
            if (STATE.tokenUsage && STATE.tokenUsage[route]) {
                STATE.tokenUsage[route].input += tpmIncrement.promptTokenCount || 0;
                STATE.tokenUsage[route].output += tpmIncrement.candidatesTokenCount || 0;
                STATE.tokenUsage[route].total += total;
            }
        } else {
            total = Number(tpmIncrement) || 0;
        }
        STATE.tpm[modelName] = (STATE.tpm[modelName] || 0) + total;
        saveState();
    }
}

export function reportOutcome(route, success, errorDetails = null) {
    if (!STATE.constraints[route]) return;
    if (!STATE.successStreak) STATE.successStreak = {};

    if (success) {
        STATE.successStreak[route] = (STATE.successStreak[route] || 0) + 1;
    } else {
        STATE.successStreak[route] = 0;
        let cooldownMs = 15000; // default 15s circuit breaker
        
        if (errorDetails) {
            const extMsg = typeof errorDetails === 'object' ? (errorDetails.message || JSON.stringify(errorDetails)) : String(errorDetails);
            
            if (errorDetails.retryAfterMs) {
                cooldownMs = parseInt(errorDetails.retryAfterMs, 10) + 1000;
            } else if (errorDetails.xRatelimitResetRequests) {
                // reset is usually in seconds
                cooldownMs = (parseFloat(errorDetails.xRatelimitResetRequests) * 1000) + 1000;
            } else {
                // Look for Google's native retry delay (e.g., "Please retry in 47s" or "47.18s")
                const match = extMsg.match(/retry in\s*(\d+(\.\d+)?)s/i);
                if (match && match[1]) { 
                    cooldownMs = (parseFloat(match[1]) * 1000) + 1000; // Use provider delay + 1s buffer
                } else if (extMsg.includes('429') || extMsg.includes('RESOURCE_EXHAUSTED')) { 
                    cooldownMs = 60000; // back off 60 seconds explicitly
                }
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
    
    let availableRoutes = 0;
    
    // Check dynamic 429-backoff delays and global free-tier quota health across primary routes
    for (const route of ['CLOUD_REASONING_HIGH', 'CLOUD_REASONING_LOW', 'CLOUD_STANDARD_HIGH']) {
        const inCooldown = STATE.cooldownUntil[route] && now < STATE.cooldownUntil[route];
        let quotaExhausted = false;
        
        if (STATE.constraints[route]) {
             if (STATE.rpd[route] >= STATE.constraints[route].daily * 0.95) {
                 quotaExhausted = true;
             }
        }
        
        if (!inCooldown && !quotaExhausted) {
            availableRoutes++;
        } else if (inCooldown) {
            console.log(`[Distributor] Route ${route} is in cooldown for ${Math.round((STATE.cooldownUntil[route]-now)/1000)}s.`);
        } else if (quotaExhausted) {
            console.log(`[Distributor] Route ${route} daily quota is near exhaustion (>95%).`);
        }
    }
    
    if (availableRoutes === 0) {
        console.log(`[Distributor] Poll window denied. All primary routes (A, B, C) are in cooldown or exhausted.`);
        return false;
    }
    
    return true; // Window leased
}

export function getSnapshot() {
    const snapshot = JSON.parse(JSON.stringify(STATE));
    snapshot.dailyLimits = {};
    for (const key of Object.keys(STATE.constraints)) {
        snapshot.dailyLimits[key] = STATE.constraints[key].daily;
    }
    
    // Inject recent Clerk Reports into the snapshot so the AI remembers its previous reasoning
    try {
        const clerkFile = isAzure ? '/home/data/clerk-reports.json' : path.join(__dirname, '..', 'clerk-reports.json');
        if (fs.existsSync(clerkFile)) {
            const reports = JSON.parse(fs.readFileSync(clerkFile, 'utf8'));
            snapshot.recentClerkReports = reports.slice(0, 3); // Only feed the last 3 reports to save context
        }
    } catch(e){ /* ignore */ }

    return snapshot;
}

/**
 * Computes the dynamic cognitive potential of a route taking saturation into account.
 * @param {string} route 
 * @returns {number} 0.0 to 5.0 scale
 */
export function calculateDynamicPotential(route) {
    const cube = QUOTA_CUBES[route];
    if (!cube) return 0;
    
    const modelName = getModelName(route);
    const rpmLimit = STATE.adaptiveLimits[route] || cube.start;
    const currentRpm = STATE.rpm[modelName] || 0;
    const rpmSaturation = Math.min(1.0, currentRpm / rpmLimit);
    
    let cooldownSaturation = 0;
    if (STATE.cooldownUntil[route] && STATE.cooldownUntil[route] > Date.now()) {
        cooldownSaturation = 1.0;
    }
    
    const saturation = Math.max(rpmSaturation, cooldownSaturation);
    
    return cube.basePotential * (1.0 - saturation);
}

export function getBasePotential(route) {
    const cube = QUOTA_CUBES[route];
    return cube ? cube.basePotential : 0;
}