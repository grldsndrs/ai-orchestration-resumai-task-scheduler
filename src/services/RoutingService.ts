
import { 
    QuotaConfig, 
    AgentRuntimeConfig, 
    SimulationConfig, 
    TaskItem, 
    OutlookItem, 
    SpinResult, 
    JobMarketAnalysis, 
    ResurrectionResult,
    OneNotePage,
    BusBar
} from '../engine/types';
import { buildAdoDecompositionPrompt, buildSystemContextPrompt, ROUTING_SYSTEM_INSTRUCTIONS, FORMAT_CAPABILITIES_PROMPT } from '../prompts';
import { AGENT_ALIASES_CONFIG } from '../engine/constants';
import { AIFeatureMan } from './AIFeatureMan';
import Distributor from './Distributor';

export class RoutingService {
    private static STORAGE_KEY_PREFIX = 'msa_';
    
    // --- CONFIGURATION STATE (POLICY ONLY) ---
    private static quotaConfig: QuotaConfig = {
        simulationMode: false,
        dailyLimit: 50,
        dailyUsage: 0,
        minuteLimit: 10,
        minuteUsage: 0,
        allowLiveAgent: true,
        policies: {
            ROUTE_A: { frequency: 'EVERY_4_HOURS', batchSize: 5 },
            ROUTE_B: { frequency: 'HOURLY', batchSize: 10 },
            ROUTE_C: { frequency: 'HOURLY', batchSize: 10 },
            ROUTE_D: { frequency: 'HOURLY', batchSize: 50 }
        }
    };

    private static agentConfig: AgentRuntimeConfig = {
        enabled: false,
        mode: 'MANAGED_PROCESS',
        port: 3000,
        capabilities: {
            fileSystem: false,
            gitOps: false,
            webSearch: false,
            githubMcp: false
        },
        security: {
            allowWrite: false,
            allowedPaths: []
        }
    };

    private static simConfig: SimulationConfig = {
        emailInterval: 1000,
        overrideProbability: 20,
        entropyLevel: 10
    };

    // --- MOCK OUTLOOK STORE ---
    private static outlookItems: OutlookItem[] = [];

    // --- INITIALIZATION ---
    static {
        // Hydrate from local storage if available
        try {
            const storedQuota = localStorage.getItem(this.STORAGE_KEY_PREFIX + 'quota');
            if (storedQuota) {
                const parsed = JSON.parse(storedQuota);
                // Merge schedules/policies to ensure we have defaults if structure changes
                this.quotaConfig = { 
                    ...this.quotaConfig, 
                    ...parsed,
                    policies: { ...this.quotaConfig.policies, ...parsed.policies }
                };
            }

            const storedAgent = localStorage.getItem(this.STORAGE_KEY_PREFIX + 'agent');
            if (storedAgent) this.agentConfig = { ...this.agentConfig, ...JSON.parse(storedAgent) };
            
            const storedSim = localStorage.getItem(this.STORAGE_KEY_PREFIX + 'sim');
            if (storedSim) this.simConfig = { ...this.simConfig, ...JSON.parse(storedSim) };

            const storedItems = localStorage.getItem(this.STORAGE_KEY_PREFIX + 'outlook_items');
            if (storedItems) {
                const parsed = JSON.parse(storedItems);
                this.outlookItems = Array.isArray(parsed) ? parsed : [];
            }
        } catch (e) {
            console.error("Failed to hydrate RoutingService", e);
        }
    }

    private static persist() {
        localStorage.setItem(this.STORAGE_KEY_PREFIX + 'quota', JSON.stringify(this.quotaConfig));
        localStorage.setItem(this.STORAGE_KEY_PREFIX + 'agent', JSON.stringify(this.agentConfig));
        localStorage.setItem(this.STORAGE_KEY_PREFIX + 'sim', JSON.stringify(this.simConfig));
        localStorage.setItem(this.STORAGE_KEY_PREFIX + 'outlook_items', JSON.stringify(this.outlookItems));
    }

