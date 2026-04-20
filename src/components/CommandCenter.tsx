import React, { useState, useEffect } from 'react';
import { Calendar, CheckCircle, Target, MessageSquare, Link as LinkIcon, Plus, ExternalLink } from 'lucide-react';

export default function CommandCenter() {
  const [reconciliationMode, setReconciliationMode] = useState<'morning' | 'evening'>('morning');
  const [goals, setGoals] = useState<string[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [activeContext, setActiveContext] = useState<any>(null);

  useEffect(() => {
    const fetchContext = async () => {
      try {
        const res = await fetch('/api/context/current');
        if (res.ok) {
          const data = await res.json();
          if (data.context && data.context.itemId) {
            setActiveContext(data.context);
          }
        }
      } catch (e) {
        console.error("Failed to fetch context", e);
      }
    };
    
    fetchContext();
    const interval = setInterval(() => {
        fetchContext();
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleDecompose = () => {
    if (!chatInput) return;
    setGoals([...goals, `Atomic Task: ${chatInput}`]);
    setChatInput('');
  };

  return (
    <div className="p-6 space-y-6 text-slate-200 h-full overflow-y-auto">
      <header className="flex justify-between items-center border-b border-slate-700 pb-4">
        <h1 className="text-2xl font-bold text-emerald-400">Command Center</h1>
        <div className="flex space-x-2">
          <button onClick={() => setReconciliationMode('morning')} className={`px-4 py-2 rounded text-sm font-medium transition-colors ${reconciliationMode === 'morning' ? 'bg-emerald-600 text-white' : 'bg-slate-800 hover:bg-slate-700'}`}>Morning Briefing</button>
          <button onClick={() => setReconciliationMode('evening')} className={`px-4 py-2 rounded text-sm font-medium transition-colors ${reconciliationMode === 'evening' ? 'bg-indigo-600 text-white' : 'bg-slate-800 hover:bg-slate-700'}`}>Evening Reconciliation</button>
        </div>
      </header>

      {/* Reconciliation Banner */}
      <div className={`p-4 rounded-xl border ${reconciliationMode === 'morning' ? 'bg-emerald-900/20 border-emerald-700/50' : 'bg-indigo-900/20 border-indigo-700/50'}`}>
        <h2 className="text-lg font-semibold mb-2 flex items-center">
          <CheckCircle className="mr-2" size={20} /> 
          {reconciliationMode === 'morning' ? "Morning Briefing: Set Today's Foci" : "Evening Reconciliation: Review & Reschedule"}
        </h2>
        <p className="text-sm text-slate-400">
          {reconciliationMode === 'morning' 
            ? "Review your pending atomic tasks and drag them into your Life Foci slots for today." 
            : "Review completed tasks. Drop unfinished tasks back to the backlog or reschedule them."}
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Foci Canvas */}
        <div className="xl:col-span-2 bg-slate-800/50 p-5 rounded-xl border border-slate-700">
          <h2 className="text-xl font-semibold mb-4 flex items-center"><Calendar className="mr-2 text-emerald-400"/> Foci Canvas</h2>
          <div className="space-y-4">
            {['Deep Work (Focus)', 'Social / Networking', 'Health / Play'].map(foci => (
              <div key={foci} className="p-4 bg-slate-900/80 rounded-lg border border-slate-700 min-h-[120px]"
                   onDragOver={(e) => e.preventDefault()}
                   onDrop={(e) => { e.preventDefault(); console.log('Dropped into', foci); }}>
                <h3 className="text-sm font-bold text-slate-400 mb-3 uppercase tracking-wider">{foci}</h3>
                <div className="text-xs text-slate-600 italic">Drag atomic tasks here...</div>
              </div>
            ))}
          </div>
        </div>

        {/* Goal Decomposer */}
        <div className="bg-slate-800/50 p-5 rounded-xl border border-slate-700 flex flex-col h-[500px]">
          <h2 className="text-xl font-semibold mb-4 flex items-center"><Target className="mr-2 text-emerald-400"/> Goal Decomposer</h2>
          <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-2">
            {goals.length === 0 && (
              <div className="text-sm text-slate-500 text-center mt-10">
                Input a high-level goal below to decompose it into atomic tasks.
              </div>
            )}
            {goals.map((g, i) => (
              <div key={i} draggable className="p-3 bg-slate-700/50 rounded-lg cursor-move text-sm border border-slate-600 hover:border-emerald-400 transition-colors shadow-sm">
                {g}
              </div>
            ))}
          </div>
          <div className="flex mt-auto pt-4 border-t border-slate-700">
            <input 
              type="text" 
              value={chatInput} 
              onChange={e => setChatInput(e.target.value)} 
              onKeyDown={e => e.key === 'Enter' && handleDecompose()}
              placeholder="e.g., Launch new portfolio site..." 
              className="flex-1 bg-slate-900 border border-slate-600 rounded-l-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500 text-sm" 
            />
            <button onClick={handleDecompose} className="bg-emerald-600 px-4 py-2 rounded-r-lg hover:bg-emerald-500 transition-colors">
              <MessageSquare size={18}/>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
