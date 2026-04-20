
import React, { useMemo, useState, useEffect } from 'react';
import { PieChart, TrendingUp, AlertOctagon, CheckCircle2, XCircle, Timer, Info, Filter, Microscope, FileText } from 'lucide-react';
import { TestResult } from '../engine/types';
import { MarkdownRenderer } from './MarkdownRenderer';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: (string | undefined | null | false)[]) {
    return twMerge(clsx(inputs));
}

interface AnalyticsViewProps {
    results: TestResult[];
    refineryAnalysis: string | null;
}

interface TooltipCardProps {
    title: string;
    value: string | number;
    subValue?: string;
    description: string;
    colorClass: string;
}

const MetricCard: React.FC<TooltipCardProps> = ({ title, value, subValue, description, colorClass }) => (
    <div className="group relative bg-slate-900 border border-slate-800 p-6 rounded-xl transition-all hover:border-slate-700 hover:bg-slate-800/80 shadow-lg z-0 hover:z-10">
        <div className="flex items-center gap-2 mb-2 text-slate-500">
            <span className="text-xs uppercase font-bold whitespace-nowrap overflow-hidden text-ellipsis">{title}</span>
            <Info size={12} className="opacity-50 group-hover:opacity-100 cursor-help flex-shrink-0" />
        </div>
        <div className={`text-3xl lg:text-4xl font-mono font-bold ${colorClass} truncate`}>
            {value}
            {subValue && <span className="text-base text-slate-600 ml-1">{subValue}</span>}
        </div>
        
        {/* Tooltip */}
        <div className="absolute top-full left-0 mt-2 w-full p-3 bg-slate-900/95 backdrop-blur-md text-slate-200 text-xs rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none border border-slate-700">
            {description}
        </div>
    </div>
);

