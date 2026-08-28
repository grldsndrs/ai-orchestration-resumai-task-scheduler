import { RoutingService } from './RoutingService';
import { BaseDistributor, RequestEnvelope, ClockState } from './BaseDistributor';
import { DigitalCircuitClock } from '../engine/DigitalCircuitClock';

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
        theme: "The Architect of Modernization",
        keywords: ["Refactoring", "Scalability"],
        tone: "Professional",
        painPoints: ["Legacy tech debt"]
    },
    trajectory: {
        narrative: "Pivoting from 'Feature Builder' to 'System Stabilizer'.",
        evidencePoints: ["Reduced build times by 40%", "Migrated 50k LOC to Strict Mode"],
        momentum: "ACCELERATING"
    },
    emailStructure: {
        subject: "Senior Engineer Role - Solving your React Debt",
        salutation: "Hi Team,",
        openingHook: "Most engineers run from legacy code; I run toward it.",
        narrativeBridge: "Recently, I resurrected a dormant project ('Phoenix Core'), modernizing it from React 16 to 19.",
        valueProposition: "I can help clear your React technical debt, just as I did with Phoenix Core.",
        differentiation: "I focus relentlessly on system stabilization rather than just feature bloat.",
        closingAsk: "I'd love 15 minutes to discuss this.",
        signoff: "Best, Candidate"
    },
    oneNoteDrafts: [
        { title: "The Modernizer", content: "Draft content for the modernizer persona.", tags: ["modernization", "refactoring"] }
    ],
    copilotBrief: {
        prompt: "Draft an email to the recruiter highlighting my experience resurrecting legacy React applications.",
        forwardingPrompt: "Draft a quick note to my colleague asking them to review this strategy.",
        keyFacts: ["Reduced build times by 40%", "Migrated 50k LOC to Strict Mode", "Pivoting to System Stabilizer"],
        suggestedDrafts: [
            { title: "Direct Application", content: "I am writing to express my interest in the Senior Engineer role." },
            { title: "Inquiry about Tech Stack", content: "I saw the Senior Engineer role and was curious about the codebase." }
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



export default class Distributor extends BaseDistributor {
    private static instance: Distributor;
    
    // --- STORAGE ---
    // The Paused Queue holds requests that are locked for human API handling
    private isHumanApiLocked: boolean = false;
    
    // --- CLOCK GEN ---
    private readonly PERIOD_MS = 30000;
    private digitalClock: DigitalCircuitClock | null = null;
    
    // Lineage Tracking
    private conversationId: string = '';

    private constructor() {
        super();
        this.hydrateInbox();
        this.hydrateConversationId();
        this.startSystemClock();
    }
    
    private hydrateConversationId() {
        try {
            // First, prioritize Outlook native conversationId if running in Taskpane Context
            if (typeof (window as any).Office !== 'undefined' && 
                (window as any).Office.context && 
                (window as any).Office.context.mailbox && 
                (window as any).Office.context.mailbox.item &&
                (window as any).Office.context.mailbox.item.conversationId) {
                
                this.conversationId = (window as any).Office.context.mailbox.item.conversationId;
                return;
            }

            const storedId = localStorage.getItem('msa_distributor_conversation_id');
            if (storedId) {
                this.conversationId = storedId;
            } else {
                this.conversationId = Math.random().toString(36).substring(2, 15) + '-' + Date.now();
                localStorage.setItem('msa_distributor_conversation_id', this.conversationId);
            }
        } catch (e) {
            console.error("[Distributor] Failed to hydrate conversationId", e);
            this.conversationId = Math.random().toString(36).substring(2, 15);
        }
    }
    
    public getConversationId(): string {
        return this.conversationId;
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
            const configObj = config || {};
            
            // Add conversational lineage to tasks
            if (action === 'EMBEDDING' || action === 'TRIAGE') {
                if (!configObj.conversationId) {
                    configObj.conversationId = this.conversationId;
                }
                // Inject deeper into postProcess metadata for vectors/triage
                if (configObj.postProcess) {
                    if (configObj.postProcess.vectorData && configObj.postProcess.vectorData.metadata) {
                        configObj.postProcess.vectorData.metadata.conversationId = this.conversationId;
                    }
                    if (action === 'TRIAGE') {
                        configObj.conversationId = this.conversationId;
                    }
                }
            }

            const envelope: RequestEnvelope = {
                id: Math.random().toString(36).substr(2, 9),
                type: action,
                payload: prompt,
                config: configObj,
                priority,
                resolve,
                reject,
                timestamp: Date.now()
            };
            this.inbox.push(envelope);
            this.persistInbox();
            console.log(`[Distributor] Ingested ${action}. Inbox Size: ${this.inbox.length}`);
        });
    }

    // Added reset method for tests
    public reset() {
        this.inbox = [];
        this.latch = [];
        this.pausedQueue = [];
        this.clockState = 'LOW';
        this.cycleStartTime = Date.now();
        this.persistInbox();
        console.log("[Distributor] System Reset.");
    }
    
    public setHumanApiLock(isLocked: boolean) {
        this.isHumanApiLocked = isLocked;
        if (!isLocked && this.pausedQueue.length > 0) {
            // Unpause tasks by pushing them back to the inbox
            this.inbox.push(...this.pausedQueue);
            this.pausedQueue = [];
            this.persistInbox();
        }
    }

    public forceFlush(route?: string) {
        console.log(`[Distributor] 🚨 EMERGENCY FLUSH: Moving inbox to latch without execution${route ? ` (Target: ${route})` : ''}`);
        const now = Date.now();
        const minWait = 10000;
        const readyTasks: RequestEnvelope[] = [];
        const remainingInbox: RequestEnvelope[] = [];

        for (const task of this.inbox) {
            if (task.requeuedAt && (now - task.requeuedAt < minWait)) {
                console.log(`[Distributor] ⏳ Task ${task.id} requeued ${now - task.requeuedAt}ms ago (< ${minWait}ms). Holding in inbox despite flush.`);
                remainingInbox.push(task);
            } else {
                readyTasks.push(task);
            }
        }

        if (readyTasks.length > 0) {
            this.latch = [...this.latch, ...readyTasks];
            this.inbox = remainingInbox;
            this.persistInbox();
            this.onQueueModified();
            // Sequential register constraint: forceFlush only loads data from inbox into latch (D -> Q).
            // Execution MUST strictly wait for clock cycle (T_Fall). No executeBatch() call here!
        }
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
    public synchronizeClock() {
        this.startSystemClock();
    }

    private startSystemClock() {
        if (this.digitalClock) return;

        const epoch = Date.now();
        // Write master epoch to backend
        fetch('/api/distributor/tick', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'ACTIVE', masterEpoch: epoch })
        }).catch(e => console.error('[Distributor] Failed to sync epoch with backend:', e));

        this.digitalClock = new DigitalCircuitClock({
            frequencyHz: 1 / 30, // 30 second period
            dutyCycle: 0.5,
            phaseOffset: 0,
            onRisingEdge: (ptr, state) => this.setClockHigh(),
            onFallingEdge: (ptr, state) => this.setClockLow()
        });

        this.digitalClock.start();
    }

    private setClockHigh() {
        this.clockState = 'HIGH';
        
        // Uptick: sync state with backend
        fetch('/api/distributor/tick', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'ACTIVE', queueLength: this.inbox.length, clockState: 'HIGH', pointer: this.digitalClock?.pointer })
        }).catch(e => console.error('[Distributor] Failed to sync uptick with backend:', e));

        // Phase 1: The Rising Edge (T_Rise) — Latching Phase
        this.stepTRise();
        this.persistInbox();

        // Phase 2: The High State (T_High) — Isolation / Setup Phase
        this.stepTHigh();
    }

    private async setClockLow() {
        this.clockState = 'LOW';
        
        // Phase 3: The Falling Edge (T_Fall) — Execution Phase
        await this.stepTFall();
        this.persistInbox();

        // Phase 4: The Low State (T_Low) — Feedback / Cooldown Phase
        this.stepTLow();
    }
    // --- EXECUTION ---

    protected async executeBatch(batch: RequestEnvelope[]): Promise<void> {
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

        // LIVE MODE: Serialize via 1:1 endpoint to respect rate limits natively
        for (let i = 0; i < batch.length; i++) {
            const env = batch[i];
            console.log(`[Distributor] Transmitting item ${i + 1} of ${batch.length} (ID: ${env.id})`);
            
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
                     if (response.status === 404) {
                         throw new Error(`Server endpoint not found (404). Is the Express server running?`);
                     }
                     throw new Error(`HTTP ${response.status}`);
                }
                
                const json = await response.json();
                if (json.status === 'SUCCESS' || json.status === 'WAIT' || json.status === 'EXHAUSTED_DELEGATE' || json.decision) {
                    if (!env.handled) {
                        const decision = json.decision || json; // Depending on how /api/process returns
                        let finalResult;
                        if (decision.status === 'WAIT') finalResult = decision;
                        else if (decision.status === 'SUCCESS') finalResult = decision.result || decision;
                        else if (decision.status === 'EXHAUSTED_DELEGATE') finalResult = decision;
                        else {
                            env.reject(new Error(`Server Fail: ${decision.reason || 'Unknown error'}`));
                            continue;
                        }
                        await this.handleResult(env, finalResult, postProcessBuffer);
                    }
                } else {
                    throw new Error(`Processing failed: ${json.error || 'Unknown'}`);
                }
            } catch (e: any) {
                console.error("[Distributor] Live Item Execution Failed:", e);
                const isTransient = e.message && (
                    e.message.includes('ERR_ALL_COORDINATES_COOLING') ||
                    e.message.includes('ERR_QUOTA_EXHAUSTED') ||
                    e.message.includes('HTTP 5') || 
                    e.message.includes('fetch failed') || 
                    e.message.includes('Failed to fetch') || 
                    e.message.includes('network') ||
                    e.message.includes('timeout') ||
                    e.message.includes('ECONNREFUSED')
                );
                if (!env.handled) {
                    if (isTransient) {
                        const isCooling = e.message && (e.message.includes('ERR_ALL_COORDINATES_COOLING') || e.message.includes('ERR_QUOTA_EXHAUSTED'));
                        console.warn(`[Distributor] Transient failure detected for task ${env.id}. ${isCooling ? 'Waiting for API quota to reset...' : 'Simulating WAIT to requeue.'}`);
                        env.requeuedAt = Date.now();
                        this.inbox.push(env);
                        this.onQueueModified();
                        if (isCooling) {
                            this.onTaskDelegated(env, "Waiting for API quota to reset...");
                        }
                    } else {
                        env.reject(e);
                    }
                }
            }
        }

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

        // If it succeeded, we do post-processing before calling the base class handle
        if (result && typeof result === 'object' && (result.status === 'WAIT' || result.status === 'EXHAUSTED_DELEGATE')) {
            // Let the base class handle backpressure
        } else {
            // --- POST-PROCESS RECOVERY LOGIC ---
            if (env.config?.postProcess) {
                 await this.executePostProcess(env.config.postProcess, result, buffer).catch(e => {
                     console.error(`[Distributor] Post-process failed for ${env.id}:`, e);
                 });
            }
        }
        
        // Delegate status handling and resolution to base class
        super.handleTaskResult(env, result, this.isHumanApiLocked);
    }

    private async executePostProcess(postProcess: any, result: any, buffer?: any) {
        if (postProcess.action === 'PROCESS_TRIAGE') {
            let triageData = result;
            if (result && result.text) {
                try { triageData = JSON.parse(result.text); } catch (e) { console.warn("[Distributor] Failed to parse triage JSON:", e); }
            } else if (typeof result === 'string') {
                try { triageData = JSON.parse(result); } catch (e) { console.warn("[Distributor] Failed to parse triage JSON:", e); }
            }

            const rawNodes = Array.isArray(triageData) ? triageData : (triageData?.results ? triageData.results : (triageData ? [triageData] : []));
            const nodes = Array.isArray(rawNodes) ? rawNodes : [];
            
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
             const prompt = typeof env.payload === 'string' ? env.payload : (env.payload?.highFidelity || env.payload?.text || JSON.stringify(env.payload) || "");
             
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
             
             if (env.type === 'QUICK_ANALYSIS') {
                 if (prompt.includes('CHAT TRANSCRIPT:')) {
                     if (prompt.includes('USER DIRECTIVES:')) {
                         return {
                             strategy: "Respond concisely, addressing the queries directly.",
                             drafts: [
                                 { name: "Direct", content: "Yes, I can help with that. Let's sync tomorrow.", rationale: "Simple and direct." },
                                 { name: "Detailed", content: "I've looked into the issue. The main problem seems to be X. I can fix it by doing Y. Let me know if that works.", rationale: "Provides technical context." }
                             ],
                             copilotBrief: { prompt: "Draft a reply agreeing to help and suggesting a sync tomorrow." }
                         };
                     }
                     return {
                         topics: ["Project Timeline", "Current Blockers"],
                         questions: ["When can you have this done?", "Do you need help?"],
                         writingStyle: "Casual and direct",
                         skillLevel: "Manager",
                         glossary: [
                             { term: "Blocker", laymanDefinition: "Something preventing progress", analogy: "A traffic jam on the highway" }
                         ],
                         tone: "Urgent",
                         summary: "The manager is asking about project status and blockers."
                     };
                 }
                 if (prompt.includes('TARGET PROFILE:') || prompt.includes('TARGET DATA:')) {
                     return {
                         targetGoals: ["Expand network", "Find talent"],
                         connections: ["We both worked in logistics"],
                         painPoints: ["Needs experienced devs"],
                         writingStyle: "Professional",
                         skillLevel: "Executive",
                         summary: "An executive looking to network."
                     };
                 }
                 return MOCK_JOB_ANALYSIS;
             }
             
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

    protected onQueueModified(): void {
        this.persistInbox();
    }

    protected onTaskDelegated(env: RequestEnvelope, prompt: any): void {
        window.dispatchEvent(new CustomEvent('AI_TASK_DELEGATED', { 
            detail: { id: env.id, prompt: prompt } 
        }));
    }

    protected onTaskRecovered(id: string): void {
        window.dispatchEvent(new CustomEvent('AI_TASK_RECOVERED', { detail: { id } }));
    }
}
