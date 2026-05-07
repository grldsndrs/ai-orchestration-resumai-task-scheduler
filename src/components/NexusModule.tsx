import React, { useState, useEffect } from 'react';
import { 
    Database, GitBranch, ShieldCheck, Zap, Activity, 
    Terminal, Cpu, Globe, BarChart3, Clock, 
    ChevronRight, ExternalLink, RefreshCw, Search
} from 'lucide-react';
import { motion } from 'motion/react';

const StatCard = ({ title, value, subValue, icon: Icon, color }: any) => (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col gap-2 relative overflow-hidden group">
        <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${color} opacity-5 -mr-8 -mt-8 rounded-full blur-2xl group-hover:opacity-10 transition-opacity`} />
        <div className="flex items-center justify-between z-10">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{title}</span>
            <Icon size={14} className="text-slate-600 group-hover:text-slate-400 transition-colors" />
        </div>
        <div className="flex flex-col z-10">
            <span className="text-2xl font-black text-white tracking-tight">{value}</span>
            <span className="text-[10px] font-mono text-slate-500">{subValue}</span>
        </div>
    </div>
);

const DotMatrix = ({ activeCount }: { activeCount: number }) => {
    return (
        <div className="grid grid-cols-20 gap-1">
            {Array.from({ length: 100 }).map((_, i) => (
                <div 
                    key={i} 
                    className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${i < activeCount ? 'bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]' : 'bg-slate-800'}`}
                />
            ))}
        </div>
    );
};

