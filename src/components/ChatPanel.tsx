
import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Trash2, RefreshCw, Zap, Brain, Database, Mail, Siren } from 'lucide-react';
import { RoutingService } from '../services/RoutingService';
import Distributor from '../services/Distributor';
import { TestResult, ReconciliationEntry } from '../engine/types';
import { MarkdownRenderer } from './MarkdownRenderer';
import { AGENT_ALIASES_CONFIG } from '../engine/constants';
import { DataScienceDashboard } from './DataScienceDashboard';
import { buildOperationsGovernorPrompt } from '../prompts';

interface ChatPanelProps {
    results: TestResult[];
    refineryContext: string | null;
    simulationLogs: ReconciliationEntry[];
    activeView: string;
    sdkKnowledge: any;
    storageKey?: string;
}

interface Message {
    role: 'user' | 'model';
    text: string;
    timestamp: number;
    modelUsed?: string;
    visualizations?: any[];
}

const ChatPanel: React.FC<ChatPanelProps> = ({ results, refineryContext, simulationLogs, activeView, sdkKnowledge, storageKey = 'default_chat_history' }) => {
    const [messages, setMessages] = useState<Message[]>([]);

    const syncMessages = async (newMessages: Message[]) => {
        syncRef.current = true;

        try {
            await fetch('/api/context/session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messages: newMessages })
            });
        } catch (e) {
            console.error("Failed to sync chat history", e);
        } finally {
            syncRef.current = false;
        }
    };

    useEffect(() => {
        const fetchSessionHistory = async () => {
            if (isProcessingRef.current || syncRef.current) return;
            try {
                const res = await fetch('/api/context/session');
                if (res.ok) {
                    const data = await res.json();
                    let backendMessages = (data.messages && Array.isArray(data.messages)) ? data.messages : [];
                    
                    // Attempt to restore/merge from localStorage
                    try {
                        const saved = localStorage.getItem(storageKey);
                        if (saved) {
                            const parsed = JSON.parse(saved);
                            if (Array.isArray(parsed) && parsed.length > 0) {
                                // Merge by timestamp to avoid duplicates
                                const merged = [...parsed];
                                const existingTimestamps = new Set(parsed.map(m => m.timestamp));
                                for (const msg of backendMessages) {
                                    if (!existingTimestamps.has(msg.timestamp)) {
                                        merged.push(msg);
                                    }
                                }
                                
                                backendMessages = merged.sort((a, b) => a.timestamp - b.timestamp);
                                
                                // Push the merged history to backend and clear localStorage to avoid re-merging
                                await fetch('/api/context/session', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ messages: backendMessages })
                                });
                                localStorage.removeItem(storageKey);
                            }
                        }
                    } catch (e) {
                         console.error("Local storage restore failed", e);
                    }

                    setMessages((prev) => {
                        // Only update if length differs or it's empty
                        if (prev.length !== backendMessages.length) {
                            return backendMessages;
                        }
                        return prev;
                    });
                }
            } catch (e) {
                console.error("Failed to load chat history from session", e);
            }
        };
        fetchSessionHistory();
        const interval = setInterval(fetchSessionHistory, 2000);
        return () => clearInterval(interval);
    }, [storageKey]);

    const [input, setInput] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const isProcessingRef = useRef(false);
    useEffect(() => { isProcessingRef.current = isProcessing; }, [isProcessing]);
    const syncRef = useRef(false);
    const [usePro, setUsePro] = useState(false); // Default to Flash (Cost effective)
    const [isCritical, setIsCritical] = useState(false); // User bypass switch
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const [systemPrompt, setSystemPrompt] = useState('');
    const [activeContext, setActiveContext] = useState<any>(null);

    // Fetch active context from backend
    useEffect(() => {
        const fetchContext = async () => {
            try {
                const res = await fetch('/api/context/current');
                if (res.ok) {
                    const data = await res.json();
                    if (data.context) {
                        setActiveContext(data.context);
                    } else {
                        setActiveContext(null);
                    }
                }
            } catch (e) {
                console.error("Failed to fetch context in ChatPanel", e);
            }
        };
        
        fetchContext();
        const interval = setInterval(fetchContext, 5000);
        return () => clearInterval(interval);
    }, []);

    // Local context state (synced from localStorage)
    const [jobDescription, setJobDescription] = useState<string | null>(localStorage.getItem('msa_job_desc'));
    const [productionResult, setProductionResult] = useState<any | null>(() => {
        const stored = localStorage.getItem('msa_production_result');
        try {
            return stored ? JSON.parse(stored) : null;
        } catch {
            return null;
        }
    });

    // Sync state across tabs/components
    useEffect(() => {
        const handleStorageChange = (e: StorageEvent) => {
            try {
                if (e.key === 'msa_job_desc') setJobDescription(e.newValue || '');
                if (e.key === 'msa_production_result') setProductionResult(e.newValue ? JSON.parse(e.newValue) : null);
            } catch (err) {
                console.error("Storage sync failed in ChatPanel", err);
            }
        };
        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    // Scroll to bottom
    useEffect(() => {
        if (messagesEndRef.current) {
            const container = messagesEndRef.current.parentElement;
            if (container) {
                container.scrollTop = container.scrollHeight;
            }
        }
    }, [messages, isProcessing]);

    // Construct System Instruction dynamically based on app state
    useEffect(() => {
        const buildPrompt = async () => {
            // FETCH IMMUTABLE INSTRUCTIONS (Target: GEMINI)
            const systemDirectives = await RoutingService.getSystemInstructions('GEMINI');
            
            const safeResults = results || [];
            const safeSimulationLogs = simulationLogs || [];

            const failures = safeResults.filter(r => r.status === 'FAIL');
            const simErrors = safeSimulationLogs.filter(l => l.status === 'FAILURE').length;
            const latestSimAction = safeSimulationLogs.length > 0 ? safeSimulationLogs[0].action : 'None';
            
            const sdkContextPrompt = sdkKnowledge.snippet 
                ? `SDK KNOWLEDGE (LAST UPDATED ${sdkKnowledge.lastUpdated}):\n${sdkKnowledge.snippet}` 
                : "SDK KNOWLEDGE: Not loaded.";

            const contextSyncPrompt = activeContext 
                ? `ACTIVE OUTLOOK CONTEXT:\n- Item ID: ${activeContext.itemId || 'Unsaved Draft'}\n- Subject: ${activeContext.subject || 'Unknown'}\n- Sender: ${activeContext.sender || 'Unknown'}\n- Body Snippet: ${activeContext.body ? activeContext.body : 'None'}\n- Attachments: ${activeContext.attachments && activeContext.attachments.length > 0 ? activeContext.attachments.map((a: any) => a.name).join(', ') : 'None'}\n`
                : "ACTIVE OUTLOOK CONTEXT: None synced.";

            const surveyContextPrompt = (activeView === 'survey-workspace' && refineryContext)
                ? `\n--- ACTIVE SURVEY PAGE ANALYSIS ---\n${refineryContext}\n`
                : "";

            const emailContextPrompt = (activeView === 'email-workspace' && refineryContext)
                ? `\n--- ACTIVE EMAIL ANALYSIS ---\n${refineryContext}\n`
                : "";

            const instruction = buildOperationsGovernorPrompt(
                activeView,
                contextSyncPrompt,
                surveyContextPrompt,
                emailContextPrompt,
                systemDirectives,
                failures.length,
                refineryContext,
                safeSimulationLogs.length,
                latestSimAction,
                sdkContextPrompt,
                AGENT_ALIASES_CONFIG
            );
            
            setSystemPrompt(instruction);
        };
        buildPrompt();
    }, [results, refineryContext, simulationLogs, activeView, sdkKnowledge, activeContext]);

    const handleSend = async () => {
        if (!input.trim() || isProcessing) return;

        const userMsg: Message = { role: 'user', text: input, timestamp: Date.now() };
        let currentMessages: Message[] = [];
        setMessages(prev => {
            currentMessages = [...prev, userMsg];
            return currentMessages;
        });
        syncMessages(currentMessages);
        setInput('');
        setIsProcessing(true);

        try {
            // Pre-warm authentication cache using the initial user gesture context.
            // If legacy MSA SSO (Ew) requires a fallback dialog, it MUST trigger now before async API calls timeout the UI gesture threshold.
            try {
                const { getAccessToken } = await import('../commands/commands');
                await getAccessToken();
            } catch (e) {
                console.warn("[ChatPanel] Pre-fetching auth token failed.", e);
            }

            // Format history for the API
            const history = messages.map(m => ({
                role: m.role,
                parts: [{ text: m.text }]
            }));

            // DYNAMIC MODEL SELECTION
            const modelType = usePro ? 'DEEP_REASONING' : 'CHAT';
            
            // Fetch dynamic RAG context based on user query
            const dynamicRagContext = await RoutingService.getRagContext(input, isCritical);
            
            // ON-DEMAND CONTEXT INJECTION
            const lowerInput = input.toLowerCase();
            const needsEmail = lowerInput.includes('email') || lowerInput.includes('jd') || lowerInput.includes('job description') || lowerInput.includes('content');
            const needsAnalysis = lowerInput.includes('analysis') || lowerInput.includes('market') || lowerInput.includes('forensics');
            const needsStrategy = lowerInput.includes('strategy') || lowerInput.includes('spin') || lowerInput.includes('doctor');

            let onDemandContext = "";
            if (needsEmail && jobDescription) {
                onDemandContext += `\n[ACTIVE EMAIL CONTENT]:\n${jobDescription}\n`;
            }
            if ((needsAnalysis || needsStrategy) && productionResult) {
                onDemandContext += `\n[SPIN STRATEGY]:\n${JSON.stringify(productionResult, null, 2)}\n`;
            }

            const finalSystemInstruction = `${systemPrompt}${onDemandContext}`;

            const envelope = {
                id: `chat_${Date.now()}`,
                type: modelType,
                payload: {
                    highFidelity: userMsg.text,
                    ragContext: dynamicRagContext,
                    contents: [
                        ...history,
                        { role: 'user', parts: [{ text: userMsg.text }] }
                    ]
                },
                config: {
                    systemInstruction: finalSystemInstruction,
                    ...(usePro ? { thinkingConfig: { thinkingBudget: 2048 } } : {})
                }
            };

            // ITEM 6 COMPLIANCE: Route through Distributor for Centralized Inbox & Quota Management
            const decision = await Distributor.getInstance().dispatch(
                modelType,
                envelope.payload,
                envelope.config,
                'NORMAL'
            );

            let responseText = '';
            let visualizationMatches: any[] = [];
            
            // Handle valid EXHAUSTED_DELEGATE routing from Distributor edge-case (though Distributor natively raises CustomEvent)
            if (decision.status === 'EXHAUSTED_DELEGATE' || (decision.result && decision.result.instruction === 'DELEGATE_TO_CLIENT')) {
                const fallbackPrompt = `SYSTEM INSTRUCTIONS & CONTEXT:\n${finalSystemInstruction}\n\nUSER QUERY:\n${decision.result?.prompt || userMsg.text}`;
                responseText = `### ⚠️ Neural Link Congestion
The AI model is currently experiencing high demand (503/429) and all automated fallback routes are exhausted. 

**Manual Action Required**:
Please click the Quota Exhausted pop-up on the right to manually answer this request, or copy the prompt below and run it in an external AI tool (ChatGPT, Gemini, etc.), then paste the response via the pop-up panel.

\`\`\`text
${fallbackPrompt}
\`\`\`
`;
            } else if (decision.status && decision.status !== 'SUCCESS') {
                throw new Error(decision.reason || "AI Execution Failed");
            } else {
                responseText = decision.text || decision.result?.text || '';
                
                // Intercept JSON blocks with actions
                const jsonRegex = /```json\s*(\{[\s\S]*?"action":\s*"[^"]+"[\s\S]*?\})\s*```/g;
                const matches = Array.from(responseText.matchAll(jsonRegex));
                
                // Aggressive fallback parser: Bracket-balancing scan for unescaped JSON
                if (matches.length === 0) {
                    let braceCount = 0;
                    let inString = false;
                    let escape = false;
                    let startIndex = -1;
                    
                    for (let i = 0; i < responseText.length; i++) {
                        const char = responseText[i];
                        if (escape) { escape = false; continue; }
                        if (char === '\\') { escape = true; continue; }
                        if (char === '"') { inString = !inString; }
                        
                        if (!inString) {
                            if (char === '{') {
                                if (braceCount === 0) startIndex = i;
                                braceCount++;
                            } else if (char === '}') {
                                braceCount--;
                                if (braceCount === 0 && startIndex !== -1) {
                                    const possibleJson = responseText.substring(startIndex, i + 1);
                                    try {
                                        const parsed = JSON.parse(possibleJson);
                                        if (parsed && typeof parsed === 'object' && ('action' in parsed)) {
                                            matches.push(['', possibleJson] as any);
                                        }
                                    } catch (e) {
                                        // Ignore invalid JSON
                                    }
                                    startIndex = -1;
                                } else if (braceCount < 0) {
                                    braceCount = 0;
                                }
                            }
                        }
                    }
                }
                
                const delegateMatches: any[] = [];

                if (matches.length > 0) {
                    // Extract the text without the ugly raw JSON block for public viewing
                    responseText = responseText.replace(jsonRegex, '').trim();

                    for (const match of matches) {
                        if (match[0] === '') {
                             // This was from the fallback matcher, so strip the raw string from responseText
                             responseText = responseText.replace(match[1], '').trim();
                        }
                        try {
                            const payload = JSON.parse(match[1]);
                            if (payload.action === 'EXECUTE_PIPELINE' && payload.pipeline) {
                                window.dispatchEvent(new CustomEvent('EXECUTE_PIPELINE', { detail: { pipeline: payload.pipeline } }));
                                responseText += `\n\n*([SYSTEM] Routing to Pipeline: ${payload.pipeline})*`;
                            } else if (payload.action === 'DELEGATE_TASK') {
                                delegateMatches.push(match);
                            } else if (payload.action === 'DATA_SCIENCE_VISUALIZATION' && payload.visualization) {
                                visualizationMatches.push(payload.visualization);
                            }
                        } catch (e) {
                            console.error("Failed to parse action JSON", e);
                        }
                    }
                }

                if (delegateMatches.length > 0) {
                    let finalToken = '';
                    try {
                        const { getAccessToken } = await import('../commands/commands');
                        finalToken = await getAccessToken();
                    } catch (e) {
                        console.error("Failed to import or get token from commands:", e);
                        // Fallback logic
                        const token = localStorage.getItem('msa_fallback_token') || localStorage.getItem('nexus_microsoft_token') || localStorage.getItem('msa_microsoft_token');
                        finalToken = token || '';
                        if (!finalToken) {
                            try {
                                if (typeof Office !== 'undefined' && Office.context && Office.context.roamingSettings) {
                                    finalToken = Office.context.roamingSettings.get('nexus_microsoft_token') as string;
                                }
                            } catch (e) {}
                        }
                    }

                    if (finalToken) {
                        let authFailed = false;
                        
                        // Execute delegations sequentially to prevent 401 race conditions
                        for (const match of delegateMatches) {
                            if (authFailed) {
                                responseText += `\n\n*([ABORTED] Task delegation skipped due to previous authentication failure.)*`;
                                continue;
                            }
                            
                            try {
                                const delegateData = JSON.parse(match[1]);

                                if (visualizationMatches.length > 0) {
                                    delegateData.body += '\n\n**Attached Artifacts (Auto-Generated):**\n';
                                    for (const viz of visualizationMatches) {
                                        delegateData.body += `\n\`\`\`json\n===NEXUS_VIZ_START===\n${JSON.stringify({ action: 'DATA_SCIENCE_VISUALIZATION', visualization: viz }, null, 2)}\n===NEXUS_VIZ_END===\n\`\`\``;
                                    }
                                }

                                try {
                                    const res = await fetch('/api/tasks/delegate', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({
                                            accessToken: finalToken,
                                            persona: delegateData.persona,
                                            subject: delegateData.subject,
                                            body: delegateData.body
                                        })
                                    });
                                    
                                    if (res.status === 401) {
                                        console.warn("[ChatPanel] Auth token 401 rejection during delegation. Clearing caches and forcing dialog auth.");
                                        localStorage.removeItem('msa_fallback_token');
                                        localStorage.removeItem('nexus_microsoft_token');
                                        localStorage.removeItem('msa_microsoft_token');
                                        localStorage.setItem('force_dialog_auth', 'true');
                                        try {
                                            if (typeof Office !== 'undefined' && Office.context && Office.context.roamingSettings) {
                                                Office.context.roamingSettings.remove('nexus_microsoft_token');
                                                Office.context.roamingSettings.saveAsync();
                                            }
                                        } catch (e) {}
                                        authFailed = true;
                                        responseText += `\n\n*([FAILED] Delegation to ${delegateData.persona} rejected. Authentication expired. Please authorize Add-in.)*`;
                                        continue;
                                    }
                                    
                                    const data = await res.json();
                                    if (data.success) {
                                        console.log(`[ChatPanel] Task delegated successfully to ${delegateData.persona}`);
                                        responseText += `\n\n*✓ [SUCCESS] Delegated Task to ${delegateData.persona}*`;
                                    } else {
                                        console.error(`[ChatPanel] Failed to delegate task to ${delegateData.persona}:`, data.error);
                                        responseText += `\n\n*([FAILED] Could not delegate to ${delegateData.persona}: ${data.error || 'Server error'})*`;
                                    }
                                } catch (fetchErr) {
                                    console.error("Network error during delegation:", fetchErr);
                                    responseText += `\n\n*([ERROR] Network failure delegating to ${delegateData.persona})*`;
                                }
                                
                            } catch (err) {
                                console.error("Failed to parse delegate action", err);
                                responseText += `\n\n*Action Failed: Could not parse delegation JSON block.*`;
                            }
                        }
                    } else {
                        // Suppress repetitive errors and just give a clean warning once if needed
                        responseText += `\n\n*(Task delegation skipped: Microsoft authentication token not found. Please click 'Authorize Add-in (SSO)' in the Home Hub.)*`;
                    }
                }
            }

            const modelMsg: Message = { 
                role: 'model', 
                text: responseText, 
                timestamp: Date.now(),
                modelUsed: usePro ? 'Pro 3' : 'Flash 3',
                visualizations: visualizationMatches
            };
            let updatedMessages: Message[] = [];
            setMessages(prev => {
                updatedMessages = [...prev, modelMsg];
                return updatedMessages;
            });
            syncMessages(updatedMessages);

        } catch (e: any) {
            console.error("Chat Error:", e);
            const errorMsg: Message = { role: 'model', text: `**System Error**: ${e.message || "Failed to connect to Neural Link."}`, timestamp: Date.now() };
            let updatedMessages: Message[] = [];
            setMessages(prev => {
                updatedMessages = [...prev, errorMsg];
                return updatedMessages;
            });
            syncMessages(updatedMessages);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleClear = async () => {
        if (messages.length > 0) {
            try {
                let token = '';
                try {
                    const { getAccessToken } = await import('../commands/commands');
                    token = await getAccessToken();
                } catch (e) {
                    token = localStorage.getItem('msa_fallback_token') || localStorage.getItem('nexus_microsoft_token') || localStorage.getItem('msa_microsoft_token') || '';
                }
                
                await fetch('/api/context/archive-session', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                    body: JSON.stringify({ messages })
                });
            } catch (e) {
                console.error("Failed to archive chat session", e);
            }
        }
        setMessages([]);
        syncMessages([]);
    };
    
    // Helper: Check if RAG has content
    const hasContext = !!refineryContext;

    return (
        <div className="flex flex-col h-full bg-slate-900 border-l border-slate-700 shadow-2xl">
            {/* Header */}
            <div className="flex-shrink-0 p-4 border-b border-slate-800 bg-slate-900/95 backdrop-blur flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <Bot className={usePro ? "text-indigo-400" : "text-amber-400"} size={20} />
                    <div>
                        <h3 className="text-sm font-bold text-white flex items-center gap-2">
                            Orchestrator
                            {hasContext && (
                                <span className="flex h-2 w-2 relative" title="Context Active">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                </span>
                            )}
                        </h3>
                        <p className="text-[10px] text-slate-500 font-mono">
                            v13.7.2-{usePro ? 'PRO' : 'FLASH'}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {/* PRIORITY TOGGLE */}
                    <button 
                        onClick={() => setIsCritical(!isCritical)}
                        className={`flex items-center gap-1.5 px-2 py-1 rounded-md border transition-all text-[10px] font-bold uppercase ${
                            isCritical 
                            ? 'bg-red-900/40 border-red-500 text-red-300 shadow-[0_0_8px_rgba(239,68,68,0.5)]' 
                            : 'bg-slate-800/50 border-slate-700 text-slate-400'
                        }`}
                        title={isCritical ? "Disable Critical Priority" : "Push to front of Distributor queue (Critical Priority)"}
                    >
                        <Siren size={12} className={isCritical ? 'animate-pulse' : ''} />
                        {isCritical ? "Critical" : "Standard"}
                    </button>
                    {/* MODEL TOGGLE */}
                    <button 
                        onClick={() => setUsePro(!usePro)}
                        className={`flex items-center gap-1.5 px-2 py-1 rounded-md border transition-all text-[10px] font-bold uppercase ${
                            usePro 
                            ? 'bg-indigo-900/40 border-indigo-500 text-indigo-300' 
                            : 'bg-amber-900/20 border-amber-500/50 text-amber-500'
                        }`}
                        title={usePro ? "Switch to Flash (Faster)" : "Switch to Pro (Smarter)"}
                    >
                        {usePro ? <Brain size={12} /> : <Zap size={12} />}
                        {usePro ? "Pro" : "Flash"}
                    </button>
                    <div className="h-4 w-px bg-slate-700"></div>
                    <button 
                        onClick={handleClear}
                        className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-slate-800 rounded transition-colors"
                        title="Clear Memory"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-slate-950/50">
                {(!messages || messages.length === 0) && (
                    <div className="flex flex-col items-center justify-center h-full text-slate-600 opacity-50">
                        <Mail size={48} className="mb-2" />
                        <p className="text-xs font-bold uppercase">Orchestrator Ready</p>
                        <p className="text-[10px] mt-1 text-center max-w-[200px]">I manage the queue. Use Outlook Copilot for content generation.</p>
                        {hasContext && (
                             <div className="mt-4 px-4 py-2 bg-slate-900/80 border border-emerald-500/30 rounded-lg flex items-center gap-2 text-[10px] text-emerald-400">
                                <Database size={12} />
                                <span>Refinery Context Loaded</span>
                             </div>
                        )}
                        {activeContext?.surveyAssistantPrompt && (
                            <div className="mt-4 px-4 py-3 bg-amber-900/20 border border-amber-500/30 rounded-lg flex flex-col gap-2 max-w-[240px]">
                                <div className="flex items-center gap-2 text-[10px] text-amber-400 font-bold uppercase">
                                    <Bot size={12} />
                                    <span>Survey Assistant Ready</span>
                                </div>
                                <p className="text-[9px] text-slate-400 leading-tight">
                                    A survey link was detected in the active email. Use this assistant to help fill it out.
                                </p>
                                <button 
                                    onClick={() => setInput(activeContext.surveyAssistantPrompt)}
                                    className="text-[10px] bg-amber-600 hover:bg-amber-500 text-white px-3 py-1.5 rounded font-bold transition-all flex items-center justify-center gap-1"
                                >
                                    <Zap size={12} />
                                    Load Survey Prompt
                                </button>
                            </div>
                        )}
                    </div>
                )}
                
                {messages.map((msg, i) => (
                    <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-slate-700 text-slate-300' : (msg.modelUsed === 'Pro 3' ? 'bg-indigo-600 text-white' : 'bg-amber-600 text-white')}`}>
                            {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                        </div>
                        <div className={`max-w-[85%] rounded-2xl p-3 text-sm shadow-md relative group ${
                            msg.role === 'user' 
                            ? 'bg-slate-800 text-slate-200 rounded-tr-none' 
                            : 'bg-slate-900 border border-slate-800 text-slate-300 rounded-tl-none'
                        }`}>
                            {msg.role !== 'user' && msg.text.match(/(?:^|\n)(BTW:.*?)(?:\n|$)/) ? (
                                <>
                                    <MarkdownRenderer content={msg.text.replace(/(?:^|\n)BTW:.*?(?:\n|$)/g, '\n').replace(/\[(PENDING_BACKEND|EXECUTING)\]/g, '')} />
                                    {Array.from(msg.text.matchAll(/(?:^|\n)(BTW:.*?)(?:\n|$)/g)).map((match, idx) => (
                                        <div key={`btw-${idx}`} className="mt-3 px-3 py-2 bg-indigo-950/40 border-l-2 border-indigo-500 rounded-r shadow-sm text-indigo-300 text-xs italic">
                                            {match[1].replace('BTW:', '').trim()}
                                        </div>
                                    ))}
                                    {Array.from(msg.text.matchAll(/\[(PENDING_BACKEND|EXECUTING)\]/g)).map((match, idx) => (
                                        <div key={`state-${idx}`} className="mt-2 inline-flex items-center gap-1.5 px-2 py-1 bg-amber-900/30 border border-amber-500/50 rounded text-[10px] font-bold text-amber-500 uppercase">
                                            <RefreshCw size={10} className="animate-spin" />
                                            {match[1].replace('_', ' ')}
                                        </div>
                                    ))}
                                </>
                            ) : (
                                <>
                                    <MarkdownRenderer content={msg.text.replace(/\[(PENDING_BACKEND|EXECUTING)\]/g, '')} />
                                    {Array.from(msg.text.matchAll(/\[(PENDING_BACKEND|EXECUTING)\]/g)).map((match, idx) => (
                                        <div key={`state-${idx}`} className="mt-2 inline-flex items-center gap-1.5 px-2 py-1 bg-amber-900/30 border border-amber-500/50 rounded text-[10px] font-bold text-amber-500 uppercase">
                                            <RefreshCw size={10} className="animate-spin" />
                                            {match[1].replace('_', ' ')}
                                        </div>
                                    ))}
                                </>
                            )}
                            
                            {msg.visualizations && msg.visualizations.length > 0 && (
                                <div className="mt-4 flex flex-col gap-4 w-[650px] max-w-[90vw]">
                                    {msg.visualizations.map((viz, vIdx) => (
                                        <DataScienceDashboard
                                            key={vIdx}
                                            title={viz.title}
                                            description={viz.description}
                                            chartType={viz.chartType}
                                            data={viz.data}
                                            xAxisKey={viz.xAxisKey}
                                            dataKey={viz.dataKey}
                                            annotations={viz.annotations}
                                            series={viz.series}
                                        />
                                    ))}
                                </div>
                            )}
                            {msg.modelUsed && (
                                <div className={`absolute -bottom-4 ${msg.role === 'user' ? 'right-0' : 'left-0'} text-[9px] font-mono font-bold uppercase opacity-0 group-hover:opacity-100 transition-opacity ${msg.modelUsed === 'Pro 3' ? 'text-indigo-400' : 'text-amber-500'}`}>
                                    {msg.modelUsed}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                
                {isProcessing && (
                    <div className="flex gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${usePro ? 'bg-indigo-600' : 'bg-amber-600'} text-white`}>
                            <Bot size={14} />
                        </div>
                        <div className="bg-slate-900 border border-slate-800 rounded-2xl rounded-tl-none p-3 flex items-center gap-2">
                            <RefreshCw className={`animate-spin ${usePro ? 'text-indigo-400' : 'text-amber-400'}`} size={14} />
                            <span className="text-xs text-slate-500 font-mono">Thinking ({usePro ? 'Pro' : 'Flash'})...</span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="flex-shrink-0 p-4 bg-slate-900 border-t border-slate-800">
                <div className="relative flex items-center">
                    <textarea
                        value={input}
                        onChange={(e) => {
                            setInput(e.target.value);
                            e.target.style.height = 'auto';
                            e.target.style.height = `${Math.min(e.target.scrollHeight, 200)}px`;
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSend();
                                e.currentTarget.style.height = 'auto';
                            }
                        }}
                        placeholder={usePro ? "Ask about queue or status..." : "Ask quick status check..."}
                        disabled={isProcessing}
                        rows={1}
                        className={`w-full bg-slate-950 border text-white text-sm rounded-xl py-3 pl-4 pr-12 focus:outline-none transition-colors disabled:opacity-50 resize-none overflow-y-auto custom-scrollbar ${usePro ? 'border-indigo-900 focus:border-indigo-500' : 'border-slate-700 focus:border-amber-500'}`}
                        style={{ minHeight: '46px', maxHeight: '200px' }}
                    />
                    <button 
                        onClick={handleSend}
                        disabled={!input.trim() || isProcessing}
                        className={`absolute right-2 p-1.5 rounded-lg disabled:opacity-50 disabled:bg-slate-700 transition-all text-white ${usePro ? 'bg-indigo-600 hover:bg-indigo-500' : 'bg-amber-600 hover:bg-amber-500'}`}
                    >
                        <Send size={16} />
                    </button>
                </div>
                <div className="mt-2 flex justify-between text-[10px] text-slate-500 font-mono">
                    <span>Context: {activeView.toUpperCase()}</span>
                    <span>{usePro ? 'Gemini 3 Pro (Reasoning)' : 'Gemini 3 Flash (Fast)'}</span>
                </div>
            </div>
        </div>
    );
};

export default ChatPanel;
