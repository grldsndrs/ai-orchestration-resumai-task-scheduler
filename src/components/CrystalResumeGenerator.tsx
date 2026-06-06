import React, { useState } from 'react';
import { useJobFlow } from '../contexts/JobFlowContext';
import { FileText, Loader2, Download, RefreshCw, CheckCircle, Database } from 'lucide-react';

export const CrystalResumeGenerator = () => {
    const { msaJobDesc, forensicsJSON } = useJobFlow();
    const [isGenerating, setIsGenerating] = useState(false);
    const [resumeData, setResumeData] = useState<any | null>(null);

    const handleGenerate = async () => {
        setIsGenerating(true);
        try {
            // Mock server call to generate tailord JSON resume
            await new Promise(resolve => setTimeout(resolve, 2000));
            setResumeData({
                name: "John Doe",
                title: "Targeted Senior Engineer",
                summary: "Experienced engineer bridging specific gaps found in RAG matrix, focusing on architectural scalability and applied problem solving.",
                experience: [
                    { 
                        company: "Tech Corp", 
                        role: "Senior Dev", 
                        bullets: [
                            { 
                                text: "Architected scalable microservices handling 10k RPS with zero downtime.", 
                                citation: "ADO-Commit-421" 
                            },
                            { 
                                text: "Resolved deep memory leak issues in the core matching engine.", 
                                citation: "SE-Answer-992" 
                            }
                        ] 
                    }
                ]
            });
        } catch (e) {
            console.error(e);
        } finally {
            setIsGenerating(false);
        }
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

            <div className="flex-1 p-6 overflow-y-auto">
                <div className="max-w-4xl mx-auto space-y-6">
                    {!resumeData ? (
                        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-8 text-center flex flex-col items-center">
                            <FileText className="text-slate-500 mb-4" size={48} />
                            <h3 className="text-lg font-bold text-white">Ready for Generation</h3>
                            <p className="text-slate-400 max-w-sm mt-2 mb-6">Extracts capabilities from RAG specifically tuned to combat the target job description.</p>
                            
                            <button
                                onClick={handleGenerate}
                                disabled={isGenerating || !msaJobDesc}
                                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 font-medium flex items-center gap-2 disabled:opacity-50 transition-colors"
                            >
                                {isGenerating ? <Loader2 className="animate-spin" size={16} /> : <RefreshCw size={16} />}
                                {isGenerating ? 'Synthesizing...' : 'Draft Tailored Resume'}
                            </button>
                            
                            {!msaJobDesc && (
                                <p className="text-amber-400 text-xs mt-4">Warning: No Target Job Description loaded in the pipeline.</p>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div className="flex justify-between items-center bg-slate-800/50 p-4 border border-slate-700 rounded-lg">
                                <div className="flex items-center gap-2">
                                    <CheckCircle className="text-emerald-400" size={20} />
                                    <span className="font-medium text-white">Generation Complete</span>
                                </div>
                                <button className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded text-sm transition-colors font-medium">
                                    <Download size={14} /> Export JSON
                                </button>
                            </div>
                            
                            {/* Visual Editor/Review UI */}
                            <div className="bg-slate-950 border border-slate-700 rounded-xl p-8">
                                <h1 className="text-3xl font-bold text-white mb-2">{resumeData.name}</h1>
                                <h2 className="text-xl text-indigo-400 mb-6">{resumeData.title}</h2>
                                <p className="text-slate-300 mb-8 max-w-2xl leading-relaxed">{resumeData.summary}</p>
                                
                                <div className="space-y-8">
                                    <h3 className="text-lg font-bold text-white border-b border-slate-800 pb-2 uppercase tracking-wider text-slate-400">Experience</h3>
                                    {resumeData.experience.map((exp: any, i: number) => (
                                        <div key={i}>
                                            <div className="flex justify-between items-baseline mb-4">
                                                <h4 className="text-lg text-white font-medium">{exp.role}</h4>
                                                <span className="text-emerald-400 text-sm font-medium">{exp.company}</span>
                                            </div>
                                            <ul className="space-y-3">
                                                {exp.bullets.map((b: any, j: number) => (
                                                    <li key={j} className="flex gap-3 group">
                                                        <span className="text-indigo-400 mt-1">•</span>
                                                        <div className="flex-1">
                                                            <span className="text-slate-300">{b.text}</span>
                                                            <span className="inline-flex items-center gap-1 ml-3 px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-slate-800 text-slate-400 border border-slate-700 opacity-50 group-hover:opacity-100 transition-opacity">
                                                                <Database size={10} className="text-indigo-400" />
                                                                {b.citation}
                                                            </span>
                                                        </div>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
