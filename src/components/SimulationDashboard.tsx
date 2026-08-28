
import React, { useState, useEffect } from 'react';
import { RoutingService } from '../services/RoutingService';
import { WorkflowService } from '../services/WorkflowService';
import { SchedulerService } from '../services/SchedulerService';
import { TaskItem, ReconciliationEntry, BusBar } from '../engine/types';
import { MsaGraphClient, toUtcDateString } from '../engine/core';
import { RefreshCw, Play, Trash2, Calendar, FileText, Activity, Zap, Database, X, Eye, Terminal, Hash } from 'lucide-react';
import Distributor from '../services/Distributor';
import { MarkdownRenderer } from './MarkdownRenderer';

interface SimulationDashboardProps {
    graphClient: MsaGraphClient;
    logs: ReconciliationEntry[];
    onAddLogs: (logs: ReconciliationEntry[]) => void;
}

const SimulationDashboard: React.FC<SimulationDashboardProps> = ({ graphClient, logs, onAddLogs }) => {
    const [activeTasks, setActiveTasks] = useState<TaskItem[]>([]);
    const [busState, setBusState] = useState<BusBar>(new Array(96).fill(null));
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [selectedTask, setSelectedTask] = useState<string | null>(null);
    const [inspectorContent, setInspectorContent] = useState<string | null>(null);
    const [simTime, setSimTime] = useState<Date>(new Date());

    // --- REFRESH LOGIC ---
    const refreshTasks = async () => {
        setIsRefreshing(true);
        try {
            // 1. Fetch Outlook Items (Queue)
            const items = await RoutingService.fetchOutlookItems();
            const tasks = items.filter(i => i.type === 'TaskItem') as TaskItem[];
            
            tasks.sort((a, b) => {
                const aIsSub = a.subject.startsWith('[OneNote]');
                const bIsSub = b.subject.startsWith('[OneNote]');
                if (aIsSub === bIsSub) return 0;
                return aIsSub ? 1 : -1;
            });
            
            setActiveTasks(tasks);

            // 2. Fetch Calendar Bus State (The Grid)
            // We use the current simTime to get the correct "day" bucket
            const dateKey = toUtcDateString(simTime);
            const busData = await graphClient.getBusForDate(dateKey);
            setBusState(busData.bus);

        } finally {
            setIsRefreshing(false);
        }
    };

    useEffect(() => {
        refreshTasks();
    }, [logs, simTime]); // Refresh on logs or time change

    // --- CONTROLS ---
    const clearStore = () => {
        RoutingService.resetOutlookStore();
        graphClient.clearStorage(); // Also clear the bus
        refreshTasks();
        onAddLogs([{ timestamp: new Date().toISOString(), action: 'LOGS_FLUSHED', status: 'SUCCESS', details: 'Outlook Store & Calendar Grid Reset' }]);
    };

    const advanceTime = () => {
        const newTime = new Date(simTime.getTime() + 15 * 60000); // +15 mins
        setSimTime(newTime);
        onAddLogs([{ timestamp: new Date().toISOString(), action: 'TIME_WARP', status: 'SUCCESS', details: `Simulated Time: ${newTime.toLocaleTimeString()}` }]);
    };

    const runScheduler = async () => {
        setIsRefreshing(true);
        try {
            const scheduler = new SchedulerService(graphClient);
            const results = await scheduler.processQueue((msg) => console.log(msg), { useAI: true });
            
            const newLogs = results.map(r => ({
                timestamp: new Date().toISOString(),
                action: 'SCHEDULER_ALLOC',
                status: 'SUCCESS',
                details: `Allocated ${r.audit.userId} to Quantum Bus`
            }));

            if (results.length === 0) {
                 newLogs.push({
                    timestamp: new Date().toISOString(),
                    action: 'SCHEDULER_NO_OP',
                    status: 'WARNING',
                    details: 'Queue empty or no viable slots found.'
                 } as any);
            }

            onAddLogs(newLogs as any);
            await refreshTasks();
        } catch (e: any) {
             onAddLogs([{ timestamp: new Date().toISOString(), action: 'SCHEDULER_ERROR', status: 'FAILURE', details: e.message }]);
        } finally {
            setIsRefreshing(false);
        }
    };

    // --- INSPECTOR ---
    const openInspector = async (taskId: string) => {
        setSelectedTask(taskId);
        setInspectorContent("Loading Neural Context...");
        try {
            const context = await WorkflowService.assembleContextFrame(taskId);
            setInspectorContent(context);
        } catch (e: any) {
            setInspectorContent(`Error assembling context: ${e.message}`);
        }
    };

    // --- SCENARIOS ---
    const injectScenario = async (type: 'MORNING_FLOOD' | 'URGENT_REQ' | 'GHOST_JOB' | 'ONENOTE_SYNC' | 'STRESS_TEST' | 'LAZARUS_PROTOCOL') => {
        setIsRefreshing(true);
        try {
            switch (type) {
                case 'MORNING_FLOOD':
                    await RoutingService.saveGeneratedArtifact("Review Q3 Reports", "Please review the attached quarterly metrics.", "TaskItem", { status: 'NotStarted', importance: 'Normal', totalWork: 60 });
                    await RoutingService.saveGeneratedArtifact("1:1 with Sarah", "Weekly sync.", "MeetingItem", { start: new Date().toISOString(), requiredAttendees: ['sarah@corp.com'] });
                    await RoutingService.saveGeneratedArtifact("Approve Budget", "Need approval for the new server rack.", "TaskItem", { status: 'NotStarted', importance: 'High', totalWork: 30 });
                    onAddLogs([{ timestamp: new Date().toISOString(), action: 'SCENARIO_INJECT', status: 'SUCCESS', details: 'Injected: Morning Flood (3 Items)' }]);
                    break;
                case 'URGENT_REQ':
                    await RoutingService.saveGeneratedArtifact("URGENT: Production Outage", "System is down. Need all hands on deck.", "TaskItem", { status: 'InProgress', importance: 'High', totalWork: 120 });
                    await RoutingService.dispatchTaskRequest("mock-id", "STRATEGIST", "Analyze outage root cause immediately.");
                    onAddLogs([{ timestamp: new Date().toISOString(), action: 'SCENARIO_INJECT', status: 'SUCCESS', details: 'Injected: Executive Override' }]);
                    break;
                case 'GHOST_JOB':
                    await RoutingService.saveGeneratedArtifact("Apply: Senior Engineer", "Job Description: React, TypeScript, 10 years experience...", "TaskItem", { workflowState: 'INGESTION', importance: 'Normal' });
                    onAddLogs([{ timestamp: new Date().toISOString(), action: 'SCENARIO_INJECT', status: 'SUCCESS', details: 'Injected: Ghost Job Candidate' }]);
                    break;
                case 'ONENOTE_SYNC':
                    await RoutingService.saveGeneratedArtifact("Project Alpha Ideas", "We should rewrite the backend in Rust.", "OneNotePage", { notebookSection: 'Brainstorm', isUnfinished: true });
                    await RoutingService.processOneNoteInbox((msg) => {
                        onAddLogs([{ timestamp: new Date().toISOString(), action: 'CLERK_AUTO', status: 'SUCCESS', details: msg }]);
                    });
                    break;
                case 'STRESS_TEST':
                    onAddLogs([{ timestamp: new Date().toISOString(), action: 'STRESS_INIT', status: 'WARNING', details: 'Injecting 20 tasks to trigger Rate Limits...' }]);
                    const distributor = Distributor.getInstance();
                    
                    for (let i = 0; i < 20; i++) {
                        // 1. Create Visual Artifact
                        await RoutingService.saveGeneratedArtifact(`Stress Test Item ${i+1}`, `Load testing payload ${Math.random()}`, "TaskItem", { status: 'NotStarted', importance: 'Low' });
                        
                        // 2. Fire Live Request to Distributor (Parallel-ish)
                        distributor.dispatch('QUICK_ANALYSIS', `Stress Test Payload ${i}`, {}, 'BACKGROUND')
                            .catch(e => console.warn("Stress test dispatch failed (expected):", e));

                        // Small delay to prevent browser freeze, but fast enough to hit rate limits
                        await new Promise(r => setTimeout(r, 50));
                    }
                    onAddLogs([{ timestamp: new Date().toISOString(), action: 'STRESS_COMPLETE', status: 'SUCCESS', details: 'Injection Complete. Watch Quota HUD.' }]);
                    break;
                case 'LAZARUS_PROTOCOL':
                    onAddLogs([{ timestamp: new Date().toISOString(), action: 'LAZARUS_INIT', status: 'SUCCESS', details: 'Initiating Full Resurrection Sequence...' }]);
                    const d = Distributor.getInstance();
                    
                    // 1. Route C: Foundry Models (Code Analysis)
                    d.dispatch('RESURRECT_PROJECT', 'Analyze legacy codebase for React 19 migration.', {});
                    onAddLogs([{ timestamp: new Date().toISOString(), action: 'ROUTE_C_DISPATCH', status: 'SUCCESS', details: 'Dispatched to Foundry Models (Route C)' }]);

                    // 2. Route A: Deep Reasoning (Thinking Mode)
                    // We set a thinking budget to trigger the specific quota logic
                    d.dispatch('DEEP_REASONING', 'Develop a migration strategy.', { thinkingConfig: { thinkingBudget: 2048 } }, 'NORMAL');
                    onAddLogs([{ timestamp: new Date().toISOString(), action: 'ROUTE_A_DISPATCH', status: 'SUCCESS', details: 'Dispatched to Gemini Pro (Route A - Thinking Mode)' }]);

                    // 3. Route B: Quick Analysis (Flash)
                    d.dispatch('QUICK_ANALYSIS', 'Draft initial email to team.', {}, 'BACKGROUND');
                    onAddLogs([{ timestamp: new Date().toISOString(), action: 'ROUTE_B_DISPATCH', status: 'SUCCESS', details: 'Dispatched to Gemini Flash (Route B)' }]);
                    break;
            }
            await refreshTasks();
        } finally {
            setIsRefreshing(false);
        }
    };

    const isSim = RoutingService.getQuotaConfig().simulationMode;

    return (
        <div className="flex flex-col h-full bg-slate-950 text-slate-200 relative">
            {/* HEADER */}
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
                <div>
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <Activity className={isSim ? "text-purple-400" : "text-red-400 animate-pulse"} />
                        {isSim ? "Simulation Dashboard" : "Live Injection Dashboard"}
                    </h2>
                    <div className="flex items-center gap-4 mt-1">
                        <p className={`text-xs ${isSim ? "text-slate-500" : "text-red-400 font-bold uppercase tracking-wider"}`}>
                            {isSim ? "Virtual Environment Active" : "⚠️ LIVE ENVIRONMENT ACTIVE"}
                        </p>
                        <div className="px-2 py-0.5 bg-slate-800 rounded text-[10px] font-mono text-cyan-400 flex items-center gap-2">
                            <ClockIcon /> {simTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                    </div>
                </div>
                <div className="flex gap-2">
                     <button onClick={runScheduler} disabled={isRefreshing} className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded transition-colors shadow-[0_0_10px_rgba(79,70,229,0.3)] flex items-center gap-2 px-3" title="Run Calendar Guard (Scheduler)">
                        <Zap size={16} fill="currentColor" />
                        <span className="text-xs font-bold uppercase hidden sm:block">Run Scheduler</span>
                    </button>
                    <div className="w-px h-8 bg-slate-800 mx-1"></div>
                    <button onClick={advanceTime} className="p-2 bg-slate-800 hover:bg-slate-700 rounded text-cyan-400 transition-colors" title="Advance Time 15m">
                        <Play size={16} />
                    </button>
                    <button onClick={refreshTasks} disabled={isRefreshing} className="p-2 bg-slate-800 hover:bg-slate-700 rounded text-slate-400 hover:text-white transition-colors">
                        <RefreshCw size={16} className={isRefreshing ? "animate-spin" : ""} />
                    </button>
                    <button onClick={clearStore} className="p-2 bg-red-900/20 hover:bg-red-900/40 text-red-400 rounded transition-colors">
                        <Trash2 size={16} />
                    </button>
                </div>
            </div>

            {/* MAIN CONTENT */}
            <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
                
                {/* LEFT: CONTROLS & SCENARIOS */}
                <div className="w-full lg:w-64 bg-slate-900/30 border-r border-slate-800 p-6 flex flex-col gap-6 overflow-y-auto shrink-0">
                    <div>
                        <h3 className="text-xs font-bold uppercase text-slate-500 mb-4 flex items-center gap-2">
                            <Zap size={14} /> Injection Deck
                        </h3>
                        <div className="space-y-2">
                            <ScenarioButton 
                                title="Morning Flood" 
                                desc="5 Emails, 2 Tasks (Tests Conflict)" 
                                color="bg-blue-600 hover:bg-blue-500" 
                                onClick={() => injectScenario('MORNING_FLOOD')} 
                            />
                            <ScenarioButton 
                                title="Urgent Override" 
                                desc="High Priority Interrupt (Tests Priority)" 
                                color="bg-amber-600 hover:bg-amber-500" 
                                onClick={() => injectScenario('URGENT_REQ')} 
                            />
                            <ScenarioButton 
                                title="Ghost Job Trap" 
                                desc="Stale JD Analysis (Tests Analysis)" 
                                color="bg-purple-600 hover:bg-purple-500" 
                                onClick={() => injectScenario('GHOST_JOB')} 
                            />
                            <ScenarioButton 
                                title="OneNote Sync" 
                                desc="Clerk Protocol (Tests Promotion)" 
                                color="bg-emerald-600 hover:bg-emerald-500" 
                                onClick={() => injectScenario('ONENOTE_SYNC')} 
                            />
                            <ScenarioButton 
                                title="Rate Limit Stress" 
                                desc="Inject 20 Items (Tests Circuit Breaker)" 
                                color="bg-red-600 hover:bg-red-500" 
                                onClick={() => injectScenario('STRESS_TEST')} 
                            />
                            <ScenarioButton 
                                title="Lazarus Protocol" 
                                desc="Full Resurrection (⚠️ High Quota Cost)" 
                                color="bg-cyan-600 hover:bg-cyan-500" 
                                onClick={() => injectScenario('LAZARUS_PROTOCOL')} 
                            />
                        </div>
                    </div>

                    <div className="pt-6 border-t border-slate-800">
                        <h3 className="text-xs font-bold uppercase text-slate-500 mb-4 flex items-center gap-2">
                            <Terminal size={14} /> Agent Status
                        </h3>
                        <div className="space-y-2 text-[10px] font-mono">
                            <div className="flex justify-between text-slate-400">
                                <span>Clerk:</span> <span className="text-emerald-400">IDLE</span>
                            </div>
                            <div className="flex justify-between text-slate-400">
                                <span>Strategist:</span> <span className="text-amber-400">WAITING</span>
                            </div>
                            <div className="flex justify-between text-slate-400">
                                <span>Analyst:</span> <span className="text-blue-400">PROCESSING</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* CENTER: SCHEDULE GRID & TASK QUEUE */}
                <div className="flex-1 flex flex-col overflow-hidden bg-slate-950">
                    
                    {/* BUS GRID (THE CALENDAR) */}
                    {/* Responsive Grid: 4 cols on mobile (Outlook Pane), 12 cols on desktop */}
                    <div className="flex-1 min-h-[350px] p-6 border-b border-slate-800 overflow-y-auto custom-scrollbar">
                        <h3 className="text-xs font-bold uppercase text-slate-500 mb-4 flex items-center gap-2">
                            <Hash size={14} /> Quantum Bus (96 Slots) - Visual Verification
                        </h3>
                        <div className="grid grid-cols-4 lg:grid-cols-12 gap-1">
                            {busState.map((slot, idx) => {
                                const hour = Math.floor(idx / 4);
                                const min = (idx % 4) * 15;
                                const timeLabel = `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
                                const isOccupied = slot !== null;
                                
                                return (
                                    <div 
                                        key={idx} 
                                        className={`
                                            relative h-10 border rounded text-[9px] flex flex-col justify-between p-1 transition-all
                                            ${isOccupied 
                                                ? 'bg-indigo-600 border-indigo-400 shadow-[0_0_10px_rgba(79,70,229,0.3)] z-10 scale-105' 
                                                : 'bg-slate-900/50 border-slate-800 hover:border-slate-700 text-slate-600'}
                                        `}
                                        title={isOccupied ? `Occupied by: ${slot}` : 'Available'}
                                    >
                                        <span className="font-mono opacity-50">{timeLabel}</span>
                                        {isOccupied && <span className="font-bold text-white truncate w-full">{slot}</span>}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* TASK LIST */}
                    <div className="flex-1 p-6 overflow-y-auto custom-scrollbar bg-slate-950/50">
                        <h3 className="text-xs font-bold uppercase text-slate-500 mb-4 flex items-center gap-2">
                            <Calendar size={14} /> Active Outlook Queue ({activeTasks.length})
                        </h3>
                        
                        <div className="grid grid-cols-1 gap-3">
                            {activeTasks.length === 0 && (
                                <div className="text-center py-10 border-2 border-dashed border-slate-800 rounded-xl text-slate-600">
                                    <Database size={48} className="mx-auto mb-4 opacity-50" />
                                    <p>Outlook Queue is Empty</p>
                                    <p className="text-xs mt-2">Inject a scenario to begin simulation.</p>
                                </div>
                            )}
                            {activeTasks.map(task => (
                                <div 
                                    key={task.id} 
                                    onClick={() => openInspector(task.id)}
                                    className="bg-slate-900 border border-slate-800 p-4 rounded-lg hover:border-indigo-500/50 hover:bg-slate-800/80 transition-all group cursor-pointer relative"
                                >
                                    <div className="absolute right-4 top-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Eye size={16} className="text-indigo-400" />
                                    </div>
                                    <div className="flex justify-between items-start mb-2">
                                        <h4 className="font-bold text-sm text-white group-hover:text-indigo-300 transition-colors pr-8">
                                            {task.subject}
                                        </h4>
                                        <span className={`text-[10px] px-2 py-0.5 rounded font-mono shrink-0 ${
                                            task.importance === 'High' ? 'bg-red-900/30 text-red-400' : 'bg-slate-800 text-slate-400'
                                        }`}>
                                            {task.status || 'NotStarted'}
                                        </span>
                                    </div>
                                    <div className="text-xs text-slate-500 line-clamp-2 mb-3 font-mono">
                                        {task.body?.substring(0, 150) || "No content..."}
                                    </div>
                                    <div className="flex items-center gap-4 text-[10px] text-slate-600 font-mono">
                                        <span>ID: {task.id.substring(0, 8)}</span>
                                        {task.workflowState && <span className="text-purple-400">STATE: {task.workflowState}</span>}
                                        {task.type === 'TaskItem' && task.subject.startsWith('[OneNote]') && (
                                            <span className="text-emerald-500 flex items-center gap-1">
                                                <FileText size={10}/> OneNote
                                            </span>
                                        )}
                                        {task.totalWork && <span className="text-amber-500">{task.totalWork}m work</span>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* RIGHT: SYSTEM LOGS */}
                <div className="w-full lg:w-80 border-l border-slate-800 p-6 overflow-y-auto custom-scrollbar bg-black/20 shrink-0">
                    <h3 className="text-xs font-bold uppercase text-slate-500 mb-4 flex items-center gap-2">
                        <Terminal size={14} /> System Event Stream
                    </h3>
                    <div className="space-y-1 font-mono text-xs">
                        {logs.length === 0 && (
                            <div className="text-slate-600 italic">Waiting for events...</div>
                        )}
                        {logs.map((log, idx) => (
                            <div key={idx} className="flex gap-3 p-2 hover:bg-slate-900/50 rounded transition-colors border-b border-slate-800/50 last:border-0">
                                <span className="text-slate-600 shrink-0 w-12">
                                    {new Date(log.timestamp).toLocaleTimeString([], { hour12: false })}
                                </span>
                                <div className="flex flex-col min-w-0">
                                    <span className={`font-bold ${
                                        log.status === 'SUCCESS' ? 'text-emerald-500' : 
                                        log.status === 'FAILURE' ? 'text-red-500' : 'text-amber-500'
                                    }`}>
                                        {log.action}
                                    </span>
                                    <span className="text-slate-400 break-all leading-tight mt-0.5">
                                        {log.details}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* CONTEXT INSPECTOR MODAL */}
            {selectedTask && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="bg-slate-900 border border-slate-700 rounded-xl shadow-2xl w-full max-w-4xl h-[80vh] flex flex-col">
                        <div className="flex justify-between items-center p-4 border-b border-slate-800 bg-slate-800/50 rounded-t-xl">
                            <h3 className="font-bold text-white flex items-center gap-2">
                                <Activity size={18} className="text-indigo-400" />
                                Neural Context Inspector
                            </h3>
                            <button onClick={() => setSelectedTask(null)} className="text-slate-400 hover:text-white p-2 hover:bg-slate-700 rounded-lg">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-6 bg-slate-950 rounded-b-xl custom-scrollbar">
                            <MarkdownRenderer content={inspectorContent || ""} />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// UI Helpers
const ScenarioButton = ({ title, desc, color, onClick }: any) => (
    <button 
        onClick={onClick}
        className={`w-full p-3 rounded-lg text-left transition-all shadow-lg ${color} text-white group`}
    >
        <div className="font-bold text-xs uppercase tracking-wider mb-0.5">{title}</div>
        <div className="text-[10px] opacity-80 group-hover:opacity-100">{desc}</div>
    </button>
);

const ClockIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
);

export default SimulationDashboard;
