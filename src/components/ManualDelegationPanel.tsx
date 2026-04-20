import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Send, X, Copy, Check } from 'lucide-react';
import Distributor from '../services/Distributor';

interface DelegatedTask {
    id: string;
    prompt: string;
}

export default function ManualDelegationPanel() {
    const [tasks, setTasks] = useState<DelegatedTask[]>([]);
    const [activeTask, setActiveTask] = useState<DelegatedTask | null>(null);
    const [manualResponse, setManualResponse] = useState('');
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        const handleDelegated = (e: any) => {
            const { id, prompt } = e.detail;
            setTasks(prev => {
                if (prev.find(t => t.id === id)) return prev;
                return [...prev, { id, prompt }];
            });
        };

        const handleRecovered = (e: any) => {
            const { id } = e.detail;
            setTasks(prev => prev.filter(t => t.id !== id));
            if (activeTask?.id === id) {
                setActiveTask(null);
                setManualResponse('');
            }
        };

        window.addEventListener('AI_TASK_DELEGATED', handleDelegated);
        window.addEventListener('AI_TASK_RECOVERED', handleRecovered);

        return () => {
            window.removeEventListener('AI_TASK_DELEGATED', handleDelegated);
            window.removeEventListener('AI_TASK_RECOVERED', handleRecovered);
        };
    }, [activeTask]);

    useEffect(() => {
        if (!activeTask && tasks.length > 0) {
            setActiveTask(tasks[0]);
        } else if (activeTask && !tasks.find(t => t.id === activeTask.id)) {
            setActiveTask(tasks.length > 0 ? tasks[0] : null);
        }
    }, [tasks, activeTask]);

    const handleSubmit = () => {
        if (!activeTask || !manualResponse.trim()) return;
        
        // Resolve the task via Distributor
        Distributor.getInstance().resolveManual(activeTask.id, {
            text: manualResponse,
            status: 'SUCCESS'
        });

        // Remove from local state
        setTasks(prev => prev.filter(t => t.id !== activeTask.id));
        setActiveTask(null);
        setManualResponse('');
    };

    const handleDefer = () => {
        if (!activeTask) return;
        // Remove from local state. The task remains in Distributor's inbox and will be retried.
        setTasks(prev => prev.filter(t => t.id !== activeTask.id));
        setActiveTask(null);
        setManualResponse('');
    };

    const handleCancel = () => {
        if (!activeTask) return;
        Distributor.getInstance().rejectManual(activeTask.id);
        setTasks(prev => prev.filter(t => t.id !== activeTask.id));
        setActiveTask(null);
        setManualResponse('');
    };

    const handleCancelAll = () => {
        Distributor.getInstance().rejectAllManual();
        setTasks([]);
        setActiveTask(null);
        setManualResponse('');
    };

    const handleCopy = () => {
        if (!activeTask) return;
        navigator.clipboard.writeText(activeTask.prompt);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (tasks.length === 0) return null;

    return (
        <AnimatePresence>
            <motion.div 
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 50 }}
                className="fixed bottom-4 right-4 w-96 bg-slate-900 border border-orange-500/50 rounded-lg shadow-2xl overflow-hidden z-50 flex flex-col"
            >
                <div className="bg-orange-500/10 border-b border-orange-500/20 p-3 flex items-center justify-between">
                    <div className="flex items-center text-orange-400 font-medium text-sm">
                        <AlertTriangle className="w-4 h-4 mr-2" />
                        AI Quota Exhausted ({tasks.length} pending)
                    </div>
                </div>
                
                {activeTask && (
                    <div className="p-4 flex flex-col gap-3">
                        <div className="flex justify-between items-center">
                            <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
                                Manual Action Required
                            </div>
                            <button
                                onClick={handleCopy}
                                className="text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-1 text-xs"
                                title="Copy prompt to clipboard"
                            >
                                {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                                {copied ? <span className="text-green-400">Copied</span> : <span>Copy</span>}
                            </button>
                        </div>
                        <div className="bg-slate-800 rounded p-3 text-sm text-slate-300 max-h-40 overflow-y-auto font-mono whitespace-pre-wrap">
                            {activeTask.prompt}
                        </div>
                        
                        <textarea
                            value={manualResponse}
                            onChange={(e) => setManualResponse(e.target.value)}
                            placeholder="Enter manual response here..."
                            className="w-full h-24 bg-slate-950 border border-slate-700 rounded p-2 text-sm text-slate-200 focus:outline-none focus:border-orange-500 resize-none"
                        />
                        
                        <div className="flex justify-between items-center">
                            <div className="flex gap-2">
                                <button
                                    onClick={handleCancel}
                                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium rounded transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleDefer}
                                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium rounded transition-colors"
                                    title="Push back to queue to retry later"
                                >
                                    Defer
                                </button>
                                {tasks.length > 1 && (
                                    <button
                                        onClick={handleCancelAll}
                                        className="px-3 py-2 bg-red-900/50 hover:bg-red-800/50 text-red-400 text-sm font-medium rounded transition-colors"
                                    >
                                        Cancel All
                                    </button>
                                )}
                            </div>
                            <button
                                onClick={handleSubmit}
                                disabled={!manualResponse.trim()}
                                className="flex items-center px-4 py-2 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white text-sm font-medium rounded transition-colors"
                            >
                                <Send className="w-4 h-4 mr-2" />
                                Submit
                            </button>
                        </div>
                    </div>
                )}
            </motion.div>
        </AnimatePresence>
    );
}
