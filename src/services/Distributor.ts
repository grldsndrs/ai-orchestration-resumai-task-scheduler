import { RoutingService } from './RoutingService';

// --- MOCK DATA FOR SIMULATION ---
const MOCK_JOB_ANALYSIS = {
    ghostAnalysis: {
        isGhostJob: false,
        confidence: 0.92,
        redFlags: ["Generic benefits listed", "Urgency keywords absent"],
        reasoning: "Likely Legitimate but Stale"
    },
    sentimentAnalysis: {
        tone: "Corporate/Neutral",
        urgency: 0.5,
        bias: "None detected"
    },
    keywords: [
        { term: "React", weight: 0.8, category: "HARD_SKILL" },
        { term: "Communication", weight: 0.6, category: "SOFT_SKILL" }
    ],
    companyProfile: {
        mission: "To optimize global logistics via AI.",
        salary: { junior: 90000, mid: 130000, senior: 160000 }
    },
    critique: "The JD is generic. **Lazarus Strategy:** Focus on the 'Legacy Migration' project in your portfolio to stand out.",
    viabilityScore: 78,
    painPoints: ["Legacy Technical Debt", "Fragile Codebases"],
    competitors: ["LogisticsX", "ShipIt AI"],
    copilotBrief: {
        subject: "Drafting Inquiry for Senior Engineer Role",
        body: "I am writing to express my interest in the Senior Engineer role. My background in refactoring legacy systems aligns perfectly with your current needs."
    }
};

const MOCK_RESURRECTION = {
    projectId: "PROJECT_PHOENIX_V1",
    modernReadme: "# Phoenix Core\n\nResurrected via Lazarus Protocol.\n\n## Tech Stack\n- React 19\n- Vite\n- TypeScript",
    resumeBullets: [
        "Revitalized legacy codebase reducing build times by 40%",
        "Implemented strict type safety across 50k LOC"
    ],
    techStack: ["React", "TypeScript", "Vite", "Tailwind"],
    modernizationStrategy: "The target JD emphasizes 'Optimization'. This project demonstrates refactoring skills perfectly.",
    verificationPlan: [
        "Run `npm audit` to check for security vulnerabilities",
        "Verify `tsconfig.json` strict mode is enabled"
    ],
    executionLog: ["Analysis complete.", "Matching patterns found."],
    availableRepositories: ["repo-a", "repo-b", "repo-c"]
};

const MOCK_SPIN_RESULT = {
    strategy: {
        coreMessage: "The Architect of Modernization",
        angle: "Refactoring & Scalability",
        keyPoints: ["Reduced build times by 40%", "Migrated 50k LOC to Strict Mode"]
    },
    strategyText: "The candidate is pivoting from 'Feature Builder' to 'System Stabilizer'. Focus on the 'Legacy Migration' project.",
    trajectory: {
        currentPath: "Feature Builder",
        suggestedPivot: "System Stabilizer",
        longTermImpact: "High stability and reduced technical debt"
    },
    emailStructure: {
        subjectLine: "Re: Senior Engineer Role - Solving your React Debt",
        opening: "Most engineers run from legacy code; I run toward it.",
        valueProp: "Recently, I resurrected a dormant project ('Phoenix Core'), modernizing it from React 16 to 19.",
        callToAction: "I'd love 15 minutes to discuss this."
    },
    oneNoteDrafts: [
        { title: "The Modernizer", content: "Draft content for the modernizer persona.", tags: ["modernization", "refactoring"] }
    ],
    copilotBrief: {
        prompt: "Draft an email to the recruiter highlighting my experience resurrecting legacy React applications, specifically focusing on the Phoenix Core project.",
        forwardingPrompt: "Draft a quick note to my colleague asking them to review this strategy for the Senior Engineer role.",
        keyFacts: ["Reduced build times by 40%", "Migrated 50k LOC to Strict Mode", "Pivoting to System Stabilizer"],
        suggestedDrafts: [
            { title: "Direct Application", content: "I am writing to express my interest in the Senior Engineer role. My background in refactoring legacy systems aligns perfectly with your current needs." },
            { title: "Inquiry about Tech Stack", content: "I saw the Senior Engineer role and was curious about the current state of the React codebase. I recently modernized a similar system." }
        ]
    }
};

