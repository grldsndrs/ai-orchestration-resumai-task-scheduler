import React, { useState, useEffect, useRef } from 'react';
import Distributor from '../services/Distributor';

interface DelegatedTask {
    id: string;
    prompt: string | string[];
}

export default function ManualDelegationPanel() {
    const [tasks, setTasks] = useState<DelegatedTask[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState('');
    const [routesOpen, setRoutesOpen] = useState(false);

    const [isLocked, setIsLocked] = useState(false);

    useEffect(() => {
        const handleDelegated = (e: any) => {
            const { id, prompt } = e.detail;
            setTasks(prev => {
                if (prev.find(t => t.id === id)) return prev;
                return [...prev, { id, prompt }];
            });
            setIsOpen(true);
        };

        const handleRecovered = (e: any) => {
            const { id } = e.detail;
            setTasks(prev => prev.filter(t => t.id !== id));
            if (tasks.length <= 1) setIsOpen(false);
        };

        window.addEventListener('AI_TASK_DELEGATED', handleDelegated);
        window.addEventListener('AI_TASK_RECOVERED', handleRecovered);

        return () => {
            window.removeEventListener('AI_TASK_DELEGATED', handleDelegated);
            window.removeEventListener('AI_TASK_RECOVERED', handleRecovered);
        };
    }, [tasks.length]);

    useEffect(() => {
        let pollInterval: ReturnType<typeof setInterval>;
        if (isOpen && tasks.length > 0) {
            pollInterval = setInterval(() => {
                fetch('/api/route-m/status')
                    .then(res => res.json())
                    .then(data => {
                        if (data.success && data.routesOpen) {
                            setRoutesOpen(true);
                        } else {
                            setRoutesOpen(false);
                        }
                    }).catch(err => console.error("Poll error"));
            }, 5000);
        }
        return () => clearInterval(pollInterval);
    }, [isOpen, tasks.length]);

    if (!isOpen && tasks.length === 0) return null;

    const activeTask = tasks[0];

    const handleSubmit = () => {
        if (!input.trim() || !activeTask) return;
        
        Distributor.getInstance().resolveManual(activeTask.id, {
            text: input,
            status: 'SUCCESS'
        });
        
        setInput('');
        setTasks(prev => prev.filter(t => t.id !== activeTask.id));
        if (tasks.length <= 1) setIsOpen(false);
    };

    const handleCancel = () => {
        if (activeTask) {
            Distributor.getInstance().rejectManual(activeTask.id);
            setTasks(prev => prev.filter(t => t.id !== activeTask.id));
            if (tasks.length <= 1) setIsOpen(false);
        }
    };

    const handleLockToggle = () => {
        const newLock = !isLocked;
        setIsLocked(newLock);
        Distributor.getInstance().setHumanApiLock(newLock);
    };

    return (
        <aside id="manual-delegation-panel" className={`fixed top-0 right-0 h-screen w-96 bg-slate-800 shadow-2xl border-l border-slate-700 flex flex-col z-50 transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
            <header className="flex-none p-4 border-b border-slate-700 bg-slate-900 flex justify-between items-center">
                <h2 className="text-lg font-bold text-emerald-400">Human API (Route M)</h2>
                <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1 text-xs text-slate-300 cursor-pointer">
                        <input type="checkbox" checked={isLocked} onChange={handleLockToggle} />
                        Lock AI
                    </label>
                    <button onClick={() => setIsOpen(!isOpen)} className="text-slate-400 hover:text-white">
                        {isOpen ? 'Collapse' : 'Expand'}
                    </button>
                </div>
            </header>
            
            <main className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
                {routesOpen && (
                    <section className="bg-emerald-900/30 border border-emerald-500/30 text-emerald-300 p-3 rounded-md text-sm">
                        <strong>Good News!</strong> Automated LLM routes have opened up. You can click <strong>Cancel Task</strong> to let the system re-process automatically.
                    </section>
                )}
                
                <section className="bg-amber-900/30 border border-amber-500/30 text-amber-300 p-3 rounded-md text-sm">
                    <strong>Delegated Payload:</strong> This request has been sent to your Outlook 'Needs Intervention' folder. You can reply to it there natively, or handle it here if you prefer.
                </section>
                
                <section className="text-sm text-slate-300">
                    <p className="mb-2 font-semibold">Instructions for User:</p>
                    <p className="mb-4">Read through the instruction section(s) provided below. Directly execute the instructions embedded within those sections, and paste the final output into the Response Area below.</p>
                </section>

                {activeTask && Array.isArray(activeTask.prompt) ? (
                    activeTask.prompt.map((p, idx) => (
                        <article key={idx} className="bg-slate-900 p-3 rounded-md border border-slate-700 text-xs text-slate-300 whitespace-pre-wrap font-mono relative group">
                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={() => navigator.clipboard.writeText(p)}
                                    className="bg-slate-700 hover:bg-slate-600 text-xs px-2 py-1 rounded text-white"
                                >
                                    Copy
                                </button>
                            </div>
                            <h3 className="block text-slate-500 mb-2 font-bold uppercase tracking-wider">--- Section {idx + 1} ---</h3>
                            <pre className="whitespace-pre-wrap font-inherit">{p}</pre>
                        </article>
                    ))
                ) : activeTask && (
                    <article className="bg-slate-900 p-3 rounded-md border border-slate-700 text-xs text-slate-300 whitespace-pre-wrap font-mono relative group">
                        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                                onClick={() => navigator.clipboard.writeText(activeTask.prompt as string)}
                                className="bg-slate-700 hover:bg-slate-600 text-xs px-2 py-1 rounded text-white"
                            >
                                Copy
                            </button>
                        </div>
                        <pre className="whitespace-pre-wrap font-inherit">{activeTask.prompt}</pre>
                    </article>
                )}

            </main>
            
            <footer className="flex-none p-4 border-t border-slate-700 bg-slate-900 flex flex-col gap-3">
                <textarea 
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    className="w-full h-32 bg-slate-800 text-white rounded p-2 text-sm border border-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
                    placeholder="Paste response here..."
                />
                <div className="flex gap-2">
                    <button 
                        onClick={handleCancel}
                        className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2 rounded font-semibold transition-colors text-sm"
                    >
                        Cancel Task
                    </button>
                    <button 
                        onClick={handleSubmit}
                        disabled={!input.trim()}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 disabled:text-emerald-500 text-white py-2 rounded font-semibold transition-colors text-sm"
                    >
                        Submit Response
                    </button>
                </div>
            </footer>
        </aside>
    );
}

