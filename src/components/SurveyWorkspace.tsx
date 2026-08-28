import React, { useState, useEffect, useRef } from 'react';
import { SurveySession, SurveyTask, SurveyUrlType } from '../engine/types';
import { CheckCircle, Circle, Play, Check, X, ExternalLink, RefreshCw, AlertTriangle, Plus, ChevronDown, ChevronUp, PanelLeftClose, PanelLeftOpen, Anchor } from 'lucide-react';
import ChatPanel from './ChatPanel';
import { AIFeatureMan } from '../services/AIFeatureMan';
import { useJobFlow } from '../contexts/JobFlowContext';
import { RoutingService } from '../services/RoutingService';

export default function SurveyWorkspace() {
    const { msaJobDesc, forensicsJSON, originalMessageId } = useJobFlow();
    const [session, setSession] = useState<SurveySession>({ tasks: [], auditLog: [] });
    const [activeTask, setActiveTask] = useState<SurveyTask | null>(null);
    const [surveyUrl, setSurveyUrl] = useState('');
    const [surveyType, setSurveyType] = useState<SurveyUrlType>('PROFILE');
    const [hydrateContent, setHydrateContent] = useState('');
    const [manualResult, setManualResult] = useState('');
    const [isHydrating, setIsHydrating] = useState(false);
    const [isAnchoring, setIsAnchoring] = useState(false);
    const [expandedTasks, setExpandedTasks] = useState<Set<string>>(new Set());
    const [isHeaderExpanded, setIsHeaderExpanded] = useState(false);

    // Layout state
    const [leftWidth, setLeftWidth] = useState(320);
    const [rightWidth, setRightWidth] = useState(400);
    const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);

    const handleLeftDrag = (e: React.MouseEvent) => {
        e.preventDefault();
        const startX = e.clientX;
        const startWidth = leftWidth;
        
        const onMouseMove = (moveEvent: MouseEvent) => {
            const newWidth = Math.max(200, Math.min(800, startWidth + (moveEvent.clientX - startX)));
            setLeftWidth(newWidth);
        };
        
        const onMouseUp = () => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };
        
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    };

    const handleRightDrag = (e: React.MouseEvent) => {
        e.preventDefault();
        const startX = e.clientX;
        const startWidth = rightWidth;
        
        const onMouseMove = (moveEvent: MouseEvent) => {
            const newWidth = Math.max(300, Math.min(800, startWidth - (moveEvent.clientX - startX)));
            setRightWidth(newWidth);
        };
        
        const onMouseUp = () => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };
        
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    };

    useEffect(() => {
        const fetchSession = async () => {
            try {
                const res = await fetch('/api/survey/session');
                if (res.ok) {
                    const data = await res.json();
                    setSession(data);
                    if (!activeTask && data.tasks.length > 0) {
                        const nextActive = data.tasks.find((t: SurveyTask) => t.status === 'ACTIVE' || t.status === 'IN_PROGRESS');
                        if (nextActive) {
                            setActiveTask(nextActive);
                        } else {
                            const nextPending = data.tasks.find((t: SurveyTask) => t.status === 'PENDING' || t.status === 'INGESTING');
                            if (nextPending) setActiveTask(nextPending);
                        }
                    }
                }
            } catch (e) {
                console.error("Failed to fetch survey session", e);
            }
        };

        fetchSession();
        const interval = setInterval(fetchSession, 5000);
        return () => clearInterval(interval);
    }, [activeTask]);

    const updateTaskStatus = async (taskId: string, status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED') => {
        const updatedTasks = session.tasks.map(t => t.id === taskId ? { ...t, status } : t);
        const newSession = {
            ...session,
            tasks: updatedTasks,
            auditLog: [`Task ${taskId} marked as ${status}`, ...session.auditLog]
        };
        setSession(newSession);
        
        if (status === 'IN_PROGRESS') {
            setActiveTask(updatedTasks.find(t => t.id === taskId) || null);
        }

        try {
            await fetch('/api/survey/session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newSession)
            });
        } catch (e) {
            console.error("Failed to update session", e);
        }
    };

    const handleAddSurveyUrl = async () => {
        if (!surveyUrl.trim()) return;
        const taskId = Math.random().toString(36).substring(2);
        const newTask: SurveyTask = { 
            id: taskId, 
            url: surveyUrl, 
            type: surveyType, 
            status: 'INGESTING', 
            addedAt: Date.now() 
        };
        
        const updatedTasks = [...session.tasks, newTask].sort((a, b) => {
            const order = { 'PROFILE': 1, 'ROLE': 2, 'SUPPLEMENTAL': 3 };
            return order[a.type] - order[b.type];
        });
        
        const newSession = { 
            ...session, 
            tasks: updatedTasks, 
            auditLog: [`Added ${surveyType} URL: ${surveyUrl}`, ...session.auditLog] 
        };
        
        setSession(newSession);
        
        // 1. Update session with INGESTING task
        await fetch('/api/survey/session', { 
            method: 'POST', 
            headers: {'Content-Type':'application/json'}, 
            body: JSON.stringify(newSession) 
        });
        
        setSurveyUrl('');

        // 2. Trigger background ingestion
        try {
            await fetch('/api/survey/ingest', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: newTask.url, taskId })
            });
        } catch (e) {
            console.error("Ingestion trigger failed", e);
        }
    };

    const handleHydrate = async () => {
        if (!hydrateContent.trim() || !activeTask) return;
        setIsHydrating(true);
        try {
            // Call AI via Distributor (client-side)
            const analysis = await AIFeatureMan.getInstance().performMarketForensics(hydrateContent);
            
            // Send result to server to update session
            const response = await fetch('/api/survey/hydrate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    url: activeTask.url, 
                    taskId: activeTask.id, 
                    analysis: analysis 
                })
            });
            
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Hydration failed');
            
            setHydrateContent('');
            
            // Refresh session from server
            const sessionRes = await fetch('/api/survey/session');
            const sessionData = await sessionRes.json();
            setSession(sessionData);
            setActiveTask(sessionData.tasks.find((t: SurveyTask) => t.id === activeTask.id) || null);
            
        } catch (e) {
            console.error("Forensics failed", e);
        } finally {
            setIsHydrating(false);
        }
    };

    const handleSubmitManualResult = async () => {
        if (!manualResult.trim() || !activeTask) return;
        setIsHydrating(true);
        try {
            const receiveRes = await fetch('/api/process/receive-delegate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ rawText: manualResult, expectedType: 'SURVEY_ANALYSIS' })
            });
            const receiveData = await receiveRes.json();
            
            if (receiveData.status !== 'SUCCESS') {
                throw new Error("Failed to parse AI response. Please ensure you pasted the correct output.");
            }
            
            let analysis = receiveData.data;

            // Check if the user accidentally pasted a DELEGATE_TO_CLIENT instruction again
            if (analysis.instruction === 'DELEGATE_TO_CLIENT') {
                throw new Error("The result you pasted is another 'Manual Action Required' instruction. Please run the prompt provided in ChatGPT/Gemini and paste the JSON result it generates.");
            }

            const response = await fetch('/api/survey/hydrate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    url: activeTask.url, 
                    taskId: activeTask.id, 
                    analysis: analysis 
                })
            });
            
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Submission failed');
            
            setManualResult('');
            
            // Refresh session from server
            const sessionRes = await fetch('/api/survey/session');
            const sessionData = await sessionRes.json();
            setSession(sessionData);
            
            // Explicitly find and set the updated task to ensure UI updates
            const updatedTask = sessionData.tasks.find((t: SurveyTask) => t.id === activeTask.id);
            if (updatedTask) {
                setActiveTask(updatedTask);
            }
            
        } catch (e: any) {
            console.error("Manual submission failed", e);
            alert(e.message);
        } finally {
            setIsHydrating(false);
        }
    };

    const toggleTaskExpansion = (taskId: string) => {
        const newSet = new Set(expandedTasks);
        if (newSet.has(taskId)) newSet.delete(taskId);
        else newSet.add(taskId);
        setExpandedTasks(newSet);
    };

    const handleAnchorContext = async () => {
        if (!originalMessageId) {
            alert("No original email message ID found. Please make sure you ingested the invite from Outlook first.");
            return;
        }
        setIsAnchoring(true);
        try {
            // Get survey chat history
            let surveyContext = '';
            try {
                const history = localStorage.getItem('survey_chat_history');
                if (history) {
                    const parsed = JSON.parse(history);
                    surveyContext = parsed.map((m: any) => `${m.role.toUpperCase()}: ${m.content}`).join('\n\n');
                }
            } catch(e) {}
            
            const req = await fetch('/api/networking/context', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${(window as any).msalToken || ''}` },
                body: JSON.stringify({
                    messageId: originalMessageId,
                    msaJobDesc,
                    forensicsJSON,
                    surveyContext
                })
            });
            if (!req.ok) {
                const err = await req.json();
                throw new Error(err.error || 'Failed to anchor context');
            }
            alert("Context successfully anchored to thread!");
        } catch (e: any) {
            console.error("Anchoring failed", e);
            alert("Failed to anchor: " + e.message);
        } finally {
            setIsAnchoring(false);
        }
    };

    return (
        <div className="flex h-full w-full bg-slate-950 text-slate-200 overflow-hidden">
            {/* Left Sidebar - Task List */}
            <div 
                style={{ width: isLeftCollapsed ? 48 : leftWidth }}
                className="border-r border-slate-800 bg-slate-900 flex flex-col flex-shrink-0"
            >
                {isLeftCollapsed ? (
                    <div className="flex flex-col items-center pt-4 h-full">
                        <button onClick={() => setIsLeftCollapsed(false)} className="p-2 hover:bg-slate-800 rounded text-slate-400 hover:text-amber-400" title="Expand Sidebar">
                            <PanelLeftOpen size={20} />
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="p-4 border-b border-slate-800">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h2 className="text-lg font-bold text-amber-400">Survey Workspace</h2>
                                    <p className="text-xs text-slate-400">Multi-page application session</p>
                                </div>
                                <button onClick={() => setIsLeftCollapsed(true)} className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-amber-400" title="Collapse Sidebar">
                                    <PanelLeftClose size={18} />
                                </button>
                            </div>
                            
                            <div className="flex flex-col gap-2">
                                <select 
                                    value={surveyType} 
                                    onChange={(e) => setSurveyType(e.target.value as SurveyUrlType)}
                                    className="bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-amber-500 text-slate-200"
                                >
                                    <option value="PROFILE">Profile Page</option>
                                    <option value="ROLE">Role Application</option>
                                    <option value="SUPPLEMENTAL">Supplemental Form</option>
                                </select>
                                <div className="flex gap-1">
                                    <input 
                                        type="url" 
                                        value={surveyUrl} 
                                        onChange={(e) => setSurveyUrl(e.target.value)}
                                        placeholder="https://..." 
                                        className="flex-1 bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-amber-500 text-slate-200"
                                        onKeyDown={(e) => e.key === 'Enter' && handleAddSurveyUrl()}
                                    />
                                    <button onClick={handleAddSurveyUrl} className="bg-amber-600 hover:bg-amber-500 text-white px-2 py-1.5 rounded transition-colors flex items-center justify-center">
                                        <Plus size={14} />
                                    </button>
                                </div>
                            </div>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {session.tasks.map(task => (
                        <div 
                            key={task.id} 
                            className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                                activeTask?.id === task.id 
                                    ? 'bg-slate-800 border-amber-500/50 shadow-sm shadow-amber-900/20' 
                                    : 'bg-slate-800/50 border-slate-700 hover:border-slate-500'
                            }`}
                            onClick={() => updateTaskStatus(task.id, 'IN_PROGRESS')}
                        >
                            <div className="flex items-center justify-between mb-2">
                                <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                                    task.type === 'PROFILE' ? 'bg-purple-900/50 text-purple-400' :
                                    task.type === 'ROLE' ? 'bg-blue-900/50 text-blue-400' :
                                    'bg-slate-700 text-slate-300'
                                }`}>
                                    {task.type}
                                </span>
                                <div className="flex items-center gap-2">
                                    {task.status === 'COMPLETED' ? (
                                        <CheckCircle size={14} className="text-emerald-500" />
                                    ) : task.status === 'IN_PROGRESS' || task.status === 'ACTIVE' ? (
                                        <Play size={14} className="text-amber-500" />
                                    ) : task.status === 'INGESTING' ? (
                                        <RefreshCw size={14} className="text-amber-500 animate-spin" />
                                    ) : (
                                        <Circle size={14} className="text-slate-500" />
                                    )}
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); toggleTaskExpansion(task.id); }}
                                        className="text-slate-500 hover:text-slate-300 transition-colors"
                                    >
                                        {expandedTasks.has(task.id) ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                    </button>
                                </div>
                            </div>
                            
                            {expandedTasks.has(task.id) ? (
                                <div className="text-[10px] text-slate-300 break-all mb-2 font-mono bg-slate-950/50 p-2 rounded border border-slate-700/50">
                                    {task.url}
                                </div>
                            ) : (
                                <div className="text-[10px] text-slate-500 truncate mb-1 opacity-60">
                                    {task.url.replace(/^https?:\/\/(www\.)?/, '')}
                                </div>
                            )}
                            
                            {activeTask?.id === task.id && (
                                <div className="mt-3 flex gap-2">
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); updateTaskStatus(task.id, 'COMPLETED'); }}
                                        className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold py-1.5 rounded flex items-center justify-center gap-1"
                                    >
                                        <Check size={12} /> Mark Done
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                    
                    {session.tasks.length === 0 && (
                        <div className="text-center text-slate-500 text-sm py-8">
                            No tasks in current session. Add URLs from the Command Center.
                        </div>
                    )}
                    </div>
                    </>
                )}
            </div>
            
            {/* Left Drag Handle */}
            {!isLeftCollapsed && (
                <div 
                    className="w-1 cursor-col-resize hover:bg-amber-500/50 active:bg-amber-500 z-20 transition-colors flex-shrink-0"
                    onMouseDown={handleLeftDrag}
                />
            )}

            {/* Main Content - Task Details */}
            <div className="flex-1 flex flex-col relative overflow-y-auto min-w-0">
                {activeTask ? (
                    <div className="flex-1 flex flex-col">
                        <div className="bg-slate-900 border-b border-slate-800 p-2">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 text-xs text-slate-400">
                                    <span className="font-bold">Task:</span>
                                    <span className="truncate max-w-md opacity-70">
                                        {activeTask.url.replace(/^https?:\/\/(www\.)?/, '')}
                                    </span>
                                </div>
                                <button 
                                    onClick={() => setIsHeaderExpanded(!isHeaderExpanded)}
                                    className="text-slate-500 hover:text-slate-300 transition-colors p-1"
                                >
                                    {isHeaderExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                </button>
                            </div>
                            
                            {isHeaderExpanded && (
                                <div className="mt-2 p-2 bg-slate-950 rounded border border-slate-800 flex items-center justify-between gap-4">
                                    <div className="text-[10px] text-slate-300 break-all font-mono">
                                        {activeTask.url}
                                    </div>
                                    <a 
                                        href={activeTask.url} 
                                        target="_blank" 
                                        rel="noopener noreferrer" 
                                        className="text-amber-400 hover:text-amber-300 flex-shrink-0"
                                    >
                                        <ExternalLink size={14} />
                                    </a>
                                </div>
                            )}
                        </div>
                        
                        <div className="flex-1 relative bg-slate-900 flex flex-col p-8">
                            {activeTask.status === 'ACTIVE' ? (
                                <div className="max-w-4xl w-full mx-auto bg-slate-800 border border-slate-700 rounded-xl p-8 shadow-2xl overflow-y-auto">
                                    <div className="flex items-center justify-between mb-6 border-b border-slate-700 pb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center">
                                                <CheckCircle size={24} />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-bold text-white">Analysis Complete</h3>
                                                <p className="text-xs text-slate-400">Forensics hydrated and ready for use</p>
                                            </div>
                                        </div>
                                        <button 
                                            onClick={() => updateTaskStatus(activeTask.id, 'COMPLETED')}
                                            className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 transition-colors"
                                        >
                                            Mark Done <Check size={16} />
                                        </button>
                                    </div>

                                    <div className="prose prose-invert prose-sm max-w-none">
                                        <div className="bg-slate-950 p-6 rounded-lg border border-slate-800 text-slate-300 font-mono text-xs whitespace-pre-wrap">
                                            {activeTask.analysis}
                                        </div>
                                    </div>

                                    <div className="mt-8 pt-8 border-t border-slate-700">
                                        <h4 className="text-sm font-bold text-slate-300 mb-4">Re-run Analysis</h4>
                                        <textarea
                                            value={hydrateContent}
                                            onChange={(e) => setHydrateContent(e.target.value)}
                                            placeholder="Paste updated content here..."
                                            className="w-full h-32 bg-slate-950 border border-slate-700 rounded-lg p-3 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 mb-3 resize-none"
                                        />
                                        <button
                                            onClick={handleHydrate}
                                            disabled={isHydrating || !hydrateContent.trim()}
                                            className="w-full bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2"
                                        >
                                            {isHydrating ? <RefreshCw size={14} className="animate-spin" /> : <RefreshCw size={14} />}
                                            Update Forensics
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="max-w-md w-full mx-auto bg-slate-800 border border-slate-700 rounded-xl p-8 shadow-2xl">
                                    <div className="mb-6 text-center">
                                        <div className="w-16 h-16 bg-indigo-500/20 text-indigo-400 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <ExternalLink size={32} />
                                        </div>
                                        <h3 className="text-xl font-bold text-white mb-2">Task Ready</h3>
                                        <p className="text-sm text-slate-400 mb-2">
                                            Click below to open the task in a new browser tab. You can split your screen between this workspace and the task page.
                                        </p>
                                        <div className="bg-slate-950 p-3 rounded border border-slate-800 text-xs text-slate-300 break-all mb-6">
                                            {activeTask.url}
                                        </div>
                                    </div>
                                    
                                    {activeTask.status === 'MANUAL_ACTION_REQUIRED' && (
                                        <div className="mb-6 text-left">
                                            <div className="bg-orange-950/30 border border-orange-900/50 p-4 rounded-lg mb-4">
                                                <h4 className="text-orange-400 font-bold text-sm mb-2 flex items-center gap-2">
                                                    <AlertTriangle size={16} /> Manual Action Required
                                                </h4>
                                                <p className="text-xs text-slate-400 mb-3">
                                                    The AI quota is exhausted or this task requires external processing. Please run the following prompt in ChatGPT or Gemini:
                                                </p>
                                                <pre className="text-xs text-slate-300 whitespace-pre-wrap font-mono max-h-40 overflow-y-auto bg-slate-950 p-2 rounded border border-slate-800">
                                                    {activeTask.prompt}
                                                </pre>
                                            </div>

                                            <div className="bg-slate-800 border border-slate-700 p-4 rounded-lg">
                                                <h4 className="text-sm font-bold text-slate-300 mb-2">Submit Manual Results</h4>
                                                <p className="text-xs text-slate-400 mb-3">
                                                    Paste the JSON output from the AI here to complete the task hydration.
                                                </p>
                                                <textarea
                                                    value={manualResult}
                                                    onChange={(e) => setManualResult(e.target.value)}
                                                    placeholder='Paste JSON result here (e.g. { "jobTitle": "...", ... })'
                                                    className="w-full h-32 bg-slate-950 border border-slate-700 rounded-lg p-3 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 mb-3 resize-none font-mono"
                                                />
                                                <button
                                                    onClick={handleSubmitManualResult}
                                                    disabled={isHydrating || !manualResult.trim()}
                                                    className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2"
                                                >
                                                    {isHydrating ? <RefreshCw size={14} className="animate-spin" /> : <Check size={14} />}
                                                    Submit Results
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    <div className="flex flex-col gap-3">
                                        <a 
                                            href={activeTask.url} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-colors shadow-lg shadow-indigo-900/20"
                                        >
                                            Open Task in New Tab <ExternalLink size={18} />
                                        </a>
                                        <button 
                                            onClick={() => updateTaskStatus(activeTask.id, 'COMPLETED')}
                                            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-colors shadow-lg shadow-emerald-900/20"
                                        >
                                            Mark as Done <Check size={18} />
                                        </button>
                                    </div>

                                    <div className="mt-6 border-t border-slate-700 pt-6 text-left">
                                        <h4 className="text-sm font-bold text-slate-300 mb-2">Run Forensics</h4>
                                        <p className="text-xs text-slate-400 mb-3">
                                            Paste the page content or source code here to analyze it and generate a Survey Assistant Prompt.
                                        </p>
                                        <textarea
                                            value={hydrateContent}
                                            onChange={(e) => setHydrateContent(e.target.value)}
                                            placeholder="Paste page content here..."
                                            className="w-full h-32 bg-slate-950 border border-slate-700 rounded-lg p-3 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 mb-3 resize-none"
                                        />
                                        <button
                                            onClick={handleHydrate}
                                            disabled={isHydrating || !hydrateContent.trim()}
                                            className="w-full bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2"
                                        >
                                            {isHydrating ? <RefreshCw size={14} className="animate-spin" /> : <Play size={14} />}
                                            Run Forensics
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 flex items-center justify-center text-slate-500">
                        Select a task from the sidebar to begin.
                    </div>
                )}
            </div>
            
            {/* Right Drag Handle */}
            <div 
                className="w-1 cursor-col-resize hover:bg-indigo-500/50 active:bg-indigo-500 z-20 transition-colors flex-shrink-0"
                onMouseDown={handleRightDrag}
            />

            {/* Assistant Chat Panel */}
            <div 
                style={{ width: rightWidth }}
                className="flex-shrink-0 border-l border-slate-800 bg-slate-900 flex flex-col z-10"
            >
                <div className="p-3 border-b border-slate-800 bg-slate-950 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-indigo-400">Survey Assistant</h3>
                    {originalMessageId && (
                        <button
                            onClick={handleAnchorContext}
                            disabled={isAnchoring}
                            className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-2 py-1 rounded text-xs font-bold transition-colors flex items-center gap-1"
                        >
                            {isAnchoring ? <RefreshCw size={12} className="animate-spin" /> : <Anchor size={12} />}
                            Anchor Context to Thread
                        </button>
                    )}
                </div>
                <div className="flex-1 min-h-0 relative">
                    <ChatPanel 
                        results={[]} 
                        refineryContext={`SURVEY WORKSPACE SESSION URLs:\n${session.tasks.map(t => `- [${t.type}] ${t.url} (Status: ${t.status})`).join('\n')}\n\nACTIVE TASK ANALYSIS:\n${activeTask?.analysis || 'None'}\n\nJOB APPLICATION HUB CONTEXT (JD/COMPANY):\n${msaJobDesc ? msaJobDesc : 'None'}\n\nFORENSICS JSON:\n${forensicsJSON ? JSON.stringify(forensicsJSON) : 'None'}`} 
                        simulationLogs={[]} 
                        activeView="survey-workspace" 
                        sdkKnowledge={{ lastUpdated: '', analysis: '', snippet: '' }} 
                        storageKey="survey_chat_history"
                    />
                </div>
            </div>
        </div>
    );
}