// Added missing MOCK_OPTIMIZED_RESULT for simulation tests
const MOCK_OPTIMIZED_RESULT = {
    ...MOCK_SPIN_RESULT,
    iteration: 2,
    optimizationNotes: "Applied fixes from simulation.",
    strategy: {
        ...MOCK_SPIN_RESULT.strategy,
        theme: "Optimized Theme"
    }
};

interface RequestEnvelope {
    id: string;
    type: string;
    payload: any;
    config?: any;
    priority: 'NORMAL' | 'CRITICAL' | 'BACKGROUND';
    resolve: (value: any) => void;
    reject: (reason?: any) => void;
    timestamp: number;
    handled?: boolean;
}

export type ClockState = 'HIGH' | 'LOW';

export default class Distributor {
    private static instance: Distributor;
    
    // --- STORAGE ---
    // The Inbox collects requests during the cycle.
    private inbox: RequestEnvelope[] = [];
    // The Latch holds requests captured on the Rising Edge for processing.
    private latch: RequestEnvelope[] = [];
    
    // --- CLOCK GEN ---
    private clockState: ClockState = 'LOW';
    private cycleStartTime: number = Date.now();
    private readonly PERIOD_MS = 30000;
    private clockInterval: any = null;

    private constructor() {
        this.hydrateInbox();
        this.startSystemClock();
    }

    private persistInbox() {
        try {
            const serializable = this.inbox.map(({ resolve, reject, ...rest }) => rest);
            localStorage.setItem('msa_distributor_inbox', JSON.stringify(serializable));
        } catch (e) {
            console.error("[Distributor] Failed to persist inbox", e);
        }
    }

    private hydrateInbox() {
        try {
            const stored = localStorage.getItem('msa_distributor_inbox');
            if (stored) {
                const parsed = JSON.parse(stored);
                this.inbox = parsed.map((env: any) => ({
                    ...env,
                    resolve: (v: any) => console.log(`[Distributor] Hydrated ${env.id} resolved:`, v),
                    reject: (e: any) => console.warn(`[Distributor] Hydrated ${env.id} rejected:`, e)
                }));
                console.log(`[Distributor] 💾 Hydrated ${this.inbox.length} requests from storage.`);
            }
        } catch (e) {
            console.error("[Distributor] Failed to hydrate inbox", e);
        }
    }

    public static getInstance(): Distributor {
        if (!Distributor.instance) {
            Distributor.instance = new Distributor();
        }
        return Distributor.instance;
    }

    // --- PUBLIC API ---
    
    public dispatch(
        action: string, 
        prompt: string | any, 
        config: any, 
        priority: 'NORMAL' | 'CRITICAL' | 'BACKGROUND' = 'NORMAL'
    ): Promise<any> {
        return new Promise((resolve, reject) => {
            const envelope: RequestEnvelope = {
                id: Math.random().toString(36).substr(2, 9),
                type: action,
                payload: prompt,
                config,
                priority,
                resolve,
                reject,
                timestamp: Date.now()
            };
            this.inbox.push(envelope);
            this.persistInbox();
            console.log(`[Distributor] Ingested ${action}. Inbox Size: ${this.inbox.length}`);
            
            if (priority === 'CRITICAL') {
                this.forceFlush();
            }
        });
    }

    // Added reset method for tests
    public reset() {
        this.inbox = [];
        this.latch = [];
        this.clockState = 'LOW';
        this.cycleStartTime = Date.now();
        this.persistInbox();
        console.log("[Distributor] System Reset.");
    }

    public forceFlush(route?: string) {
        console.log(`[Distributor] 🚨 EMERGENCY FLUSH: Bypassing Clock${route ? ` (Target: ${route})` : ''}`);
        // Move everything to latch and fire immediately
        this.latch = [...this.latch, ...this.inbox];
        this.inbox = [];
        this.persistInbox();
        this.executeBatch(this.latch);
        this.latch = [];
    }

