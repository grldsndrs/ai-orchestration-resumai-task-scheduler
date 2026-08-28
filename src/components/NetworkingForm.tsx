import React, { useState } from 'react';
import { Users, Linkedin, Wand2, ArrowRight, MessageSquare, Copy, Check, RefreshCw } from 'lucide-react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';
import { AIFeatureMan } from '../services/AIFeatureMan';
import { marked } from 'marked';
import { useJobFlow } from '../contexts/JobFlowContext';

function cn(...inputs: (string | undefined | null | false)[]) {
    return twMerge(clsx(inputs));
}

interface NetworkingFormProps {
    itemId?: string;
    subject?: string;
    body?: string;
}

export default function NetworkingForm({ itemId, subject, body }: NetworkingFormProps) {
    const { msaJobDesc, forensicsJSON } = useJobFlow();
    const [actionType, setActionType] = useState<'invite_someone' | 'handle_invite' | 'field_response'>(() => (localStorage.getItem('net_actionType') as any) || 'handle_invite');
    const [targetProfile, setTargetProfile] = useState(() => localStorage.getItem('net_targetProfile') || '');
    const [userContext, setUserContext] = useState(() => localStorage.getItem('net_userContext') || '');
    const [isProcessing, setIsProcessing] = useState(false);
    const [forensics, setForensics] = useState<any>(() => JSON.parse(localStorage.getItem('net_forensics') || 'null'));
    const [result, setResult] = useState<any>(() => JSON.parse(localStorage.getItem('net_result') || 'null')); // SpinResult
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const [foundUrl, setFoundUrl] = useState<string | null>(() => localStorage.getItem('net_foundUrl') || null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    React.useEffect(() => { localStorage.setItem('net_actionType', actionType); }, [actionType]);
    React.useEffect(() => { localStorage.setItem('net_targetProfile', targetProfile); }, [targetProfile]);
    React.useEffect(() => { localStorage.setItem('net_userContext', userContext); }, [userContext]);
    React.useEffect(() => { localStorage.setItem('net_forensics', JSON.stringify(forensics)); }, [forensics]);
    React.useEffect(() => { localStorage.setItem('net_result', JSON.stringify(result)); }, [result]);
    React.useEffect(() => { if (foundUrl) localStorage.setItem('net_foundUrl', foundUrl); else localStorage.removeItem('net_foundUrl'); }, [foundUrl]);

    
    // Automatically populate targetProfile if there's an email body available and it's empty
    React.useEffect(() => {
        if (body && !targetProfile && actionType === 'handle_invite') {
            const urlMatch = body.match(/(https:\/\/[^\s"'<>\n\r]*(?:linkedin\.com\/in\/|linkedin\.com%2Fin%2F|linkedin\.com\/comm\/in\/|linkedin\.com%2Fcomm%2Fin%2F)[^\s"'<>\n\r]*)/i);
            if (urlMatch && urlMatch[0]) {
                const url = urlMatch[0];
                setFoundUrl(url);
                setTargetProfile(body);
            } else {
                setTargetProfile(body);
            }
        }
    }, [body, actionType]);

    const handleOpenInBrowser = () => {
        if (foundUrl) {
            if (typeof Office !== 'undefined' && Office.context && Office.context.ui && Office.context.ui.openBrowserWindow) {
                Office.context.ui.openBrowserWindow(foundUrl);
            } else if (typeof window !== 'undefined' && window.open) {
                window.open(foundUrl, '_blank');
            }
        }
    };

    const handleExecuteForensics = async () => {
        setIsProcessing(true);
        setErrorMsg(null);
        try {
            const ai = new AIFeatureMan();
            const hubContext = `\n\n---\nJOB APPLICATION HUB CONTEXT (JD/COMPANY):\n${msaJobDesc ? msaJobDesc : 'None'}`;
            const enhancedProfile = `${targetProfile}${hubContext}`;
            const res = actionType === 'field_response' 
                ? await ai.performChatForensics(enhancedProfile)
                : await ai.performNetworkingForensics(enhancedProfile);
            setForensics(res);
        } catch (e: any) {
            console.error('Networking AI Error:', e);
            setErrorMsg('Failed to process forensics: ' + e.message);
        }
        setIsProcessing(false);
    };

    const handleExecuteSpinDoctor = async () => {
        setIsProcessing(true);
        setErrorMsg(null);
        try {
            const ai = new AIFeatureMan();
            const hubContext = `\n\n---\nJOB APPLICATION HUB CONTEXT (JD/COMPANY):\n${msaJobDesc ? msaJobDesc : 'None'}\n\nFORENSICS MATRIX:\n${forensicsJSON ? JSON.stringify(forensicsJSON) : 'None'}`;
            const enhancedContext = `${userContext}${hubContext}`;
            const res = actionType === 'field_response'
                ? await ai.performChatResponse(targetProfile, forensics, enhancedContext)
                : await ai.performNetworkingSpinDoctor(targetProfile, forensics, enhancedContext, actionType);
            setResult(res);
        } catch (e: any) {
            console.error('Networking AI Error:', e);
            setErrorMsg('Failed to draft response: ' + e.message);
        }
        setIsProcessing(false);
    };

    const copyToClipboard = (text: string, id: string) => {
        navigator.clipboard.writeText(text);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };
    
    const reset = () => {
        setForensics(null);
        setResult(null);
        localStorage.removeItem('net_forensics');
        localStorage.removeItem('net_result');
    };

    const buildFullDraft = (emailStructure: any, includeContext: boolean) => {
        if (!emailStructure) return '';
        let draft = '';
        if (emailStructure.subject) draft += `Subject: ${emailStructure.subject}\n\n`;
        if (emailStructure.salutation) draft += `${emailStructure.salutation}\n\n`;
        if (emailStructure.openingHook) draft += `${emailStructure.openingHook}\n\n`;
        if (emailStructure.narrativeBridge) draft += `${emailStructure.narrativeBridge}\n\n`;
        if (emailStructure.valueProposition) draft += `${emailStructure.valueProposition}\n\n`;
        if (emailStructure.differentiation) draft += `${emailStructure.differentiation}\n\n`;
        if (emailStructure.closingAsk) draft += `${emailStructure.closingAsk}\n\n`;
        if (emailStructure.signoff) draft += `${emailStructure.signoff}\n`;


        return draft;
    };
    
    return (
        <div className="flex flex-col h-full bg-slate-900 text-slate-200">
            {/* Header */}
            <div className="flex items-center justify-between p-3 border-b border-slate-800 bg-cyan-900/20">
                <div className="flex items-center gap-2">
                    <Users size={16} className="text-cyan-500" />
                    <h3 className="text-xs font-bold text-cyan-500 uppercase tracking-wider">Networking & Outreach</h3>
                </div>
                <button 
                    onClick={() => {
                        setTargetProfile('');
                        setUserContext('');
                        reset();
                    }}
                    className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-1 rounded transition-colors uppercase font-bold"
                >
                    Clear
                </button>
            </div>

            {errorMsg && (
                <div className="bg-red-900/30 border-b border-red-800/50 p-3 text-xs text-red-400 font-mono break-words whitespace-pre-wrap">
                    {errorMsg}
                </div>
            )}

            <div className="flex bg-slate-800/50 p-1 border-b border-slate-800 flex-wrap">
                <button
                    onClick={() => { setActionType('handle_invite'); reset(); }}
                    className={cn(
                        "flex-1 text-[10px] font-bold uppercase tracking-wider py-2 transition-all rounded text-center whitespace-nowrap",
                        actionType === 'handle_invite' ? "bg-cyan-600/30 text-cyan-400" : "text-slate-500 hover:text-slate-300"
                    )}
                >
                    Received Invite
                </button>
                <button
                    onClick={() => { setActionType('invite_someone'); reset(); }}
                    className={cn(
                        "flex-1 text-[10px] font-bold uppercase tracking-wider py-2 transition-all rounded text-center whitespace-nowrap",
                        actionType === 'invite_someone' ? "bg-cyan-600/30 text-cyan-400" : "text-slate-500 hover:text-slate-300"
                    )}
                >
                    Outreach (Cold)
                </button>
                <button
                    onClick={() => { setActionType('field_response'); reset(); }}
                    className={cn(
                        "flex-1 text-[10px] font-bold uppercase tracking-wider py-2 transition-all rounded text-center whitespace-nowrap",
                        actionType === 'field_response' ? "bg-cyan-600/30 text-cyan-400" : "text-slate-500 hover:text-slate-300"
                    )}
                >
                    Chat Thread
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-4">
                
                {/* STEP 1: TARGET PROFILE / CHAT */}
                <div className={cn("transition-all duration-300", forensics ? "opacity-50" : "")}>
                    <div className="bg-slate-800/30 border border-slate-700/50 rounded-lg p-4">
                        <label className="block text-xs font-bold text-slate-400 uppercase mb-2 flex justify-between items-center">
                            <span>{actionType === 'field_response' ? 'Chat Transcript' : 'Target Profile / Bio'}</span>
                            {foundUrl && !forensics && (
                                <button 
                                    onClick={handleOpenInBrowser}
                                    className="text-[10px] bg-slate-700 hover:bg-cyan-600 text-white px-2 py-1 rounded transition-colors"
                                >
                                    Open Profile
                                </button>
                            )}
                        </label>
                        <div className="relative">
                            <textarea 
                                className={cn("w-full bg-slate-900 border border-slate-700 rounded p-3 text-sm focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all h-24 resize-none mb-1 custom-scrollbar overflow-y-auto", forensics ? "text-slate-500" : "")}
                                placeholder={actionType === 'field_response' ? "Paste chat transcript starting with the most recent messages..." : "Paste bio... or paste email body"}
                                value={targetProfile}
                                onChange={(e) => setTargetProfile(e.target.value)}
                                readOnly={!!forensics}
                            />
                        </div>
                        {!forensics && (
                            <button 
                                disabled={isProcessing || !targetProfile.trim()}
                                onClick={handleExecuteForensics}
                                className="mt-3 w-full py-2 bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold rounded flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                            >
                                {isProcessing && !forensics ? <RefreshCw className="animate-spin" size={14} /> : <Users size={14} />}
                                {actionType === 'field_response' ? 'Analyze Conversation' : 'Analyze Network Connections'}
                            </button>
                        )}
                    </div>
                </div>

                {/* STEP 2: FORENSICS & USER CONTEXT */}
                {forensics && (
                    <div className={cn("transition-all duration-300 animate-in slide-in-from-bottom-2", result ? "opacity-50" : "")}>
                        <div className="bg-cyan-900/10 border border-cyan-800/50 rounded-lg p-4 mb-4">
                            <h4 className="text-xs font-bold text-cyan-400 uppercase mb-2">{actionType === 'field_response' ? 'Chat Analysis' : 'AI Network Connections'}</h4>
                            {forensics.summary && <p className="text-sm text-slate-300 mb-3">{forensics.summary}</p>}
                            
                            <div className="grid grid-cols-2 gap-3 mb-4">
                                <div className="bg-slate-900/50 p-2 rounded border border-slate-700/50">
                                    <h5 className="text-[9px] text-slate-500 uppercase font-bold">Writing Style</h5>
                                    <div className="text-xs text-cyan-300 font-medium">{forensics.writingStyle || 'Analyzed...'}</div>
                                </div>
                                <div className="bg-slate-900/50 p-2 rounded border border-slate-700/50">
                                    <h5 className="text-[9px] text-slate-500 uppercase font-bold">Skill Level</h5>
                                    <div className="text-xs text-cyan-300 font-medium">{forensics.skillLevel || 'Analyzed...'}</div>
                                </div>
                            </div>
                            
                            {actionType === 'field_response' ? (
                                <>
                                    {forensics.questions && forensics.questions.length > 0 && (
                                        <div className="mb-2">
                                            <h5 className="text-[10px] text-slate-400 uppercase font-bold">Identified Questions / Needs</h5>
                                            <ul className="list-disc pl-4 text-xs text-slate-300">
                                                {forensics.questions.map((q: string, idx: number) => <li key={idx}>{q}</li>)}
                                            </ul>
                                        </div>
                                    )}
                                    {forensics.topics && forensics.topics.length > 0 && (
                                        <div className="mb-2">
                                            <h5 className="text-[10px] text-slate-400 uppercase font-bold">Key Topics</h5>
                                            <ul className="list-disc pl-4 text-xs text-slate-300">
                                                {forensics.topics.map((t: string, idx: number) => <li key={idx}>{t}</li>)}
                                            </ul>
                                        </div>
                                    )}
                                    {forensics.glossary && forensics.glossary.length > 0 && (
                                        <div className="mt-4 pt-4 border-t border-slate-800">
                                            <h5 className="text-[10px] text-slate-400 uppercase font-bold mb-2 flex items-center gap-2">
                                                <MessageSquare size={12} className="text-cyan-500" />
                                                Contextual Glossary & Analogies (Editable)
                                            </h5>
                                            <div className="space-y-3">
                                                {forensics.glossary.map((g: any, idx: number) => (
                                                    <div key={idx} className="bg-slate-900 border border-slate-700 p-3 rounded-lg group">
                                                        <div className="flex justify-between items-center mb-1">
                                                            <div className="text-xs font-bold text-cyan-400">{g.term}</div>
                                                            <div className="text-[9px] text-slate-500 uppercase">Personalized analogy</div>
                                                        </div>
                                                        <textarea 
                                                            className="w-full bg-transparent border-none text-xs text-slate-300 p-0 outline-none resize-none focus:ring-0 custom-scrollbar overflow-y-auto leading-relaxed"
                                                            rows={3}
                                                            value={g.notes !== undefined ? g.notes : `${g.laymanDefinition}\n\nAnalogy: ${g.analogy}`}
                                                            onChange={(e) => {
                                                                const newGlossary = [...forensics.glossary];
                                                                newGlossary[idx] = { ...newGlossary[idx], notes: e.target.value };
                                                                setForensics({ ...forensics, glossary: newGlossary });
                                                            }}
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <>
                                    {forensics.targetGoals && forensics.targetGoals.length > 0 && (
                                        <div className="mb-2">
                                            <h5 className="text-[10px] text-slate-400 uppercase font-bold">Target Goals</h5>
                                            <ul className="list-disc pl-4 text-xs text-slate-300">
                                                {forensics.targetGoals.map((g: string, idx: number) => <li key={idx}>{g}</li>)}
                                            </ul>
                                        </div>
                                    )}

                                    {forensics.connections && forensics.connections.length > 0 && (
                                        <div className="mb-2">
                                            <h5 className="text-[10px] text-slate-400 uppercase font-bold">Intersection Points</h5>
                                            <ul className="list-disc pl-4 text-xs text-slate-300">
                                                {forensics.connections.map((c: string, idx: number) => <li key={idx}>{c}</li>)}
                                            </ul>
                                        </div>
                                    )}
                                    
                                    {forensics.painPoints && forensics.painPoints.length > 0 && (
                                        <div>
                                            <h5 className="text-[10px] text-slate-400 uppercase font-bold">Assumed Pain Points</h5>
                                            <ul className="list-disc pl-4 text-xs text-slate-300">
                                                {forensics.painPoints.map((pt: string, idx: number) => <li key={idx}>{pt}</li>)}
                                            </ul>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>

                        <div className="bg-slate-800/30 border border-slate-700/50 rounded-lg p-4">
                            <label className="block text-xs font-bold text-slate-400 uppercase mb-2">
                                {actionType === 'field_response' ? 'My Directives / Answers to Questions' : 'My Differentiator / Layman Terms'}
                            </label>
                            <textarea 
                                className={cn("w-full bg-slate-900 border border-slate-700 rounded p-3 text-sm focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all resize-none mb-3 h-24 overflow-y-auto custom-scrollbar", result ? "text-slate-500" : "")}
                                placeholder={actionType === 'invite_someone' ? "Why should they connect with you? (e.g. 'I am an expert in React seeking mentorship')" : actionType === 'field_response' ? "Provide bullets to answer the questions or set the direction of the response..." : "How do you want to respond? (e.g. 'Thanks for the invite, I see you need help with X, my background in Y could be useful')"}
                                value={userContext}
                                onChange={(e) => setUserContext(e.target.value)}
                                readOnly={!!result}
                            />
                            
                            {!result && (
                                <button 
                                    disabled={isProcessing}
                                    onClick={handleExecuteSpinDoctor}
                                    className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                                >
                                    {isProcessing && forensics ? <RefreshCw className="animate-spin" size={14} /> : <Wand2 size={14} />}
                                    {actionType === 'field_response' ? 'Draft Chat Response' : 'Draft Network Pitch & Spin'}
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {/* STEP 3: RESULT (Spin Doctor equivalent) */}
                {result && (
                    <div className="bg-slate-800 border border-cyan-500/30 rounded-lg p-4 animate-in slide-in-from-bottom-4">
                        <div className="flex items-center justify-between mb-3 border-b border-slate-700 pb-2">
                            <h4 className="text-sm font-bold text-cyan-400">Response Strategy & Draft</h4>
                            <div className="flex gap-2">
                                <button
                                    onClick={reset}
                                    className="text-[10px] uppercase font-bold text-slate-400 hover:text-slate-200"
                                >
                                    Restart
                                </button>
                            </div>
                        </div>
                        <div className="space-y-4">
                            {actionType === 'field_response' ? (
                                <>
                                    {result.strategy && (
                                        <div>
                                            <h5 className="text-[10px] uppercase font-bold text-slate-500 mb-1">Strategy</h5>
                                            <p className="text-sm text-cyan-300">{result.strategy}</p>
                                        </div>
                                    )}
                                    {result.drafts && result.drafts.length > 0 && (
                                        <div>
                                            <h5 className="text-[10px] uppercase font-bold text-cyan-500 mb-2">Draft Options</h5>
                                            <div className="space-y-3">
                                                {result.drafts.map((d: any, idx: number) => (
                                                    <div key={idx} className="bg-slate-900/50 border border-cyan-800 p-3 rounded group relative">
                                                        <div className="text-xs font-bold text-cyan-400 mb-1">{d.name}</div>
                                                        {d.rationale && <div className="text-[10px] text-slate-500 mb-2 italic">{d.rationale}</div>}
                                                        <div className="text-sm text-slate-200 mb-2 whitespace-pre-wrap">{d.content}</div>
                                                        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <button 
                                                                onClick={() => copyToClipboard(d.content || '', `draft-${idx}`)}
                                                                className="text-xs flex items-center gap-1 bg-slate-700 hover:bg-slate-600 px-2 py-1 rounded text-slate-300"
                                                                title="Copy Draft Only"
                                                            >
                                                                {copiedId === `draft-${idx}` ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                                                            </button>
                                                            <button 
                                                                onClick={async () => {
                                                                    try {
                                                                        const token = localStorage.getItem('nexus_microsoft_token');
                                                                        const res = await fetch('/api/networking/context', {
                                                                            method: 'POST',
                                                                            headers: { 
                                                                                'Content-Type': 'application/json',
                                                                                'Authorization': `Bearer ${token}`
                                                                            },
                                                                            body: JSON.stringify({
                                                                                messageId: itemId,
                                                                                msaJobDesc,
                                                                                forensicsJSON
                                                                            })
                                                                        });
                                                                        if (!res.ok) throw new Error(await res.text());
                                                                        alert("Context Post Item Attached to Conversation!");
                                                                    } catch (e) {
                                                                        alert("Failed to attach context: " + e);
                                                                    }
                                                                }}
                                                                className="text-xs flex items-center gap-1 bg-cyan-700 hover:bg-cyan-600 px-2 py-1 rounded text-white"
                                                                title="Attach AI Context to Thread as Post Item"
                                                            >
                                                                <Copy size={12} /> Attach Context to Thread
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <>
                                    {result.strategy?.theme && (
                                        <div>
                                            <h5 className="text-[10px] uppercase font-bold text-slate-500 mb-1">Theme</h5>
                                            <p className="text-sm text-cyan-300">{result.strategy.theme}</p>
                                        </div>
                                    )}

                                    <div>
                                        <h5 className="text-[10px] uppercase font-bold text-cyan-500 mb-1 flex justify-between items-center">
                                            <span>Drafted Spin</span>
                                            <div className="flex gap-2">
                                                <button 
                                                    onClick={() => {
                                                        const draft = buildFullDraft(result.emailStructure, false);
                                                        copyToClipboard(draft, 'spin-draft');
                                                    }}
                                                    className="text-xs flex items-center gap-1 bg-slate-700 hover:bg-slate-600 px-2 py-1 rounded text-slate-300"
                                                    title="Copy Draft Only"
                                                >
                                                    {copiedId === 'spin-draft' ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                                                </button>
                                                <button 
                                                    onClick={async () => {
                                                        try {
                                                            const token = localStorage.getItem('nexus_microsoft_token');
                                                            const res = await fetch('/api/networking/context', {
                                                                method: 'POST',
                                                                headers: { 
                                                                    'Content-Type': 'application/json',
                                                                    'Authorization': `Bearer ${token}`
                                                                },
                                                                body: JSON.stringify({
                                                                    messageId: itemId,
                                                                    msaJobDesc,
                                                                    forensicsJSON
                                                                })
                                                            });
                                                            if (!res.ok) throw new Error(await res.text());
                                                            alert("Context Post Item Attached to Conversation!");
                                                        } catch (e) {
                                                            alert("Failed to attach context: " + e);
                                                        }
                                                    }}
                                                    className="text-xs flex items-center gap-1 bg-cyan-700 hover:bg-cyan-600 px-2 py-1 rounded text-white"
                                                    title="Attach AI Context to Thread as Post Item"
                                                >
                                                    <Copy size={12} /> Attach Context to Thread
                                                </button>
                                            </div>
                                        </h5>
                                        <div className="text-sm text-slate-200 bg-cyan-900/10 border border-cyan-800 p-3 rounded">
                                            <p><strong>Subj:</strong> {result.emailStructure?.subject}</p>
                                            <p className="mt-2 text-slate-400">{result.emailStructure?.salutation}</p>
                                            <p className="mt-2">{result.emailStructure?.openingHook}</p>
                                            <p className="mt-2 text-cyan-200">{result.emailStructure?.narrativeBridge}</p>
                                            <p className="mt-2 font-medium">{result.emailStructure?.valueProposition}</p>
                                            <p className="mt-2">{result.emailStructure?.differentiation}</p>
                                            <p className="mt-2 text-slate-400">{result.emailStructure?.closingAsk}</p>
                                            <p className="mt-2 text-slate-500">{result.emailStructure?.signoff}</p>
                                        </div>
                                    </div>
                                    
                                    {result.oneNoteDrafts && result.oneNoteDrafts.length > 0 && (
                                        <div>
                                            <h5 className="text-[10px] uppercase font-bold text-slate-500 mb-2">Alternative Angles (OneNote Drafts)</h5>
                                            <div className="space-y-2">
                                                {result.oneNoteDrafts.map((d: any, idx: number) => (
                                                    <div key={idx} className="bg-slate-900/50 border border-slate-700 p-2 rounded">
                                                        <div className="text-xs font-bold text-slate-300 mb-1">{d.title}</div>
                                                        <div 
                                                            className="text-xs text-slate-400 markdown-body"
                                                            dangerouslySetInnerHTML={{ __html: marked.parse(d.content || '', { async: false }) as string }} 
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}

                            {result.copilotBrief && (
                                <div>
                                    <h5 className="text-[10px] uppercase font-bold text-slate-500 mb-1 mt-4 flex items-center gap-1">
                                        <Wand2 size={12} className="text-purple-400" />
                                        Copilot Prompt
                                    </h5>
                                    <p className="text-xs text-slate-400 italic bg-purple-900/10 border border-purple-800/50 p-2 rounded whitespace-pre-wrap">
                                        {result.copilotBrief.prompt}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Coming Soon Placeholder */}
                {!forensics && !isProcessing && (
                    <div className="text-center p-4 border border-dashed border-slate-700 justify-center rounded-lg opacity-50 flex flex-col items-center">
                        <MessageSquare size={24} className="mb-2 text-slate-500" />
                        <p className="text-[10px] text-slate-400">Extracts info from invites to find intersection points.<br/>Uses Debate logic to refine pitch.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