    // --- PUBLIC API ---

    public static getQuotaConfig() { return this.quotaConfig; }
    public static updateQuotaConfig(cfg: QuotaConfig) { 
        this.quotaConfig = cfg; 
        this.persist(); 
    }

    public static getAgentConfig() { return this.agentConfig; }
    public static updateAgentConfig(cfg: AgentRuntimeConfig) { 
        this.agentConfig = cfg; 
        this.persist(); 
    }

    public static getSimConfig() { return this.simConfig; }
    public static updateSimConfig(cfg: SimulationConfig) { 
        this.simConfig = cfg; 
        this.persist(); 
    }

    public static async fetchOutlookItems(): Promise<OutlookItem[]> {
        try {
            const token = localStorage.getItem(this.STORAGE_KEY_PREFIX + 'microsoft_token');
            if (token) {
                const response = await fetch('https://graph.microsoft.com/v1.0/me/messages?$top=20&$select=id,subject,bodyPreview,categories,lastModifiedDateTime', {
                    headers: { 'Authorization': `Bearer ${token}`,
'Prefer': 'IdType="ImmutableId"' }
                });
                if (response.ok) {
                    const data = await response.json();
                    const liveItems = data.value.map((msg: any) => ({
                        id: msg.id,
                        entryID: msg.id,
                        type: 'PostItem',
                        subject: msg.subject,
                        body: msg.bodyPreview,
                        categories: msg.categories || [],
                        lastModificationTime: msg.lastModifiedDateTime
                    }));
                    
                    // Merge live items with local Nexus items (tasks, custom items)
                    const localNexusItems = this.outlookItems.filter(i => i.type.startsWith('IPM.Post.Nexus') || i.type === 'TaskItem' || i.type === 'OneNotePage');
                    return [...liveItems, ...localNexusItems];
                } else {
                    throw new Error(`Graph API returned ${response.status}`);
                }
            }
        } catch (e) {
            console.warn("[RoutingService] Failed to fetch live Outlook items, falling back to local store", e);
        }
        return [...this.outlookItems];
    }

    // --- LIVE DATA INGESTION (EXPLICIT PROMPT) ---
    public static async getCurrentEmailBody(): Promise<string> {
        return new Promise((resolve, reject) => {
            // Check if running in Office context
            // @ts-ignore
            if (typeof Office !== 'undefined' && Office.context && Office.context.mailbox && Office.context.mailbox.item) {
                // @ts-ignore
                const item = Office.context.mailbox.item;
                item.body.getAsync("text", (result: any) => {
                    if (result.status === "succeeded") {
                        resolve(result.value);
                    } else {
                        reject(new Error(`Failed to retrieve email body: ${result.error.message}`));
                    }
                });
            } else {
                reject(new Error("Office.js context not available. Are you running in Simulation Mode?"));
            }
        });
    }
    