export default function NexusModule() {
    const [syncStatus, setSyncStatus] = useState({
        github: 'synced',
        ado: 'synced',
        stack: 'synced'
    });

    const [ragDensity, setRagDensity] = useState(42);
    const [activities, setActivities] = useState<any[]>([]);

    const fetchActivities = async () => {
        try {
            const res = await fetch('/api/activities');
            if (res.ok) {
                const data = await res.json();
                if (Array.isArray(data) && data.length > 0) {
                    setActivities(data);
                }
            }
        } catch (e) {
            console.error('Failed to fetch activities:', e);
        }
    };

    useEffect(() => {
        fetchActivities();
        const interval = setInterval(() => {
            setRagDensity(prev => (prev + Math.floor(Math.random() * 3)) % 100);
            fetchActivities();
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="flex flex-col h-full bg-slate-950 text-slate-200 p-6 overflow-y-auto custom-scrollbar">
            {/* Header */}
            <header className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-500/20 ring-1 ring-white/10">
                        <ShieldCheck size={24} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-white uppercase tracking-tighter">Nexus Command Center</h1>
                        <p className="text-xs text-slate-500 font-mono">SYSTEM_STATUS: OPTIMAL // V13.7.8.0</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button 
                        onClick={async () => {
                            try {
                                const { getAccessToken } = await import('../commands/commands');
                                const accessToken = await getAccessToken();
                                const res = await fetch('/api/worker/trigger', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ accessToken })
                                });
                                if (res.ok) {
                                    alert('Sync triggered successfully via queue.');
                                } else {
                                    alert('Failed to trigger sync.');
                                }
                            } catch (e) {
                                alert('Error triggering sync.');
                            }
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs font-bold hover:bg-slate-800 transition-colors"
                    >
                        <RefreshCw size={14} />
                        Force Sync
                    </button>
                    <div className="h-8 w-px bg-slate-800 mx-2" />
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-full">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                        <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">Live</span>
                    </div>
                </div>
            </header>

            {/* Bento Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <StatCard 
                    title="RAG Density" 
                    value={`${ragDensity}%`} 
                    subValue="1,204 Chunks Indexed" 
                    icon={Database} 
                    color="from-indigo-500 to-violet-500" 
                />
                <StatCard 
                    title="Sync Health" 
                    value="99.8%" 
                    subValue="Last Sync: 2m ago" 
                    icon={Activity} 
                    color="from-emerald-500 to-teal-500" 
                />
                <StatCard 
                    title="JAS Forensics" 
                    value="12" 
                    subValue="Analyses this week" 
                    icon={BarChart3} 
                    color="from-amber-500 to-orange-500" 
                />
                <StatCard 
                    title="Lazarus Ops" 
                    value="42" 
                    subValue="Modernizations complete" 
                    icon={Terminal} 
                    color="from-cyan-500 to-blue-500" 
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* RAG Pulse Monitor */}
                <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-indigo-500/10 rounded-lg">
                                <Cpu size={18} className="text-indigo-400" />
                            </div>
                            <h2 className="text-sm font-bold text-white uppercase tracking-wider">RAG Pulse Monitor</h2>
                        </div>
                        <div className="flex items-center gap-4 text-[10px] font-mono text-slate-500">
                            <div className="flex items-center gap-1">
                                <div className="w-2 h-2 bg-indigo-500 rounded-full" />
                                <span>Active</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <div className="w-2 h-2 bg-slate-800 rounded-full" />
                                <span>Empty</span>
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-slate-950/50 border border-slate-800/50 rounded-xl p-8 flex items-center justify-center">
                        <DotMatrix activeCount={ragDensity} />
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        <div className="p-3 bg-slate-950/50 border border-slate-800 rounded-lg">
                            <span className="text-[9px] font-bold text-slate-500 uppercase block mb-1">GitHub Sync</span>
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-white">24 Repos</span>
                                <span className="text-[10px] text-emerald-400 font-mono">OK</span>
                            </div>
                        </div>
                        <div className="p-3 bg-slate-950/50 border border-slate-800 rounded-lg">
                            <span className="text-[9px] font-bold text-slate-500 uppercase block mb-1">ADO Sync</span>
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-white">12 Projects</span>
                                <span className="text-[10px] text-emerald-400 font-mono">OK</span>
                            </div>
                        </div>
                        <div className="p-3 bg-slate-950/50 border border-slate-800 rounded-lg">
                            <span className="text-[9px] font-bold text-slate-500 uppercase block mb-1">StackExchange</span>
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-white">102 Answers</span>
                                <span className="text-[10px] text-emerald-400 font-mono">OK</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Recent Activity Feed */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col gap-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-amber-500/10 rounded-lg">
                                <Clock size={18} className="text-amber-400" />
                            </div>
                            <h2 className="text-sm font-bold text-white uppercase tracking-wider">System Activity</h2>
                        </div>
                    </div>

                    <div className="flex flex-col gap-4">
                        {(activities.length > 0 ? activities : [
                            { type: 'INGEST', msg: 'Assimilated email: "Project Lazarus Proposal"', time: '2m ago' },
                            { type: 'SYNC', msg: 'GitHub Sync complete: nexus-control-plane', time: '15m ago' },
                            { type: 'JAS', msg: 'Forensics complete: Senior Architect JD', time: '1h ago' },
                            { type: 'LAZARUS', msg: 'Modernized: legacy-auth-provider.js', time: '3h ago' },
                            { type: 'SYNC', msg: 'ADO Sync complete: Nexus-Work', time: '5h ago' }
                        ]).map((item, i) => {
                            // Format time if it's an ISO string
                            let displayTime = item.time;
                            if (item.time && item.time.includes('T')) {
                                const d = new Date(item.time);
                                const diff = Math.floor((Date.now() - d.getTime()) / 1000);
                                if (diff < 60) displayTime = 'just now';
                                else if (diff < 3600) displayTime = `${Math.floor(diff / 60)}m ago`;
                                else displayTime = `${Math.floor(diff / 3600)}h ago`;
                            }
                            return (
                            <div key={i} className="flex items-start gap-3 group cursor-pointer">
                                <div className={`mt-1 w-1.5 h-1.5 rounded-full ${
                                    item.type === 'INGEST' ? 'bg-indigo-500' : 
                                    item.type === 'SYNC' ? 'bg-emerald-500' : 
                                    item.type === 'JAS' ? 'bg-amber-500' : 'bg-cyan-500'
                                }`} />
                                <div className="flex flex-col gap-0.5 flex-1">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{item.type}</span>
                                        <span className="text-[9px] font-mono text-slate-600">{displayTime}</span>
                                    </div>
                                    <p className="text-xs text-slate-300 group-hover:text-white transition-colors">{item.msg}</p>
                                </div>
                            </div>
                        )})}
                    </div>

                    <button className="mt-auto w-full py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs font-bold text-slate-400 hover:text-white transition-all flex items-center justify-center gap-2">
                        View Full Logs
                        <ChevronRight size={14} />
                    </button>
                </div>
            </div>

            {/* Quick Actions Footer */}
            <footer className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-indigo-600/10 border border-indigo-500/30 rounded-xl flex items-center justify-between group hover:bg-indigo-600/20 transition-all cursor-pointer">
                    <div className="flex items-center gap-3">
                        <Terminal size={20} className="text-indigo-400" />
                        <div>
                            <div className="text-sm font-bold text-white">Lazarus Workbench</div>
                            <div className="text-[10px] text-indigo-300/70">Open code modernization lab</div>
                        </div>
                    </div>
                    <ExternalLink size={16} className="text-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="p-4 bg-amber-600/10 border border-amber-500/30 rounded-xl flex items-center justify-between group hover:bg-amber-600/20 transition-all cursor-pointer">
                    <div className="flex items-center gap-3">
                        <Search size={20} className="text-amber-400" />
                        <div>
                            <div className="text-sm font-bold text-white">JAS Forensics</div>
                            <div className="text-[10px] text-amber-300/70">Market alignment analysis</div>
                        </div>
                    </div>
                    <ExternalLink size={16} className="text-amber-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="p-4 bg-emerald-600/10 border border-emerald-500/30 rounded-xl flex items-center justify-between group hover:bg-emerald-600/20 transition-all cursor-pointer">
                    <div className="flex items-center gap-3">
                        <Globe size={20} className="text-emerald-400" />
                        <div>
                            <div className="text-sm font-bold text-white">Sync Dashboard</div>
                            <div className="text-[10px] text-emerald-300/70">Manage external integrations</div>
                        </div>
                    </div>
                    <ExternalLink size={16} className="text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
            </footer>
        </div>
    );
}
