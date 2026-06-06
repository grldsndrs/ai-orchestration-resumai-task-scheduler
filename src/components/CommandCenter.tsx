import React, { useState, useEffect, useRef } from 'react';
import { Calendar, CheckCircle, Target, MessageSquare, Link as LinkIcon, Plus, ExternalLink, Play } from 'lucide-react';
import { RoutingService } from '../services/RoutingService';
import { SchedulerService } from '../services/SchedulerService';
import { MsaGraphClient } from '../engine/core';

export default function CommandCenter() {
  const [reconciliationMode, setReconciliationMode] = useState<'morning' | 'evening'>('morning');
  const [goals, setGoals] = useState<string[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [activeContext, setActiveContext] = useState<any>(null);
  const [isDecomposing, setIsDecomposing] = useState(false);
  const [isScheduling, setIsScheduling] = useState(false);
  const [nexusTasks, setNexusTasks] = useState<any[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const fetchNexusTasks = async () => {
      try {
          const tasks = await RoutingService.getPendingTasks();
          setNexusTasks(tasks.filter(t => t.subject.startsWith('[NEXUS]')));
      } catch (e) {
          console.error("Failed to fetch Nexus tasks", e);
      }
  };

  const handleRunScheduler = async () => {
    setIsScheduling(true);
    try {
        const graphClient = new MsaGraphClient();
        const token = localStorage.getItem('nexus_microsoft_token');
        if (token) {
            graphClient.setFallbackToken(token);
        }
        const scheduler = new SchedulerService(graphClient);
        await scheduler.processQueue((msg) => console.log(msg), { useAI: true });
        await fetchNexusTasks();
    } catch (e) {
        console.error("Scheduler Error:", e);
    } finally {
        setIsScheduling(false);
    }
  };

  useEffect(() => {
    fetchNexusTasks();
    const interval = setInterval(fetchNexusTasks, 30000); // Polling every 30s
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  }, [chatInput]);

  useEffect(() => {
    const fetchContext = async () => {
      try {
        const res = await fetch('/api/context/current');
        if (res.ok) {
          const data = await res.json();
          if (data.context) {
            setActiveContext(data.context);
          } else {
            setActiveContext(null);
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

  const handleDecompose = async () => {
    if (!chatInput || isDecomposing) return;
    
    setIsDecomposing(true);
    let originalGoal = chatInput;
    let finalHierarchy: any = null;
    let isAdoSuccess = false;

    try {
      // 1. Perform AI Decomposition via RoutingService
      // This returns { epic: {}, features: [], stories: [], tasks: [] } from AdoService
      const result = await RoutingService.decomposeGoalToAdo(chatInput);
      finalHierarchy = result;
      isAdoSuccess = true;
      
      if (result) {
        // Flatten for display in the local goal list
        const displayList: string[] = [];
        if (result.epic) displayList.push(`EPIC: ${result.epic.fields?.['System.Title'] || 'Untitled'}`);
        if (result.features) result.features.forEach((f: any) => displayList.push(`FEATURE: ${f.fields?.['System.Title'] || 'Untitled'}`));
        if (result.stories) result.stories.forEach((s: any) => displayList.push(`STORY: ${s.fields?.['System.Title'] || 'Untitled'}`));
        if (result.tasks) result.tasks.forEach((t: any) => displayList.push(`TASK: ${t.fields?.['System.Title'] || 'Untitled'}`));
        
        setGoals(prev => [...prev, ...displayList]);
      }
    } catch (e: any) {
      console.error("Decomposition failed:", e);
      if (e.rawHierarchy) {
        finalHierarchy = e.rawHierarchy;
      }
      
      // If it failed due to missing ADO config, we should still show something
      if (e.message && e.message.includes("not configured")) {
        setGoals(prev => [...prev, "ADO not configured. Living Document created with AI proposal only."]);
      } else {
        setGoals(prev => [...prev, `Error: ${e.message || 'Decomposition failed'}`]);
      }
    }

    // 2. If we have an active email context and ANY hierarchy (ADO or Raw), create a Living Document
    if (finalHierarchy && activeContext && activeContext.itemId) {
      try {
        let emailBody = "";
        try {
          emailBody = await RoutingService.getCurrentEmailBody();
        } catch (bodyErr) {
          console.warn("Could not fetch email body for decomp context:", bodyErr);
        }

        const epicTitle = isAdoSuccess ? finalHierarchy.epic?.fields?.['System.Title'] : finalHierarchy.epic?.title;
        const epicId = isAdoSuccess ? finalHierarchy.epic?.id : '(Pending)';
        
        const featuresHtml = (finalHierarchy.features || []).map((f: any) => 
            `<li>[${isAdoSuccess ? f.id : 'Pending'}] ${isAdoSuccess ? f.fields?.['System.Title'] : f.title} ${!isAdoSuccess && f.description ? '- ' + f.description : ''}</li>`
        ).join('');
        
        // For raw hierarchy, stories/tasks are nested inside features/stories. 
        // For ADO hierarchy, RoutingService flattens them into result.tasks.
        // We'll do a simple fallback map:
        let tasksHtml = '';
        if (isAdoSuccess) {
             tasksHtml = (finalHierarchy.tasks || []).map((t: any) => `<li>[${t.id}] ${t.fields?.['System.Title']}</li>`).join('');
        } else {
             const allTasks: any[] = [];
             (finalHierarchy.features || []).forEach((f: any) => {
                 (f.stories || []).forEach((s: any) => {
                     (s.tasks || []).forEach((t: any) => allTasks.push(t));
                 });
             });
             tasksHtml = allTasks.map(t => `<li>[Pending] ${t.title} - ${t.description || ''}</li>`).join('');
        }

        const bodyHtml = `
          <h2>Goal Decomposition ${isAdoSuccess ? '(ADO Hierarchy)' : '(AI Draft)'}</h2>
          <p><strong>Original Goal:</strong> ${originalGoal}</p>
          <p><strong>Linked Email Subject:</strong> ${activeContext.subject}</p>
          <hr/>
          <h3>Epic</h3>
          <p>${epicTitle || 'N/A'} - ${epicId || ''}</p>
          ${!isAdoSuccess && finalHierarchy.epic?.description ? `<p>${finalHierarchy.epic.description}</p>` : ''}
          
          <h3>Features</h3>
          <ul>${featuresHtml}</ul>

          <h3>Actionable Tasks</h3>
          <ul>${tasksHtml}</ul>

          ${emailBody ? `<hr/><h3>Source Email Context</h3><div style="font-size: 0.9em; color: #666;">${emailBody}</div>` : ''}
        `;

        // Get token for background creation
        const { getAccessToken } = await import('../commands/commands');
        const token = await getAccessToken();

        if (token) {
          await fetch('/api/tasks/delegate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              accessToken: token,
              persona: 'Clerk', // Clerk persona for organization
              subject: `[DECOMP] ${activeContext.subject}`,
              body: bodyHtml
            })
          });
          console.log("Living Document created for goal decomposition.");
        }
      } catch (docErr) {
        console.error("Failed to create Living Document:", docErr);
      }
    }

    setChatInput('');
    setIsDecomposing(false);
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
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold flex items-center"><Calendar className="mr-2 text-emerald-400"/> Foci Canvas</h2>
            <button
              onClick={handleRunScheduler}
              disabled={isScheduling || nexusTasks.length === 0}
              className="px-3 py-1.5 bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 border border-emerald-500/30 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {isScheduling ? <Plus className="animate-spin" size={16} /> : <Play size={16} />}
              Auto-Schedule
            </button>
          </div>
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
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold flex items-center"><Target className="mr-2 text-emerald-400"/> Goal Decomposer</h2>
            {activeContext && (
               <div className="px-2 py-0.5 bg-emerald-900/40 border border-emerald-500/50 rounded text-[10px] text-emerald-400 flex items-center gap-1" title={activeContext.subject}>
                 <LinkIcon size={10} />
                 <span className="truncate max-w-[80px]">Email Synced</span>
               </div>
            )}
          </div>
          <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-2">
            {(goals.length === 0 && nexusTasks.length === 0) && (
              <div className="text-sm text-slate-500 text-center mt-10">
                Input a high-level goal below to decompose it into atomic tasks.
              </div>
            )}
            {/* Real Promoted Tasks */}
            {nexusTasks.map((task) => (
              <div key={task.id} draggable className="p-3 bg-emerald-900/20 rounded-lg cursor-move text-sm border border-emerald-500/50 hover:border-emerald-400 transition-colors shadow-sm group">
                <div className="flex justify-between items-start">
                  <span className="font-medium">{task.subject.replace('[NEXUS] ', '')}</span>
                  <ExternalLink size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="text-[10px] text-slate-400 mt-1 truncate">{task.body.replace(/<[^>]*>/g, '').substring(0, 60)}...</div>
              </div>
            ))}
            {/* Optimistic UI Goals */}
            {goals.map((g, i) => (
              <div key={`optimistic-${i}`} draggable className="p-3 bg-slate-700/50 rounded-lg cursor-move text-sm border border-slate-600 hover:border-emerald-400 transition-colors shadow-sm italic text-slate-300">
                {g}
              </div>
            ))}
          </div>
          <div className="flex flex-col mt-auto pt-4 border-t border-slate-700 gap-2">
            <textarea 
              ref={textareaRef}
              value={chatInput} 
              onChange={e => setChatInput(e.target.value)} 
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleDecompose();
                }
              }}
              placeholder={activeContext ? "Goal based on current email..." : "e.g., Launch new portfolio site..."}
              disabled={isDecomposing}
              rows={1}
              className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500 text-sm disabled:opacity-50 resize-none overflow-y-auto min-h-[40px] max-h-[150px]" 
            />
            <button 
              onClick={handleDecompose} 
              disabled={isDecomposing || !chatInput.trim()}
              className="w-full bg-emerald-600 px-4 py-2 rounded-lg hover:bg-emerald-500 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 font-medium"
            >
              {isDecomposing ? (
                <>
                  <Plus className="animate-spin" size={18}/>
                  <span>Decomposing...</span>
                </>
              ) : (
                <>
                  <MessageSquare size={18}/>
                  <span>Decompose Goal</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
