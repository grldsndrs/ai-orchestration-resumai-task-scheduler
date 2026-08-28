import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Users, Play, Trello, CheckCircle, RefreshCw, AlertCircle, Target, Bot, Link as LinkIcon } from 'lucide-react';
import { RoutingService } from '../services/RoutingService';
import { AIFeatureMan } from '../services/AIFeatureMan';
import { marked } from 'marked';
import { useJobFlow } from '../contexts/JobFlowContext';
import WordCloud from './WordCloud';

interface JasFormProps {
    initialJobDescription?: string;
    initialMarketAnalysis?: any;
    initialSpinStrategy?: any;
    itemId?: string;
    onSave?: (newBody?: string, newAnalysis?: any, newSpin?: any) => Promise<void>;
}

export default function JasForm({ initialJobDescription, initialMarketAnalysis, initialSpinStrategy, itemId: propItemId, onSave }: JasFormProps = {}) {
    const { setOriginalMessageId } = useJobFlow();
    React.useEffect(() => { if (propItemId) setOriginalMessageId(propItemId); }, [propItemId, setOriginalMessageId]);
    const [activeTab, setActiveTab] = useState<'input' | 'strategy' | 'artifacts' | 'context'>('input');
    const [itemId, setItemId] = useState<string | null>(propItemId || null);
    const [isProcessing, setIsProcessing] = useState(false);
    
    // State mapped to Extended Properties
    const [jobDescription, setJobDescription] = useState(initialJobDescription || '');
    const [marketAnalysis, setMarketAnalysis] = useState<any>(initialMarketAnalysis || null);
    const [spinStrategy, setSpinStrategy] = useState<any>(initialSpinStrategy || null);
    const [drillPlan, setDrillPlan] = useState<any>(null);
    const [adoCommit, setAdoCommit] = useState<any>(null);
    const [auditLog, setAuditLog] = useState<string[]>([]);

    useEffect(() => {
        if (propItemId) {
            setItemId(propItemId);
            if (initialJobDescription && typeof initialJobDescription === 'string') {
                setJobDescription(initialJobDescription);
            } else {
                const office = (window as any).Office;
                if (office && office.context && office.context.mailbox && office.context.mailbox.item) {
                    office.context.mailbox.item.body.getAsync(office.CoercionType.Text, (result: any) => {
                        if (result.status === office.AsyncResultStatus.Succeeded) {
                            let val = result.value || '';
                            if (val.length > 50000) val = val + '...[TRUNCATED]';
                            setJobDescription(val);
                        }
                    });
                }
            }
            setMarketAnalysis(initialMarketAnalysis || null);
            setSpinStrategy(initialSpinStrategy || null);
            if (initialSpinStrategy) {
                setActiveTab('artifacts');
            } else if (initialMarketAnalysis) {
                setActiveTab('strategy');
            }
            return;
        }

        const init = async () => {
            const items = await RoutingService.getNexusItems('IPM.Post.Nexus.JAS');
            if (items.length > 0) {
                const item = items[0];
                setItemId(item.id);
                setJobDescription(item.body);
                
                if (item.extendedProperties) {
                    if (item.extendedProperties['Nexus.JAS.MarketAnalysis']) {
                        try { setMarketAnalysis(JSON.parse(item.extendedProperties['Nexus.JAS.MarketAnalysis'])); } catch(e){}
                    }
                    if (item.extendedProperties['Nexus.JAS.SpinStrategy']) {
                        try { setSpinStrategy(JSON.parse(item.extendedProperties['Nexus.JAS.SpinStrategy'])); } catch(e){}
                    }
                }
            } else {
                const newId = await RoutingService.createNexusItem('IPM.Post.Nexus.JAS', 'New Job Application', '');
                setItemId(newId);
            }
        };
        init();
    }, [propItemId, initialJobDescription, initialMarketAnalysis, initialSpinStrategy]);

    const saveState = async (newBody?: string, newAnalysis?: any, newSpin?: any) => {
        if (!itemId) return;
        
        if (onSave) {
            await onSave(newBody, newAnalysis, newSpin);
            return;
        }

        const props: any = {};
        if (newAnalysis) props['Nexus.JAS.MarketAnalysis'] = JSON.stringify(newAnalysis);
        if (newSpin) props['Nexus.JAS.SpinStrategy'] = JSON.stringify(newSpin);
        
        await RoutingService.updateNexusItemExtendedProperties(itemId, props);
        
        if (newBody !== undefined) {
            const items = await RoutingService.getNexusItems('IPM.Post.Nexus.JAS');
            const item = items.find(i => i.id === itemId);
            if (item) item.body = newBody; // Mock save
        }
    };

    useEffect(() => {
        const handleAIExecute = (e: any) => {
            if (e.detail?.pipeline === 'FORENSICS') {
                if (activeTab !== 'context') setActiveTab('context');
                setTimeout(() => handleRunForensics(), 500); // Give tab time to mount
            }
            if (e.detail?.pipeline === 'STRATEGY') {
                if (activeTab !== 'strategy') setActiveTab('strategy');
                setTimeout(() => handleDebateStrategy(), 500);
            }
        };
        window.addEventListener('EXECUTE_PIPELINE', handleAIExecute);
        return () => window.removeEventListener('EXECUTE_PIPELINE', handleAIExecute);
    }, [jobDescription, marketAnalysis, activeTab]);

    const handleRunForensics = async () => {
        if (!jobDescription.trim()) return;
        setIsProcessing(true);
        try {
            const analysis = await AIFeatureMan.getInstance().performMarketForensics(jobDescription);
            
            setMarketAnalysis(analysis);
            await saveState(jobDescription, analysis, spinStrategy);
            
            // Sync context to backend for Split-Screen Bridge
            fetch('/api/context/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    itemId: itemId,
                    subject: analysis.jobTitle || 'Job Application',
                    sender: analysis.company || 'Unknown',
                    links: analysis.links
                })
            }).catch(e => console.error("Failed to sync context after forensics:", e));

            setActiveTab('strategy');
        } catch (e) {
            console.error("Forensics failed:", e);
        }
        setIsProcessing(false);
    };

    const handleDebateStrategy = async () => {
        if (!marketAnalysis) return;
        setIsProcessing(true);
        try {
            const spin = await AIFeatureMan.getInstance().performSpinDoctor(jobDescription, marketAnalysis);
            
            setSpinStrategy(spin);
            await saveState(jobDescription, marketAnalysis, spin);
            setActiveTab('artifacts');
        } catch (e) {
            console.error("Debate failed:", e);
        }
        setIsProcessing(false);
    };

    const handleGenerateDrills = async () => {
        if (!marketAnalysis) {
            const newLog = [`❌ [${new Date().toISOString()}] Market Analysis required for Drills.`];
            setAuditLog([...newLog, ...auditLog]);
            return;
        }
        setIsProcessing(true);
        try {
            const result = await AIFeatureMan.getInstance().generateDrillPlan(jobDescription, marketAnalysis);
            if (result.status === 'SUCCESS') {
                setDrillPlan(result.plan);
                const newLog = [`✅ [${new Date().toISOString()}] Generated Drills for ${marketAnalysis.jobTitle}.` ];
                setAuditLog([...newLog, ...auditLog]);
                setActiveTab('artifacts');
            }
        } catch (e) {
            console.error("Drills failed:", e);
        }
        setIsProcessing(false);
    };

    const handleCommitToAdo = async () => {
        if (!marketAnalysis) {
            const newLog = [`❌ [${new Date().toISOString()}] Market Analysis required for ADO Commit.`];
            setAuditLog([...newLog, ...auditLog]);
            return;
        }
        setIsProcessing(true);
        try {
            const goal = `Prepare for ${marketAnalysis.jobTitle} at ${marketAnalysis.company}`;
            const commit = await RoutingService.decomposeGoalToAdo(goal);
            setAdoCommit(commit);
            const newLog = [`✅ [${new Date().toISOString()}] Committed JD and Debate Transcript to ADO Epic.`];
            setAuditLog([...newLog, ...auditLog]);
            setActiveTab('artifacts');
        } catch (e) {
            console.error("ADO Commit failed:", e);
        }
        setIsProcessing(false);
    };

    return (
        <div className="flex flex-col h-full bg-slate-50 text-slate-900 font-sans">
            {/* Native Ribbon Simulation -> Replaced with Workflow Dropdown */}
            <div className="bg-white border-b border-slate-200 p-3 flex items-center space-x-3 shadow-sm">
                <div className="flex-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 block">Workflow Phase</label>
                    <select 
                        className="w-full bg-slate-50 border border-slate-300 text-slate-800 text-sm rounded-md py-1.5 px-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                        onChange={(e) => {
                            const val = e.target.value;
                            if (val === 'forensics') handleRunForensics();
                            else if (val === 'strategy') handleDebateStrategy();
                            else if (val === 'drills') handleGenerateDrills();
                            else if (val === 'ado') handleCommitToAdo();
                            e.target.value = ''; // Reset after selection
                        }}
                        disabled={isProcessing}
                        value=""
                    >
                        <option value="" disabled>Select next action...</option>
                        <option value="forensics" disabled={!jobDescription.trim()}>
                            {marketAnalysis ? '✓ Phase 1: Re-run Forensics' : '▶ Phase 1: Run Forensics'}
                        </option>
                        <option value="strategy" disabled={!marketAnalysis}>
                            {spinStrategy ? '✓ Phase 2: Re-debate Strategy' : '▶ Phase 2: Debate Strategy'}
                        </option>
                        <option value="drills" disabled={!spinStrategy}>
                            ▶ Phase 3: Generate Drills
                        </option>
                        <option value="ado" disabled={!spinStrategy}>
                            ▶ Phase 4: Commit to ADO
                        </option>
                    </select>
                </div>
                {isProcessing && (
                    <div className="flex items-center text-indigo-600 text-sm font-medium mt-4">
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                    </div>
                )}
            </div>

            {/* Native Tabs Simulation */}
            <div className="bg-slate-100 border-b border-slate-200 px-4 flex space-x-4">
                <button 
                    onClick={() => setActiveTab('input')}
                    className={`py-2 px-1 border-b-2 text-sm font-medium ${activeTab === 'input' ? 'border-indigo-500 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    1. Input (JD)
                </button>
                <button 
                    onClick={() => setActiveTab('strategy')}
                    className={`py-2 px-1 border-b-2 text-sm font-medium ${activeTab === 'strategy' ? 'border-indigo-500 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    2. Strategy & Word Cloud
                </button>
                <button 
                    onClick={() => setActiveTab('artifacts')}
                    className={`py-2 px-1 border-b-2 text-sm font-medium ${activeTab === 'artifacts' ? 'border-indigo-500 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    3. Artifacts
                </button>
            </div>

            {/* Form Body */}
            <div className="flex-1 overflow-auto p-6">
                {activeTab === 'input' && (
                    <div className="h-full flex flex-col">
                        <label className="text-sm font-semibold text-slate-700 mb-2">Job Description (Body)</label>
                        <textarea
                            value={jobDescription}
                            onChange={(e) => setJobDescription(e.target.value)}
                            onBlur={() => saveState(jobDescription, marketAnalysis, spinStrategy)}
                            placeholder="Paste the Job Description here..."
                            className="flex-1 p-4 border border-slate-300 rounded-lg shadow-inner focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none font-sans text-sm"
                        />
                    </div>
                )}

                {activeTab === 'strategy' && (
                    <div className="space-y-6">
                        {!marketAnalysis && !spinStrategy && (
                            <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-4 py-12">
                                <Target className="w-12 h-12 text-slate-300" />
                                <p className="text-center">Run Phase 1 (Forensics) or Phase 2 (Strategy) from the dropdown above to populate this view.</p>
                            </div>
                        )}
                        {marketAnalysis && marketAnalysis.copilotBrief && (
                            <div className="bg-indigo-900 text-white p-4 rounded-lg border border-indigo-700 shadow-lg animate-in fade-in slide-in-from-top-2 duration-500">
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
                                        <Bot className="w-4 h-4" />
                                        Copilot Drafting Brief
                                    </h3>
                                    <span className="text-[10px] bg-indigo-800 px-2 py-0.5 rounded text-indigo-200 font-bold uppercase">Serendipitous Context</span>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <p className="text-[10px] font-bold text-indigo-300 uppercase mb-1">Recommended Prompt for "Draft with Copilot"</p>
                                        <textarea
                                            value={marketAnalysis.copilotBrief.prompt || ''}
                                            onChange={(e) => setMarketAnalysis((prev: any) => prev ? { ...prev, copilotBrief: { ...prev.copilotBrief, prompt: e.target.value } } : prev)}
                                            className="w-full bg-indigo-950 p-3 rounded border border-indigo-800 text-xs font-mono break-words leading-relaxed resize-y min-h-[80px] custom-scrollbar focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                        />
                                        <div className="flex gap-2 mt-2">
                                            <button 
                                                onClick={() => {
                                                    navigator.clipboard.writeText(marketAnalysis.copilotBrief.prompt);
                                                }}
                                                className="text-[10px] bg-indigo-700 hover:bg-indigo-600 px-3 py-1.5 rounded font-bold transition-colors flex items-center gap-1"
                                            >
                                                <CheckCircle className="w-3 h-3" />
                                                Copy Draft Prompt
                                            </button>
                                            {marketAnalysis.copilotBrief.forwardingPrompt && (
                                                <button 
                                                    onClick={() => {
                                                        navigator.clipboard.writeText(marketAnalysis.copilotBrief.forwardingPrompt);
                                                    }}
                                                    className="text-[10px] bg-indigo-800 hover:bg-indigo-700 px-3 py-1.5 rounded font-bold border border-indigo-600 transition-colors flex items-center gap-1"
                                                >
                                                    <RefreshCw className="w-3 h-3" />
                                                    Copy Forwarding Prompt
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-[10px] font-bold text-indigo-300 uppercase mb-1">Key Facts for Copilot</p>
                                            <ul className="text-[11px] space-y-1">
                                                {marketAnalysis.copilotBrief.keyFacts && Array.isArray(marketAnalysis.copilotBrief.keyFacts) ? marketAnalysis.copilotBrief.keyFacts.map((fact: string, i: number) => (
                                                    <li key={i} className="flex items-start gap-2">
                                                        <span className="text-indigo-400 mt-0.5">•</span>
                                                        {fact}
                                                    </li>
                                                )) : <li className="text-indigo-300 italic">No key facts available.</li>}
                                            </ul>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-indigo-300 uppercase mb-1">Suggested Drafts</p>
                                            <div className="space-y-2">
                                                {marketAnalysis.copilotBrief.suggestedDrafts && Array.isArray(marketAnalysis.copilotBrief.suggestedDrafts) ? marketAnalysis.copilotBrief.suggestedDrafts.map((draft: any, i: number) => (
                                                    <div key={i} className="bg-indigo-800/50 p-2 rounded border border-indigo-700/50">
                                                        <p className="text-[11px] font-bold">{draft.title}</p>
                                                        <p className="text-[10px] text-indigo-200 italic">{draft.content || draft.description}</p>
                                                    </div>
                                                )) : <p className="text-[11px] text-indigo-300 italic">No suggested drafts available.</p>}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {marketAnalysis && marketAnalysis.links && marketAnalysis.links.length > 0 && (
                            <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-500">
                                <h3 className="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wider flex items-center gap-2">
                                    <LinkIcon className="w-4 h-4 text-indigo-500" />
                                    Extracted Links
                                </h3>
                                <div className="space-y-2">
                                    {(marketAnalysis.links && Array.isArray(marketAnalysis.links) ? marketAnalysis.links : []).map((link: string, i: number) => (
                                        <div key={i} className="flex items-center justify-between group">
                                            <a 
                                                href={link} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="text-xs text-indigo-600 hover:text-indigo-800 hover:underline truncate max-w-[80%]"
                                            >
                                                {link}
                                            </a>
                                            <button 
                                                onClick={() => navigator.clipboard.writeText(link)}
                                                className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-indigo-600 transition-opacity"
                                                title="Copy Link"
                                            >
                                                <CheckCircle className="w-3 h-3" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {marketAnalysis && (
                            <>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                                        <h3 className="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wider">Viability Score</h3>
                                        <div className="flex items-center">
                                            <span className={`text-3xl font-black ${(marketAnalysis.viabilityScore || 0) > 70 ? 'text-emerald-500' : 'text-amber-500'}`}>
                                                {marketAnalysis.viabilityScore || 'N/A'}%
                                            </span>
                                        </div>
                                    </div>
                                    
                                    {marketAnalysis.ghostAnalysis && (
                                        <div className={`p-4 rounded-lg border shadow-sm ${marketAnalysis.ghostAnalysis.isGhost ? 'bg-rose-50 border-rose-200' : 'bg-emerald-50 border-emerald-200'}`}>
                                            <h3 className={`text-sm font-bold mb-3 uppercase tracking-wider ${marketAnalysis.ghostAnalysis.isGhost ? 'text-rose-800' : 'text-emerald-800'}`}>
                                              Ghost Job Forensics
                                            </h3>
                                            <p className="text-sm font-medium mb-1">{marketAnalysis.ghostAnalysis.verdict}</p>
                                            <p className="text-xs opacity-80">Confidence: {marketAnalysis.ghostAnalysis.confidenceScore}%</p>
                                            {marketAnalysis.ghostAnalysis.redFlags && marketAnalysis.ghostAnalysis.redFlags.length > 0 && (
                                                <ul className="mt-2 text-xs space-y-1 text-rose-700">
                                                    {(marketAnalysis.ghostAnalysis.redFlags && Array.isArray(marketAnalysis.ghostAnalysis.redFlags) ? marketAnalysis.ghostAnalysis.redFlags : []).map((flag: string, i: number) => (
                                                        <li key={i}>• {flag}</li>
                                                    ))}
                                                </ul>
                                            )}
                                        </div>
                                    )}
                                </div>
                                
                                {marketAnalysis.companyProfile && (
                                    <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                                        <h3 className="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wider">Company Profile & Salary Bands</h3>
                                        {marketAnalysis.companyProfile.mission && (
                                            <p className="text-sm text-slate-600 italic mb-4">"{marketAnalysis.companyProfile.mission}"</p>
                                        )}
                                        {marketAnalysis.companyProfile.salary && (
                                            <div className="grid grid-cols-3 gap-2">
                                                <div className="bg-slate-50 p-2 rounded border border-slate-100 text-center">
                                                    <div className="text-[10px] text-slate-500 uppercase font-bold">Junior</div>
                                                    <div className="text-sm font-medium text-slate-700">${marketAnalysis.companyProfile.salary.junior?.toLocaleString()}</div>
                                                </div>
                                                <div className="bg-slate-50 p-2 rounded border border-slate-100 text-center">
                                                    <div className="text-[10px] text-slate-500 uppercase font-bold">Mid</div>
                                                    <div className="text-sm font-medium text-slate-700">${marketAnalysis.companyProfile.salary.mid?.toLocaleString()}</div>
                                                </div>
                                                <div className="bg-slate-50 p-2 rounded border border-slate-100 text-center">
                                                    <div className="text-[10px] text-slate-500 uppercase font-bold">Senior</div>
                                                    <div className="text-sm font-medium text-slate-700">${marketAnalysis.companyProfile.salary.senior?.toLocaleString()}</div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                                
                                <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm mt-4">
                                    <h3 className="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wider">Word Cloud (Keywords)</h3>
                                    <WordCloud words={marketAnalysis.keywords || []} width={500} height={250} />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                                        <h3 className="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wider flex items-center gap-2">
                                            <AlertCircle className="w-4 h-4 text-rose-500" />
                                            Pain Points
                                        </h3>
                                        <ul className="space-y-2">
                                            {marketAnalysis.painPoints && Array.isArray(marketAnalysis.painPoints) ? marketAnalysis.painPoints.map((pp: string, i: number) => (
                                                <li key={i} className="text-sm text-slate-600 flex items-start gap-2">
                                                    <span className="text-rose-400 mt-0.5">•</span>
                                                    {pp}
                                                </li>
                                            )) : <li className="text-sm text-slate-500">No pain points available.</li>}
                                        </ul>
                                    </div>
                                    <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                                        <h3 className="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wider flex items-center gap-2">
                                            <Target className="w-4 h-4 text-amber-500" />
                                            Competitors
                                        </h3>
                                        <ul className="space-y-2">
                                            {marketAnalysis.competitors && Array.isArray(marketAnalysis.competitors) ? marketAnalysis.competitors.map((comp: string, i: number) => (
                                                <li key={i} className="text-sm text-slate-600 flex items-start gap-2">
                                                    <span className="text-amber-400 mt-0.5">•</span>
                                                    {comp}
                                                </li>
                                            )) : <li className="text-sm text-slate-500">No competitors available.</li>}
                                        </ul>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                )}

                {activeTab === 'artifacts' && (
                    <div className="space-y-6">
                        {!spinStrategy && (
                            <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-4 py-12">
                                <Target className="w-12 h-12 text-slate-300" />
                                <p className="text-center">Run Phase 2 (Strategy) from the dropdown above to generate artifacts.</p>
                            </div>
                        )}
                        {spinStrategy && spinStrategy.copilotBrief && (
                            <div className="bg-indigo-900 text-white p-4 rounded-lg border border-indigo-700 shadow-lg animate-in fade-in slide-in-from-top-2 duration-500">
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
                                        <Bot className="w-4 h-4" />
                                        Copilot Strategy Brief
                                    </h3>
                                    <span className="text-[10px] bg-indigo-800 px-2 py-0.5 rounded text-indigo-200 font-bold uppercase">Final Narrative Context</span>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <p className="text-[10px] font-bold text-indigo-300 uppercase mb-1">Final Prompt for "Draft with Copilot"</p>
                                        <textarea
                                            value={spinStrategy.copilotBrief.prompt || ''}
                                            onChange={(e) => setSpinStrategy((prev: any) => prev ? { ...prev, copilotBrief: { ...prev.copilotBrief, prompt: e.target.value } } : prev)}
                                            className="w-full bg-indigo-950 p-3 rounded border border-indigo-800 text-xs font-mono break-words leading-relaxed resize-y min-h-[80px] custom-scrollbar focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                        />
                                        <div className="flex gap-2 mt-2">
                                            <button 
                                                onClick={() => navigator.clipboard.writeText(spinStrategy.copilotBrief.prompt)}
                                                className="text-[10px] bg-indigo-700 hover:bg-indigo-600 px-3 py-1.5 rounded font-bold transition-colors flex items-center gap-1"
                                            >
                                                <CheckCircle className="w-3 h-3" />
                                                Copy Strategy Prompt
                                            </button>
                                            {spinStrategy.copilotBrief.forwardingPrompt && (
                                                <button 
                                                    onClick={() => navigator.clipboard.writeText(spinStrategy.copilotBrief.forwardingPrompt)}
                                                    className="text-[10px] bg-indigo-800 hover:bg-indigo-700 px-3 py-1.5 rounded font-bold border border-indigo-600 transition-colors flex items-center gap-1"
                                                >
                                                    <RefreshCw className="w-3 h-3" />
                                                    Copy Forwarding Prompt
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-[10px] font-bold text-indigo-300 uppercase mb-1">Narrative Hooks</p>
                                            <ul className="text-[11px] space-y-1">
                                                {(spinStrategy.copilotBrief.keyFacts && Array.isArray(spinStrategy.copilotBrief.keyFacts) ? spinStrategy.copilotBrief.keyFacts : []).map((fact: string, i: number) => (
                                                    <li key={i} className="flex items-start gap-2">
                                                        <span className="text-indigo-400 mt-0.5">•</span>
                                                        {fact}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-indigo-300 uppercase mb-1">Suggested Drafts</p>
                                            <div className="space-y-2">
                                                {(spinStrategy.copilotBrief.suggestedDrafts && Array.isArray(spinStrategy.copilotBrief.suggestedDrafts) ? spinStrategy.copilotBrief.suggestedDrafts : []).map((draft: any, i: number) => (
                                                    <div key={i} className="bg-indigo-800/50 p-2 rounded border border-indigo-700/50">
                                                        <p className="text-[11px] font-bold">{draft.title}</p>
                                                        <p className="text-[10px] text-indigo-200 italic">{draft.description}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {spinStrategy && (
                            <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                                <h3 className="text-sm font-bold text-slate-800 mb-2 uppercase tracking-wider">Narrative Trajectory</h3>
                                <div className="text-sm text-slate-600 mt-2 whitespace-pre-wrap">{spinStrategy.trajectory?.narrative || spinStrategy.strategy?.theme || spinStrategy.strategyText || 'N/A'}</div>
                            </div>
                        )}

                        {drillPlan && (
                            <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-500">
                                <h3 className="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wider flex items-center gap-2">
                                    <Target className="w-4 h-4 text-indigo-500" />
                                    Drill Plan
                                </h3>
                                <div className="space-y-4">
                                    {(drillPlan && Array.isArray(drillPlan) ? drillPlan : []).map((item: any, i: number) => (
                                        <div key={i} className="border-l-2 border-indigo-200 pl-4 py-1">
                                            <div className="flex items-center justify-between mb-1">
                                                <p className="text-sm font-bold text-slate-800">{item.skill}</p>
                                                <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${item.isGap ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                                                    {item.isGap ? 'GAP' : 'STRENGTH'} (Stage {item.stage})
                                                </span>
                                            </div>
                                            <p className="text-xs text-slate-500 mb-2">{item.reason}</p>
                                            <ul className="space-y-1">
                                                {(item.tasks && Array.isArray(item.tasks) ? item.tasks : []).map((task: string, j: number) => (
                                                    <li key={j} className="text-xs text-slate-600 flex items-start gap-2">
                                                        <span className="text-indigo-400 mt-0.5">•</span>
                                                        {task}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {adoCommit && (
                            <div className="bg-emerald-50 p-4 rounded-lg border border-emerald-200 shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-500">
                                <h3 className="text-sm font-bold text-emerald-800 mb-2 uppercase tracking-wider flex items-center gap-2">
                                    <Trello className="w-4 h-4" />
                                    ADO Commit Successful
                                </h3>
                                <div className="space-y-2">
                                    <p className="text-xs text-emerald-700 font-medium">Epic Created: {adoCommit.epic?.title || 'N/A'}</p>
                                    <div className="flex gap-2">
                                        <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200">
                                            {adoCommit.featuresCount || 0} Features
                                        </span>
                                        <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200">
                                            {adoCommit.storiesCount || 0} Stories
                                        </span>
                                    </div>
                                    <p className="text-[10px] text-emerald-600 italic">Hierarchy fully decomposed and linked in Azure DevOps.</p>
                                </div>
                            </div>
                        )}

                        {auditLog.length > 0 && (
                            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                                <h3 className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">ADO Audit Log</h3>
                                {auditLog.map((log, i) => <p key={i} className="text-xs text-slate-600">{log}</p>)}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
