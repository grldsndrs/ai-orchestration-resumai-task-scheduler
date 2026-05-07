
import React, { useState, useMemo } from 'react';
import { Type } from "@google/genai";
import { Search, Briefcase, FileText, ArrowRight, Loader2, Target, Zap, ShieldAlert, CheckCircle2, LayoutDashboard, Database, Lock, Unlock, GitBranch, Compass, PenTool, TrendingUp, Mail, BookOpen, Hash, Edit3, Copy, Paperclip, X, Split, Maximize2, ExternalLink, Check, Shield, AlertTriangle, Skull, ShieldCheck, RefreshCw, Clock, Wand2, PlayCircle, Bot, Send, MessageSquare, Download } from 'lucide-react';
import { AIFeatureMan } from '../services/AIFeatureMan';
import { RoutingService } from '../services/RoutingService';
import { MsaGraphClient } from '../engine/core';
import { ViewMode, ReconciliationEntry, JobMarketAnalysis, SpinResult, ResurrectionResult, RefineryMode, AdversaryResult } from '../engine/types';
import { MarkdownRenderer } from './MarkdownRenderer';

interface RefineryProps {
    onAnalysisComplete: (report: string) => void;
    graphClient: MsaGraphClient;
    onNavigate: (view: ViewMode) => void;
    onLog: (logs: ReconciliationEntry[]) => void;
    logs: ReconciliationEntry[];
    persistentMarketAnalysis: JobMarketAnalysis | null;
    setPersistentMarketAnalysis: (data: JobMarketAnalysis | null) => void;
    persistentProductionResult: SpinResult | null;
    setPersistentProductionResult: (data: SpinResult | null) => void;
    persistentResurrectionResult: ResurrectionResult | null;
    setPersistentResurrectionResult: (data: ResurrectionResult | null) => void;
    persistentJobDescription: string;
    setPersistentJobDescription: (val: string) => void;
    setPendingDrills: React.Dispatch<React.SetStateAction<string[]>>;
}