    public getStatus() {
        const now = Date.now();
        const cycleElapsed = now - this.cycleStartTime;
        
        // Mocking values expected by CiDashboard for compatibility
        // In a real implementation these would track actual metrics
        const throughput = this.latch.length > 0 ? (1000 / (Math.max(1, now - this.cycleStartTime))) : 0; 

        return {
            clockState: this.clockState,
            inboxCount: this.inbox.length,
            latchCount: this.latch.length,
            timeInCycle: cycleElapsed,
            pctComplete: Math.min(100, Math.floor((cycleElapsed / this.PERIOD_MS) * 100)),
            
            // Compatibility fields for CiDashboard tests
            inventorySize: this.inbox.length + this.latch.length,
            throughput: throughput,
            queues: {
                flash: this.inbox.length // Assuming inbox maps to flash queue for simple metric
            },
            nextAppointment: {
                flash: new Date(now + this.PERIOD_MS - cycleElapsed)
            }
        };
    }

    // --- INTERNAL CLOCK LOGIC ---

    private startSystemClock() {
        if (this.clockInterval) return;
        this.cycleStartTime = Date.now();
        
        // High-res tick for UI smoothness, logic checks every tick
        this.clockInterval = setInterval(() => this.tick(), 100);
    }

    private tick() {
        const now = Date.now();
        const elapsed = now - this.cycleStartTime;
        
        // Reset cycle if over period
        if (elapsed >= this.PERIOD_MS) {
            this.cycleStartTime = now;
            // Rising Edge (Wrap around)
            this.setClockHigh();
            return;
        }

        // Halfway point: Falling Edge
        const halfCycle = this.PERIOD_MS / 2;
        
        if (elapsed < halfCycle && this.clockState === 'LOW') {
            // Should be HIGH but is LOW (Correction or Startup)
            this.setClockHigh();
        } else if (elapsed >= halfCycle && this.clockState === 'HIGH') {
            // Falling Edge
            this.setClockLow();
        }
    }

    private setClockHigh() {
        if (this.clockState === 'HIGH') return;
        this.clockState = 'HIGH';
        console.log("[Distributor] ↗️ RISING EDGE. Latching Inbox...");
        
        // LATCH OPERATION: Move inbox to processing latch
        this.latch = [...this.inbox];
        this.inbox = []; 
        this.persistInbox();
        
        // In "High" state, we hold the data (Simulating "Processing/Reasoning" time)
    }

    private setClockLow() {
        if (this.clockState === 'LOW') return;
        this.clockState = 'LOW';
        console.log("[Distributor] ↘️ FALLING EDGE. Transmitting Batch...");
        
        // TRANSMIT OPERATION: Fire the latched requests
        if (this.latch.length > 0) {
            this.executeBatch(this.latch);
            this.latch = []; // Clear latch after transmission
        }
    }

    // --- EXECUTION ---

    private async executeBatch(batch: RequestEnvelope[]) {
        const config = RoutingService.getQuotaConfig();
        const isSim = config.simulationMode;

        console.log(`[Distributor] Transmitting batch of ${batch.length} items. Mode: ${isSim ? 'SIMULATION' : 'LIVE'}`);

        const postProcessBuffer: { expertiseNodes: any[], vectorItems: any[] } = {
            expertiseNodes: [],
            vectorItems: []
        };

        if (isSim) {
            for (const env of batch) {
                try {
                    const result = await this.resolveRequest(env, isSim);
                    await this.handleResult(env, result, postProcessBuffer);
                } catch (e) {
                    if (env.handled) continue;
                    env.reject(e);
                }
            }
            await this.flushPostProcessBuffer(postProcessBuffer);
            return;
        }

        // LIVE MODE: Send in chunks to prevent HTTP timeouts
        const NETWORK_CHUNK_SIZE = 20;
        for (let i = 0; i < batch.length; i += NETWORK_CHUNK_SIZE) {
            const chunk = batch.slice(i, i + NETWORK_CHUNK_SIZE);
            console.log(`[Distributor] Transmitting chunk ${i / NETWORK_CHUNK_SIZE + 1} of ${Math.ceil(batch.length / NETWORK_CHUNK_SIZE)} (${chunk.length} items)`);
            
            try {
                const response = await fetch('/api/process/batch', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        envelopes: chunk.map(env => ({
                            id: env.id,
                            type: env.type,
                            payload: env.payload,
                            config: env.config
                        }))
                    })
                });

                if (!response.ok) {
                     if (response.status === 404) {
                         throw new Error(`Server endpoint not found (404). Is the Express server running?`);
                     }
                     throw new Error(`HTTP ${response.status}`);
                }
                
