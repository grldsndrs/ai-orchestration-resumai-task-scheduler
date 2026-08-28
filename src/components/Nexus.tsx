
import React, { useState, useEffect, useRef } from 'react';
import { Settings, ToggleLeft, ToggleRight, Bot, CloudRain, Wallet, Database, Brain, Activity, RefreshCw, ShieldAlert, Radio, HelpCircle, CheckCircle2, Trash2, CheckSquare, Square, HardDrive, GitBranch, Globe, Clock, Zap, BarChart3, Wifi, Server, AlertTriangle } from 'lucide-react';
import { RoutingService } from '../services/RoutingService';
import { AgentRuntimeConfig, QuotaConfig, SimulationConfig } from '../engine/types';
import Distributor from '../services/Distributor';

interface NexusProps {
    onNavigate?: (view: string) => void;
}

const Nexus: React.FC<NexusProps> = ({ onNavigate }) => {
    const [connectionStatus, setConnectionStatus] = useState<'IDLE' | 'CONNECTED' | 'FAILED'>('IDLE');
    
    // Config State
    const [agentConfig, setAgentConfig] = useState<AgentRuntimeConfig>(RoutingService.getAgentConfig());
    const [simConfig, setSimConfig] = useState<SimulationConfig>(RoutingService.getSimConfig());
    const [quotaConfig, setQuotaConfig] = useState<QuotaConfig>(RoutingService.getQuotaConfig());

    const [siblingStatus, setSiblingStatus] = useState<'DETECTED' | 'SEARCHING' | 'FAILED'>('SEARCHING');
    const [siblingError, setSiblingError] = useState<string | null>(null);
    const [agentMode, setAgentMode] = useState<string>('UNKNOWN');
    const [isSessionReset, setIsSessionReset] = useState(false);
    
    // Server Health State
    const [serverHealth, setServerHealth] = useState<{ status: string, latency: number } | null>(null);
    const [isPinging, setIsPing] = useState(false);

    // Distributor / Clock State
    const [distributorStatus, setDistributorStatus] = useState<any>(null);
    
    // Memory State
    const [memoryCount, setMemoryCount] = useState(0);

    const isVerifyingRef = useRef(false);
    
    useEffect(() => {
        // Auto-Hydrate
        // @ts-ignore
        const envToken = import.meta.env.VITE_LAZARUS_TOKEN;
        if (envToken && !RoutingService.hasWriteToken()) {
            RoutingService.initializeLazarus(envToken);
        }
        if (RoutingService.hasReadToken()) setConnectionStatus('CONNECTED');
        
        RoutingService.getRagContext().then(ctx => {
             const count = (ctx.match(/\[ARTIFACT:/g) || []).length;
             setMemoryCount(count);
        });

        // Fast Polling for Clock UI
        const dispatchInterval = setInterval(() => {
            const status = Distributor.getInstance().getStatus();
            setDistributorStatus(status);
            setQuotaConfig(RoutingService.getQuotaConfig());
        }, 100); // 10fps UI updates

        // Slow Polling for RAG Context (to prevent quota exhaustion)
        const memoryInterval = setInterval(() => {
             RoutingService.getRagContext().then(ctx => {
                 const count = (ctx.match(/\[ARTIFACT:/g) || []).length;
                 setMemoryCount(count);
            });
        }, 5000);

        return () => {
            clearInterval(dispatchInterval);
            clearInterval(memoryInterval);
        };
    }, []);

    // Sibling Verification
    useEffect(() => {
        const verifySibling = async () => {
            if (!agentConfig.enabled) {
                setSiblingStatus('SEARCHING');
                setSiblingError(null);
                setAgentMode('DISABLED');
                return;
            }

            if (isVerifyingRef.current) return;
            isVerifyingRef.current = true; 
            
            try {
                // We check the health endpoint first
                const start = Date.now();
                const healthRes = await fetch('/api/health');
                const latency = Date.now() - start;
                
                if (healthRes.ok) {
                    const healthData = await healthRes.json();
                    setAgentMode(healthData.agentMode || healthData.copilotMode || 'MANAGED_PROCESS');
                    setServerHealth({ status: 'ONLINE', latency });
                } else {
                    setServerHealth({ status: 'ERROR', latency });
                }

                // Then check agent workflow
                const response = await RoutingService.runAgenticWorkflow('PING', { test: true });
                if (response && (typeof response === 'string') && (response.includes('PONG') || response.includes('runtime status'))) {
                    setSiblingStatus('DETECTED');
                    setSiblingError(null);
                } else {
                    setSiblingStatus('FAILED');
                    setSiblingError(typeof response === 'string' ? response : "Invalid Handshake Response");
                }
            } catch (e: any) {
                setSiblingStatus('FAILED');
                setSiblingError(e.message || "Connection Refused");
                setServerHealth({ status: 'OFFLINE', latency: 0 });
            } finally {
                isVerifyingRef.current = false; 
            }
        };

        verifySibling();
        const interval = setInterval(() => {
            if (agentConfig.enabled) verifySibling();
        }, 30000);
        return () => clearInterval(interval);
    }, [agentConfig.enabled]); 

    const toggleAgent = () => {
        const newConfig = { ...agentConfig, enabled: !agentConfig.enabled };
        setAgentConfig(newConfig);
        RoutingService.updateAgentConfig(newConfig);
        if (newConfig.enabled) setSiblingStatus('SEARCHING');
        else setSiblingError(null);
    };

    const toggleCapability = (cap: keyof AgentRuntimeConfig['capabilities']) => {
        const newCaps = { ...agentConfig.capabilities, [cap]: !agentConfig.capabilities[cap] };
        const newConfig = { ...agentConfig, capabilities: newCaps };
        setAgentConfig(newConfig);
        RoutingService.updateAgentConfig(newConfig);
    };

    const updateQuotaConfig = (key: keyof QuotaConfig, value: number | boolean) => {
        const newConfig = { ...quotaConfig, [key]: value };
        setQuotaConfig(newConfig);
        RoutingService.updateQuotaConfig(newConfig);
    };

    const resetAgentSession = () => {
        RoutingService.resetAgentSession();
        setIsSessionReset(true);
        setTimeout(() => setIsSessionReset(false), 2000);
    };

    const forceFlush = () => {
        Distributor.getInstance().forceFlush();
    };

    const testServerConnection = async () => {
        setIsPing(true);
        try {
            const start = Date.now();
            const res = await fetch('/api/health');
            const latency = Date.now() - start;
            if (res.ok) {
                setServerHealth({ status: 'ONLINE', latency });
            } else {
                setServerHealth({ status: `HTTP ${res.status}`, latency });
            }
        } catch (e) {
            setServerHealth({ status: 'OFFLINE', latency: 0 });
        } finally {
            setIsPing(false);
        }
    };

    // --- CLOCK VISUALS ---
    const isHigh = distributorStatus?.clockState === 'HIGH';
    const progress = distributorStatus?.pctComplete || 0;
    
    return (
        <div className="flex flex-col h-full bg-slate-950 overflow-hidden">
            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 lg:p-10 space-y-12">
                
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-black text-white uppercase tracking-wider flex items-center gap-3">
                            <Settings className="text-slate-400" />
                            Nexus Control Hub
                        </h2>
                        <p className="text-slate-400 text-sm mt-1">Configure Production Gateways & Simulation Parameters.</p>
                    </div>
                </div>

                {/* DIGITAL CLOCK DISTRIBUTOR */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg relative overflow-hidden">
                     <div className="flex items-center gap-2 mb-6 pb-2 border-b border-slate-800 relative z-10">
                        <Clock className={isHigh ? "text-red-400" : "text-emerald-400"} size={18} />
                        <h3 className="text-sm font-black text-slate-200 uppercase tracking-widest">Distributor Clock (30s)</h3>
                        <div className="ml-auto flex items-center gap-2">
                             <div className={`text-[10px] font-mono px-2 py-0.5 rounded ${isHigh ? 'bg-red-900/30 text-red-400' : 'bg-slate-800 text-slate-500'}`}>HIGH (PROC)</div>
                             <div className={`text-[10px] font-mono px-2 py-0.5 rounded ${!isHigh ? 'bg-emerald-900/30 text-emerald-400' : 'bg-slate-800 text-slate-500'}`}>LOW (TX)</div>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10">
                        {/* QUEUE STATUS */}
                        <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex flex-col justify-between">
                            <div>
                                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Global Inbox</div>
                                <div className="text-3xl font-mono font-bold text-white mt-1">{distributorStatus?.inboxCount || 0}</div>
                            </div>
                            <div className="mt-2 text-xs text-slate-600">Requests accumulating...</div>
                        </div>

                        {/* CLOCK VISUALIZER */}
                        <div className="flex flex-col items-center justify-center">
                            <div className="w-full h-16 bg-slate-950 rounded border border-slate-800 relative overflow-hidden flex items-center">
                                {/* PROGRESS BAR */}
                                <div 
                                    className={`absolute top-0 left-0 h-1 transition-all duration-100 ease-linear ${isHigh ? 'bg-red-500' : 'bg-emerald-500'}`} 
                                    style={{ width: `${progress}%` }}
                                ></div>
                                
                                {/* STATE TEXT */}
                                <div className="w-full text-center font-black text-xl tracking-widest z-10">
                                    {isHigh ? <span className="text-red-500">LATCHED / PROCESSING</span> : <span className="text-emerald-500">TRANSMITTING</span>}
                                </div>
                            </div>
                            <div className="flex justify-between w-full text-[10px] font-mono text-slate-600 mt-1">
                                <span>0s</span>
                                <span>15s (Edge)</span>
                                <span>30s</span>
                            </div>
                        </div>

                        {/* BATCH STATUS */}
                        <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex flex-col justify-between">
                            <div>
                                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Locked Batch</div>
                                <div className={`text-3xl font-mono font-bold ${isHigh ? 'text-red-400' : 'text-slate-600'}`}>{distributorStatus?.latchCount || 0}</div>
                            </div>
                             <div className="mt-2 text-xs text-slate-600">
                                {isHigh ? "Holding for Fall Edge..." : "Transmitting to Server..."}
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end relative z-10">
                        <button onClick={forceFlush} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold uppercase rounded border border-slate-700 hover:text-white transition-all">
                            Emergency Flush
                        </button>
                    </div>

                    {/* Background Grid */}
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(30,41,59,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(30,41,59,0.1)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none"></div>
                </div>
                
                {/* NEW: API GOVERNANCE (QUOTA CONTROL) */}
                <div>
                     <div className="flex items-center gap-2 mb-6 pb-2 border-b border-slate-800">
                        <BarChart3 className={quotaConfig.simulationMode ? "text-emerald-400" : "text-red-400 animate-pulse"} size={18} />
                        <h3 className="text-sm font-black text-slate-200 uppercase tracking-widest">Governance & Simulation</h3>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg">
                        <div className="flex flex-col md:flex-row gap-8 items-start">
                            {/* Toggle */}
                            <div className="flex-1">
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                        <CloudRain className={quotaConfig.simulationMode ? "text-emerald-400" : "text-slate-500"} size={20} />
                                        <h3 className="font-bold text-white text-lg">Simulation Mode</h3>
                                    </div>
                                    <button onClick={() => updateQuotaConfig('simulationMode', !quotaConfig.simulationMode)} className="text-slate-400 hover:text-white transition-colors">
                                        {quotaConfig.simulationMode ? <ToggleRight className="text-emerald-500" size={32} /> : <ToggleLeft size={32} />}
                                    </button>
                                </div>
                                <p className="text-xs text-slate-400 mb-4">
                                    {quotaConfig.simulationMode 
                                     ? "✅ MOCK DATA ACTIVE. API calls are intercepted locally. No billing."
                                     : "⚠️ LIVE MODE ACTIVE. Real API requests will be sent to GitHub/Gemini. Quotas will be consumed."}
                                </p>
                                
                                {!quotaConfig.simulationMode && (
                                    <div className="mt-4 p-3 bg-red-950/20 border border-red-900/50 rounded-lg flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-full ${serverHealth?.status === 'ONLINE' ? 'bg-emerald-900/50 text-emerald-400' : 'bg-red-900/50 text-red-400'}`}>
                                                <Server size={16} />
                                            </div>
                                            <div>
                                                <div className="text-xs font-bold text-slate-300 uppercase tracking-wide">Uplink Status</div>
                                                <div className={`text-sm font-mono ${serverHealth?.status === 'ONLINE' ? 'text-emerald-400' : 'text-red-400'}`}>
                                                    {serverHealth ? `${serverHealth.status} (${serverHealth.latency}ms)` : 'UNTESTED'}
                                                </div>
                                            </div>
                                        </div>
                                        <button 
                                            onClick={testServerConnection}
                                            disabled={isPinging}
                                            className="text-xs bg-slate-800 hover:bg-slate-700 text-white px-3 py-1.5 rounded transition-all disabled:opacity-50"
                                        >
                                            {isPinging ? 'Pinging...' : 'Test Connection'}
                                        </button>
                                    </div>
                                )}
                            </div>
                            
                            {/* Usage Wallet */}
                            <div className="flex-1 grid grid-cols-2 gap-4">
                                <div className="p-4 bg-slate-950 rounded-lg border border-slate-800">
                                    <div className="flex items-center gap-2 mb-1">
                                        <Wallet size={14} className={quotaConfig.dailyUsage >= 50 ? "text-red-500" : "text-amber-500"} />
                                        <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Monthly Credits</span>
                                    </div>
                                    <div className={`text-2xl font-mono font-bold ${quotaConfig.dailyUsage >= 50 ? "text-red-500" : "text-white"}`}>
                                        {50 - quotaConfig.dailyUsage} <span className="text-sm text-slate-600">/ 50</span>
                                    </div>
                                    <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
                                        <div 
                                            className={`h-full ${quotaConfig.dailyUsage >= 45 ? "bg-red-500" : "bg-emerald-500"}`}
                                            style={{ width: `${Math.min(100, (quotaConfig.dailyUsage / 50) * 100)}%` }}
                                        ></div>
                                    </div>
                                </div>
                                
                                {/* NEURAL MEMORY CARD */}
                                <div className="p-4 bg-slate-950 rounded-lg border border-slate-800">
                                    <div className="flex items-center gap-2 mb-1">
                                        <Database size={14} className="text-purple-400" />
                                        <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Neural Memory</span>
                                    </div>
                                    <div className="text-2xl font-mono font-bold text-white">
                                        {memoryCount} <span className="text-sm text-slate-600">items</span>
                                    </div>
                                    <div className="mt-3 text-[9px] text-purple-400 flex items-center gap-1">
                                        <Brain size={10} />
                                        RAG Index Online
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Agent Runtime Config */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg lg:col-span-2">
                        <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-2">
                            <Bot className="text-blue-400" size={20} />
                            <h3 className="font-bold text-white text-lg">Foundry Models Runtime</h3>
                        </div>
                        <div className="flex items-center gap-4">
                            <button onClick={resetAgentSession} disabled={!agentConfig.enabled} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-red-900/30 border border-slate-700 hover:border-red-500/30 text-xs font-bold text-slate-400 hover:text-red-400 transition-all disabled:opacity-50">
                                {isSessionReset ? <CheckCircle2 size={14}/> : <Trash2 size={14} />}
                                {isSessionReset ? "Memory Cleared" : "Reset Memory"}
                            </button>
                            <button onClick={toggleAgent} className="text-slate-400 hover:text-white transition-colors">
                                {agentConfig.enabled ? <ToggleRight className="text-blue-500" size={32} /> : <ToggleLeft size={32} />}
                            </button>
                        </div>
                    </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className={`p-4 rounded-xl border flex flex-col justify-between h-32 ${siblingStatus === 'FAILED' ? 'bg-red-950/20 border-red-500/50' : 'bg-slate-950 border-slate-800'}`}>
                            <div className="flex justify-between items-start">
                                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Node.js Sibling</div>
                                {siblingStatus === 'SEARCHING' ? <RefreshCw size={14} className="text-blue-400 animate-spin"/> :
                                    siblingStatus === 'FAILED' ? <ShieldAlert size={14} className="text-red-500"/> :
                                    <Activity size={14} className={agentConfig.enabled ? "text-emerald-500" : "text-slate-600"} />}
                            </div>
                            <div>
                                <div className={`text-xl font-mono font-bold ${!agentConfig.enabled ? "text-slate-500" : (siblingStatus === 'DETECTED' ? "text-white" : siblingStatus === 'FAILED' ? "text-red-400" : "text-blue-400")}`}>
                                    {!agentConfig.enabled ? "Standby" : (siblingStatus === 'DETECTED' ? "Active" : siblingStatus === 'FAILED' ? "Check Token" : "Connecting...")}
                                </div>
                            </div>
                        </div>
                            <div className={`p-4 rounded-xl border flex flex-col justify-between h-32 ${agentMode === 'INTEGRATED_PROCESS' ? 'bg-emerald-950/20 border-emerald-500/30' : (agentMode === 'EXTERNAL_RELAY' ? 'bg-amber-950/20 border-amber-500/30' : 'bg-slate-950 border-slate-800 opacity-70')}`}>
                            <div className="flex justify-between items-start">
                                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Operation Mode</div>
                                <div className="group relative">
                                    <HelpCircle size={12} className="text-slate-500 cursor-help" />
                                </div>
                            </div>
                            <div className="flex items-center gap-2 mt-2">
                                <Radio className={agentMode === 'INTEGRATED_PROCESS' ? "text-emerald-500" : (agentMode === 'EXTERNAL_RELAY' ? "text-amber-500" : "text-blue-500")} size={16} />
                                <span className={`text-sm font-bold ${agentMode === 'INTEGRATED_PROCESS' ? "text-emerald-400" : (agentMode === 'EXTERNAL_RELAY' ? "text-amber-400" : "text-white")}`}>
                                    {agentMode === 'INTEGRATED_PROCESS' ? 'INTEGRATED RUNTIME' : (agentMode === 'EXTERNAL_RELAY' ? 'EXTERNAL RELAY' : 'MANAGED PROCESS')}
                                </span>
                            </div>
                        </div>
                        <div className={`p-4 bg-slate-950 rounded-xl border border-slate-800 ${!agentConfig.enabled ? 'opacity-50 pointer-events-none' : ''}`}>
                            <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-3">Active Capabilities</div>
                            <div className="space-y-2">
                                <button onClick={() => toggleCapability('fileSystem')} className="w-full flex items-center justify-between text-xs text-slate-300 hover:text-white group">
                                    <div className="flex items-center gap-2">
                                        <HardDrive size={12} className={agentConfig.capabilities.fileSystem ? "text-emerald-500" : "text-slate-600"} />
                                        File System Access
                                    </div>
                                    {agentConfig.capabilities.fileSystem ? <CheckSquare size={14} className="text-emerald-500"/> : <Square size={14} className="text-slate-600"/>}
                                </button>
                                <button onClick={() => toggleCapability('gitOps')} className="w-full flex items-center justify-between text-xs text-slate-300 hover:text-white group">
                                    <div className="flex items-center gap-2">
                                        <GitBranch size={12} className={agentConfig.capabilities.gitOps ? "text-emerald-500" : "text-slate-600"} />
                                        Git Operations
                                    </div>
                                    {agentConfig.capabilities.gitOps ? <CheckSquare size={14} className="text-emerald-500"/> : <Square size={14} className="text-slate-600"/>}
                                </button>
                                <button onClick={() => toggleCapability('webSearch')} className="w-full flex items-center justify-between text-xs text-slate-300 hover:text-white group">
                                    <div className="flex items-center gap-2">
                                        <Globe size={12} className={agentConfig.capabilities.webSearch ? "text-emerald-500" : "text-slate-600"} />
                                        Web Search
                                    </div>
                                    {agentConfig.capabilities.webSearch ? <CheckSquare size={14} className="text-emerald-500"/> : <Square size={14} className="text-slate-600"/>}
                                </button>
                            </div>
                        </div>
                        </div>
                </div>
            </div>
        </div>
    );
};
export default Nexus;
