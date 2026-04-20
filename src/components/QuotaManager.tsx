import React, { useState, useEffect } from 'react';
import { Save, AlertCircle, RefreshCw } from 'lucide-react';

export default function QuotaManager() {
    const [quotas, setQuotas] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const fetchQuotas = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/admin/quotas');
            if (res.ok) {
                const data = await res.json();
                setQuotas(data);
            }
        } catch (e) {
            console.error('Failed to fetch quotas', e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQuotas();
    }, []);

    const handleConstraintChange = (route: string, field: string, value: number) => {
        setQuotas((prev: any) => ({
            ...prev,
            constraints: {
                ...prev.constraints,
                [route]: {
                    ...prev.constraints[route],
                    [field]: value
                }
            }
        }));
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const res = await fetch('/api/admin/quotas', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(quotas.constraints)
            });
            if (res.ok) {
                alert('Quotas updated successfully.');
            } else {
                alert('Failed to update quotas.');
            }
        } catch (e) {
            alert('Error updating quotas.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="flex h-full items-center justify-center text-slate-400">Loading quotas...</div>;
    }

    if (!quotas || !quotas.constraints) {
        return <div className="flex h-full items-center justify-center text-red-400">Failed to load quotas</div>;
    }

    const routeConfigs = ['A', 'B', 'C', 'D', 'E', 'M'];

    return (
        <div className="flex flex-col h-full bg-slate-950 text-slate-200 p-6 overflow-y-auto custom-scrollbar">
            <header className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-black text-white uppercase tracking-tighter">Quota Strategy Board</h1>
                    <p className="text-xs text-slate-500 font-mono">Dynamic AIMD Limits & Rate Controls</p>
                </div>
                <div className="flex items-center gap-3">
                    <button 
                        onClick={fetchQuotas}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs font-bold hover:bg-slate-800 transition-colors"
                    >
                        <RefreshCw size={14} /> Refresh
                    </button>
                    <button 
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-2 px-4 py-2 bg-pink-600 hover:bg-pink-700 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-colors"
                    >
                        <Save size={14} /> {saving ? 'Saving...' : 'Save Strategy'}
                    </button>
                </div>
            </header>

            <div className="p-4 mb-6 bg-blue-950/30 border border-blue-900/50 rounded-xl flex items-start gap-3">
                <AlertCircle className="text-blue-400 shrink-0 mt-0.5" size={16} />
                <div className="text-sm text-blue-200/80 leading-relaxed">
                    <strong>Note from Google AI Studio:</strong> Published rate limits (e.g. 15 RPM for Free tier) are not guaranteed. 
                    Quotas are dynamic and shown only in AI Studio per project. 
                    Adjust these limits carefully to avoid hitting HTTP 429 quota exhaustion.
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {routeConfigs.map(route => {
                    const c = quotas.constraints[route];
                    const rpmUsage = quotas.rpm[route] || 0;
                    const rpdUsage = quotas.rpd[route] || 0;

                    let routeName = '';
                    switch(route) {
                        case 'A': routeName = 'Gemini Pro'; break;
                        case 'B': routeName = 'Gemini Flash'; break;
                        case 'C': routeName = 'GPT-4o (GitHub)'; break;
                        case 'D': routeName = 'Gemini Lite'; break;
                        case 'E': routeName = 'Gemini Live/Chat'; break;
                        case 'M': routeName = 'Human Delegation'; break;
                    }

                    return (
                        <div key={route} className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
                            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                                <div>
                                    <h3 className="font-bold text-white text-lg">Route {route}</h3>
                                    <span className="text-xs text-slate-400">{routeName}</span>
                                </div>
                                <div className="text-right">
                                    <div className="text-xs text-slate-500 font-mono">RPM: <span className="text-white">{rpmUsage}/{quotas.adaptiveLimits?.[route] || c.start}</span></div>
                                    <div className="text-xs text-slate-500 font-mono">RPD: <span className="text-white">{rpdUsage}/{c.daily}</span></div>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <label className="flex flex-col gap-1">
                                    <span className="text-[10px] uppercase font-bold text-slate-500">Min RPM</span>
                                    <input 
                                        type="number" 
                                        className="bg-slate-950 border border-slate-800 rounded px-3 py-2 text-sm text-white"
                                        value={c.min}
                                        onChange={e => handleConstraintChange(route, 'min', parseInt(e.target.value))}
                                    />
                                </label>
                                <label className="flex flex-col gap-1">
                                    <span className="text-[10px] uppercase font-bold text-slate-500">Max RPM</span>
                                    <input 
                                        type="number" 
                                        className="bg-slate-950 border border-slate-800 rounded px-3 py-2 text-sm text-white"
                                        value={c.max}
                                        onChange={e => handleConstraintChange(route, 'max', parseInt(e.target.value))}
                                    />
                                </label>
                                <label className="flex flex-col gap-1">
                                    <span className="text-[10px] uppercase font-bold text-slate-500">Daily Max</span>
                                    <input 
                                        type="number" 
                                        className="bg-slate-950 border border-slate-800 rounded px-3 py-2 text-sm text-white"
                                        value={c.daily}
                                        onChange={e => handleConstraintChange(route, 'daily', parseInt(e.target.value))}
                                    />
                                </label>
                                <label className="flex flex-col gap-1">
                                    <span className="text-[10px] uppercase font-bold text-slate-500">Start RPM</span>
                                    <input 
                                        type="number" 
                                        className="bg-slate-950 border border-slate-800 rounded px-3 py-2 text-sm text-white"
                                        value={c.start}
                                        onChange={e => handleConstraintChange(route, 'start', parseInt(e.target.value))}
                                    />
                                </label>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