                const json = await response.json();
                if (json.status === 'SUCCESS') {
                    for (const resItem of json.results) {
                        const env = chunk.find(e => e.id === resItem.id);
                        if (env && !env.handled) {
                            const decision = resItem.decision;
                            let finalResult;
                            if (decision.status === 'WAIT') finalResult = decision;
                            else if (decision.status === 'SUCCESS') finalResult = decision.result;
                            else if (decision.status === 'EXHAUSTED_DELEGATE') finalResult = decision;
                            else {
                                env.reject(new Error(`Server Fail: ${decision.reason || 'Unknown error'}`));
                                continue;
                            }
                            await this.handleResult(env, finalResult, postProcessBuffer);
                        }
                    }
                } else {
                    throw new Error(`Batch processing failed: ${json.error || 'Unknown'}`);
                }
            } catch (e: any) {
                console.error("[Distributor] Live Batch Execution Failed:", e);
                
                if (e.message.includes('Failed to fetch') || e.name === 'TypeError') {
                     console.warn(`[Distributor] Network Error detected. Re-queuing chunk.`);
                     chunk.forEach(env => {
                         if (!env.handled) {
                            this.inbox.push(env);
                         }
                     });
                     this.persistInbox();
                } else {
                    chunk.forEach(env => {
                        if (!env.handled) env.reject(e);
                    });
                }
            }
        }

        // Now flush the collected post-process actions in batch
        await this.flushPostProcessBuffer(postProcessBuffer);
    }

    private async flushPostProcessBuffer(buffer: { expertiseNodes: any[], vectorItems: any[] }) {
        if (buffer.expertiseNodes.length === 0 && buffer.vectorItems.length === 0) return;
        
        console.log(`[Distributor] Flushing Post-Process Buffer: ${buffer.expertiseNodes.length} skills, ${buffer.vectorItems.length} vectors`);

        const promises: Promise<Response>[] = [];

        if (buffer.expertiseNodes.length > 0) {
            promises.push(fetch('/api/expertise/batch_append', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nodes: buffer.expertiseNodes })
            }));
        }

        if (buffer.vectorItems.length > 0) {
            promises.push(fetch('/api/vector/batch_upsert', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ items: buffer.vectorItems })
            }));
        }

        try {
            await Promise.all(promises);
            console.log("[Distributor] Post-process batching complete.");
        } catch (e) {
            console.error("[Distributor] Post-process batching failed:", e);
        }
    }

    private async handleResult(env: RequestEnvelope, result: any, buffer?: any) {
        if (env.handled) return;

        // BACKPRESSURE HANDLING
        if (result && typeof result === 'object' && result.status === 'WAIT') {
             const reason = result.reason || 'Unknown';
             const isDaily = reason.includes('DAILY_LIMIT');
             console.warn(`[Distributor] 🛑 Backpressure: ${env.id} -> ${reason}. ${isDaily ? 'Persisting in Queue (Long Wait Strategy).' : 'Re-queuing for next cycle.'}`);
             this.inbox.push(env); // Retry on next clock cycle
             this.persistInbox();
             return;
        }
        
        // EXHAUSTED_DELEGATE HANDLING
        if (result && typeof result === 'object' && result.status === 'EXHAUSTED_DELEGATE') {
             console.warn(`[Distributor] ⚠️ Quota Exhausted: ${env.id}. Delegating to UI and re-queuing.`);
             this.inbox.push(env); // Retry on next clock cycle
             this.persistInbox();
             // Dispatch event to UI
             window.dispatchEvent(new CustomEvent('AI_TASK_DELEGATED', { 
                 detail: { id: env.id, prompt: result.result?.prompt || env.payload } 
             }));
             return;
        }

        // If we get here, it succeeded.
        window.dispatchEvent(new CustomEvent('AI_TASK_RECOVERED', { detail: { id: env.id } }));
        
        // --- POST-PROCESS RECOVERY LOGIC ---
        // If the page reloaded, the UI's await is lost. We execute post-processing here.
        if (env.config?.postProcess) {
             await this.executePostProcess(env.config.postProcess, result, buffer).catch(e => {
                 console.error(`[Distributor] Post-process failed for ${env.id}:`, e);
             });
        }

        // Return the expected decision-like envelope back to the caller
        env.resolve(result);
        env.handled = true;
    }

    private async executePostProcess(postProcess: any, result: any, buffer?: any) {
        if (postProcess.action === 'PROCESS_TRIAGE') {
            let triageData = result;
            if (result && result.text) {
                try { triageData = JSON.parse(result.text); } catch (e) {}
            } else if (typeof result === 'string') {
                try { triageData = JSON.parse(result); } catch (e) {}
            }

            const nodes = Array.isArray(triageData) ? triageData : (triageData ? [triageData] : []);
            
            for (const skillNode of nodes) {
                if (!skillNode || !skillNode.id) continue;

                const textToEmbed = `Type: ${skillNode.type || 'skill'}\nLabel: ${skillNode.label}\nAliases: ${(skillNode.aliases || []).join(', ')}\nDescription: ${skillNode.description}\nTags: ${(skillNode.tags || []).join(', ')}\nEvidence: ${skillNode.evidenceSnippet}\nAttributes: ${JSON.stringify(skillNode.attributes || {})}\nPersona: ${JSON.stringify(skillNode.persona || {})}`;

                const enrichedNode = {
                    ...skillNode,
                    sourceFile: postProcess.sourceName,
                    sourceType: postProcess.sourceType,
                    contentHash: postProcess.contentHash,
                    chunkMetadata: postProcess.chunkMetadata
                };

                const stableId = `${skillNode.id}_${postProcess.contentHash || 'legacy'}`;

                // Dispatch the embedding task with its own postProcess instructions
                this.dispatch('EMBEDDING', textToEmbed, {
                    postProcess: {
                        action: 'UPSERT_VECTOR',
                        enrichedNode,
                        vectorData: {
                            id: stableId,
                            text: textToEmbed,
                            metadata: {
                                source: 'expertise',
                                skillId: skillNode.id,
                                type: skillNode.type,
                                label: skillNode.label,
                                contentHash: postProcess.contentHash,
                                attributes: skillNode.attributes,
                                persona: skillNode.persona,
                                aliases: skillNode.aliases,
                                tags: skillNode.tags,
                                description: skillNode.description,
                                evidenceSnippet: skillNode.evidenceSnippet,
                                rawText: postProcess.rawText,
                                sourceType: postProcess.sourceType,
                                ...(postProcess.chunkMetadata || {})
                            }
                        }
                    }
                }, 'NORMAL');
            }
        } else if (postProcess.action === 'UPSERT_VECTOR') {
            if (buffer) {
                if (postProcess.enrichedNode) {
                    buffer.expertiseNodes.push(postProcess.enrichedNode);
                }
                buffer.vectorItems.push({
                    ...postProcess.vectorData,
                    embedding: result
                });
            } else {
                // Fallback for non-buffered calls
                if (postProcess.enrichedNode) {
                    await fetch('/api/expertise/append', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(postProcess.enrichedNode)
                    });
                }

                // 2. Upsert to Vector DB
                await fetch('/api/vector/upsert', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        ...postProcess.vectorData,
                        embedding: result
                    })
                });
            }
        }
    }

    private async resolveRequest(env: RequestEnvelope, isSim: boolean): Promise<any> {
        // 1. SIMULATION MODE
        if (isSim) {
             const jitter = Math.floor(Math.random() * 500);
             await new Promise(r => setTimeout(r, jitter)); // Network jitter

             // Route C Logic (Copilot)
             if (env.type === 'CODE' || env.type === 'RESURRECT_PROJECT') {
                 return {
                    text: JSON.stringify(MOCK_RESURRECTION),
                    meta: { scannedRepos: ['sim-repo-a', 'sim-repo-b'] }
                 };
             }

             // Route A/B Logic (Gemini)
             const prompt = typeof env.payload === 'string' ? env.payload : "";
             
             if (prompt.includes('OPTIMIZE_STRATEGY')) return MOCK_OPTIMIZED_RESULT;

             if (env.type === 'TRIAGE') {
                 return {
                     text: JSON.stringify({
                         skillId: "mock-skill-123",
                         title: "Mock Skill",
                         context: "This is a mocked skill for simulation.",
                         codeSnippet: "console.log('mock');",
                         impact: "High impact mock.",
                         persona: {
                             writingStyle: "Direct and technical.",
                             trajectory: "Mid-level developer.",
                             goals: "To build robust systems.",
                             quirks: "Uses a lot of console.logs."
                         }
                     })
                 };
             }
             
             if (env.type === 'QUICK_ANALYSIS') return MOCK_JOB_ANALYSIS;
             
             if (env.type === 'DEEP_REASONING') {
                if (env.config?.responseSchema?.properties?.strategy) return MOCK_SPIN_RESULT;
                
                return {
                    status: "APPROVED",
                    strategicAdvice: "SIMULATION: Proceed with the 'Lazarus' project.",
                    validationFlags: ["SIMULATION_MODE_ACTIVE"]
                };
             }
             
             return { text: `[MOCK] Acknowledged ${env.type}` };
        }

        // 2. LIVE MODE (Server Relay)
        try {
            const response = await fetch('/api/process', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: env.id,
                    type: env.type,
                    payload: env.payload,
                    config: env.config
                })
            });

            if (!response.ok) {
                 // Differentiate between 404 (Server not found) and 500/400 (App logic error)
                 if (response.status === 404) {
                     throw new Error(`Server endpoint not found (404). Is the Express server running?`);
                 }
                 throw new Error(`HTTP ${response.status}`);
            }
            
            const json = await response.json();
            
            // Pass the raw result back (including WAIT status) so executeBatch can handle it
            if (json.status === 'WAIT') return json;
            if (json.status === 'SUCCESS') return json.result;
            if (json.status === 'EXHAUSTED_DELEGATE') return json;
            
            throw new Error(`Server Fail: ${json.reason || 'Unknown error'}`);
            
        } catch (e: any) {
            console.error("[Distributor] Live Execution Failed:", e);
            
            // Check if it's a network error (e.g. server down or internet lost)
            if (e.message.includes('Failed to fetch') || e.name === 'TypeError') {
                 console.warn(`[Distributor] Network Error detected. Re-queuing task ${env.id}.`);
                 return { status: 'WAIT', reason: 'NETWORK_ERROR' };
            }
            
            throw e; 
        }
    }

    public resolveManual(id: string, manualResult: any) {
        let env: RequestEnvelope | undefined;
        
        const inboxIndex = this.inbox.findIndex(e => e.id === id);
        if (inboxIndex !== -1) {
            env = this.inbox[inboxIndex];
            this.inbox.splice(inboxIndex, 1);
            this.persistInbox();
        } else {
            const latchIndex = this.latch.findIndex(e => e.id === id);
            if (latchIndex !== -1) {
                env = this.latch[latchIndex];
                this.latch.splice(latchIndex, 1);
            }
        }

        if (env) {
            env.handled = true;
            env.resolve(manualResult);
            console.log(`[Distributor] 👨‍💻 Manually resolved task: ${id}`);
            window.dispatchEvent(new CustomEvent('AI_TASK_RECOVERED', { detail: { id: env.id } }));
        } else {
            console.warn(`[Distributor] Could not find task ${id} for manual resolution.`);
        }
    }

    public rejectManual(id: string, reason: string = 'Cancelled by user') {
        let env: RequestEnvelope | undefined;
        
        const inboxIndex = this.inbox.findIndex(e => e.id === id);
        if (inboxIndex !== -1) {
            env = this.inbox[inboxIndex];
            this.inbox.splice(inboxIndex, 1);
            this.persistInbox();
        } else {
            const latchIndex = this.latch.findIndex(e => e.id === id);
            if (latchIndex !== -1) {
                env = this.latch[latchIndex];
                this.latch.splice(latchIndex, 1);
            }
        }

        if (env) {
            env.handled = true;
            env.reject(new Error(reason));
            console.log(`[Distributor] 👨‍💻 Manually rejected task: ${id}`);
            window.dispatchEvent(new CustomEvent('AI_TASK_RECOVERED', { detail: { id: env.id } }));
        } else {
            console.warn(`[Distributor] Could not find task ${id} for manual rejection.`);
        }
    }

    public rejectAllManual(reason: string = 'Cancelled by user') {
        const tasksToReject = [...this.inbox, ...this.latch];
        this.inbox = [];
        this.latch = [];
        this.persistInbox();
        tasksToReject.forEach(env => {
            env.handled = true;
            env.reject(new Error(reason));
            window.dispatchEvent(new CustomEvent('AI_TASK_RECOVERED', { detail: { id: env.id } }));
        });
        console.log(`[Distributor] 👨‍💻 Manually rejected all ${tasksToReject.length} tasks.`);
    }
}