const AnalyticsView: React.FC<AnalyticsViewProps> = ({ results, refineryAnalysis }) => {
    const [selectedError, setSelectedError] = useState<string | null>(null);
    const isPopout = window.location.search.includes('popout=true');
    const [localReport, setLocalReport] = useState<string | null>(null);

    React.useEffect(() => {
        if (isPopout) {
            const saved = localStorage.getItem('msa_popout_report');
            if (saved) setLocalReport(saved);
        }
    }, [isPopout]);

    const displayAnalysis = refineryAnalysis || localReport;
    
    const metrics = useMemo(() => {
        const safeResults = results || [];
        const total = safeResults.length;
        if (total === 0) return null;

        const passed = safeResults.filter(r => r.status === 'PASS').length;
        // Fix: failures MUST be defined here inside useMemo scope before use
        const failures = safeResults.filter(r => r.status === 'FAIL');
        const failed = failures.length;
        
        const totalDuration = safeResults.reduce((acc, r) => acc + (r.duration || 0), 0); // Guard against missing duration
        const avgDuration = totalDuration / total;
        
        // Find slowest tests
        const slowest = [...safeResults].sort((a, b) => (b.duration || 0) - (a.duration || 0)).slice(0, 5);

        // Group failures
        const failureTypes = failures.reduce((acc, curr) => {
            // Defensive: ensure curr.error is treated as string safe
            const errStr = curr.error ? String(curr.error) : '';
            const key = (errStr && errStr.trim()) ? errStr : 'Unknown Error';
            acc[key] = (acc[key] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        return { total, passed, failed, passRate: (passed / total) * 100, avgDuration, slowest, failureTypes, failures };
    }, [results]);

    if (!metrics && !displayAnalysis) {
        return (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 bg-transparent">
                <PieChart size={64} className="mb-4 opacity-20" />
                <h3 className="text-xl font-bold text-slate-400">No Analysis Data</h3>
                <p className="mt-2 text-sm opacity-60">Run a test suite in the Pipeline Control to generate analytics.</p>
            </div>
        );
    }

    const filteredFailures = (metrics && selectedError)
        ? metrics.failures.filter(r => (r.error ? String(r.error) : 'Unknown Error') === selectedError)
        : (metrics ? metrics.failures : []);

    return (
        <div className={cn("flex flex-col h-full overflow-hidden", isPopout ? "bg-slate-950" : "bg-transparent")}>
            {/* Unified Scroll Container */}
            <div className="flex-1 overflow-y-auto p-6 pb-24 custom-scrollbar">
                
                {/* Header Section */}
                <div className="mb-6">
                    <h2 className="text-2xl font-black uppercase tracking-wider text-slate-200 mb-6 flex items-center gap-3">
                        <PieChart className="text-indigo-500" />
                        {isPopout ? "Full Strategy Report" : "Post-Mortem Analysis"}
                    </h2>

                    {metrics && (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                            <MetricCard 
                                title="Health Score" 
                                value={`${metrics.passRate.toFixed(1)}%`}
                                description="Percentage of tests passed. 100% is required for production deployment."
                                colorClass={metrics.passRate === 100 ? 'text-green-400' : 'text-amber-400'}
                            />
                            <MetricCard 
                                title="Total Executed" 
                                value={metrics.total}
                                description="The total count of atomic assertions or load cycles run in the most recent batch."
                                colorClass="text-white"
                            />
                            <MetricCard 
                                title="Failures" 
                                value={metrics.failed}
                                description="Assertions that returned a FAILURE state. These indicate logic bugs or system constraints."
                                colorClass={metrics.failed > 0 ? 'text-red-400' : 'text-slate-600'}
                            />
                            <MetricCard 
                                title="Avg Latency" 
                                value={metrics.avgDuration.toFixed(2)}
                                subValue="ms"
                                description="Average execution time per test unit. Lower is better for high-throughput scheduling."
                                colorClass="text-blue-400"
                            />
                        </div>
                    )}
                </div>

                <div className="flex flex-col gap-6">
                    
                    {/* Refinery Analysis Report (If Available) */}
                    {displayAnalysis && (
                        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg animate-in fade-in slide-in-from-bottom-2">
                             <div className="flex items-center gap-2 mb-4 text-emerald-400">
                                <FileText size={18} />
                                <h3 className="font-bold text-sm">Refinery Intelligence Report</h3>
                            </div>
                            <div className={cn("bg-slate-950/50 p-4 rounded-lg border border-slate-800 custom-scrollbar", isPopout ? "min-h-[600px]" : "max-h-96 overflow-y-auto")}>
                                <MarkdownRenderer content={displayAnalysis} />
                            </div>
                        </div>
                    )}

                    {/* Failure Analysis */}
                    {metrics && (
                        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                    <AlertOctagon className={metrics.failed > 0 ? "text-red-500" : "text-emerald-500"} size={18} />
                                    <h3 className="font-bold text-slate-300 text-sm">Failure Root Causes</h3>
                                </div>
                                {selectedError && (
                                    <button 
                                        onClick={() => setSelectedError(null)}
                                        className="text-[10px] bg-slate-800 hover:bg-slate-700 px-2 py-1 rounded text-slate-400 flex items-center gap-1"
                                    >
                                        <XCircle size={10} /> Clear Filter
                                    </button>
                                )}
                            </div>

                            {metrics.failed === 0 ? (
                                <div className="p-6 flex flex-col items-center justify-center text-slate-700 bg-slate-950/30 rounded-lg border border-slate-800 border-dashed">
                                    <CheckCircle2 size={24} className="mb-2 text-emerald-600" />
                                    <p className="text-sm font-bold text-slate-400">Clean Run. System Secured.</p>
                                    <p className="text-xs text-slate-600 mt-1">Anti-Resonance & Validation Protocols Active.</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {Object.entries(metrics.failureTypes).map(([error, count]) => (
                                        <button 
                                            key={error} 
                                            onClick={() => setSelectedError(error === selectedError ? null : error)}
                                            className={`w-full text-left p-3 rounded-lg border transition-all ${
                                                selectedError === error 
                                                ? 'bg-red-900/20 border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.1)]' 
                                                : 'bg-red-950/30 border-red-900/30 hover:border-red-700'
                                            }`}
                                        >
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="text-red-400 font-bold text-xs uppercase flex items-center gap-2">
                                                    <Microscope size={12} /> Exception Type
                                                </span>
                                                <span className="bg-red-600 text-white px-2 py-0.5 rounded text-xs font-bold">{count}x</span>
                                            </div>
                                            <div className="text-xs text-slate-300 font-mono break-all pl-5 border-l-2 border-red-800/50">
                                                {error}
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Drilled Down Tests (If filtered) */}
                    {selectedError && (
                        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 animate-in fade-in slide-in-from-top-2 shadow-lg">
                             <div className="flex items-center gap-2 mb-4 text-red-400">
                                <Filter size={18} />
                                <h3 className="font-bold text-sm">Tests Impacted by Selection</h3>
                            </div>
                            <div className="space-y-2 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                                {filteredFailures.map(test => (
                                    <div key={test.id} className="flex items-center gap-3 p-2 bg-slate-950/50 rounded border border-slate-800">
                                        <XCircle size={14} className="text-red-500 flex-shrink-0" />
                                        <div className="min-w-0 flex-1">
                                            <div className="text-[10px] text-slate-500 uppercase truncate">{test.suite}</div>
                                            <div className="text-xs font-mono text-slate-300 truncate">{test.name}</div>
                                        </div>
                                        <div className="text-slate-600 text-xs">{(test.duration || 0).toFixed(0)}ms</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Slowest Tests (Only show if not filtering failures) */}
                    {metrics && !selectedError && (
                        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
                            <div className="flex items-center gap-2 mb-4">
                                <Timer className="text-amber-500" size={18} />
                                <h3 className="font-bold text-slate-300 text-sm">Performance Bottlenecks (Top 5)</h3>
                            </div>
                            <div className="space-y-2">
                                {metrics.slowest.map(test => (
                                    <div key={test.id} className="flex items-center justify-between p-2 bg-slate-950/50 rounded border border-slate-800/50">
                                        <div className="min-w-0 flex-1 mr-4">
                                            <div className="text-[10px] text-slate-500 uppercase truncate">{test.suite}</div>
                                            <div className="text-xs font-mono text-slate-300 truncate" title={test.name}>{test.name}</div>
                                        </div>
                                        <div className="text-amber-400 font-mono font-bold text-xs whitespace-nowrap">{(test.duration || 0).toFixed(2)}ms</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AnalyticsView;