    public static async getPendingTasks(): Promise<TaskItem[]> {
        try {
            const token = localStorage.getItem(this.STORAGE_KEY_PREFIX + 'microsoft_token');
            if (token) {
                const response = await fetch('/api/tasks/pending', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ accessToken: token })
                });
                if (response.ok) {
                    const data = await response.json();
                    if (data.status === 'SUCCESS') {
                        // Map To Do tasks to TaskItem format
                        return data.data.map((task: any) => {
                            let conversationId = undefined;
                            if (task.extensions && task.extensions.length > 0) {
                                const lineageExt = task.extensions.find((e: any) => e.extensionName === 'com.nexus.lineage' || e.id === 'com.nexus.lineage');
                                if (lineageExt && lineageExt.conversationId) {
                                    conversationId = lineageExt.conversationId;
                                }
                            }
                            return {
                                id: task.id,
                                entryID: task.id,
                                type: 'TaskItem',
                                subject: task.title,
                                body: task.body?.content || '',
                                categories: task.categories || [],
                                status: task.status === 'completed' ? 'Complete' : 'NotStarted',
                                lastModificationTime: task.lastModifiedDateTime,
                                conversationId: conversationId
                            };
                        });
                    }
                } else {
                    console.warn(`[RoutingService] /api/tasks/pending returned ${response.status}`);
                }
            }
        } catch (e) {
            console.warn("[RoutingService] Failed to fetch live pending tasks, falling back to local store", e);
        }
        return this.outlookItems.filter(i => i.type === 'TaskItem' && (i as TaskItem).status !== 'Complete') as TaskItem[];
    }

    public static async saveGeneratedArtifact(subject: string, body: string, type: any, extra: any = {}): Promise<void> {
        const newItem: any = {
            id: Math.random().toString(36).substring(2, 9),
            entryID: Math.random().toString(36).substring(2, 15),
            subject,
            body,
            type,
            categories: [],
            lastModificationTime: new Date().toISOString(),
            ...extra
        };
        this.outlookItems.push(newItem);
        this.persist();
    }

    // --- NEXUS NATIVE FORMS (THE FORGE) ---
    public static async createNexusItem(
        type: 'IPM.Post.Nexus.JAS' | 'IPM.Post.Nexus.Lazarus' | 'IPM.Post.Nexus.RAG',
        subject: string,
        body: string,
        extendedProperties: any = {}
    ): Promise<string> {
        const id = Math.random().toString(36).substring(2, 9);
        const newItem: any = {
            id,
            entryID: Math.random().toString(36).substring(2, 15),
            subject,
            body,
            type,
            categories: ['Nexus'],
            lastModificationTime: new Date().toISOString(),
            extendedProperties
        };
        this.outlookItems.push(newItem);
        this.persist();
        return id;
    }

    public static async updateNexusItemExtendedProperties(id: string, newProps: any): Promise<void> {
        const item = this.outlookItems.find(i => i.id === id);
        if (item) {
            item.extendedProperties = { ...(item.extendedProperties || {}), ...newProps };
            item.lastModificationTime = new Date().toISOString();
            this.persist();
        }
    }

    public static async getNexusItems(type?: 'IPM.Post.Nexus.JAS' | 'IPM.Post.Nexus.Lazarus' | 'IPM.Post.Nexus.RAG'): Promise<any[]> {
        return this.outlookItems.filter(i => type ? i.type === type : i.type.startsWith('IPM.Post.Nexus'));
    }

    public static async getRelevantGoals(): Promise<any[]> {
        // Mock implementation
        return this.outlookItems.filter(i => i.type === 'OneNoteNotebook' || i.type === 'OneNoteSection');
    }

    public static async runAgenticWorkflow(action: string, payload: any): Promise<any> {
        const distributor = Distributor.getInstance();
        
        // PING is a special bypass for health checks
        if (action === 'PING') {
             return "PONG - Integrated Runtime Active";
        }
        
        // Delegate all execution and timing to Distributor
        return await distributor.dispatch(action, payload, {}, 'NORMAL');
    }

    public static async authenticateMicrosoft(): Promise<string> {
        return new Promise((resolve, reject) => {
            const width = 600;
            const height = 700;
            const left = (window.screen.width / 2) - (width / 2);
            const top = (window.screen.height / 2) - (height / 2);
            const authWindow = window.open(
                '', 
                'Microsoft Auth', 
                `width=${width},height=${height},top=${top},left=${left}`
            );

            if (!authWindow) {
                return reject(new Error('Popup blocked. Please allow popups for this site.'));
            }

            // 1. Get Auth URL
            const origin = window.location.origin;
            fetch(`/api/auth/microsoft/url?redirect_uri=${encodeURIComponent(origin + '/api/auth/microsoft/callback')}`)
                .then(res => res.json())
                .then(data => {
                    if (data.error) {
                        authWindow.close();
                        throw new Error(data.error);
                    }
                    
                    // 2. Redirect Popup
                    authWindow.location.href = data.url;

                    // 3. Listen for Message
                    const handleMessage = (event: MessageEvent) => {
                        if (event.data?.type === 'OAUTH_AUTH_SUCCESS' && event.data?.provider === 'microsoft') {
                            window.removeEventListener('message', handleMessage);
                            window.removeEventListener('storage', handleStorage);
                            localStorage.setItem(this.STORAGE_KEY_PREFIX + 'microsoft_token', event.data.token);
                            
                            try {
                                if (typeof Office !== 'undefined' && Office.context && Office.context.roamingSettings) {
                                    Office.context.roamingSettings.set('nexus_microsoft_token', event.data.token);
                                    Office.context.roamingSettings.saveAsync();
                                }
                            } catch (e) { console.warn("[RoutingService] Ignored error:", e); }
                            
                            resolve(event.data.token);
                        }
                    };
                    
                    const handleStorage = (event: StorageEvent) => {
                        if (event.key === 'msa_fallback_token' && event.newValue) {
                            const token = event.newValue;
                            localStorage.removeItem('msa_fallback_token');
                            localStorage.removeItem('msa_auth_status');
                            window.removeEventListener('message', handleMessage);
                            window.removeEventListener('storage', handleStorage);
                            localStorage.setItem(this.STORAGE_KEY_PREFIX + 'microsoft_token', token);
                            
                            try {
                                if (typeof Office !== 'undefined' && Office.context && Office.context.roamingSettings) {
                                    Office.context.roamingSettings.set('nexus_microsoft_token', token);
                                    Office.context.roamingSettings.saveAsync();
                                }
                            } catch (e) { console.warn("[RoutingService] Ignored error:", e); }
                            
                            resolve(token);
                        }
                    };
                    
                    window.addEventListener('message', handleMessage);
                    window.addEventListener('storage', handleStorage);
                })
                .catch(err => {
                    authWindow.close();
                    reject(err);
                });
        });
    }

    public static async syncBatchToOneNote(notebook: string, pages: any[]): Promise<void> {
        let token = localStorage.getItem(this.STORAGE_KEY_PREFIX + 'microsoft_token');
        
        if (!token) {
            try {
                console.log("No Microsoft token found. Initiating auth flow...");
                token = await this.authenticateMicrosoft();
            } catch (e) {
                console.error("Microsoft Auth Failed:", e);
                throw new Error("Authentication failed. Please try again.");
            }
        }

        // Real Sync via Backend Proxy
        const results = await Promise.allSettled(pages.map(async (p) => {
            const response = await fetch('/api/onenote/pages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    accessToken: token,
                    title: p.title,
                    content: p.content // Assumes HTML content
                })
            });
            
            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.error || 'Failed to create page');
            }
            
            return response.json();
        }));

        // Log results and update local mock for UI consistency
        results.forEach((res, idx) => {
            const p = pages[idx];
            if (res.status === 'fulfilled') {
                console.log(`[OneNote] Created page: ${p.title}`);
                // Keep local shadow copy for UI
                this.outlookItems.push({
                    id: Math.random().toString(36).substring(2, 9),
                    entryID: res.value.data.id, // Use real ID from Graph
                    type: 'OneNotePage',
                    subject: p.title,
                    body: p.content,
                    parentNotebook: notebook,
                    lastModificationTime: new Date().toISOString(),
                    categories: ['Synced'],
                    notebookSection: 'General',
                    isUnfinished: false
                } as any);
            } else {
                console.error(`[OneNote] Failed to create page: ${p.title}`, res.reason);
            }
        });
        
        this.persist();
    }

    public static async createAdoHierarchy(hierarchy: any, nexusLinkId?: string): Promise<any> {
        try {
            const response = await fetch('/api/ado/hierarchy', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ hierarchy, nexusLinkId })
            });
            
            if (!response.ok) {
                const err = await response.json();
                const error: any = new Error(err.error || 'Failed to create ADO hierarchy');
                error.rawHierarchy = hierarchy;
                throw error;
            }
            
            const data = await response.json();
            return data.data;
        } catch (e) {
            console.error("[ADO] Hierarchy Creation Failed:", e);
            throw e;
        }
    }

    public static async decomposeGoalToAdo(goalDescription: string): Promise<any> {
        const prompt = buildAdoDecompositionPrompt(goalDescription);
        
        try {
            // Route C is the high-fidelity route (GPT-4o)
            const response = await this.runAgenticWorkflow('C', { highFidelity: prompt });
            
            if (response && response.text) {
                let jsonText = response.text;
                // Strip markdown formatting if present
                jsonText = jsonText.replace(/^```(?:json)?\s*/, '').replace(/\s*```$/, '');
                
                const hierarchy = JSON.parse(jsonText);
                console.log("[ADO] Generated Hierarchy:", hierarchy);
                
                // Push to ADO
                try {
                    const adoResult = await this.createAdoHierarchy(hierarchy);
                    return adoResult;
                } catch (adoErr: any) {
                    adoErr.rawHierarchy = hierarchy;
                    throw adoErr;
                }
            } else {
                console.warn("[RoutingService] Invalid response from AI:", response);
                throw new Error("Failed to generate hierarchy from AI.");
            }
        } catch (e) {
            console.error("[ADO] Goal Decomposition Failed:", e);
            throw e;
        }
    }

    public static async createJobApplicationTask(analysis: JobMarketAnalysis, strategy: SpinResult): Promise<void> {
        await this.saveGeneratedArtifact(
            `Apply: ${strategy.strategy.theme}`, 
            `Strategy:\n${JSON.stringify(strategy, null, 2)}\n\nAnalysis:\n${JSON.stringify(analysis, null, 2)}`, 
            'TaskItem', 
            { status: 'NotStarted', importance: 'High', workflowState: 'GAUNTLET_DRAFTING' }
        );
    }

    public static async createCopilotBriefing(analysis: JobMarketAnalysis, strategy: SpinResult, rezResult: ResurrectionResult | null, orchestratorAdvice: string | null = null): Promise<string> {
        const content = `
# COPILOT BRIEFING
**Role:** ${strategy.strategy.theme}
**Viability:** ${analysis.viabilityScore}%
**Ghost Probability:** ${analysis.ghostAnalysis.score}%

## Strategy
**Narrative:** ${strategy.trajectory.narrative}
**Tone:** ${strategy.strategy.tone}
**Keywords:** ${strategy.strategy.keywords.join(', ')}

## Target Pain Points
${strategy.strategy.painPoints.map(p => `- ${p}`).join('\n')}

${orchestratorAdvice ? `## Strategic Advice\n${orchestratorAdvice}\n` : ''}
## Project Context
${rezResult ? `**Project ID:** \`${rezResult.projectId}\`\n**Tech Stack:** ${(rezResult.techStack || []).join(', ')}\n\n${rezResult.modernReadme}` : '*No project linked.*'}

## Draft Email
**Subject:** ${strategy.emailStructure.subject}

**Hook:**
${strategy.emailStructure.openingHook}

**Value Proposition:**
${strategy.emailStructure.valueProposition}

**Closing Ask:**
${strategy.emailStructure.closingAsk}
        `;
        
        await this.saveGeneratedArtifact(`Briefing: ${strategy.strategy.theme}`, content, 'TaskItem', { status: 'Waiting' });
        return content;
    }

    public static generateSystemContextPrompt(strategy: SpinResult): string {
        return buildSystemContextPrompt(strategy.strategy.theme, strategy.strategy.keywords, strategy.strategy.tone);
    }

    public static async ingestSentItem(taskId: string): Promise<void> {
        // Mock ingestion
        console.log(`Ingesting sent item for task ${taskId}`);
    }

    public static async ingestChatArtifact(taskId: string, content: string): Promise<void> {
        await this.saveGeneratedArtifact(`Chat Log [${taskId}]`, content, 'PostItem', { parentId: taskId });
    }

    public static resetOutlookStore() {
        this.outlookItems = [];
        this.persist();
    }

    public static reloadFromStorage() {
        try {
            const storedItems = localStorage.getItem(this.STORAGE_KEY_PREFIX + 'outlook_items');
            if (storedItems) {
                const parsed = JSON.parse(storedItems);
                this.outlookItems = Array.isArray(parsed) ? parsed : [];
            }
        } catch(e) { console.error(e); }
    }

    public static async deconstructTaskToPages(id: string): Promise<void> {
        const artifacts = [
            { title: 'Deconstructed: Research Phase', content: 'Research competitors...' },
            { title: 'Deconstructed: Drafting Phase', content: 'Draft initial email...' }
        ];

        for (const art of artifacts) {
            this.outlookItems.push({
                id: Math.random().toString(36).substring(2, 9),
                entryID: 'mock-' + Math.random().toString(36),
                type: 'OneNotePage',
                subject: art.title,
                body: art.content,
                parentNotebook: 'Inbox',
                lastModificationTime: new Date().toISOString(),
                categories: [],
                notebookSection: 'Inbox',
                isUnfinished: true,
                parentId: id
            } as any);
        }
        this.persist();
    }

    public static async processOneNoteInbox(callback: (msg: string) => void) {
        const pages = this.outlookItems.filter(i => i.type === 'OneNotePage');
        for (const p of pages) {
            if ((p as any).isUnfinished) {
                const exists = this.outlookItems.find(i => i.subject === `[OneNote] ${p.subject}`);
                if (!exists) {
                    await this.saveGeneratedArtifact(
                        `[OneNote] ${p.subject}`, 
                        p.body, 
                        'TaskItem', 
                        { 
                            totalWork: parseInt((p as any).customProperties?.duration || '60'),
                            parentId: (p as any).parentId 
                        }
                    );
                    callback(`Promoted Page '${p.subject}' to Task.`);
                }
            }
        }
    }

    public static async dispatchTaskRequest(taskId: string, alias: string, content: string): Promise<void> {
        await this.saveGeneratedArtifact(
            `Delegation: ${alias}`, 
            content, 
            'TaskRequestItem', 
            { parentTaskId: taskId, to: AGENT_ALIASES_CONFIG[alias as keyof typeof AGENT_ALIASES_CONFIG] || alias, responseState: 'None' }
        );
    }

    public static async getRagContext(query: string = "resume background skills experience", isCritical: boolean = false): Promise<string> {
        try {
            // AI-Driven Request: Generate embedding via AIFeatureMan
            const embedding = await AIFeatureMan.getInstance().getEmbedding(query, isCritical);

            // --- PROACTIVE TOP-K REVERSE CALCULATION ---
            // Instead of requesting 999k chunks and relying on backend trimming, 
            // we proactively limit based on a safe heuristic for the mid-tier models (128k context).
            const estimatedBaseTokens = Math.ceil(query.length / 4) + 2000; // query + safety history buffer
            const targetTierTokens = 120000; // targeting the 128k tier
            const remainingBudget = Math.max(5000, targetTierTokens - estimatedBaseTokens);
            const topK = Math.min(40, Math.floor(remainingBudget / 500)); // ~500 tokens per chunk

            console.log(`[RoutingService] 🧠 Proactive RAG Strategy: Budgeting ${remainingBudget} tokens -> Requesting topK: ${topK}`);

            // Standard Data Request: Query vector store with embedding
            const response = await fetch('/api/rag/query', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query, embedding, topK, stratify: true, maxPerGroup: 15 })
            });

            if (response.ok) {
                 const data = await response.json();
                 let backendContext = "";
                 
                 if (data.status === 'SUCCESS' && data.results && data.results.length > 0) {
                     backendContext = data.results.map((r: any, i: number) => 
                         `[Source ${i+1}: ${r.metadata?.source || 'unknown'} - ${r.metadata?.filename || r.metadata?.name || 'document'}]\n${r.metadata?.rawText || r.text}`
                     ).join('\n\n');
                 } else {
                     backendContext = "No relevant context found in backend vector store.";
                 }

                 // Append local artifacts for completeness
                 const localArtifacts = this.outlookItems
                    .filter(i => i.type === 'PostItem')
                    .map(i => `[ARTIFACT: ${i.subject}] ${i.body.substring(0, 100)}...`)
                    .join('\n');
                 
                 return `[SYSTEM: Backend Vector Store Connected.]\n\n--- BACKEND KNOWLEDGE BASE ---\n${backendContext}\n\n--- LOCAL ARTIFACTS ---\n${localArtifacts || 'None'}`;
            }
        } catch (e) {
            console.warn("Backend not reachable for RAG context, falling back to local storage.", e);
        }

        // Fallback to local storage
        return this.outlookItems
            .filter(i => i.type === 'PostItem')
            .map(i => `[ARTIFACT: ${i.subject}] ${i.body.substring(0, 100)}...`)
            .join('\n');
    }

    public static async getSystemInstructions(target: string, action: string = 'DEFAULT'): Promise<string> {
        const preamble = ROUTING_SYSTEM_INSTRUCTIONS[action] || ROUTING_SYSTEM_INSTRUCTIONS['DEFAULT'];
        
        return `
${preamble}
${FORMAT_CAPABILITIES_PROMPT}
------------------------------------------------------------------------------
`;
    }

    public static getSdkKnowledge(): any {
        return { lastUpdated: new Date().toISOString(), analysis: "Mock SDK Knowledge", snippet: "import { GoogleGenAI } from '@google/genai';" };
    }

    // --- TOKEN MANAGEMENT ---
    public static hasReadToken() { return !!localStorage.getItem(this.STORAGE_KEY_PREFIX + 'read_token'); }
    public static hasWriteToken() { return !!localStorage.getItem(this.STORAGE_KEY_PREFIX + 'write_token'); }
    
    public static initializeLazarus(token: string) { localStorage.setItem(this.STORAGE_KEY_PREFIX + 'write_token', token); }
    public static initializeAnalyst(token: string) { localStorage.setItem(this.STORAGE_KEY_PREFIX + 'read_token', token); }

    public static resetAgentSession() {
        // Clear specific agent session data if any
    }

    public static async markTaskScheduled(id: string, time: string): Promise<void> {
        try {
            const token = localStorage.getItem(this.STORAGE_KEY_PREFIX + 'microsoft_token');
            if (token) {
                const response = await fetch('/api/tasks/update', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        accessToken: token,
                        taskId: id,
                        updates: {
                            status: 'inProgress',
                            categories: ['Scheduled']
                        }
                    })
                });
                if (!response.ok) {
                    console.warn(`[RoutingService] /api/tasks/update returned ${response.status}`);
                }
            } else {
                // Fallback for local dev
                const task = this.outlookItems.find(i => i.id === id);
                if (task) {
                    (task as any).status = 'Scheduled';
                    (task as any).scheduledTime = time;
                    this.persist();
                }
            }
        } catch (e) {
            console.error('[RoutingService] Failed to mark task scheduled:', e);
        }
    }

    public static async commitCalendarSnapshot(date: string, bus: BusBar, subject: string): Promise<void> {
        // Save snapshot logic if needed
    }

    // --- Phase 4: Capacity Engine (Foci Management) ---

    public static async getFocusCanvasEvents(): Promise<any[]> {
        console.log('[RoutingService] Getting Focus Canvas events');
        try {
            const token = localStorage.getItem(this.STORAGE_KEY_PREFIX + 'microsoft_token');
            if (!token) return [];
            
            // First, get the Focus Canvas Calendar ID
            const getRes = await fetch(`https://graph.microsoft.com/v1.0/me/calendars?$filter=name eq 'Focus Canvas'`, {
                headers: { 'Authorization': `Bearer ${token}`,
'Prefer': 'IdType="ImmutableId"' }
            });
            if (!getRes.ok) return [];
            
            const data = await getRes.json();
            if (!data.value || data.value.length === 0) return [];
            const focusCanvasId = data.value[0].id;
            
            // Get today and next 14 days
            const targetDateStr = new Date().toISOString().split('T')[0];
            const start = `${targetDateStr}T00:00:00`;
            const endDate = new Date();
            endDate.setDate(endDate.getDate() + 14);
            const end = `${endDate.toISOString().split('T')[0]}T23:59:59`;
            
            const res = await fetch(`https://graph.microsoft.com/v1.0/me/calendars/${focusCanvasId}/calendarView?startDateTime=${start}&endDateTime=${end}&$select=id,subject,start,end,isAllDay,categories&$expand=singleValueExtendedProperties($filter=id eq 'String {00020329-0000-0000-C000-000000000046} Name Nexus.Focus.Category')`, {
                headers: { 'Authorization': `Bearer ${token}`,
'Prefer': 'IdType="ImmutableId"' }
            });
            
            if (res.ok) {
                const eventData = await res.json();
                return eventData.value.map((ev: any) => {
                    let extCategory = null;
                    if (ev.singleValueExtendedProperties && ev.singleValueExtendedProperties.length > 0) {
                        extCategory = ev.singleValueExtendedProperties[0].value;
                    }
                    const category = extCategory || (ev.categories && ev.categories.length > 0 ? ev.categories[0] : null);
                    
                    let startDate = ev.start.dateTime;
                    let endDate = ev.end.dateTime;
                    if (ev.isAllDay) {
                        // Keep it as is, or adjust depending on UI usage
                    }
                    return {
                        id: ev.id,
                        subject: ev.subject,
                        start: startDate,
                        end: endDate,
                        category: category,
                        isAllDay: ev.isAllDay,
                        extendedProperties: { 'Nexus.Focus.Category': category }
                    };
                });
            }
            return [];
        } catch (e) {
            console.error('[RoutingService] Error fetching Focus Canvas events:', e);
            return [];
        }
    }

    public static async createFocusBlock(subject: string, start: string, end: string, category: string): Promise<string> {
        console.log(`[RoutingService] Creating Focus Block: ${subject} (${start} - ${end})`);
        // Mocking Graph API call
        const newId = `focus_${Date.now()}`;
        
        // Trigger Creation Hook
        await this.triggerFocusCreationHook(newId, category);
        
        return newId;
    }

    public static async deleteFocusBlock(id: string): Promise<void> {
        console.log(`[RoutingService] Deleting Focus Block: ${id}`);
        // Mocking Graph API call
        
        // Trigger Eviction Protocol
        await this.triggerFocusEvictionProtocol(id);
    }

    private static async triggerFocusCreationHook(focusId: string, category: string): Promise<void> {
        console.log(`[RoutingService] Triggering Creation Hook for Focus: ${focusId}, Category: ${category}`);
        // Logic: Find tasks matching category, schedule them within the focus block
        // Update task status to 'Scheduled'
        // Add 'Nexus.Focus.LinkedTasks' extended property to the focus block
    }

    private static async triggerFocusEvictionProtocol(focusId: string): Promise<void> {
        console.log(`[RoutingService] Triggering Eviction Protocol for Focus: ${focusId}`);
        // Logic: Find tasks linked to this focus block
        // Reset their status to 'Unscheduled'
        // Remove them from the calendar
    }

    // --- End Phase 4 ---
}
