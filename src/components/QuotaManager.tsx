import React, { useState, useEffect } from 'react';
import { Save, AlertCircle, RefreshCw, Server, Activity, ShieldAlert, Cpu, CheckCircle } from 'lucide-react';
import { 
    ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, 
    ResponsiveContainer, CartesianGrid, Cell 
} from 'recharts';

export default function QuotaManager() {
    const [coordinates, setCoordinates] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCoord, setSelectedCoord] = useState<any>(null);
    const [updating, setUpdating] = useState(false);

    const fetchMatrix = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/admin/matrix-state');
            if (res.ok) {
                const data = await res.json();
                setCoordinates(data);
            }
        } catch (e) {
            console.error('Failed to fetch matrix state', e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMatrix();
        const interval = setInterval(fetchMatrix, 10000);
        return () => clearInterval(interval);
    }, []);

    const handleUpdateStatus = async (status: string) => {
        if (!selectedCoord) return;
        setUpdating(true);
        try {
            const res = await fetch(`/api/admin/matrix-state/${selectedCoord.id}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            if (res.ok) {
                setSelectedCoord({ ...selectedCoord, status, cooledDownAt: status === 'AVAILABLE' ? 0 : selectedCoord.cooledDownAt });
                await fetchMatrix();
            }
        } catch (e) {
            console.error('Failed to update status', e);
        } finally {
            setUpdating(false);
        }
    };

    // Prepare chart data
    const identities = Array.from(new Set(coordinates.map(c => c.identity)));
    const models = Array.from(new Set(coordinates.map(c => c.modelClass || c.family)));

    const chartData = coordinates.map(c => {
        let statusVal = 0; // DEAD
        if (c.status === 'AVAILABLE') {
            if (c.cooledDownAt > Date.now()) {
                statusVal = 1; // TRANSIENT
            } else {
                statusVal = 2; // AVAILABLE
            }
        }
        return {
            x: c.modelClass || c.family,
            y: c.identity,
            z: 1, // Fixed size
            statusVal,
            raw: c
        };
    });

    const getColor = (statusVal: number) => {
        if (statusVal === 2) return '#10b981'; // emerald-500
        if (statusVal === 1) return '#f59e0b'; // amber-500
        return '#ef4444'; // red-500
    };

    const CustomTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload.raw;
            return (
                <div className="bg-slate-900 border border-slate-700 p-3 rounded-lg shadow-xl text-xs">
                    <p className="font-bold text-white mb-1">{data.id}</p>
                    <p className="text-slate-400">Provider: <span className="text-slate-200">{data.provider}</span></p>
                    <p className="text-slate-400">Status: <span className="text-slate-200">{data.status}</span></p>
                    {data.cooledDownAt > Date.now() && (
                        <p className="text-amber-400 mt-1">Cooling down: {Math.ceil((data.cooledDownAt - Date.now())/1000)}s</p>
                    )}
                </div>
            );
        }
        return null;
    };

    return (
        <div className="flex flex-col h-full bg-slate-950 text-slate-200 p-6 overflow-y-auto custom-scrollbar">
            <header className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-black text-white uppercase tracking-tighter">Matrix Governance Hub</h1>
                    <p className="text-xs text-slate-500 font-mono">Silicon Coordinate Heatmap & Fleet Control</p>
                </div>
                <div className="flex items-center gap-3">
                    <button 
                        onClick={fetchMatrix}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs font-bold hover:bg-slate-800 transition-colors"
                    >
                        <RefreshCw size={14} /> Refresh
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center gap-4">
                    <div className="bg-emerald-500/20 p-3 rounded-lg text-emerald-400"><Server size={24} /></div>
                    <div>
                        <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">Active Coordinates</div>
                        <div className="text-2xl font-black text-white">{coordinates.filter(c => c.status === 'AVAILABLE' && c.cooledDownAt < Date.now()).length}</div>
                    </div>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center gap-4">
                    <div className="bg-amber-500/20 p-3 rounded-lg text-amber-400"><Activity size={24} /></div>
                    <div>
                        <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">Cooling Down</div>
                        <div className="text-2xl font-black text-white">{coordinates.filter(c => c.status === 'AVAILABLE' && c.cooledDownAt > Date.now()).length}</div>
                    </div>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center gap-4">
                    <div className="bg-red-500/20 p-3 rounded-lg text-red-400"><ShieldAlert size={24} /></div>
                    <div>
                        <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">Dead Coordinates</div>
                        <div className="text-2xl font-black text-white">{coordinates.filter(c => c.status === 'DEAD').length}</div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col">
                    <h3 className="font-bold text-white mb-6 uppercase tracking-wider text-sm flex items-center gap-2">
                        <Cpu size={16} className="text-indigo-400"/> Silicon Topology Heatmap
                    </h3>
                    
                    <div className="flex-1 min-h-[400px]">
                        {loading && coordinates.length === 0 ? (
                            <div className="h-full flex items-center justify-center text-slate-500">Scanning Matrix...</div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <ScatterChart margin={{ top: 20, right: 20, bottom: 60, left: 100 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                                    <XAxis 
                                        type="category" 
                                        dataKey="x" 
                                        name="Model Family" 
                                        allowDuplicatedCategory={false} 
                                        stroke="#64748b" 
                                        tick={{ fill: '#94a3b8', fontSize: 11 }}
                                        tickLine={{ stroke: '#334155' }}
                                        axisLine={{ stroke: '#334155' }}
                                    />
                                    <YAxis 
                                        type="category" 
                                        dataKey="y" 
                                        name="Identity" 
                                        allowDuplicatedCategory={false} 
                                        stroke="#64748b"
                                        tick={{ fill: '#94a3b8', fontSize: 11 }}
                                        tickLine={{ stroke: '#334155' }}
                                        axisLine={{ stroke: '#334155' }}
                                    />
                                    <ZAxis type="number" dataKey="z" range={[100, 400]} />
                                    <Tooltip cursor={{ strokeDasharray: '3 3', stroke: '#334155' }} content={<CustomTooltip />} />
                                    <Scatter 
                                        name="Coordinates" 
                                        data={chartData} 
                                        onClick={(e: any) => { if(e && e.raw) setSelectedCoord(e.raw); }}
                                    >
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={getColor(entry.statusVal)} className="cursor-pointer hover:opacity-80 transition-opacity" />
                                        ))}
                                    </Scatter>
                                </ScatterChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col">
                    <h3 className="font-bold text-white mb-6 uppercase tracking-wider text-sm flex items-center gap-2">
                        <Save size={16} className="text-pink-400"/> Coordinate Controller
                    </h3>
                    
                    {selectedCoord ? (
                        <div className="flex flex-col gap-5">
                            <div className="bg-slate-950 border border-slate-800 rounded-lg p-4">
                                <h4 className="text-sm font-bold text-white mb-1 break-all">{selectedCoord.id}</h4>
                                <div className="text-xs text-slate-400 flex flex-col gap-1 mt-3">
                                    <div className="flex justify-between"><span>Provider:</span> <span className="text-slate-200">{selectedCoord.provider}</span></div>
                                    <div className="flex justify-between"><span>Family/Class:</span> <span className="text-slate-200">{selectedCoord.modelClass || selectedCoord.family}</span></div>
                                    <div className="flex justify-between"><span>Status:</span> 
                                        <span className={`font-bold ${selectedCoord.status === 'DEAD' ? 'text-red-400' : selectedCoord.cooledDownAt > Date.now() ? 'text-amber-400' : 'text-emerald-400'}`}>
                                            {selectedCoord.status === 'DEAD' ? 'DEAD' : selectedCoord.cooledDownAt > Date.now() ? 'TRANSIENT (429)' : 'AVAILABLE'}
                                        </span>
                                    </div>
                                    {selectedCoord.cooledDownAt > Date.now() && (
                                        <div className="flex justify-between text-amber-400 mt-2 border-t border-slate-800 pt-2">
                                            <span>Cooldown Remaining:</span>
                                            <span>{Math.ceil((selectedCoord.cooledDownAt - Date.now())/1000)}s</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            
                            <div className="flex flex-col gap-2">
                                <button 
                                    onClick={() => handleUpdateStatus('AVAILABLE')}
                                    disabled={updating || (selectedCoord.status === 'AVAILABLE' && selectedCoord.cooledDownAt < Date.now())}
                                    className="flex items-center justify-center gap-2 w-full px-4 py-2 bg-emerald-600/20 border border-emerald-600/50 hover:bg-emerald-600/40 text-emerald-400 rounded-lg text-xs font-bold transition-colors disabled:opacity-50"
                                >
                                    <CheckCircle size={14} /> Force Available (Clear 429)
                                </button>
                                <button 
                                    onClick={() => handleUpdateStatus('DEAD')}
                                    disabled={updating || selectedCoord.status === 'DEAD'}
                                    className="flex items-center justify-center gap-2 w-full px-4 py-2 bg-red-600/20 border border-red-600/50 hover:bg-red-600/40 text-red-400 rounded-lg text-xs font-bold transition-colors disabled:opacity-50"
                                >
                                    <ShieldAlert size={14} /> Mark as DEAD (Quarantine)
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 flex items-center justify-center text-slate-500 text-sm text-center px-4">
                            Select a coordinate from the topology heatmap to view and adjust its settings.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
