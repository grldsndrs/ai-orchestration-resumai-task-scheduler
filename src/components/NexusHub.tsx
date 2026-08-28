import React, { useState, useEffect, useRef } from 'react';
import { Settings, ToggleLeft, ToggleRight, Bot, CloudRain, Wallet, Database, Brain, Activity, RefreshCw, ShieldAlert, Radio, HelpCircle, CheckCircle2, Trash2, CheckSquare, Square, HardDrive, GitBranch, Globe, Clock, Zap, BarChart3, Wifi, Server, AlertTriangle, Shield, Lock, Unlock, Sliders, ListFilter } from 'lucide-react';
import { RoutingService } from '../services/RoutingService';
import { AgentRuntimeConfig, QuotaConfig, SimulationConfig } from '../engine/types';
import Distributor from '../services/Distributor';

interface NexusHubProps {
    onNavigate?: (view: string) => void;
}

const NexusHub: React.FC<NexusHubProps> = ({ onNavigate }) => {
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

    const [retrofitStatus, setRetrofitStatus] = useState<string | null>(null);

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

    const updateQuotaConfig = (key: keyof QuotaConfig, value: any) => {
        const newConfig = { ...quotaConfig, [key]: value };
        setQuotaConfig(newConfig);
        RoutingService.updateQuotaConfig(newConfig);
    };

    const updateSimConfig = (key: keyof SimulationConfig, value: any) => {
        const newConfig = { ...simConfig, [key]: value };
        setSimConfig(newConfig);
        RoutingService.updateSimConfig(newConfig);
    };

    const updateAgentSecurity = (key: keyof AgentRuntimeConfig['security'], value: any) => {
        const newSecurity = { ...agentConfig.security, [key]: value };
        const newConfig = { ...agentConfig, security: newSecurity };
        setAgentConfig(newConfig);
        RoutingService.updateAgentConfig(newConfig);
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
                            Nexus Hub Configuration
                        </h2>
                        <p className="text-slate-400 text-sm mt-1">Advanced System Orchestration & API Governance.</p>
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

                    <div className="mt-6 flex justify-end gap-4 relative z-10 items-center">
                        {retrofitStatus && <span className="text-xs font-mono text-indigo-300 mr-4">{retrofitStatus}</span>}
                        <button onClick={async () => {
                            try {
                                setRetrofitStatus("Retrofitting...");
                                const { getAccessToken, handle401Response } = await import('../commands/commands');
                                let token = await getAccessToken();
                                let res = await fetch('/api/tasks/retrofit', {
                                    method: 'POST',
                                    headers: { 
                                        'Content-Type': 'application/json',
                                        'Authorization': `Bearer ${token}`
                                    }
                                });
                                
                                if (res.status === 401) {
                                    await handle401Response(res);
                                    setRetrofitStatus("Token expired. Retrying...");
                                    token = await getAccessToken();
                                    res = await fetch('/api/tasks/retrofit', {
                                        method: 'POST',
                                        headers: { 
                                            'Content-Type': 'application/json',
                                            'Authorization': `Bearer ${token}`
                                        }
                                    });
                                }

                                const data = await res.json();
                                if (res.ok) setRetrofitStatus(`Complete: ${data.retrofitted} tasks.`);
                                else setRetrofitStatus(`Error: ${data.error}`);
                            } catch (e: any) {
                                setRetrofitStatus(`Failed: ${e.message}`);
                            }
                            setTimeout(() => setRetrofitStatus(null), 10000);
                        }} className="px-4 py-2 bg-indigo-900/30 text-indigo-400 hover:text-indigo-300 text-xs font-bold uppercase rounded border border-indigo-500/50 hover:border-indigo-400 transition-all">
                            Retrofit Tasks
                        </button>
                        <button onClick={forceFlush} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold uppercase rounded border border-slate-700 hover:text-white transition-all">
                            Emergency Flush
                        </button>
                    </div>

                    {/* Background Grid */}
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(30,41,59,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(30,41,59,0.1)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none"></div>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* GOVERNANCE & SIMULATION */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-2 mb-2 pb-2 border-b border-slate-800">
                            <BarChart3 className={quotaConfig.simulationMode ? "text-emerald-400" : "text-red-400 animate-pulse"} size={18} />
                            <h3 className="text-sm font-black text-slate-200 uppercase tracking-widest">Governance & Simulation</h3>
                        </div>
                        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg space-y-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <CloudRain className={quotaConfig.simulationMode ? "text-emerald-400" : "text-slate-500"} size={20} />
                                    <h3 className="font-bold text-white">Simulation Mode</h3>
                                </div>
                                <button onClick={() => updateQuotaConfig('simulationMode', !quotaConfig.simulationMode)} className="text-slate-400 hover:text-white transition-colors">
                                    {quotaConfig.simulationMode ? <ToggleRight className="text-emerald-500" size={32} /> : <ToggleLeft size={32} />}
                                </button>
                            </div>

                            {/* Simulation Sliders */}
                            <div className="space-y-4 pt-4 border-t border-slate-800">
                                <div className="space-y-2">
                                    <div className="flex justify-between text-xs font-mono">
                                        <span className="text-slate-400 uppercase">Email Interval (ms)</span>
                                        <span className="text-emerald-400">{simConfig.emailInterval}ms</span>
                                    </div>
                                    <input 
                                        type="range" 
                                        min="100" 
                                        max="5000" 
                                        step="100"
                                        value={simConfig.emailInterval}
                                        onChange={(e) => updateSimConfig('emailInterval', parseInt(e.target.value))}
                                        className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between text-xs font-mono">
                                        <span className="text-slate-400 uppercase">Override Probability (%)</span>
                                        <span className="text-amber-400">{simConfig.overrideProbability}%</span>
                                    </div>
                                    <input 
                                        type="range" 
                                        min="0" 
                                        max="100" 
                                        value={simConfig.overrideProbability}
                                        onChange={(e) => updateSimConfig('overrideProbability', parseInt(e.target.value))}
                                        className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between text-xs font-mono">
                                        <span className="text-slate-400 uppercase">Entropy Level</span>
                                        <span className="text-purple-400">{simConfig.entropyLevel}</span>
                                    </div>
                                    <input 
                                        type="range" 
                                        min="0" 
                                        max="50" 
                                        value={simConfig.entropyLevel}
                                        onChange={(e) => updateSimConfig('entropyLevel', parseInt(e.target.value))}
                                        className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                                    />
                                </div>
                            </div>

                            {/* Quota Limits */}
                            <div className="space-y-4 pt-4 border-t border-slate-800">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Daily Limit</label>
                                        <input 
                                            type="number" 
                                            value={quotaConfig.dailyLimit}
                                            onChange={(e) => updateQuotaConfig('dailyLimit', parseInt(e.target.value))}
                                            className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-sm font-mono text-white focus:border-emerald-500 outline-none"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Minute Limit</label>
                                        <input 
                                            type="number" 
                                            value={quotaConfig.minuteLimit}
                                            onChange={(e) => updateQuotaConfig('minuteLimit', parseInt(e.target.value))}
                                            className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-sm font-mono text-white focus:border-emerald-500 outline-none"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* AGENT RUNTIME & SECURITY */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-2 mb-2 pb-2 border-b border-slate-800">
                            <Bot className="text-blue-400" size={18} />
                            <h3 className="text-sm font-black text-slate-200 uppercase tracking-widest">Agent Runtime & Security</h3>
                        </div>
                        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg space-y-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Shield className={agentConfig.enabled ? "text-blue-400" : "text-slate-500"} size={20} />
                                    <h3 className="font-bold text-white">Agent Enabled</h3>
                                </div>
                                <button onClick={toggleAgent} className="text-slate-400 hover:text-white transition-colors">
                                    {agentConfig.enabled ? <ToggleRight className="text-blue-500" size={32} /> : <ToggleLeft size={32} />}
                                </button>
                            </div>

                            {/* Security Toggles */}
                            <div className="space-y-4 pt-4 border-t border-slate-800">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        {agentConfig.security.allowWrite ? <Unlock className="text-red-400" size={16} /> : <Lock className="text-emerald-400" size={16} />}
                                        <span className="text-xs text-slate-300 uppercase font-bold">Filesystem Write Access</span>
                                    </div>
                                    <button 
                                        onClick={() => updateAgentSecurity('allowWrite', !agentConfig.security.allowWrite)}
                                        className={`px-3 py-1 rounded text-[10px] font-bold uppercase transition-all ${agentConfig.security.allowWrite ? 'bg-red-900/30 text-red-400 border border-red-500/30' : 'bg-emerald-900/30 text-emerald-400 border border-emerald-500/30'}`}
                                    >
                                        {agentConfig.security.allowWrite ? 'UNLOCKED' : 'LOCKED'}
                                    </button>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Allowed Paths (CSV)</label>
                                    <input 
                                        type="text" 
                                        placeholder="/src, /server, /docs"
                                        value={agentConfig.security.allowedPaths.join(', ')}
                                        onChange={(e) => updateAgentSecurity('allowedPaths', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                                        className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-xs font-mono text-white focus:border-blue-500 outline-none"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Agent Port</label>
                                    <input 
                                        type="number" 
                                        value={agentConfig.port}
                                        onChange={(e) => {
                                            const newConfig = { ...agentConfig, port: parseInt(e.target.value) };
                                            setAgentConfig(newConfig);
                                            RoutingService.updateAgentConfig(newConfig);
                                        }}
                                        className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-sm font-mono text-white focus:border-blue-500 outline-none"
                                    />
                                </div>
                            </div>

                            {/* Capabilities */}
                            <div className="pt-4 border-t border-slate-800">
                                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-3">Active Capabilities</div>
                                <div className="grid grid-cols-2 gap-2">
                                    <CapabilityToggle 
                                        label="FS Access" 
                                        active={agentConfig.capabilities.fileSystem} 
                                        icon={<HardDrive size={12} />} 
                                        onClick={() => toggleCapability('fileSystem')} 
                                    />
                                    <CapabilityToggle 
                                        label="Git Ops" 
                                        active={agentConfig.capabilities.gitOps} 
                                        icon={<GitBranch size={12} />} 
                                        onClick={() => toggleCapability('gitOps')} 
                                    />
                                    <CapabilityToggle 
                                        label="Web Search" 
                                        active={agentConfig.capabilities.webSearch} 
                                        icon={<Globe size={12} />} 
                                        onClick={() => toggleCapability('webSearch')} 
                                    />
                                    <CapabilityToggle 
                                        label="GitHub MCP" 
                                        active={agentConfig.capabilities.githubMcp} 
                                        icon={<Zap size={12} />} 
                                        onClick={() => toggleCapability('githubMcp')} 
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ROUTE POLICIES */}
                <div>
                    <div className="flex items-center gap-2 mb-6 pb-2 border-b border-slate-800">
                        <ListFilter className="text-purple-400" size={18} />
                        <h3 className="text-sm font-black text-slate-200 uppercase tracking-widest">Route Policy Governance</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {Object.entries(quotaConfig.policies).map(([route, policy]) => (
                            <div key={route} className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg">
                                <div className="text-xs font-black text-purple-400 mb-3 uppercase tracking-widest">{route}</div>
                                <div className="space-y-3">
                                    <div className="space-y-1">
                                        <div className="text-[9px] text-slate-500 uppercase font-bold">Frequency</div>
                                        <select 
                                            value={policy.frequency}
                                            onChange={(e) => {
                                                const newPolicies = { ...quotaConfig.policies, [route]: { ...policy, frequency: e.target.value } };
                                                updateQuotaConfig('policies', newPolicies);
                                            }}
                                            className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-[10px] font-mono text-white outline-none"
                                        >
                                            <option value="REALTIME">REALTIME</option>
                                            <option value="HOURLY">HOURLY</option>
                                            <option value="TWICE_DAILY">TWICE_DAILY</option>
                                            <option value="EVERY_4_HOURS">EVERY_4_HOURS</option>
                                        </select>
                                    </div>
                                    <div className="space-y-1">
                                        <div className="text-[9px] text-slate-500 uppercase font-bold">Batch Size</div>
                                        <input 
                                            type="number" 
                                            value={policy.batchSize}
                                            onChange={(e) => {
                                                const newPolicies = { ...quotaConfig.policies, [route]: { ...policy, batchSize: parseInt(e.target.value) } };
                                                updateQuotaConfig('policies', newPolicies);
                                            }}
                                            className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-[10px] font-mono text-white outline-none"
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* STATUS FOOTER */}
                <div className="pt-10 border-t border-slate-900 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${serverHealth?.status === 'ONLINE' ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></div>
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Server Uplink</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${siblingStatus === 'DETECTED' ? 'bg-blue-500 animate-pulse' : 'bg-slate-700'}`}></div>
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Agent Sibling</span>
                        </div>
                    </div>
                    <div className="flex gap-4">
                         <button onClick={resetAgentSession} className="px-4 py-2 bg-slate-900 hover:bg-red-900/20 text-slate-500 hover:text-red-400 text-[10px] font-bold uppercase rounded border border-slate-800 hover:border-red-900/50 transition-all">
                            Purge Neural Memory
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const CapabilityToggle = ({ label, active, icon, onClick }: any) => (
    <button 
        onClick={onClick}
        className={`flex items-center justify-between p-2 rounded border transition-all ${active ? 'bg-blue-900/20 border-blue-500/50 text-blue-400' : 'bg-slate-950 border-slate-800 text-slate-600 hover:border-slate-700'}`}
    >
        <div className="flex items-center gap-2 text-[10px] font-bold uppercase">
            {icon}
            {label}
        </div>
        {active ? <CheckSquare size={12} /> : <Square size={12} />}
    </button>
);

export default NexusHub;
