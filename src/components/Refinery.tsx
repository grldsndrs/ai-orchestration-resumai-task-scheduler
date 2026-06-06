import React from 'react';
import { useJobFlow } from '../contexts/JobFlowContext';
import { useNavigate } from 'react-router-dom';
import { Target, ShieldAlert, CheckCircle2, AlertTriangle, Zap } from 'lucide-react';

export const Refinery: React.FC = () => {
    const { msaJobDesc, forensicsJSON, status } = useJobFlow();
    const navigate = useNavigate();

    if (status === 'loading') {
        return (
            <div className="flex h-full flex-col bg-slate-900 border-l border-slate-800 items-center justify-center">
                <Zap className="animate-pulse text-indigo-400 mb-4" size={48} />
                <h2 className="text-xl text-white font-bold">Adversarial Engine is running...</h2>
                <p className="text-slate-400 mt-2">Evaluating RAG corpus against target constraints.</p>
            </div>
        );
    }

    if (!forensicsJSON) {
        return (
            <div className="flex h-full flex-col bg-slate-900 border-l border-slate-800 items-center justify-center p-8 text-center">
                <Target className="text-slate-600 mb-4" size={48} />
                <h2 className="text-xl text-white font-bold">No Forensics Data</h2>
                <p className="text-slate-400 mt-2">Go to Application Hub to ingest a Job Description and launch forensics.</p>
                <button 
                  onClick={() => navigate('/command-center')}
                  className="mt-6 px-6 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-500"
                >
                  Go to Hub
                </button>
            </div>
        );
    }

    const { requirements } = forensicsJSON;

    return (
        <div className="flex h-full flex-col bg-slate-900 border-l border-slate-800 overflow-y-auto">
            <div className="flex-none p-6 border-b border-slate-800 bg-slate-800/20">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <ShieldAlert className="text-indigo-400" size={24} />
                    Adversarial Forensics (Refinery)
                </h2>
                <p className="text-sm text-slate-400 mt-1">Review validation gaps, verify company health, and trigger pedagogical drills to close gaps.</p>
            </div>

            <div className="p-6">
                <div className="space-y-6 max-w-5xl mx-auto">
                    
                    {/* Ghost Job & Company Analysis Section */}
                    {(forensicsJSON.companyProfile || forensicsJSON.ghostAnalysis) && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            {forensicsJSON.ghostAnalysis && (
                                <div className={`p-6 rounded-xl border ${forensicsJSON.ghostAnalysis.isGhost ? 'bg-rose-900/20 border-rose-800/50' : 'bg-emerald-900/20 border-emerald-800/50'}`}>
                                    <h3 className={`text-lg font-bold mb-2 flex items-center gap-2 ${forensicsJSON.ghostAnalysis.isGhost ? 'text-rose-400' : 'text-emerald-400'}`}>
                                        {forensicsJSON.ghostAnalysis.isGhost ? <AlertTriangle size={20} /> : <CheckCircle2 size={20} />}
                                        Ghost Job Analysis
                                    </h3>
                                    <div className="flex gap-4 my-4">
                                        <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800 flex-1">
                                            <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Verdict</div>
                                            <div className={`text-sm font-bold ${forensicsJSON.ghostAnalysis.isGhost ? 'text-rose-300' : 'text-emerald-300'}`}>{forensicsJSON.ghostAnalysis.verdict}</div>
                                        </div>
                                        <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800 flex-1">
                                            <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Confidence</div>
                                            <div className="text-xl font-bold text-slate-200">{forensicsJSON.ghostAnalysis.confidenceScore}%</div>
                                        </div>
                                    </div>
                                    {forensicsJSON.ghostAnalysis.redFlags && forensicsJSON.ghostAnalysis.redFlags.length > 0 && (
                                        <div className="space-y-2 mt-4">
                                            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Red Flags</div>
                                            <ul className="space-y-1">
                                                {forensicsJSON.ghostAnalysis.redFlags.map((flag: string, i: number) => (
                                                    <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                                                        <Target className="w-3 h-3 mt-1 text-rose-500 shrink-0" />
                                                        {flag}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            )}

                            {forensicsJSON.companyProfile && (
                                <div className="bg-slate-800/40 p-6 rounded-xl border border-slate-700/50">
                                    <h3 className="text-lg font-bold text-slate-200 mb-2">Company: {forensicsJSON.company || 'Unknown'}</h3>
                                    {forensicsJSON.companyProfile.mission && (
                                        <p className="text-sm text-slate-400 italic mb-4">"{forensicsJSON.companyProfile.mission}"</p>
                                    )}
                                    {forensicsJSON.companyProfile.salary && (
                                        <div className="mt-4">
                                            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Estimated Salary Bands</div>
                                            <div className="grid grid-cols-3 gap-2">
                                                <div className="bg-slate-900/50 p-2 rounded border border-slate-800 text-center">
                                                    <div className="text-[10px] text-slate-500 uppercase font-bold">Junior</div>
                                                    <div className="text-sm font-medium text-slate-300">${forensicsJSON.companyProfile.salary.junior?.toLocaleString()}</div>
                                                </div>
                                                <div className="bg-slate-900/50 p-2 rounded border border-slate-800 text-center">
                                                    <div className="text-[10px] text-slate-500 uppercase font-bold">Mid</div>
                                                    <div className="text-sm font-medium text-slate-300">${forensicsJSON.companyProfile.salary.mid?.toLocaleString()}</div>
                                                </div>
                                                <div className="bg-slate-900/50 p-2 rounded border border-slate-800 text-center">
                                                    <div className="text-[10px] text-slate-500 uppercase font-bold">Senior</div>
                                                    <div className="text-sm font-medium text-slate-300">${forensicsJSON.companyProfile.salary.senior?.toLocaleString()}</div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                    <div className="mt-4 flex items-center gap-2">
                                        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Viability Score:</div>
                                        <div className={`text-lg font-bold ${forensicsJSON.viabilityScore && forensicsJSON.viabilityScore > 70 ? 'text-emerald-400' : 'text-amber-400'}`}>
                                            {forensicsJSON.viabilityScore || 'N/A'}%
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {(!requirements || requirements.length === 0) ? (
                         <div className="p-8 text-center bg-slate-800/20 border border-slate-700/50 rounded-xl">
                             <Target className="text-slate-600 mb-4 mx-auto" size={32} />
                             <h3 className="text-lg text-slate-300 font-bold mb-2">No Requirements Extracted</h3>
                             <p className="text-sm text-slate-400">The Adversarial Engine short-circuited or failed to extract requirements. {forensicsJSON.ghostAnalysis?.isGhost && 'This is likely due to the listing being flagged as a Ghost Job.'}</p>
                         </div>
                    ) : (
                        requirements.map((req, idx) => {
                        const isHigh = req.strength === 'HIGH';
                        const isAmber = req.strength === 'AMBER';
                        const isGap = req.strength === 'CRITICAL_GAP';

                        return (
                            <div key={idx} className={`p-5 rounded-xl border ${isHigh ? 'border-emerald-800/50 bg-emerald-900/10' : isAmber ? 'border-amber-800/50 bg-amber-900/10' : 'border-red-800/50 bg-red-900/10'}`}>
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-3">
                                        {isHigh && <CheckCircle2 className="text-emerald-400" size={24} />}
                                        {isAmber && <AlertTriangle className="text-amber-400" size={24} />}
                                        {isGap && <ShieldAlert className="text-red-400" size={24} />}
                                        <h3 className="text-lg font-bold text-white">{req.skill}</h3>
                                    </div>
                                    <div className={`px-3 py-1 rounded text-xs font-bold uppercase tracking-wider ${isHigh ? 'bg-emerald-900/40 text-emerald-400' : isAmber ? 'bg-amber-900/40 text-amber-400' : 'bg-red-900/40 text-red-400'}`}>
                                        {req.strength}
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    {isHigh && req.crystalBullet && (
                                        <div className="bg-slate-950/50 p-4 rounded border border-emerald-900/30">
                                            <p className="text-sm font-mono text-emerald-300">
                                                <span className="text-emerald-500 font-bold">CRYSTAL BULLET:</span> {req.crystalBullet}
                                            </p>
                                        </div>
                                    )}

                                    {(isAmber || isGap) && req.gapCritique && (
                                        <div className="bg-slate-950/50 p-4 rounded border border-amber-900/30">
                                            <p className="text-sm text-slate-300">
                                                <span className="text-amber-500 font-bold mr-2">CRITIQUE:</span> 
                                                {req.gapCritique}
                                            </p>
                                        </div>
                                    )}

                                    {isGap && req.spinStrategy && (
                                        <div className="bg-slate-950/50 p-4 rounded border border-red-900/30">
                                            <p className="text-sm text-slate-300">
                                                <span className="text-red-500 font-bold mr-2">SPIN STRATEGY:</span> 
                                                {req.spinStrategy}
                                            </p>
                                        </div>
                                    )}

                                    {req.ragCitations && req.ragCitations.length > 0 && (
                                        <div className="text-xs text-slate-500 font-mono">
                                            Citations: {req.ragCitations.join(', ')}
                                        </div>
                                    )}

                                    {isGap && (
                                        <div className="mt-4 flex justify-end">
                                            <button 
                                                onClick={() => navigate(`/stack-drills?skill=${encodeURIComponent(req.skill)}`)}
                                                className="px-4 py-2 bg-red-900/40 hover:bg-red-900/60 text-red-300 rounded border border-red-800 transition-colors text-sm font-bold flex items-center gap-2"
                                            >
                                                <Zap size={14} />
                                                Trigger Drill
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })
                    )}
                </div>
            </div>
        </div>
    );
};