export const Refinery: React.FC<RefineryProps> = ({
    onAnalysisComplete,
    graphClient,
    onNavigate,
    onLog,
    logs,
    persistentMarketAnalysis,
    setPersistentMarketAnalysis,
    persistentProductionResult,
    setPersistentProductionResult,
    persistentResurrectionResult,
    setPersistentResurrectionResult,
    persistentJobDescription,
    setPersistentJobDescription,
    setPendingDrills
}) => {
    const [mode, setMode] = useState<RefineryMode>('MARKET_FORENSICS');
    const [isProcessing, setIsProcessing] = useState(false);
    const [sourceEmail, setSourceEmail] = useState<any>(null);
    const [orchestratorAdvice, setOrchestratorAdvice] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'INPUT' | 'ANALYSIS' | 'STRATEGY' | 'GAUNTLET'>('INPUT');
    const [rawErrorData, setRawErrorData] = useState<string | null>(null);
    
    // OneNote Sync State
    const [isSyncing, setIsSyncing] = useState(false);
    const [syncComplete, setSyncComplete] = useState(false);

    // Pipeline State
    const [isCommitting, setIsCommitting] = useState(false);
    const [commitSuccess, setCommitSuccess] = useState(false);
    const [isBriefing, setIsBriefing] = useState(false); // New Briefing state
    const [briefingContent, setBriefingContent] = useState<string | null>(null); // To show in modal
    const [systemContextPrompt, setSystemContextPrompt] = useState<string | null>(null);
    const [manualChatInput, setManualChatInput] = useState('');
    const [isIngestingChat, setIsIngestingChat] = useState(false);
    const [isIngestingSent, setIsIngestingSent] = useState(false);

    // Gauntlet State
    const [gauntletResults, setGauntletResults] = useState<AdversaryResult[] | null>(null);
    const [isOptimizing, setIsOptimizing] = useState(false);

    // --- CRYSTALLIZATION LOG (Agent Debate) ---
    const [crystallizationLog, setCrystallizationLog] = useState<{role: string, message: string}[]>([]);

    // --- WORD CLOUD RENDERER ---
    const WordCloud = ({ keywords }: { keywords: { term: string, count: number }[] }) => {
        if (!keywords || keywords.length === 0) return null;
        const maxCount = Math.max(...keywords.map(k => k.count));
        return (
            <div className="flex flex-wrap gap-3 p-6 bg-slate-950/50 rounded-xl border border-slate-800/50 justify-center items-center">
                {keywords.map((k, i) => {
                    const size = 0.8 + (k.count / maxCount) * 1.5;
                    const opacity = 0.4 + (k.count / maxCount) * 0.6;
                    return (
                        <span 
                            key={i} 
                            style={{ fontSize: `${size}rem`, opacity }}
                            className="font-black uppercase tracking-tighter text-indigo-400 hover:text-pink-400 transition-colors cursor-default"
                        >
                            {k.term}
                        </span>
                    );
                })}
            </div>
        );
    };

    // --- SKILL STAGE TRACKER ---
    const SkillStageTracker = () => {
        const stages = [
            { id: 'EVIDENCE', label: 'Evidence-Based', active: !!persistentMarketAnalysis, icon: ShieldCheck },
            { id: 'RESUME', label: 'Resume-Based', active: !!persistentProductionResult, icon: FileText },
            { id: 'PROJECT', label: 'Project-Based', active: !!persistentResurrectionResult, icon: Database },
            { id: 'CRYSTAL', label: 'Crystallized', active: !!persistentProductionResult && !!persistentResurrectionResult, icon: Zap },
        ];

        return (
            <div className="flex items-center justify-between w-full px-4 py-3 bg-slate-900/80 border border-slate-800 rounded-xl mb-6 shadow-inner">
                {stages.map((s, i) => (
                    <React.Fragment key={s.id}>
                        <div className={`flex flex-col items-center gap-1 ${s.active ? 'text-emerald-400' : 'text-slate-600'}`}>
                            <s.icon size={18} className={s.active ? 'animate-pulse' : ''} />
                            <span className="text-[10px] font-bold uppercase tracking-widest">{s.label}</span>
                        </div>
                        {i < stages.length - 1 && (
                            <div className={`h-px flex-1 mx-4 ${s.active && stages[i+1].active ? 'bg-emerald-500' : 'bg-slate-800'}`} />
                        )}
                    </React.Fragment>
                ))}
            </div>
        );
    };

    // --- ONE NOTE SINGLETON GENERATOR ---
    const masterSingleton = useMemo(() => {
        if (!persistentMarketAnalysis || !persistentProductionResult) return null;
        
        const dateStr = new Date().toLocaleDateString();
        const role = persistentMarketAnalysis.ghostAnalysis.verdict || "Target Role";
        
        return {
            title: `MASTER: ${role} (${dateStr})`,
            content: `
<html>
<head>
<style>
  body { font-family: 'Segoe UI', Calibri, sans-serif; color: #333; line-height: 1.5; }
  h1 { color: #2b579a; border-bottom: 1px solid #ccc; padding-bottom: 4px; margin-top: 24px; font-size: 18pt; }
  h2 { color: #444; margin-top: 16px; font-size: 14pt; }
  h3 { color: #666; margin-top: 12px; font-size: 12pt; }
  .metric { font-weight: bold; color: #d83b01; }
  .highlight { background-color: #fff4ce; padding: 2px 4px; }
  .section { margin-bottom: 24px; }
  ul { margin-top: 4px; }
  code { background-color: #f4f4f4; padding: 2px 4px; border-radius: 4px; font-family: Consolas, monospace; }
  pre { background-color: #f4f4f4; padding: 10px; border-radius: 4px; font-family: Consolas, monospace; white-space: pre-wrap; }
</style>
</head>
<body>
  <div class="section">
    <h1>1. The Target (Job Description)</h1>
    <p><b>Role Viability:</b> <span class="metric">${persistentMarketAnalysis.viabilityScore}/100</span><br/>
    <b>Ghost Probability:</b> <span class="metric">${persistentMarketAnalysis.ghostAnalysis.score}%</span></p>
    
    <h3>Mission Profile</h3>
    <p>${persistentMarketAnalysis.companyProfile.mission}</p>
    
    <h3>Key Keywords</h3>
    <ul>
      ${persistentMarketAnalysis.keywords.map(k => `<li><b>${k.term}</b>: ${k.count} mentions</li>`).join('')}
    </ul>
  </div>

  <div class="section">
    <h1>2. The Asset (Lazarus Project)</h1>
    ${persistentResurrectionResult ? `
      <p><b>Project ID:</b> <code>${persistentResurrectionResult.projectId}</code><br/>
      <b>Tech Stack:</b> ${(persistentResurrectionResult.techStack || []).join(', ')}</p>
      
      <h3>Alignment Strategy</h3>
      ${!persistentResurrectionResult.modernizationStrategy ? 
        `<p><i>No modernization strategy provided.</i></p>` :
        typeof persistentResurrectionResult.modernizationStrategy === 'string' ? 
        `<p>${persistentResurrectionResult.modernizationStrategy}</p>` : 
        `
        <h4>Skills Mapping</h4>
        <ul>
          ${Object.entries(persistentResurrectionResult.modernizationStrategy?.skillsMapping || {}).map(([skill, repo]) => `<li><b>${skill}</b>: ${typeof repo === 'string' ? repo : (repo as any)?.primarySource || (repo as any)?.repository || JSON.stringify(repo)}</li>`).join('')}
        </ul>
        <h4>Modernization Steps</h4>
        <ol>
          ${(persistentResurrectionResult.modernizationStrategy?.steps || (persistentResurrectionResult.modernizationStrategy as any)?.actionPlan || []).map((step: any) => `<li>${step.description || step.details}</li>`).join('')}
        </ol>
        `
      }

      <h3>Project Context</h3>
      <pre>${persistentResurrectionResult.modernReadme}</pre>
    ` : '<p><i>*No Lazarus Project Linked*</i></p>'}
  </div>

  <div class="section">
    <h1>3. The Angle (Spin Strategy)</h1>
    <p><b>Theme:</b> <span class="highlight">${persistentProductionResult.strategy.theme}</span><br/>
    <b>Tone:</b> ${persistentProductionResult.strategy.tone}</p>
    
    <h3>Narrative Arc</h3>
    <p>${persistentProductionResult.trajectory.narrative}</p>

    ${orchestratorAdvice ? `<h3>Strategic Advice</h3><p>${orchestratorAdvice}</p>` : ''}

    <h3>Target Pain Points</h3>
    <ul>
      ${persistentProductionResult.strategy.painPoints.map(p => `<li>${p}</li>`).join('')}
    </ul>
  </div>

  <div class="section">
    <h1>4. Draft Artifacts</h1>
    <h3>Subject Line</h3>
    <p>${persistentProductionResult.emailStructure.subject}</p>
    
    <h3>Hook</h3>
    <p>${persistentProductionResult.emailStructure.openingHook}</p>
    
    <h3>Value Prop</h3>
    <p>${persistentProductionResult.emailStructure.valueProposition}</p>
    
    <h3>Closing</h3>
    <p>${persistentProductionResult.emailStructure.closingAsk}</p>
  </div>

  <div class="section">
    <h1>5. Comparison Zone</h1>
    <p><i>(Drag and drop comparison resumes or other job descriptions here)</i></p>
    <ul>
      <li>[ ] Competitor A</li>
      <li>[ ] Competitor B</li>
    </ul>
  </div>
</body>
</html>
`
        };
    }, [persistentMarketAnalysis, persistentResurrectionResult, persistentProductionResult, orchestratorAdvice]);

    const handleRunAnalysis = async () => {
        setIsProcessing(true);
        setRawErrorData(null);
        setPersistentResurrectionResult(null);
        
        const ai = AIFeatureMan.getInstance();
        const governance = RoutingService.getQuotaConfig();
        const isSim = governance.simulationMode;
        const simPrefix = isSim ? "[MOCK] " : "";
        
        try {
            if (mode === 'MARKET_FORENSICS') {
                if (!persistentJobDescription.trim()) {
                    setIsProcessing(false);
                    return;
                }
                
                // 1. Validation
                onLog([{ timestamp: new Date().toISOString(), action: 'DISPATCH', status: 'PENDING', details: `${simPrefix}Dispatching Job Viability Check (Flash)...` }]);
                setCrystallizationLog(prev => [...prev, { role: 'ANALYST', message: 'Initiating viability scan on raw JD...' }]);
                const validation = await ai.validateJobViability(persistentJobDescription);
                
                // 2. Forensics
                onLog([{ timestamp: new Date().toISOString(), action: 'DISPATCH', status: 'PENDING', details: `${simPrefix}Dispatching Market Forensics (Pro / Deep Reasoning)...` }]);
                setCrystallizationLog(prev => [...prev, { role: 'ANALYST', message: 'Extracting semantic keywords and pain points for crystallization.' }]);
                
                const forensics = await ai.performMarketForensics(persistentJobDescription);
                
                const safeAnalysis = { 
                    ...forensics, 
                    viabilityScore: validation?.viabilityScore ?? 0 
                };

                setPersistentMarketAnalysis(safeAnalysis);
                onAnalysisComplete(JSON.stringify(safeAnalysis, null, 2));
                
                // Auto-Assimilate into RAG
                await RoutingService.createNexusItem(
                    'IPM.Post.Nexus.RAG',
                    `Market Forensics: ${safeAnalysis.keywords.slice(0, 3).map(k => k.term).join(', ')}`,
                    JSON.stringify(safeAnalysis, null, 2),
                    { source: 'REFINERY_FORENSICS', viability: safeAnalysis.viabilityScore }
                );

                setActiveTab('ANALYSIS');

                // 3. LAZARUS LINK
                const agentStatus = (isSim && !governance.allowLiveAgent) ? "[MOCK] " : "[LIVE AGENT] ";
                
                onLog([{ timestamp: new Date().toISOString(), action: 'LAZARUS_LINK', status: 'PENDING', details: `${agentStatus}Forensics Complete. Pinging GitHub Models...` }]);
                setCrystallizationLog(prev => [...prev, { role: 'ARCHITECT', message: 'Scanning project repositories to find evidence-based technical alignment.' }]);
                const currentGoals = await RoutingService.getRelevantGoals();
                
                const rezResultRaw = await RoutingService.runAgenticWorkflow('RESURRECT_PROJECT', { 
                    jobContext: persistentJobDescription,
                    goals: currentGoals
                });

                console.log("📦 [Refinery] Raw Result from RoutingService:", rezResultRaw);
                onLog([{ timestamp: new Date().toISOString(), action: 'DEBUG', status: 'WARNING', details: `Raw Type: ${typeof rezResultRaw}` }]);

                let contentString = "";
                let extraMeta = {};

                if (typeof rezResultRaw === 'string') {
                    contentString = rezResultRaw;
                } else if (rezResultRaw && typeof rezResultRaw === 'object') {
                    if (rezResultRaw.meta) {
                        extraMeta = rezResultRaw.meta;
                    }
                    if (rezResultRaw.text) {
                        contentString = rezResultRaw.text;
                    } else if (rezResultRaw.candidates?.[0]?.content?.parts?.[0]?.text) {
                        contentString = rezResultRaw.candidates[0].content.parts[0].text;
                    } else {
                        // Fallback: If it's already an object but doesn't have .text, treat the object itself as the result
                        contentString = JSON.stringify(rezResultRaw);
                    }
                }

                // Sanitize markdown blocks if present
                contentString = contentString.trim();
                const jsonStart = contentString.indexOf('{');
                const jsonEnd = contentString.lastIndexOf('}');
                
                if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
                    contentString = contentString.substring(jsonStart, jsonEnd + 1);
                } else {
                    contentString = contentString.replace(/^```(?:json)?\s*/, '').replace(/\s*```$/, '');
                }
                
                try {
                    // Safety check for obvious non-JSON strings
                    if (contentString.startsWith('[MOCK') || contentString.startsWith('SIMULATION_MODE')) {
                         // Don't throw, just use fallback
                         throw new Error("Received Raw Mock String instead of JSON");
                    }

                    let rezResult = JSON.parse(contentString);
                    
                    // Unwrap if the model returned it nested under a "ResurrectionResult" key
                    if (rezResult.ResurrectionResult) {
                        rezResult = rezResult.ResurrectionResult;
                    }

                    const liveRepos = (extraMeta as any).scannedRepos;
                    if (liveRepos && Array.isArray(liveRepos) && liveRepos.length > 0) {
                        rezResult.availableRepositories = liveRepos;
                    } else {
                        rezResult.availableRepositories = rezResult.availableRepositories || [];
                    }

                    const liveAnswers = (extraMeta as any).scannedAnswers;
                    if (liveAnswers && Array.isArray(liveAnswers) && liveAnswers.length > 0) {
                        rezResult.availableAnswers = liveAnswers;
                    } else {
                        rezResult.availableAnswers = rezResult.availableAnswers || [];
                    }
                    
                    setPersistentResurrectionResult(rezResult);
                    onLog([{ timestamp: new Date().toISOString(), action: 'LAZARUS_LINK', status: 'SUCCESS', details: "Project Resurrected." }]);
                } catch (parseError: any) {
                    console.error("Refinery: Failed to parse Lazarus result", parseError);
                    console.debug("Raw Content String:", contentString);
                    
                    setRawErrorData(contentString);
                    
                    // FALLBACK: Construct a synthetic result from the raw string
                    // This allows the UI to show the Agent's reasoning even if it didn't output pure JSON.
                    setPersistentResurrectionResult({
                        projectId: "RAW_RESPONSE_FALLBACK",
                        modernReadme: `### Agent Response (Raw)\n\n${contentString.substring(0, 500)}...`,
                        resumeBullets: ["See raw agent output."],
                        techStack: ["Unknown"],
                        modernizationStrategy: contentString, // Put full text here
                        verificationPlan: ["Manual Review"],
                        availableRepositories: [],
                        availableAnswers: []
                    });
                    
                    onLog([{ timestamp: new Date().toISOString(), action: 'LAZARUS_LINK', status: 'WARNING', details: "JSON Parse Error (Using Raw Fallback)" }]);
                }

                // 4. Orchestration
                onLog([{ timestamp: new Date().toISOString(), action: 'DISPATCH', status: 'PENDING', details: `${simPrefix}Dispatching Strategy to Overseer...` }]);
                setCrystallizationLog(prev => [...prev, { role: 'STRATEGIST', message: 'Synthesizing Analyst and Architect findings into a unified narrative.' }]);
                const orchestration = await ai.orchestrateWorkflow(sourceEmail || { note: "Manual Text Input" }, safeAnalysis);
                setOrchestratorAdvice(orchestration.strategicAdvice);
                setCrystallizationLog(prev => [...prev, { role: 'STRATEGIST', message: 'Crystallization Complete. Strategy ready for Spin Doctoring.' }]);
                
                onLog([{ timestamp: new Date().toISOString(), action: 'REFINERY_COMPLETE', status: 'SUCCESS', details: "Cycle Complete." }]);

            }
        } catch (e: any) {
            console.error("Refinery Critical Error:", e);
            onLog([{ timestamp: new Date().toISOString(), action: 'CRITICAL_FAILURE', status: 'FAILURE', details: e.message }]);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleImportEmail = async () => {
        setIsProcessing(true);
        try {
            onLog([{ timestamp: new Date().toISOString(), action: 'INGEST', status: 'PENDING', details: 'Importing active email content...' }]);
            const body = await RoutingService.getCurrentEmailBody();
            if (body) {
                setPersistentJobDescription(body);
                onLog([{ timestamp: new Date().toISOString(), action: 'INGEST', status: 'SUCCESS', details: 'Email content loaded.' }]);
            }
        } catch (e: any) {
            onLog([{ timestamp: new Date().toISOString(), action: 'INGEST', status: 'FAILURE', details: e.message }]);
            // Fallback for simulation/browser dev
            if (e.message.includes("Office.js")) {
                 alert("Office.js context is missing. If you are in a browser, please paste the email manually.");
            }
        } finally {
            setIsProcessing(false);
        }
    };

    const handleRunSpin = async () => {
        if (!persistentMarketAnalysis || !persistentJobDescription) return;
        
        setIsProcessing(true);
        const ai = AIFeatureMan.getInstance();
        try {
            onLog([{ timestamp: new Date().toISOString(), action: 'SPIN_DOCTOR', status: 'PENDING', details: "Activating Spin Doctor Agent..." }]);
            const context = persistentResurrectionResult || undefined;
            const result = await ai.performSpinDoctor(persistentJobDescription, persistentMarketAnalysis, context);
            setPersistentProductionResult(result);
            
            // Auto-Assimilate into RAG
            await RoutingService.createNexusItem(
                'IPM.Post.Nexus.RAG',
                `Spin Strategy: ${result.strategy.theme}`,
                JSON.stringify(result, null, 2),
                { source: 'REFINERY_SPIN', theme: result.strategy.theme }
            );

            // Extract skills from the strategy and add to pending drills immediately
            if (result.strategy && result.strategy.keywords && result.strategy.keywords.length > 0) {
                const newSkills = result.strategy.keywords.slice(0, 5);
                setPendingDrills(prev => {
                    const updated = [...new Set([...newSkills, ...prev])];
                    return updated;
                });
                onLog([{ timestamp: new Date().toISOString(), action: 'SKILL_DRILL', status: 'SUCCESS', details: `Queued ${newSkills.length} skills for drilling based on Spin Strategy.` }]);
            }

            onLog([{ timestamp: new Date().toISOString(), action: 'SPIN_DOCTOR', status: 'SUCCESS', details: "Narrative Strategy Generated." }]);
            setActiveTab('STRATEGY');
        } catch (e: any) {
            onLog([{ timestamp: new Date().toISOString(), action: 'SPIN_DOCTOR', status: 'FAILURE', details: e.message }]);
            alert(`Strategy Generation Failed: ${e.message}`);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleRunGauntlet = () => {
        if (!persistentMarketAnalysis || !persistentProductionResult) return;
        setIsProcessing(true);
        setTimeout(() => {
            const results: AdversaryResult[] = [];
            const keywords = persistentMarketAnalysis.keywords.map(k => k.term.toLowerCase());
            const draftText = ((persistentProductionResult.emailStructure?.valueProposition || "") + " " + (persistentProductionResult.emailStructure?.narrativeBridge || "")).toLowerCase();
            const hitCount = keywords.filter(k => draftText.includes(k)).length;
            const atsScore = Math.min(100, Math.round((hitCount / Math.max(keywords.length, 1)) * 100));
            results.push({
                adversary: 'ATS_GATEKEEPER',
                status: atsScore > 60 ? 'SURVIVED' : 'DAMAGED',
                damageReport: atsScore > 60 ? `Pass. Keyword density ${atsScore}%.` : `Critical Failure. Only ${atsScore}% of keywords detected.`,
                survivalProbability: atsScore
            });
            const hookLen = persistentProductionResult.emailStructure?.openingHook?.length || 0;
            const isScannable = (persistentProductionResult.emailStructure?.valueProposition?.length || 0) < 150;
            const recScore = (hookLen < 120 ? 50 : 0) + (isScannable ? 50 : 0);
            results.push({
                adversary: 'RECRUITER_6SEC',
                status: recScore > 70 ? 'SURVIVED' : 'KILLED',
                damageReport: hookLen > 120 ? "Hook too long. Recruiter lost interest." : "Hook is punchy. Good visual flow.",
                survivalProbability: recScore
            });
            const fluffWords = ['synergy', 'innovative', 'passionate', 'hardworking'];
            const fluffCount = fluffWords.filter(w => draftText.includes(w)).length;
            const execScore = Math.max(0, 100 - (fluffCount * 25));
            results.push({
                adversary: 'EXECUTIVE_SKEPTIC',
                status: execScore > 80 ? 'SURVIVED' : 'DAMAGED',
                damageReport: fluffCount > 0 ? `Detected ${fluffCount} fluff words. Verification needed.` : "No fluff detected. Metrics-driven.",
                survivalProbability: execScore
            });
            setGauntletResults(results);
            setIsProcessing(false);
            onLog([{ timestamp: new Date().toISOString(), action: 'GAUNTLET_RUN', status: 'SUCCESS', details: "Adversarial simulation complete." }]);
        }, 1500);
    };

    const handleOptimize = async () => {
        if (!persistentProductionResult || !gauntletResults) return;
        setIsOptimizing(true);
        const previousStrategy = persistentProductionResult;
        const ai = AIFeatureMan.getInstance();
        try {
            onLog([{ timestamp: new Date().toISOString(), action: 'OPTIMIZATION_LOOP', status: 'PENDING', details: "Applying fixes based on Gauntlet report..." }]);
            const optimizedResult = await ai.optimizeStrategy(previousStrategy, gauntletResults);
            setPersistentProductionResult(optimizedResult);
            setGauntletResults(null); 
            onLog([{ timestamp: new Date().toISOString(), action: 'OPTIMIZATION_LOOP', status: 'SUCCESS', details: "Strategy Patched. Switching to View." }]);
            setActiveTab('STRATEGY'); 
        } catch (e: any) {
             onLog([{ timestamp: new Date().toISOString(), action: 'OPTIMIZATION_LOOP', status: 'FAILURE', details: e.message }]);
        } finally {
            setIsOptimizing(false);
        }
    };

    const handlePreviewReport = () => {
        if (!masterSingleton) return;
        
        // Save to localStorage for the new tab to pick up
        localStorage.setItem('msa_popout_report', masterSingleton.content);
        
        const url = window.location.origin + '/analysis?popout=true';

        // RUNIT PROTOCOL: Use native Office API if available to break sandbox
        if (typeof Office !== 'undefined' && Office.context?.requirements?.isSetSupported('OpenBrowserWindowApi', '1.1')) {
            Office.context.ui.openBrowserWindow(url);
            onLog([{ timestamp: new Date().toISOString(), action: 'OFFICE_POPUP_OPENED', status: 'SUCCESS', details: "Opening report via Office Browser API." }]);
        } else {
            // Fallback for standard web or older Office clients
            const a = document.createElement('a');
            a.href = url;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            onLog([{ timestamp: new Date().toISOString(), action: 'POPUP_OPENED', status: 'SUCCESS', details: "Opening report via standard link." }]);
        }
    };

    const handleSyncToOneNote = async () => {
        if (!masterSingleton || !persistentProductionResult) return;
        setIsSyncing(true);
        try {
            const pages = [
                masterSingleton,
                ...persistentProductionResult.oneNoteDrafts.map(d => ({ title: d.title, content: d.content }))
            ];
            await RoutingService.syncBatchToOneNote("Career_Strategy_Notebook", pages);
            setSyncComplete(true);
            onLog([{ timestamp: new Date().toISOString(), action: 'ONENOTE_SYNC', status: 'SUCCESS', details: `Pushed ${pages.length} pages to OneNote.` }]);
        } catch (e: any) {
            onLog([{ timestamp: new Date().toISOString(), action: 'ONENOTE_SYNC', status: 'FAILURE', details: e.message }]);
        } finally {
            setIsSyncing(false);
        }
    };

    const handleCommitToPipeline = async () => {
        if (!persistentMarketAnalysis || !persistentProductionResult) return;
        setIsCommitting(true);
        try {
             onLog([{ timestamp: new Date().toISOString(), action: 'PIPELINE_COMMIT', status: 'PENDING', details: "Operationalizing Strategy as Task..." }]);
             await RoutingService.createJobApplicationTask(persistentMarketAnalysis, persistentProductionResult);

             setCommitSuccess(true);
             onLog([{ timestamp: new Date().toISOString(), action: 'PIPELINE_COMMIT', status: 'SUCCESS', details: "Strategy operationalized. View in Simulation." }]);
        } catch (e: any) {
             onLog([{ timestamp: new Date().toISOString(), action: 'PIPELINE_COMMIT', status: 'FAILURE', details: e.message }]);
        } finally {
             setIsCommitting(false);
        }
    };
    
    // --- COPILOT HANDOFF HANDLER ---
    const handleCreateBriefing = async () => {
        if (!persistentMarketAnalysis || !persistentProductionResult) return;
        setIsBriefing(true);
        setBriefingContent(null);
        setSystemContextPrompt(null);
        
        try {
            onLog([{ timestamp: new Date().toISOString(), action: 'COPILOT_HANDOFF', status: 'PENDING', details: "Bundling context for Outlook Copilot..." }]);
            
            // 1. Update Task & Get Briefing Body
            const content = await RoutingService.createCopilotBriefing(persistentMarketAnalysis, persistentProductionResult, persistentResurrectionResult, orchestratorAdvice);
            setBriefingContent(content);
            
            // 2. Generate System Prompt for Copilot Chat
            const prompt = RoutingService.generateSystemContextPrompt(persistentProductionResult);
            setSystemContextPrompt(prompt);
            
            onLog([{ timestamp: new Date().toISOString(), action: 'COPILOT_HANDOFF', status: 'SUCCESS', details: "Task Updated. Copilot Prompt Ready." }]);
        } catch (e: any) {
            onLog([{ timestamp: new Date().toISOString(), action: 'COPILOT_HANDOFF', status: 'FAILURE', details: e.message }]);
        } finally {
            setIsBriefing(false);
        }
    }

    const handleIngestSentItem = async () => {
        const task = (await RoutingService.fetchOutlookItems()).find(t => t.type === 'TaskItem' && t.subject === `Apply: ${persistentProductionResult?.strategy.theme}`);
        if (!task) return;
        
        setIsIngestingSent(true);
        try {
            await RoutingService.ingestSentItem(task.id);
            onLog([{ timestamp: new Date().toISOString(), action: 'RESPONSE_SYNC', status: 'SUCCESS', details: "Scanning Sent Items... Found Reply." }]);
            setBriefingContent(null); // Close modal on success
        } catch (e: any) {
            onLog([{ timestamp: new Date().toISOString(), action: 'RESPONSE_SYNC', status: 'FAILURE', details: e.message }]);
        } finally {
            setIsIngestingSent(false);
        }
    };

    const handleIngestChat = async () => {
        if (!manualChatInput.trim()) return;
        const task = (await RoutingService.fetchOutlookItems()).find(t => t.type === 'TaskItem' && t.subject === `Apply: ${persistentProductionResult?.strategy.theme}`);
        if (!task) return;

        setIsIngestingChat(true);
        try {
            await RoutingService.ingestChatArtifact(task.id, manualChatInput);
            onLog([{ timestamp: new Date().toISOString(), action: 'ARTIFACT_SAVE', status: 'SUCCESS', details: "Saved Copilot Chat to Neural Memory." }]);
            setManualChatInput('');
        } catch (e: any) {
            onLog([{ timestamp: new Date().toISOString(), action: 'ARTIFACT_SAVE', status: 'FAILURE', details: e.message }]);
        } finally {
            setIsIngestingChat(false);
        }
    };

    // Helper to check if current result is optimized
    const isOptimized = persistentProductionResult?.iteration && persistentProductionResult.iteration > 1;

    const handleFlush = async () => {
        try {
            await fetch('/api/flush', { method: 'POST' });
            onLog([{ timestamp: new Date().toISOString(), action: 'SYSTEM', status: 'SUCCESS', details: 'Quotas Flushed Manually' }]);
            alert('System Quotas Reset.');
        } catch (e) {
            alert('Flush Failed');
        }
    };

    return (
        <div className="flex flex-col h-full bg-slate-950 overflow-hidden relative">
            {/* ... (Header) ... */}
             <div className="flex-shrink-0 p-6 border-b border-slate-800 bg-slate-900/50">
                <div className="flex justify-between items-center mb-4">
                    <div>
                        <h2 className="text-2xl font-black text-white uppercase tracking-wider flex items-center gap-3">
                            <Target className="text-pink-500" />
                            Refinery <span className="text-slate-600 text-sm align-top mt-1">v2.0</span>
                            <button onClick={handleFlush} className="ml-2 text-[10px] text-slate-600 hover:text-red-400" title="Emergency Flush Quotas">
                                [FLUSH]
                            </button>
                        </h2>
                        <p className="text-slate-400 text-xs font-mono mt-1">Intelligence Extraction & Strategy Engine</p>
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                         <button 
                            onClick={() => setActiveTab('INPUT')} 
                            className={`flex-shrink-0 px-3 py-1.5 rounded text-xs font-bold uppercase transition-all whitespace-nowrap ${activeTab === 'INPUT' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
                        >
                            Input
                        </button>
                        <button 
                            onClick={() => setActiveTab('ANALYSIS')} 
                            disabled={!persistentMarketAnalysis}
                            className={`flex-shrink-0 px-3 py-1.5 rounded text-xs font-bold uppercase transition-all whitespace-nowrap ${activeTab === 'ANALYSIS' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white disabled:opacity-30'}`}
                        >
                            Analysis
                        </button>
                        <button 
                            onClick={() => setActiveTab('STRATEGY')} 
                            disabled={!persistentProductionResult && !persistentMarketAnalysis} 
                            className={`flex-shrink-0 px-3 py-1.5 rounded text-xs font-bold uppercase transition-all whitespace-nowrap ${activeTab === 'STRATEGY' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white disabled:opacity-30'}`}
                        >
                            Strategy
                        </button>
                        <button 
                            onClick={() => setActiveTab('GAUNTLET')} 
                            disabled={!persistentProductionResult} 
                            className={`flex-shrink-0 px-3 py-1.5 rounded text-xs font-bold uppercase transition-all whitespace-nowrap flex items-center gap-1 ${activeTab === 'GAUNTLET' ? 'bg-red-600 text-white' : 'text-slate-400 hover:text-red-400 disabled:opacity-30'}`}
                        >
                            <Shield size={12} /> Gauntlet
                        </button>
                    </div>
                </div>
            </div>

            {/* MAIN CONTENT SCROLL */}
            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                <div className="max-w-5xl mx-auto">
                    <SkillStageTracker />
                </div>

                {activeTab === 'INPUT' && (
                     <div className="max-w-4xl mx-auto space-y-6">
                        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2 text-slate-300">
                                    <Briefcase size={18} />
                                    <h3 className="font-bold text-sm uppercase tracking-wide">Job Description / Context</h3>
                                </div>
                                <button
                                    onClick={handleImportEmail}
                                    disabled={isProcessing}
                                    className="flex items-center gap-1 text-[10px] bg-slate-800 hover:bg-slate-700 text-white px-3 py-1 rounded transition-colors uppercase font-bold tracking-wider"
                                >
                                    <Download size={12} /> Import Email
                                </button>
                            </div>
                            <textarea 
                                value={persistentJobDescription}
                                onChange={(e) => setPersistentJobDescription(e.target.value)}
                                placeholder="Paste Job Description, Email content, or Project Context here..."
                                className="w-full h-64 bg-slate-950 border border-slate-800 rounded-lg p-4 text-sm font-mono text-slate-300 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
                            />
                            <div className="mt-4 flex justify-end">
                                <button 
                                    onClick={handleRunAnalysis}
                                    disabled={isProcessing || !persistentJobDescription.trim()}
                                    className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-50 shadow-lg shadow-indigo-500/20"
                                >
                                    {isProcessing ? <Loader2 className="animate-spin" size={16} /> : <Zap size={16} />}
                                    {isProcessing ? 'Refining...' : 'Execute Analysis'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
                
                {/* ... (ANALYSIS Tab - same as before) ... */}
                {activeTab === 'ANALYSIS' && persistentMarketAnalysis && (
                    <div className="max-w-5xl mx-auto space-y-6">
                        {/* WORD CLOUD SECTION */}
                        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                            <div className="flex items-center gap-2 mb-4 text-pink-400">
                                <Hash size={18} />
                                <h3 className="font-bold text-sm uppercase tracking-wide">JD Word Cloud (Keyword Density)</h3>
                            </div>
                            <WordCloud keywords={persistentMarketAnalysis.keywords} />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
                                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-2">Viability Score</div>
                                <div className={`text-4xl font-mono font-bold ${persistentMarketAnalysis.viabilityScore > 70 ? 'text-emerald-400' : 'text-amber-400'}`}>
                                    {persistentMarketAnalysis.viabilityScore}<span className="text-base text-slate-600">/100</span>
                                </div>
                            </div>
                            <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
                                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-2">Ghost Probability</div>
                                <div className={`text-4xl font-mono font-bold ${persistentMarketAnalysis.ghostAnalysis.isGhost ? 'text-red-400' : 'text-slate-200'}`}>
                                    {persistentMarketAnalysis.ghostAnalysis.score}<span className="text-base text-slate-600">%</span>
                                </div>
                                <div className="text-xs text-slate-400 mt-1 truncate">{persistentMarketAnalysis.ghostAnalysis.verdict}</div>
                            </div>
                             <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
                                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-2">Orchestrator</div>
                                <div className="text-sm text-slate-300 line-clamp-3 leading-relaxed">
                                    {orchestratorAdvice || (isProcessing ? "Synthesizing strategy..." : "Awaiting Analysis...")}
                                </div>
                            </div>
                        </div>

                        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                            <div className="flex items-center gap-2 mb-4 text-indigo-400">
                                <FileText size={18} />
                                <h3 className="font-bold text-sm uppercase tracking-wide">Deep Forensics</h3>
                            </div>
                            <div className="prose prose-invert max-w-none">
                                <MarkdownRenderer content={persistentMarketAnalysis.critique || ""} />
                            </div>
                        </div>

                        {/* CRYSTALLIZATION LOG */}
                        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                            <div className="flex items-center gap-2 mb-4 text-amber-400">
                                <MessageSquare size={18} />
                                <h3 className="font-bold text-sm uppercase tracking-wide">Crystallization Log (Agent Debate)</h3>
                            </div>
                            <div className="space-y-3">
                                {crystallizationLog.length === 0 && (
                                    <p className="text-xs text-slate-600 italic">No debate recorded for this cycle.</p>
                                )}
                                {crystallizationLog.map((log, i) => (
                                    <div key={i} className="flex gap-3 text-xs border-b border-slate-800 pb-2 last:border-0">
                                        <span className={`font-black tracking-tighter w-20 shrink-0 ${
                                            log.role === 'STRATEGIST' ? 'text-pink-400' :
                                            log.role === 'ANALYST' ? 'text-blue-400' : 'text-emerald-400'
                                        }`}>{log.role}</span>
                                        <span className="text-slate-400">{log.message}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        
                        {persistentResurrectionResult && (
                             <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 border-l-4 border-l-emerald-500">
                                <div className="flex flex-col gap-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-emerald-400">
                                            <Database size={18} />
                                            <h3 className="font-bold text-sm uppercase tracking-wide">Lazarus Project Link</h3>
                                        </div>
                                        <span className="text-xs font-mono text-slate-500 bg-slate-950 px-2 py-1 rounded">
                                            PID: {persistentResurrectionResult.projectId}
                                        </span>
                                    </div>
                                    
                                    <div className="bg-slate-950/50 border border-slate-800 rounded-lg p-3">
                                        <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-2 flex items-center gap-1">
                                            <GitBranch size={12} /> Available Repositories (Scanned by Agent)
                                        </div>
                                        {persistentResurrectionResult.availableRepositories && persistentResurrectionResult.availableRepositories.length > 0 ? (
                                            <div className="flex flex-wrap gap-2">
                                                {persistentResurrectionResult.availableRepositories.map(repo => (
                                                    <span key={repo} className="text-[10px] px-2 py-1 bg-slate-800 text-indigo-300 rounded font-mono border border-slate-700">
                                                        {repo}
                                                    </span>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-xs text-slate-600 font-mono">No accessible repositories found. (Check GITHUB_TOKEN)</div>
                                        )}
                                    </div>

                                    {persistentResurrectionResult.availableAnswers && persistentResurrectionResult.availableAnswers.length > 0 && (
                                        <div className="bg-slate-950/50 border border-slate-800 rounded-lg p-3 mt-2">
                                            <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-2 flex items-center gap-1">
                                                <MessageSquare size={12} /> Available StackExchange Answers (Scanned by Agent)
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                {persistentResurrectionResult.availableAnswers.map(answer => (
                                                    <a key={answer} href={answer} target="_blank" rel="noopener noreferrer" className="text-[10px] px-2 py-1 bg-slate-800 text-blue-300 rounded font-mono border border-slate-700 hover:bg-slate-700 truncate">
                                                        {answer}
                                                    </a>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    
                                    <div className="text-sm text-slate-300">
                                        {typeof persistentResurrectionResult.modernizationStrategy === 'string' ? (
                                            persistentResurrectionResult.modernizationStrategy
                                        ) : (
                                            <div className="flex flex-col gap-4 mt-2">
                                                <div className="bg-slate-950/50 border border-slate-800 rounded-lg p-4">
                                                    <h4 className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-3">Skills Mapping</h4>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                        {Object.entries(persistentResurrectionResult.modernizationStrategy?.skillsMapping || {}).map(([skill, repo]) => (
                                                            <div key={skill} className="flex flex-col bg-slate-900 p-2 rounded border border-slate-800">
                                                                <span className="text-xs font-bold text-emerald-400">{skill}</span>
                                                                <span className="text-[10px] font-mono text-slate-400 mt-1">
                                                                    {typeof repo === 'string' ? repo : (repo as any)?.primarySource || (repo as any)?.repository || JSON.stringify(repo)}
                                                                </span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="bg-slate-950/50 border border-slate-800 rounded-lg p-4">
                                                    <h4 className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-3">Modernization Steps</h4>
                                                    <div className="flex flex-col gap-3">
                                                        {(persistentResurrectionResult.modernizationStrategy?.steps || []).map((step: any) => (
                                                            <div key={step.step} className="flex gap-3 items-start">
                                                                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-900/50 text-emerald-400 flex items-center justify-center text-xs font-bold border border-emerald-800/50">
                                                                    {step.step}
                                                                </div>
                                                                <div className="text-sm text-slate-300 pt-0.5">
                                                                    {step.description}
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    
                                    {persistentResurrectionResult.verificationPlan && Array.isArray(persistentResurrectionResult.verificationPlan) ? (
                                        <div className="bg-slate-950 p-4 rounded-lg font-mono text-xs text-emerald-300 overflow-x-auto">
                                            <div className="text-[10px] text-slate-600 uppercase mb-2">Verification Plan</div>
                                            {persistentResurrectionResult.verificationPlan.map((step, i) => (
                                                <div key={i} className="flex gap-2 mb-1">
                                                    <span>[ ]</span>
                                                    <span>{step}</span>
                                                </div>
                                            ))}
                                        </div>
                                    ) : null}
                                </div>
                            </div>
                        )}
                        
                        <div className="flex justify-end">
                             <button 
                                onClick={handleRunSpin}
                                disabled={isProcessing}
                                className="flex items-center gap-2 px-6 py-2.5 bg-pink-600 hover:bg-pink-500 text-white rounded-lg font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-pink-500/20"
                             >
                                 {isProcessing ? <Loader2 className="animate-spin" size={16} /> : <Compass size={16} />}
                                 {isProcessing ? 'Spinning...' : 'Generate Spin Strategy'}
                             </button>
                        </div>
                    </div>
                )}

                {activeTab === 'STRATEGY' && (
                    <div className="max-w-7xl mx-auto space-y-6">
                        {!persistentProductionResult ? (
                            <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                                <Compass size={48} className="mb-4 opacity-50" />
                                <p className="text-sm">No strategy generated yet.</p>
                                <button 
                                    onClick={handleRunSpin}
                                    disabled={isProcessing}
                                    className="mt-4 text-pink-400 hover:text-pink-300 text-xs font-bold uppercase tracking-wider underline"
                                >
                                    Launch Spin Doctor
                                </button>
                            </div>
                        ) : (
                            <>
                                {/* ... (Top Strategy Cards) ... */}
                                <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 ${isOptimized ? 'border-2 border-emerald-500/30 p-2 rounded-2xl bg-emerald-950/10' : ''}`}>
                                    <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl relative overflow-hidden">
                                        <div className="absolute top-0 right-0 p-2 opacity-10"><Target size={64} /></div>
                                        <div className="flex justify-between items-start mb-2">
                                            <div className="text-[10px] text-pink-500 uppercase font-bold tracking-wider">Theme</div>
                                            {isOptimized && (
                                                <span className="text-[9px] bg-emerald-600 text-white px-2 py-0.5 rounded font-bold uppercase tracking-wider animate-pulse">
                                                    v{persistentProductionResult.iteration} Optimized
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-lg font-bold text-white mb-2">{persistentProductionResult.strategy.theme}</div>
                                        <div className="flex flex-wrap gap-1">
                                            {(persistentProductionResult.strategy?.keywords || []).map(k => (
                                                <span key={k} className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded">{k}</span>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
                                        <div className="text-[10px] text-indigo-500 uppercase font-bold tracking-wider mb-2">Narrative Arc</div>
                                        <div className="text-sm text-slate-300 mb-2">{persistentProductionResult.trajectory.narrative}</div>
                                        <div className="flex items-center gap-2 mt-2">
                                            <TrendingUp size={14} className={persistentProductionResult.trajectory.momentum === 'ACCELERATING' ? "text-emerald-400" : "text-amber-400"} />
                                            <span className="text-xs font-mono font-bold">{persistentProductionResult.trajectory.momentum}</span>
                                        </div>
                                    </div>
                                    <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
                                        <div className="text-[10px] text-amber-500 uppercase font-bold tracking-wider mb-2">Target Pain Points</div>
                                        <ul className="space-y-1">
                                            {(persistentProductionResult.strategy?.painPoints || []).map((p, i) => (
                                                <li key={i} className="text-xs text-slate-300 flex gap-2">
                                                    <span className="text-amber-500">•</span> {p}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                                
                                {persistentProductionResult.optimizationNotes && (
                                    <div className="bg-emerald-900/20 border border-emerald-500/30 p-4 rounded-xl flex gap-3 items-start animate-in fade-in slide-in-from-top-4">
                                        <Wand2 size={16} className="text-emerald-400 mt-0.5" />
                                        <div>
                                            <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wide">Optimization Applied</h4>
                                            <p className="text-xs text-slate-400 mt-1">{persistentProductionResult.optimizationNotes}</p>
                                        </div>
                                    </div>
                                )}

                                <div className="flex flex-col gap-6">
                                    {/* DEPLOYMENT BRIDGE BAR */}
                                    <div className="bg-gradient-to-r from-purple-900/30 to-slate-900 border border-purple-500/30 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-lg">
                                        <div className="flex items-center gap-4">
                                            <div className="p-3 bg-purple-600 rounded-lg text-white shadow-lg shadow-purple-500/20">
                                                <BookOpen size={24} />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-white text-sm">Deployment Bridge</h3>
                                                <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                                                    <span className="bg-slate-800 px-1.5 py-0.5 rounded text-white font-mono">1 Master</span>
                                                    <span className="bg-slate-800 px-1.5 py-0.5 rounded text-white font-mono">{persistentProductionResult.oneNoteDrafts?.length || 0} Variants</span>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-center gap-3">
                                             <button 
                                                onClick={handleCreateBriefing}
                                                disabled={isBriefing}
                                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                                                    isBriefing
                                                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                                                    : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20'
                                                }`}
                                            >
                                                {isBriefing ? <Loader2 size={16} className="animate-spin" /> : <Bot size={16} />}
                                                {isBriefing ? 'Bundling...' : 'Prepare Copilot Briefing'}
                                            </button>
                                            
                                            {syncComplete && (
                                                <div className="text-purple-400 text-xs font-bold flex items-center gap-1 animate-in fade-in">
                                                    <CheckCircle2 size={14} /> Synced
                                                </div>
                                            )}
                                            
                                            <button 
                                                onClick={handlePreviewReport}
                                                disabled={!masterSingleton}
                                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                                                    !masterSingleton 
                                                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                                                    : 'bg-slate-700 hover:bg-slate-600 text-white shadow-lg shadow-slate-500/10'
                                                }`}
                                                title="Open Full Page Report"
                                            >
                                                <Zap size={16} />
                                                Pop Out
                                            </button>

                                            <button 
                                                onClick={handleSyncToOneNote}
                                                disabled={isSyncing}
                                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                                                    isSyncing 
                                                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                                                    : 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-500/20'
                                                }`}
                                            >
                                                {isSyncing ? <Loader2 size={16} className="animate-spin" /> : <ExternalLink size={16} />}
                                                {isSyncing ? 'Pushing...' : 'Push to OneNote'}
                                            </button>

                                            <div className="w-px h-6 bg-slate-700 mx-1"></div>

                                            {commitSuccess ? (
                                                <div className="flex items-center gap-2">
                                                    <div className="text-emerald-400 text-xs font-bold flex items-center gap-1 animate-in fade-in">
                                                        <CheckCircle2 size={14} /> Active Task
                                                    </div>
                                                    <button 
                                                        onClick={() => onNavigate('/admin/simulation')}
                                                        className="text-[10px] underline text-slate-400 hover:text-white"
                                                    >
                                                        View in Dashboard
                                                    </button>
                                                </div>
                                            ) : (
                                                <button 
                                                    onClick={handleCommitToPipeline}
                                                    disabled={isCommitting}
                                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                                                        isCommitting
                                                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                                                        : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                                                    }`}
                                                >
                                                    {isCommitting ? <Loader2 size={16} className="animate-spin" /> : <PlayCircle size={16} />}
                                                    {isCommitting ? 'Committing...' : 'Commit to Pipeline'}
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {/* OUTLOOK DRAFT TEMPLATE */}
                                    {persistentProductionResult.emailStructure && (
                                        <div className={`bg-white text-slate-900 rounded-lg shadow-xl overflow-hidden border ${isOptimized ? 'border-emerald-400 ring-2 ring-emerald-400/20' : 'border-slate-300'}`}>
                                            <div className="bg-[#f3f2f1] border-b border-[#e1dfdd] p-4 flex flex-col gap-3">
                                                <div className="flex items-center gap-4 text-slate-500 text-xs border-b border-slate-200 pb-2">
                                                    <div className="flex items-center gap-1 cursor-pointer hover:text-slate-800"><span className="font-bold">Send</span></div>
                                                    <div className="h-4 w-px bg-slate-300"></div>
                                                    <div className="flex items-center gap-1 cursor-pointer hover:text-slate-800"><Paperclip size={12}/> Attach</div>
                                                    <div className="flex items-center gap-1 cursor-pointer hover:text-slate-800"><span className="font-bold">Discard</span></div>
                                                </div>

                                                <div className="flex flex-col gap-1.5">
                                                    <div className="flex items-center gap-2">
                                                        <span className="w-12 text-right text-xs font-semibold text-slate-500">To:</span>
                                                        <div className="flex-1 bg-white border border-[#e1dfdd] px-2 py-1 text-sm text-slate-800 rounded-sm">Hiring Manager</div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="w-12 text-right text-xs font-semibold text-slate-500">Cc:</span>
                                                        <div className="flex-1 bg-white border border-[#e1dfdd] px-2 py-1 text-sm text-slate-800 rounded-sm"></div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="w-12 text-right text-xs font-semibold text-slate-500">Subject:</span>
                                                        <div className="flex-1 bg-white border border-[#e1dfdd] px-2 py-1 text-sm font-semibold text-slate-800 rounded-sm">{persistentProductionResult.emailStructure.subject}</div>
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            <div className="p-8 font-sans text-sm leading-relaxed space-y-6 max-w-4xl mx-auto h-[500px] overflow-y-auto">
                                                <p className="text-slate-800">{persistentProductionResult.emailStructure.salutation}</p>
                                                <div className="group relative border-l-4 border-indigo-500 pl-4 py-1 hover:bg-indigo-50 transition-colors rounded-r-md">
                                                    <div className="absolute -left-[18px] top-0 text-[9px] font-bold text-indigo-500 -rotate-90 origin-top-left translate-y-12">HOOK</div>
                                                    <p className="text-slate-700">{persistentProductionResult.emailStructure.openingHook}</p>
                                                </div>
                                                <div className="group relative border-l-4 border-slate-400 pl-4 py-1 hover:bg-slate-50 transition-colors rounded-r-md">
                                                    <div className="absolute -left-[18px] top-0 text-[9px] font-bold text-slate-400 -rotate-90 origin-top-left translate-y-14">BRIDGE</div>
                                                    <p className="text-slate-700">{persistentProductionResult.emailStructure.narrativeBridge}</p>
                                                </div>
                                                <div className="group relative bg-[#f0f9f4] border border-[#d1e7dd] p-4 rounded-md">
                                                    <div className="absolute -top-2 left-4 bg-emerald-100 text-emerald-800 text-[9px] font-bold px-2 py-0.5 rounded border border-emerald-200">VALUE PROP</div>
                                                    <p className="text-emerald-900 font-medium">{persistentProductionResult.emailStructure.valueProposition}</p>
                                                </div>
                                                <div className="group relative border-l-4 border-amber-400 pl-4 py-1 hover:bg-amber-50 transition-colors rounded-r-md">
                                                    <div className="absolute -left-[18px] top-0 text-[9px] font-bold text-amber-500 -rotate-90 origin-top-left translate-y-16">PIVOT</div>
                                                    <p className="text-slate-600 italic">"{persistentProductionResult.emailStructure.differentiation}"</p>
                                                </div>
                                                <div className="group relative mt-6">
                                                    <p className="mb-4 text-slate-800 font-medium">{persistentProductionResult.emailStructure.closingAsk}</p>
                                                    <p className="whitespace-pre-line text-slate-600">{persistentProductionResult.emailStructure.signoff}</p>
                                                </div>
                                            </div>
                                            
                                            <div className="bg-[#f3f2f1] p-2 border-t border-[#e1dfdd] flex justify-end gap-2">
                                                <button className="flex items-center gap-1 px-3 py-1 bg-white border border-slate-300 rounded text-xs hover:bg-slate-50 text-slate-600">
                                                    <Edit3 size={12} /> Edit Template
                                                </button>
                                                 <button className="flex items-center gap-1 px-3 py-1 bg-indigo-600 border border-indigo-700 rounded text-xs hover:bg-indigo-700 text-white shadow-sm">
                                                    <Copy size={12} /> Copy to Clipboard
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                )}
                
                {activeTab === 'GAUNTLET' && (
                     <div className="max-w-5xl mx-auto space-y-6">
                        {!gauntletResults ? (
                            <div className="flex flex-col items-center justify-center h-96 text-slate-500 bg-slate-900 border border-slate-800 rounded-xl p-10 border-dashed">
                                <Shield size={64} className="mb-6 opacity-20" />
                                <h3 className="text-xl font-bold text-slate-300 mb-2">Adversarial Simulation</h3>
                                <p className="text-sm max-w-md text-center mb-8">
                                    Test your strategy against three simulated opponents:
                                    <br/>
                                    1. <strong>ATS Gatekeeper</strong> (Keywords)
                                    <br/>
                                    2. <strong>6-Second Recruiter</strong> (Scan-ability)
                                    <br/>
                                    3. <strong>Executive Skeptic</strong> (Fluff Detection)
                                </p>
                                <button 
                                    onClick={handleRunGauntlet}
                                    disabled={isProcessing}
                                    className="flex items-center gap-2 px-8 py-3 bg-red-600 hover:bg-red-500 text-white rounded-lg font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-red-500/20"
                                >
                                    {isProcessing ? <Loader2 className="animate-spin" size={16} /> : <Zap size={16} />}
                                    {isProcessing ? 'Simulating Attacks...' : 'Run The Gauntlet'}
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-lg font-bold text-white uppercase tracking-wider flex items-center gap-2">
                                        <ShieldCheck size={20} className="text-red-500" />
                                        Simulation Report
                                    </h3>
                                    <div className="flex gap-2">
                                        <button 
                                            onClick={handleRunGauntlet}
                                            className="text-xs text-slate-500 hover:text-white flex items-center gap-1"
                                        >
                                            <RefreshCw size={12} /> Re-Run
                                        </button>
                                        
                                        {gauntletResults.some(r => r.status !== 'SURVIVED') && (
                                            <button 
                                                onClick={handleOptimize}
                                                disabled={isOptimizing}
                                                className="flex items-center gap-2 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-bold text-xs uppercase tracking-wider shadow-lg shadow-indigo-500/20"
                                            >
                                                {isOptimizing ? <Loader2 size={12} className="animate-spin"/> : <Wand2 size={12}/>}
                                                {isOptimizing ? 'Repairing...' : 'Auto-Fix Strategy'}
                                            </button>
                                        )}
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {gauntletResults.map((res, idx) => (
                                        <div key={idx} className={`border rounded-xl p-6 relative overflow-hidden ${res.status === 'SURVIVED' ? 'bg-slate-900 border-slate-800' : 'bg-red-950/20 border-red-900/50'}`}>
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                                                    {res.adversary === 'ATS_GATEKEEPER' && <Database size={24} className="text-blue-400" />}
                                                    {res.adversary === 'RECRUITER_6SEC' && <Clock size={24} className="text-amber-400" />}
                                                    {res.adversary === 'EXECUTIVE_SKEPTIC' && <Skull size={24} className="text-red-400" />}
                                                </div>
                                                <div className={`text-xl font-black ${res.status === 'SURVIVED' ? 'text-emerald-500' : 'text-red-500'}`}>
                                                    {res.survivalProbability}%
                                                </div>
                                            </div>
                                            
                                            <h4 className="text-sm font-bold text-white mb-1">
                                                {res.adversary.replace('_', ' ')}
                                            </h4>
                                            <div className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase mb-4 ${res.status === 'SURVIVED' ? 'bg-emerald-900/30 text-emerald-400' : 'bg-red-900/30 text-red-400'}`}>
                                                {res.status}
                                            </div>
                                            
                                            <p className="text-xs text-slate-400 leading-relaxed border-t border-slate-800 pt-3">
                                                {res.damageReport}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* COPILOT BRIEFING MODAL */}
            {briefingContent && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/95 backdrop-blur-sm p-8 animate-in fade-in duration-300">
                    <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl max-w-5xl w-full flex flex-col max-h-full">
                        <div className="flex items-center justify-between p-6 border-b border-slate-800">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-blue-600/20 text-blue-400 rounded-lg">
                                    <Bot size={24} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-white uppercase tracking-tight">Copilot Workflow Center</h3>
                                    <p className="text-sm text-slate-400">Context Packet Prepared.</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => setBriefingContent(null)}
                                className="text-slate-500 hover:text-white p-2 hover:bg-slate-800 rounded-full transition-all"
                            >
                                <X size={24} />
                            </button>
                        </div>
                        
                        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar bg-slate-950 flex flex-col gap-6">
                            
                            {/* STEP 1: SYSTEM PROMPT */}
                            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                                <div className="bg-slate-800/50 p-3 border-b border-slate-800 flex justify-between items-center">
                                    <h4 className="text-xs font-bold text-blue-300 uppercase tracking-wide flex items-center gap-2">
                                        <Bot size={14}/> 1. System Prompt (Copy to Copilot Chat)
                                    </h4>
                                    <button 
                                        onClick={() => navigator.clipboard.writeText(systemContextPrompt || '')}
                                        className="text-[10px] flex items-center gap-1 bg-blue-600 hover:bg-blue-500 text-white px-2 py-1 rounded transition-all"
                                    >
                                        <Copy size={10} /> Copy
                                    </button>
                                </div>
                                <pre className="p-4 text-xs font-mono text-slate-400 whitespace-pre-wrap">
                                    {systemContextPrompt || "Generating Prompt..."}
                                </pre>
                            </div>

                             {/* STEP 2: BRIEFING CONTEXT (Optional) */}
                            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden opacity-70 hover:opacity-100 transition-opacity">
                                <div className="bg-slate-800/50 p-3 border-b border-slate-800">
                                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide flex items-center gap-2">
                                        <FileText size={14}/> 2. Task Briefing (Reference)
                                    </h4>
                                </div>
                                <div className="p-4 text-xs text-slate-300 max-h-96 overflow-y-auto font-mono whitespace-pre-wrap">
                                    <MarkdownRenderer content={briefingContent || ""} />
                                </div>
                            </div>

                            {/* STEP 3: CLOSE THE LOOP (ACTIONS) */}
                            <div className="grid grid-cols-2 gap-6 mt-4">
                                <div className="border border-indigo-500/30 bg-indigo-500/5 rounded-xl p-5 hover:bg-indigo-500/10 transition-all cursor-pointer group" onClick={handleIngestSentItem}>
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg group-hover:scale-110 transition-transform">
                                            <Send size={20} />
                                        </div>
                                        <h4 className="font-bold text-indigo-300">Sent via Outlook?</h4>
                                    </div>
                                    <p className="text-xs text-slate-400 mb-3">
                                        Click here if you sent the draft. We will scan the thread for the latest sent item.
                                    </p>
                                    <button 
                                        disabled={isIngestingSent}
                                        className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs font-bold uppercase tracking-wider"
                                    >
                                        {isIngestingSent ? <Loader2 className="animate-spin mx-auto" size={14}/> : "Sync Sent Item"}
                                    </button>
                                </div>

                                <div className="border border-emerald-500/30 bg-emerald-500/5 rounded-xl p-5 hover:bg-emerald-500/10 transition-all">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
                                            <MessageSquare size={20} />
                                        </div>
                                        <h4 className="font-bold text-emerald-300">Chatted in Side Panel?</h4>
                                    </div>
                                    <textarea 
                                        value={manualChatInput}
                                        onChange={(e) => setManualChatInput(e.target.value)}
                                        placeholder="Paste Copilot's response here..."
                                        className="w-full h-20 bg-slate-950 border border-slate-700 rounded p-2 text-xs text-slate-300 mb-3 focus:outline-none focus:border-emerald-500 resize-none"
                                    />
                                    <button 
                                        onClick={handleIngestChat}
                                        disabled={!manualChatInput.trim() || isIngestingChat}
                                        className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-bold uppercase tracking-wider"
                                    >
                                        {isIngestingChat ? <Loader2 className="animate-spin mx-auto" size={14}/> : "Save Chat to Memory"}
                                    </button>
                                </div>
                            </div>

                        </div>

                        <div className="p-6 border-t border-slate-800 flex justify-end">
                            <button 
                                onClick={() => setBriefingContent(null)}
                                className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-bold text-sm uppercase tracking-wider transition-all"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
