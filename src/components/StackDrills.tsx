import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Target, CheckCircle2, ChevronRight, Save, Loader2, ArrowLeft } from 'lucide-react';
import { MarkdownRenderer } from './MarkdownRenderer';

export const StackDrills = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const skill = searchParams.get('skill') || 'Unknown Skill';

    const [stage, setStage] = useState<'LOADING' | 'CHALLENGE' | 'REVIEW' | 'SPIN' | 'SAVING' | 'DONE'>('LOADING');
    const [challengeText, setChallengeText] = useState('');
    const [userAnswer, setUserAnswer] = useState('');
    const [socraticFeedback, setSocraticFeedback] = useState('');
    const [userSpin, setUserSpin] = useState('');

    useEffect(() => {
        const fetchChallenge = async () => {
            try {
                // Mock API call to get a drill challenge
                const resp = await fetch(`/api/jas/drilling`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ skill })
                });

                if (resp.ok) {
                    const data = await resp.json();
                    setChallengeText(data.challenge || `Describe your experience and a complex problem you solved using ${skill}.`);
                } else {
                    setChallengeText(`Describe your experience and a complex problem you solved using ${skill}.`);
                }
            } catch (err) {
                setChallengeText(`Describe your experience and a complex problem you solved using ${skill}.`);
            } finally {
                setStage('CHALLENGE');
            }
        };
        fetchChallenge();
    }, [skill]);

    const handleSubmitAnswer = async () => {
        setStage('LOADING');
        try {
            // Mock API to evaluate answer and provide Socratic feedback
            const resp = await fetch(`/api/jas/drilling/evaluate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ skill, answer: userAnswer, challenge: challengeText })
            });

            if (resp.ok) {
                const data = await resp.json();
                setSocraticFeedback(data.feedback);
            } else {
                setSocraticFeedback("Consider the architectural trade-offs. How did your decision impact scalability?");
            }
        } catch (e) {
            setSocraticFeedback("Consider the architectural trade-offs. How did your decision impact scalability?");
        } finally {
            setStage('REVIEW');
        }
    };

    const handleFormulateSpin = () => {
        setStage('SPIN');
    };

    const handleSaveSpin = async () => {
        setStage('SAVING');
        try {
            await fetch(`/api/vector/upsert`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    text: `Demonstrated expertise in ${skill}: ${userSpin}`,
                    metadata: {
                        sourceType: 'NATIVE_DRILL',
                        skill: skill,
                        usageContext: 'Refined during stack drill session'
                    }
                })
            });
        } catch (e) {
            console.error("Failed to save spin", e);
        } finally {
            setStage('DONE');
        }
    };

    return (
        <div className="flex h-full flex-col bg-slate-900 overflow-y-auto">
            <div className="flex-none p-6 border-b border-slate-800 bg-slate-800/20">
                <button 
                  onClick={() => navigate(-1)} 
                  className="mb-4 text-slate-400 hover:text-white flex items-center gap-1 text-sm font-medium transition-colors"
                >
                  <ArrowLeft size={16} /> Back to Refinery
                </button>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Target className="text-blue-400" size={24} />
                    Stack Drill: {skill}
                </h2>
                <p className="text-sm text-slate-400 mt-1">Pedagogical loop to convert a critical gap into verifiable experience.</p>
            </div>

            <div className="p-6 max-w-3xl mx-auto w-full space-y-6">
                {(stage === 'LOADING' || stage === 'SAVING') && (
                    <div className="flex flex-col items-center justify-center p-12 text-slate-400">
                        <Loader2 className="animate-spin text-blue-400 mb-4" size={48} />
                        <p>{stage === 'LOADING' ? 'Processing...' : 'Ingesting into Vector Memory...'}</p>
                    </div>
                )}

                {stage === 'CHALLENGE' && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 space-y-4">
                        <div className="bg-blue-900/10 border border-blue-800/50 p-6 rounded-xl overflow-hidden max-h-96 overflow-y-auto">
                            <h3 className="text-lg font-bold text-white mb-2">The Challenge</h3>
                            <MarkdownRenderer content={challengeText} />
                        </div>
                        <textarea 
                            className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white focus:outline-none focus:border-blue-500 h-48 resize-none"
                            placeholder="Draft your response here..."
                            value={userAnswer}
                            onChange={(e) => setUserAnswer(e.target.value)}
                        />
                        <button 
                            onClick={handleSubmitAnswer}
                            disabled={!userAnswer}
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 font-medium flex items-center gap-2"
                        >
                            Submit Answer <ChevronRight size={16} />
                        </button>
                    </div>
                )}

                {stage === 'REVIEW' && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 space-y-4">
                        <div className="bg-amber-900/10 border border-amber-800/50 p-6 rounded-xl">
                            <h3 className="text-lg font-bold text-amber-400 mb-2">Socratic Review</h3>
                            <p className="text-slate-300 bg-slate-900 p-4 rounded mt-2 font-mono text-sm border border-slate-700">"{userAnswer}"</p>
                            <div className="mt-4 pt-4 border-t border-amber-800/30">
                                <p className="text-amber-200"><strong>Feedback:</strong> {socraticFeedback}</p>
                            </div>
                        </div>
                        <button 
                            onClick={handleFormulateSpin}
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 font-medium flex items-center gap-2"
                        >
                            Formulate Resume Spin <ChevronRight size={16} />
                        </button>
                    </div>
                )}

                {stage === 'SPIN' && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 space-y-4">
                        <div className="bg-emerald-900/10 border border-emerald-800/50 p-6 rounded-xl">
                            <h3 className="text-lg font-bold text-emerald-400 mb-2">Spin Generation</h3>
                            <p className="text-slate-300 mb-4 text-sm">Draft a 1-2 sentence bullet point that accurately represents your newly refined capabilities.</p>
                            <textarea 
                                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 text-white focus:outline-none focus:border-emerald-500 h-32 resize-none"
                                placeholder="E.g., Architected a scalable solution using..."
                                value={userSpin}
                                onChange={(e) => setUserSpin(e.target.value)}
                            />
                        </div>
                        <button 
                            onClick={handleSaveSpin}
                            disabled={!userSpin}
                            className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-500 font-medium flex items-center gap-2"
                        >
                            <Save size={16} /> Commit to Memory
                        </button>
                    </div>
                )}

                {stage === 'DONE' && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 flex flex-col items-center justify-center p-12 bg-slate-800/50 border border-slate-700 rounded-xl text-center">
                        <CheckCircle2 className="text-emerald-400 mb-4" size={48} />
                        <h3 className="text-xl font-bold text-white mb-2">Drill Completed</h3>
                        <p className="text-slate-400 max-w-md">Your experience has been securely saved to the RAG memory. Future adversarial sweeps will cite this accomplishment.</p>
                        <button 
                            onClick={() => navigate('/validation-matrix')}
                            className="mt-6 px-6 py-2 bg-slate-700 text-white rounded-lg hover:bg-slate-600 font-medium"
                        >
                            Return to Refinery
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
