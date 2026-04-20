import React, { useState, useEffect } from 'react';
import { Upload, FileText, User, RefreshCw, Briefcase, MapPin, Send, CheckCircle } from 'lucide-react';

const getApiBaseUrl = () => {
    return window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
        ? 'https://127.0.0.1:3000' 
        : window.location.origin;
};

export default function ApplicationHub({ pendingDrills, setPendingDrills, marketAnalysis, jobDescription }: any) {
  const [step, setStep] = useState(1);
  const [pendingTasks, setPendingTasks] = useState<any[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [jobDescText, setJobDescText] = useState('');
  const [jobUrl, setJobUrl] = useState('');

  useEffect(() => {
    const fetchTasks = async () => {
      setLoadingTasks(true);
      try {
        let token = localStorage.getItem('msa_fallback_token') || localStorage.getItem('nexus_microsoft_token') || localStorage.getItem('msa_microsoft_token');
        if (!token) {
            try {
                if (typeof Office !== 'undefined' && Office.context && Office.context.roamingSettings) {
                    const roamingToken = Office.context.roamingSettings.get('nexus_microsoft_token');
                    if (roamingToken) {
                        token = roamingToken as string;
                    }
                }
            } catch (e) {}
        }
        if (!token) {
          setLoadingTasks(false);
          return;
        }
        const res = await fetch(`${getApiBaseUrl()}/api/tasks/pending`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ accessToken: token })
        });
        if (res.ok) {
          const data = await res.json();
          if (data.status === 'SUCCESS') {
            const jasTasks = data.data.filter((t: any) => t.title.includes('[JAS]'));
            setPendingTasks(jasTasks);
          }
        }
      } catch (e) {
        console.error("Failed to fetch pending tasks", e);
      } finally {
        setLoadingTasks(false);
      }
    };
    fetchTasks();
  }, []);

  const handleSelectTask = (task: any) => {
    setSelectedTask(task);
    const strippedBody = task.body?.content?.replace(/<[^>]*>?/gm, '') || '';
    setJobDescText(strippedBody);
  };

  return (
    <div className="p-6 space-y-6 text-slate-200 h-full overflow-y-auto">
      <header className="border-b border-slate-700 pb-4">
        <h1 className="text-2xl font-bold text-blue-400">Career & Identity Hub</h1>
        <p className="text-sm text-slate-400 mt-1">Manage your professional RAG, generate JAMs, and sync identities.</p>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Memory Ingestion */}
        <div className="bg-slate-800/50 p-5 rounded-xl border border-slate-700">
          <h2 className="text-xl font-semibold mb-4 flex items-center"><Upload className="mr-2 text-blue-400"/> Memory Ingestion Wizard</h2>
          <div className="border-2 border-dashed border-slate-600 rounded-xl p-10 text-center hover:border-blue-400 hover:bg-slate-800 transition-all cursor-pointer group">
            <FileText className="mx-auto mb-3 text-slate-500 group-hover:text-blue-400 transition-colors" size={40} />
            <p className="font-medium">Drag & Drop Documents</p>
            <p className="text-xs text-slate-500 mt-2">Resumes, Cover Letters, Portfolios (PDF, DOCX)</p>
          </div>
        </div>

        {/* Identity Sync */}
        <div className="bg-slate-800/50 p-5 rounded-xl border border-slate-700">
          <h2 className="text-xl font-semibold mb-4 flex items-center"><User className="mr-2 text-blue-400"/> Identity Sync</h2>
          <div className="space-y-3">
            {[
              { name: 'LinkedIn (Source of Truth)', status: 'Synced 2h ago', color: 'text-emerald-400' },
              { name: 'GitHub Profile', status: 'Syncing...', color: 'text-amber-400' },
              { name: 'Stack Exchange', status: 'Pending Auth', color: 'text-slate-400' }
            ].map(platform => (
              <div key={platform.name} className="flex justify-between items-center p-4 bg-slate-900/80 rounded-lg border border-slate-700">
                <div>
                  <div className="font-medium text-sm">{platform.name}</div>
                  <div className={`text-xs mt-1 ${platform.color}`}>{platform.status}</div>
                </div>
                <button className="text-slate-400 hover:text-blue-400 transition-colors p-2 bg-slate-800 rounded-md"><RefreshCw size={16}/></button>
              </div>
            ))}
          </div>
        </div>

        {/* The Gauntlet */}
        <div className="xl:col-span-2 bg-slate-800/50 p-5 rounded-xl border border-slate-700">
          <h2 className="text-xl font-semibold mb-6 flex items-center"><Briefcase className="mr-2 text-blue-400"/> The Gauntlet (JAM Generator)</h2>
          
          {/* Progress Bar */}
          <div className="flex space-x-2 mb-8">
            {[1, 2, 3, 4].map(s => (
              <div key={s} className={`flex-1 h-2 rounded-full transition-colors duration-300 ${step >= s ? 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]' : 'bg-slate-700'}`} />
            ))}
          </div>

          {/* Wizard Content */}
          <div className="p-6 bg-slate-900/80 rounded-lg border border-slate-700 min-h-[250px]">
            {step === 1 && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
                <h3 className="text-lg font-medium text-white mb-4">Step 1: Target Acquisition</h3>
                
                {loadingTasks ? (
                  <div className="text-sm text-slate-400">Loading pending JAS tasks...</div>
                ) : pendingTasks.length > 0 ? (
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-slate-300 mb-2">Pending JAS Tasks</h4>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {pendingTasks.map(task => (
                        <div 
                          key={task.id} 
                          onClick={() => handleSelectTask(task)}
                          className={`p-3 rounded-lg border cursor-pointer transition-colors ${selectedTask?.id === task.id ? 'bg-blue-900/30 border-blue-500' : 'bg-slate-800 border-slate-600 hover:border-blue-400'}`}
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-medium text-sm">{task.title}</span>
                            {selectedTask?.id === task.id && <CheckCircle size={16} className="text-blue-400" />}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-sm text-slate-400 mb-4">No pending JAS tasks found.</div>
                )}

                <input 
                  type="text" 
                  placeholder="Paste Job Description URL or Company Profile..." 
                  className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500" 
                  value={jobUrl}
                  onChange={(e) => setJobUrl(e.target.value)}
                />
                <textarea 
                  placeholder="Or paste raw job description text here..." 
                  className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 h-32 resize-none"
                  value={jobDescText}
                  onChange={(e) => setJobDescText(e.target.value)}
                ></textarea>
              </div>
            )}
            {step === 2 && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
                <h3 className="text-lg font-medium text-white mb-4">Step 2: Market Fit Analysis</h3>
                <div className="p-4 bg-emerald-900/20 border border-emerald-700/50 rounded-lg flex items-start">
                  <MapPin className="text-emerald-400 mr-3 mt-1" size={20} />
                  <div>
                    <h4 className="font-medium text-emerald-400">Strong Match Detected</h4>
                    <p className="text-sm text-slate-300 mt-1">Your RAG indicates an 85% overlap with required skills (React, Node.js, Azure). Missing: GraphQL.</p>
                  </div>
                </div>
              </div>
            )}
            {step === 3 && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
                <h3 className="text-lg font-medium text-white mb-4">Step 3: Select Endpoint</h3>
                <div className="grid grid-cols-3 gap-4">
                  {['Cold Outreach (Email)', 'Recruiter InMail', 'Formal Application'].map(type => (
                    <button key={type} className="p-4 bg-slate-800 border border-slate-600 rounded-lg hover:border-blue-400 hover:bg-slate-700 transition-all text-sm font-medium">
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {step === 4 && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
                <h3 className="text-lg font-medium text-white mb-4">Step 4: Generated JAM</h3>
                <div className="p-4 bg-slate-800 border border-slate-600 rounded-lg h-32 overflow-y-auto text-sm text-slate-300 font-mono">
                  // AI Generated Job Application Material...
                  <br/>Dear Hiring Manager,
                  <br/>...
                </div>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="mt-6 flex justify-between items-center">
            <button disabled={step === 1} onClick={() => setStep(s => s - 1)} className="px-6 py-2 bg-slate-800 text-slate-300 rounded-lg disabled:opacity-50 hover:bg-slate-700 transition-colors font-medium">Back</button>
            {step < 4 ? (
              <button 
                onClick={() => setStep(s => s + 1)} 
                disabled={step === 1 && !jobDescText && !jobUrl}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 transition-colors font-medium shadow-lg shadow-blue-900/20"
              >
                Next Step
              </button>
            ) : (
              <button className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-500 transition-colors font-medium shadow-lg shadow-emerald-900/20 flex items-center">
                <Send size={18} className="mr-2" /> Send to Validation Matrix
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
