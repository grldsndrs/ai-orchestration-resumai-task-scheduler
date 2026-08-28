import { RoutingService } from '../services/RoutingService';
import React, { useState, useEffect } from 'react';
import { useJobFlow } from '../contexts/JobFlowContext';
import { FileText, Loader2, Download, RefreshCw, CheckCircle, Database, Edit3, X, ChevronRight, ChevronLeft, Play, AlertCircle, Copy, Save, Plus, Trash2, Send } from 'lucide-react';
import { GeminiService } from '../services/geminiService';

export const CrystalResumeGenerator = () => {
    const { msaJobDesc, forensicsJSON } = useJobFlow();
    const [isGenerating, setIsGenerating] = useState(false);
    const [versions, setVersions] = useState<any[]>(() => {
        try {
            const stored = localStorage.getItem('crystal_resume_versions');
            return stored ? JSON.parse(stored) : [];
        } catch (e) {
            return [];
        }
    });
    const [currentVersionIndex, setCurrentVersionIndex] = useState<number>(() => {
        try {
            const stored = localStorage.getItem('crystal_resume_index');
            return stored ? parseInt(stored, 10) : -1;
        } catch (e) {
            return -1;
        }
    });
    
    useEffect(() => {
        if (versions.length > 0) {
            localStorage.setItem('crystal_resume_versions', JSON.stringify(versions));
            localStorage.setItem('crystal_resume_index', currentVersionIndex.toString());
        }
    }, [versions, currentVersionIndex]);

    const [isEditMode, setIsEditMode] = useState(false);
    const [editableData, setEditableData] = useState<any | null>(null);
    const [showConfirmReset, setShowConfirmReset] = useState(false);

    const [isCritiquing, setIsCritiquing] = useState(false);
    const [critique, setCritique] = useState<any | null>(() => {
        try {
            const stored = localStorage.getItem('crystal_resume_critique');
            return stored ? JSON.parse(stored) : null;
        } catch(e) { return null; }
    });
    const [showCritique, setShowCritique] = useState(true);

    useEffect(() => {
        if (critique) {
            localStorage.setItem('crystal_resume_critique', JSON.stringify(critique));
        }
    }, [critique]);

    const [isRefining, setIsRefining] = useState(false);
    const [userFeedback, setUserFeedback] = useState("");

    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const activeVersion = currentVersionIndex >= 0 ? versions[currentVersionIndex] : null;

    const handleGenerate = async () => {
        setIsGenerating(true);
        setErrorMsg(null);
        try {
            const surveyContextStr = (function(){ try { const h = localStorage.getItem('survey_chat_history'); if(h) { const p = JSON.parse(h); return p.map((m: any) => m.content).join('\n'); } } catch(e){} return ''; })();
            
            let ragContext = '';
            try {
                ragContext = await RoutingService.getRagContext(msaJobDesc || 'resume background skills experience', true);
            } catch (err) {
                console.error('Failed to load RAG context', err);
            }
            const combinedContext = `${surveyContextStr}\n\n--- RAG CONTEXT ---\n${ragContext}`;
            const gemini = GeminiService.getInstance();
            const data = await gemini.generateCrystalResume(msaJobDesc || '', forensicsJSON || {}, combinedContext);
            if (!data) {
                throw new Error("The AI returned an empty response. Please check quotas or try again.");
            }
            
            setVersions([data]);
            setCurrentVersionIndex(0);
            
            // Automatically critique the first version
            await runCritique(data);
            
        } catch (e: any) {
            console.error(e);
            setErrorMsg(e.message || "An unknown error occurred during resume generation.");
        } finally {
            setIsGenerating(false);
        }
    };

    const runCritique = async (resumeData: any) => {
        setIsCritiquing(true);
        try {
            const gemini = GeminiService.getInstance();
            const report = await gemini.evaluateCrystalResume(msaJobDesc || '', resumeData);
            setCritique(report);
            setShowCritique(true);
        } catch (e) {
            console.error("Critique failed:", e);
        } finally {
            setIsCritiquing(false);
        }
    };

    const handleRefine = async () => {
        if (!activeVersion || !userFeedback.trim()) return;
        setIsRefining(true);
        setErrorMsg(null);
        try {
            const surveyContextStr = (function(){ try { const h = localStorage.getItem('survey_chat_history'); if(h) { const p = JSON.parse(h); return p.map((m: any) => m.content).join('\n'); } } catch(e){} return ''; })();
            
            let ragContext = '';
            try {
                ragContext = await RoutingService.getRagContext(msaJobDesc || 'resume background skills experience', true);
            } catch (err) {
                console.error('Failed to load RAG context', err);
            }
            const combinedContext = `${surveyContextStr}\n\n--- RAG CONTEXT ---\n${ragContext}`;
            const gemini = GeminiService.getInstance();
            
            const newData = await gemini.refineCrystalResume(msaJobDesc || '', forensicsJSON || {}, combinedContext, activeVersion, critique, userFeedback);
            
            const newVersions = [...versions.slice(0, currentVersionIndex + 1), newData];
            setVersions(newVersions);
            setCurrentVersionIndex(newVersions.length - 1);
            setUserFeedback("");
            
            await runCritique(newData);
            
        } catch(e: any) {
             setErrorMsg(e.message || "Error during refinement.");
        } finally {
            setIsRefining(false);
        }
    };

    const toggleEditMode = () => {
        if (!isEditMode) {
            setEditableData(JSON.parse(JSON.stringify(activeVersion))); // deep copy
        }
        setIsEditMode(!isEditMode);
    };

    const handleSaveEdit = () => {
        const newVersions = [...versions];
        newVersions[currentVersionIndex] = editableData;
        setVersions(newVersions);
        setIsEditMode(false);
    };

    const handleStartOver = async () => {
        try {
            const history = localStorage.getItem('survey_chat_history');
            if (history) {
                const messages = JSON.parse(history);
                if (messages.length > 0) {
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
                }
            }
        } catch (e) {
            console.error("Failed to archive chat session", e);
        }

        setVersions([]);
        setCurrentVersionIndex(-1);
        setCritique(null);
        setShowCritique(false);
        localStorage.removeItem('crystal_resume_versions');
        localStorage.removeItem('crystal_resume_index');
        localStorage.removeItem('crystal_resume_critique');
        localStorage.removeItem('survey_chat_history');
        localStorage.removeItem('jas_status');
        setShowConfirmReset(false);
    };

    const downloadJson = () => {
        if (!activeVersion) return;
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(activeVersion, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href",     dataStr);
        downloadAnchorNode.setAttribute("download", activeVersion.name?.replace(/\s+/g, '_') + "_resume.json");
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    };
    
    const copyToClipboard = () => {
        if (activeVersion) {
            navigator.clipboard.writeText(JSON.stringify(activeVersion, null, 2));
        }
    };

    // Helper to update deeply nested states
    const updateField = (path: string[], value: any) => {
        setEditableData((prev: any) => {
            const newData = { ...prev };
            let current = newData;
            for (let i = 0; i < path.length - 1; i++) {
                current = current[path[i]];
            }
            current[path[path.length - 1]] = value;
            return newData;
        });
    };

    return (
        <div className="flex h-full flex-col bg-slate-900 border-l border-slate-800">
            <div className="flex-none p-6 border-b border-slate-800 bg-slate-800/20">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <FileText className="text-indigo-400" size={24} />
                    Crystal Resume Array
                </h2>
                <p className="text-sm text-slate-400 mt-1">Generate a structured resume where every claim is backed by real execution or applied knowledge.</p>
            </div>

            <div className="flex-1 overflow-hidden flex">
                {/* Main Canvas */}
                <div className="flex-1 overflow-y-auto p-6 relative scroll-smooth">
                    {!activeVersion ? (
                        <div className="max-w-4xl mx-auto space-y-6 mt-12">
                            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-12 text-center flex flex-col items-center">
                                <FileText className="text-slate-500 mb-6" size={56} />
                                <h3 className="text-xl font-bold text-white">Ready for Generation</h3>
                                <p className="text-slate-400 max-w-md mt-3 mb-8">Extracts capabilities from RAG specifically tuned to combat the target job description.</p>
                                
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={handleGenerate}
                                        disabled={isGenerating || !msaJobDesc}
                                        className="px-8 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 font-medium flex items-center gap-3 disabled:opacity-50 transition-colors shadow-lg shadow-indigo-900/20"
                                    >
                                        {isGenerating ? <Loader2 className="animate-spin" size={20} /> : <Play size={20} />}
                                        {isGenerating ? 'Synthesizing Resume...' : 'Draft Tailored Resume'}
                                    </button>
                                    
                                    <button
                                        onClick={handleStartOver}
                                        disabled={isGenerating}
                                        className="px-6 py-3 bg-slate-700 text-white rounded-lg hover:bg-slate-600 font-medium flex items-center gap-2 disabled:opacity-50 transition-colors shadow-lg"
                                        title="Clear generation cache if stuck in a poisoned state"
                                    >
                                        <RefreshCw size={18} />
                                        Clear State
                                    </button>
                                </div>
                                
                                {errorMsg && (
                                    <p className="text-rose-400 text-sm mt-6 bg-rose-900/20 p-4 rounded-lg border border-rose-800/50">{errorMsg}</p>
                                )}

                                {!msaJobDesc && (
                                    <p className="text-amber-400 text-sm mt-6 bg-amber-900/20 p-4 rounded-lg border border-amber-800/50 flex items-center gap-2">
                                        <AlertCircle size={16} /> No Target Job Description loaded in the pipeline.
                                    </p>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="max-w-5xl mx-auto space-y-6 pb-20">
                            {/* Toolbar */}
                            <div className="flex justify-between items-center bg-slate-800/80 backdrop-blur p-4 border border-slate-700 rounded-lg sticky top-0 z-10 shadow-xl">
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center bg-slate-900 rounded-md p-1 border border-slate-700">
                                        <button 
                                            onClick={() => setCurrentVersionIndex(Math.max(0, currentVersionIndex - 1))}
                                            disabled={currentVersionIndex === 0}
                                            className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
                                        >
                                            <ChevronLeft size={18} />
                                        </button>
                                        <span className="px-3 text-sm font-mono text-indigo-300">
                                            v{currentVersionIndex + 1}.0
                                        </span>
                                        <button 
                                            onClick={() => setCurrentVersionIndex(Math.min(versions.length - 1, currentVersionIndex + 1))}
                                            disabled={currentVersionIndex === versions.length - 1}
                                            className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
                                        >
                                            <ChevronRight size={18} />
                                        </button>
                                    </div>
                                    <span className="text-sm text-slate-400 font-medium">Multi-Version Ledger</span>
                                </div>
                                
                                <div className="flex items-center gap-3">
                                    {isEditMode ? (
                                        <>
                                            <button onClick={() => setIsEditMode(false)} className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-md text-sm transition-colors font-medium">
                                                Cancel
                                            </button>
                                            <button onClick={handleSaveEdit} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-md text-sm transition-colors font-medium shadow-lg shadow-emerald-900/20">
                                                <Save size={16} /> Save Changes
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            {showConfirmReset ? (
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm text-rose-400 font-medium mr-2">Are you sure?</span>
                                                    <button onClick={handleStartOver} className="flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-md text-sm transition-colors font-medium">
                                                        <CheckCircle size={16} /> Yes, Clear All
                                                    </button>
                                                    <button onClick={() => setShowConfirmReset(false)} className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-md text-sm transition-colors font-medium">
                                                        Cancel
                                                    </button>
                                                </div>
                                            ) : (
                                                <button onClick={() => setShowConfirmReset(true)} className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-md text-sm transition-colors font-medium">
                                                    <RefreshCw size={16} /> Start Over
                                                </button>
                                            )}
                                            <button onClick={toggleEditMode} className="flex items-center gap-2 px-4 py-2 bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 border border-indigo-500/30 rounded-md text-sm transition-colors font-medium">
                                                <Edit3 size={16} /> Inline Edit
                                            </button>
                                            <button onClick={copyToClipboard} className="p-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-md transition-colors" title="Copy JSON">
                                                <Copy size={16} />
                                            </button>
                                            <button onClick={downloadJson} className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-md text-sm transition-colors font-medium">
                                                <Download size={16} /> Export
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                            
                            {/* A4 Visual Card */}
                            <div className="bg-white rounded-sm p-12 shadow-2xl text-slate-900 mx-auto min-h-[1056px] w-[816px] print:m-0 print:shadow-none font-sans relative">
                                {isEditMode ? (
                                    <div className="space-y-6">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Name</label>
                                            <input 
                                                value={editableData?.name || ''} 
                                                onChange={(e) => updateField(['name'], e.target.value)}
                                                className="w-full text-4xl font-bold text-slate-900 border-b-2 border-slate-300 focus:border-indigo-500 pb-2 bg-slate-50 outline-none px-2"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Professional Title</label>
                                            <input 
                                                value={editableData?.title || ''} 
                                                onChange={(e) => updateField(['title'], e.target.value)}
                                                className="w-full text-xl text-slate-700 border-b border-slate-300 focus:border-indigo-500 pb-1 bg-slate-50 outline-none px-2"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Executive Summary</label>
                                            <textarea 
                                                value={editableData?.summary || ''} 
                                                onChange={(e) => updateField(['summary'], e.target.value)}
                                                rows={4}
                                                className="w-full text-slate-800 leading-relaxed border border-slate-300 focus:border-indigo-500 rounded p-3 bg-slate-50 outline-none resize-y"
                                            />
                                        </div>
                                        
                                        <div className="border-t border-slate-200 pt-6">
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Technical Competencies (Comma separated)</label>
                                            <textarea 
                                                value={(editableData?.skills || []).join(', ')} 
                                                onChange={(e) => updateField(['skills'], e.target.value.split(',').map(s=>s.trim()).filter(Boolean))}
                                                rows={2}
                                                className="w-full text-sm text-slate-800 border border-slate-300 focus:border-indigo-500 rounded p-3 bg-slate-50 outline-none resize-y"
                                            />
                                        </div>

                                        <div className="border-t border-slate-200 pt-6">
                                            <div className="flex justify-between items-center mb-4">
                                                <h3 className="text-lg font-bold text-slate-900 uppercase tracking-widest">Experience</h3>
                                                <button 
                                                    onClick={() => setEditableData({...editableData, experience: [...(editableData.experience||[]), {company: 'New Company', role: 'Role', dateRange: '', bullets: []}]})}
                                                    className="flex items-center gap-1 text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded border border-indigo-200 hover:bg-indigo-100"
                                                >
                                                    <Plus size={14}/> Add Block
                                                </button>
                                            </div>
                                            
                                            {(editableData?.experience || []).map((exp: any, i: number) => (
                                                <div key={i} className="mb-8 p-4 border border-slate-200 rounded-lg bg-slate-50 relative group">
                                                    <button 
                                                        onClick={() => {
                                                            const newExp = [...editableData.experience];
                                                            newExp.splice(i, 1);
                                                            updateField(['experience'], newExp);
                                                        }}
                                                        className="absolute top-4 right-4 text-slate-400 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                                    >
                                                        <Trash2 size={16}/>
                                                    </button>
                                                    
                                                    <div className="grid grid-cols-2 gap-4 mb-4 pr-8">
                                                        <div>
                                                            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Company</label>
                                                            <input value={exp.company} onChange={(e) => updateField(['experience', i.toString(), 'company'], e.target.value)} className="w-full text-sm font-semibold border border-slate-300 rounded p-1.5"/>
                                                        </div>
                                                        <div>
                                                            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Role</label>
                                                            <input value={exp.role} onChange={(e) => updateField(['experience', i.toString(), 'role'], e.target.value)} className="w-full text-sm font-bold border border-slate-300 rounded p-1.5"/>
                                                        </div>
                                                        <div className="col-span-2">
                                                            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Date Range</label>
                                                            <input value={exp.dateRange} onChange={(e) => updateField(['experience', i.toString(), 'dateRange'], e.target.value)} className="w-full text-xs border border-slate-300 rounded p-1.5"/>
                                                        </div>
                                                    </div>
                                                    
                                                    <div className="space-y-3">
                                                        <label className="block text-[10px] font-bold text-slate-500 uppercase">Bullets</label>
                                                        {(exp.bullets || []).map((b: any, j: number) => (
                                                            <div key={j} className="flex gap-2 items-start">
                                                                <textarea 
                                                                    value={b.text} 
                                                                    onChange={(e) => updateField(['experience', i.toString(), 'bullets', j.toString(), 'text'], e.target.value)}
                                                                    className="flex-1 text-sm border border-slate-300 rounded p-2 min-h-[60px]"
                                                                />
                                                                <div className="w-32 flex flex-col gap-2">
                                                                    <input 
                                                                        placeholder="Citation"
                                                                        value={b.citation} 
                                                                        onChange={(e) => updateField(['experience', i.toString(), 'bullets', j.toString(), 'citation'], e.target.value)}
                                                                        className="w-full text-xs font-mono border border-slate-300 rounded p-1.5"
                                                                    />
                                                                    <button 
                                                                        onClick={() => {
                                                                            const newExp = [...editableData.experience];
                                                                            newExp[i].bullets.splice(j, 1);
                                                                            updateField(['experience'], newExp);
                                                                        }}
                                                                        className="text-xs text-rose-500 hover:bg-rose-50 p-1 rounded border border-transparent hover:border-rose-200 text-center"
                                                                    >
                                                                        Remove
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        ))}
                                                        <button 
                                                            onClick={() => {
                                                                const newExp = [...editableData.experience];
                                                                newExp[i].bullets.push({text: 'New bullet point', citation: 'N/A'});
                                                                updateField(['experience'], newExp);
                                                            }}
                                                            className="text-xs text-indigo-600 font-medium hover:underline flex items-center gap-1"
                                                        >
                                                            <Plus size={12}/> Add Bullet
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <h1 className="text-4xl font-bold text-slate-900 mb-1 border-b-2 border-slate-900 pb-4">{activeVersion.name}</h1>
                                        <h2 className="text-xl text-slate-700 mb-6 font-medium">{activeVersion.title}</h2>
                                        <p className="text-slate-800 mb-8 leading-relaxed whitespace-pre-wrap">{activeVersion.summary}</p>
                                        
                                        <div className="space-y-6">
                                            <div className="mb-6">
                                                <h3 className="text-lg font-bold text-slate-900 border-b border-slate-300 pb-1 uppercase tracking-widest mb-4">Core Competencies</h3>
                                                <div className="flex flex-wrap gap-2">
                                                    {(activeVersion.skills || []).map((skill: string, i: number) => (
                                                        <span key={i} className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-sm font-medium border border-slate-200">
                                                            {skill}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>

                                            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-300 pb-1 uppercase tracking-widest">Experience</h3>
                                            {(activeVersion.experience || []).map((exp: any, i: number) => (
                                                <div key={i} className="mb-6">
                                                    <div className="flex justify-between items-baseline mb-2">
                                                        <div>
                                                            <h4 className="text-lg font-bold text-slate-900">{exp.role}</h4>
                                                            <span className="text-slate-600 font-semibold">{exp.company}</span>
                                                        </div>
                                                        {exp.dateRange && (
                                                            <span className="text-slate-500 text-sm font-medium">{exp.dateRange}</span>
                                                        )}
                                                    </div>
                                                    <ul className="space-y-3 list-disc list-outside ml-5">
                                                        {(exp.bullets || []).map((b: any, j: number) => (
                                                            <li key={j} className="text-slate-700 pl-1 group">
                                                                <span className="font-medium">{b.text}</span>
                                                                <div className="mt-1 flex flex-wrap gap-2 opacity-80">
                                                                    {b.citation && b.citation !== "null" && b.citation !== "None" && b.citation !== "N/A" && (
                                                                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono uppercase bg-indigo-50 text-indigo-600 border border-indigo-200 shadow-sm">
                                                                            <Database size={10} />
                                                                            {b.citation}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            ))}

                                            {(activeVersion.education && activeVersion.education.length > 0) && (
                                                <div className="mt-8">
                                                    <h3 className="text-lg font-bold text-slate-900 border-b border-slate-300 pb-1 uppercase tracking-widest mb-4">Education</h3>
                                                    <div className="space-y-4">
                                                        {activeVersion.education.map((edu: any, i: number) => (
                                                            <div key={i} className="flex justify-between items-baseline">
                                                                <div>
                                                                    <h4 className="font-bold text-slate-900">{edu.institution}</h4>
                                                                    <p className="text-slate-700">{edu.degree}</p>
                                                                </div>
                                                                {edu.year && <span className="text-slate-500 text-sm">{edu.year}</span>}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Sidebar: Gap Intelligence & Refinement Center */}
                {activeVersion && showCritique && (
                    <div className="w-96 border-l border-slate-800 bg-slate-900/50 flex flex-col">
                        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-800/80">
                            <h3 className="font-bold text-white text-sm flex items-center gap-2">
                                <AlertCircle size={16} className="text-amber-400"/>
                                Adversary Critique & Gaps
                            </h3>
                            <button onClick={() => setShowCritique(false)} className="text-slate-400 hover:text-white">
                                <X size={16} />
                            </button>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {isCritiquing ? (
                                <div className="text-center py-8">
                                    <Loader2 className="animate-spin text-indigo-400 mx-auto mb-4" size={32} />
                                    <p className="text-slate-400 text-sm">Gatekeeper is analyzing PAR alignment and quantitative gaps...</p>
                                </div>
                            ) : critique && critique.length > 0 ? (
                                critique.map((c: any, i: number) => (
                                    <div key={i} className="bg-slate-800 rounded-lg p-4 border border-slate-700/50 shadow-md">
                                        <div className="flex items-center gap-2 mb-2">
                                            {c.strength === 'HIGH' && <CheckCircle className="text-emerald-400" size={14}/>}
                                            {c.strength === 'AMBER' && <AlertCircle className="text-amber-400" size={14}/>}
                                            {c.strength === 'CRITICAL_GAP' && <X className="text-rose-400" size={14}/>}
                                            <span className="text-sm font-bold text-white">{c.skill}</span>
                                        </div>
                                        <p className="text-xs text-slate-300 leading-relaxed mb-2">{c.gapCritique}</p>
                                        {c.recommendedAction && (
                                            <div className="mt-3 bg-slate-900/50 rounded p-2 border border-slate-700/50">
                                                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block mb-1">Recruiter Suggestion</span>
                                                <p className="text-xs text-slate-400">{c.recommendedAction}</p>
                                            </div>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <p className="text-slate-500 text-sm italic text-center py-8">No critique data available.</p>
                            )}
                        </div>

                        {/* Recruiter Refinement Center */}
                        <div className="p-4 border-t border-slate-800 bg-slate-800/30">
                            <h4 className="text-xs font-bold text-slate-400 uppercase mb-3">Recruiter Refinement (Round 2)</h4>
                            <div className="space-y-3">
                                <textarea
                                    value={userFeedback}
                                    onChange={(e) => setUserFeedback(e.target.value)}
                                    placeholder="Provide metrics, clarify gaps, or give instructions for the next iteration..."
                                    className="w-full bg-slate-900 border border-slate-700 rounded-md p-3 text-sm text-white focus:outline-none focus:border-indigo-500 resize-none h-32"
                                />
                                <button
                                    onClick={handleRefine}
                                    disabled={!userFeedback.trim() || isRefining}
                                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-md text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    {isRefining ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />}
                                    {isRefining ? 'Synthesizing Draft...' : 'Submit to Recruiter'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
                
                {/* Floating Toggle if hidden */}
                {activeVersion && !showCritique && (
                    <button 
                        onClick={() => setShowCritique(true)}
                        className="absolute right-0 top-1/2 -translate-y-1/2 bg-slate-800 text-slate-300 p-2 rounded-l-md border border-r-0 border-slate-700 hover:text-white"
                    >
                        <ChevronLeft size={20} />
                    </button>
                )}
            </div>
        </div>
    );
};
