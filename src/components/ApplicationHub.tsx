import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, User, RefreshCw, Briefcase, MapPin, Send, CheckCircle, Loader2 } from 'lucide-react';
import Distributor from '../services/Distributor';
import { AIFeatureMan } from '../services/AIFeatureMan';

const getApiBaseUrl = () => {
    return window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
        ? 'https://127.0.0.1:3000' 
        : window.location.origin;
};

export default function ApplicationHub({ pendingDrills, setPendingDrills, marketAnalysis, jobDescription, onJAMGenerated }: any) {
  const navigate = useNavigate();
  const [step, setStep] = useState(() => Number(localStorage.getItem('apphub_step')) || 1);
  const [pendingTasks, setPendingTasks] = useState<any[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [jobDescText, setJobDescText] = useState(() => localStorage.getItem('apphub_jobDescText') || jobDescription || '');
  const [jobUrl, setJobUrl] = useState(() => localStorage.getItem('apphub_jobUrl') || '');

  // Drag and Drop Ingestion State
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [uploadedProfileText, setUploadedProfileText] = useState(() => localStorage.getItem('apphub_uploadedProfileText') || '');

  // Analysis / Generation State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [marketFitReport, setMarketFitReport] = useState(() => localStorage.getItem('apphub_marketFitReport') || '');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedJAM, setGeneratedJAM] = useState(() => localStorage.getItem('apphub_generatedJAM') || '');

  useEffect(() => { localStorage.setItem('apphub_step', String(step)); }, [step]);
  useEffect(() => { localStorage.setItem('apphub_jobDescText', jobDescText); }, [jobDescText]);
  useEffect(() => { localStorage.setItem('apphub_jobUrl', jobUrl); }, [jobUrl]);
  useEffect(() => { localStorage.setItem('apphub_uploadedProfileText', uploadedProfileText); }, [uploadedProfileText]);
  useEffect(() => { localStorage.setItem('apphub_marketFitReport', marketFitReport); }, [marketFitReport]);
  useEffect(() => { localStorage.setItem('apphub_generatedJAM', generatedJAM); }, [generatedJAM]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await uploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      await uploadFile(e.target.files[0]);
    }
  };

  const uploadFile = async (file: File) => {
    setUploadStatus('uploading');
    try {
      const formData = new FormData();
      formData.append('file', file); // changed back to 'file' to fix MulterError
      
      const response = await fetch(`${getApiBaseUrl()}/api/ingest/file`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('msa_fallback_token') || 'local'}`
        },
        body: formData
      });
      
      if (!response.ok) throw new Error('Ingestion failed');
      
      // Attempt to immediately index it into the vector store
      const data = await response.json();
      if (data.status === 'SUCCESS' && data.chunks) {
         // Chunks would be dispatched to Distributor here for RAG
         // We also capture the raw text to specifically target this document in the prompt
         const fullText = data.chunks.map((c: any) => c.text).join('\n');
         setUploadedProfileText(fullText);
      }
      setUploadStatus('success');
      setTimeout(() => setUploadStatus('idle'), 3000);
    } catch (e) {
      setUploadStatus('error');
      setTimeout(() => setUploadStatus('idle'), 3000);
    }
  };

  const [isSentToMatrix, setIsSentToMatrix] = useState(false);

  const handleAnalyzeMarketFit = async () => {
    setIsAnalyzing(true);
    setStep(2);
    try {
        const ai = AIFeatureMan.getInstance();
        const prompt = `
        ROLE: Expert Career Strategist & Assessor.
        TASK: Compare the user's profile against the following Job Description to determine market fit.
        
        JOB DESCRIPTION / TARGET:
        ${jobDescText} ${jobUrl ? `(URL: ${jobUrl})` : ''}
        
        SOURCE PROFILE (Use this explicitly if provided, otherwise rely on your RAG memory context):
        ${uploadedProfileText ? uploadedProfileText : '[No specific profile uploaded. Use RAG history.]'}
        
        INSTRUCTION:
        Evaluate the user's profile context against this description.
        Output a concise analysis mentioning overlap percentages, strong matches, and missing critical skills.
        Keep it under 3 sentences for a dashboard alert.
        `;
        
        const response = await ai.callDistributor('GAUNTLET_DRAFTING', prompt, null);
        let text = "";
        if (typeof response === 'string') text = response;
        else if (response.analysis) text = response.analysis;
        else if (response.marketFit) text = response.marketFit;
        else text = JSON.stringify(response);
        
        setMarketFitReport(text);
    } catch (e) {
        setMarketFitReport("Failed to generate market fit report. Error occurred.");
    } finally {
        setIsAnalyzing(false);
    }
  };

  const handleGenerateJAM = async (type: string) => {
      setStep(4);
      setIsGenerating(true);
      try {
          const ai = AIFeatureMan.getInstance();
          const isRefinement = type === 'Refine Profile (Proposed Changes)';
          
          const prompt = isRefinement ? `
          ROLE: Precision Resume Architect & Career Strategist.
          TASK: Analyze the user's Source Profile against the Target Job Description and identify EXACT proposed changes to create the "Crystal Profile".
          
          JOB DESCRIPTION / TARGET:
          ${jobDescText}
          
          SOURCE PROFILE:
          ${uploadedProfileText ? uploadedProfileText : '[No specific profile. Use RAG history.]'}
          
          INSTRUCTION:
          Do NOT write a full new document. Instead, output a structured "Delta List":
          1. SPECIFIC ADDITIONS: What skills or experience keywords should be added to the profile to survive the ATS Gatekeeper?
          2. SEMANTIC SHIFTS: Which existing bullet points should be reworded to better align with the Target vocabulary?
          3. DELETIONS/DILUTION: What content is distracting or irrelevant to this specific role?
          
          Format the output as a clear "Action Plan" for the Validation Matrix.
          ` : `
          ROLE: Executive Career Copywriter.
          TASK: Create a ${type} based on the user's Source Profile and the following target Job Description.
          
          JOB PREFERENCES / TARGET:
          ${jobDescText}
          
          SOURCE PROFILE (Use this explicitly if provided, otherwise rely on your RAG memory context):
          ${uploadedProfileText ? uploadedProfileText : '[No specific profile uploaded. Use RAG history.]'}
          
          INSTRUCTION:
          Write exactly what the user should copy and paste to apply to the target. Focus specifically on mapping the Source Profile to the Target gaps.
          `;
          
          const response = await ai.callDistributor(isRefinement ? 'GAUNTLET_DRAFTING' : 'DEEP_REASONING', prompt, null);
          let text = typeof response === 'string' ? response : JSON.stringify(response, null, 2);
          setGeneratedJAM(text);
          if (onJAMGenerated) onJAMGenerated(text);
      } catch (e) {
          setGeneratedJAM("Failed to generate material.");
      } finally {
          setIsGenerating(false);
      }
  };

  const navigateToMatrix = () => {
    setIsSentToMatrix(true);
    setTimeout(() => {
        navigate('/validation-matrix');
    }, 800);
  };

  const handleClearTokens = () => {
    const keys = ['msa_fallback_token', 'nexus_microsoft_token', 'msa_microsoft_token'];
    keys.forEach(k => localStorage.removeItem(k));
    localStorage.setItem('force_dialog_auth', 'true');
    setPendingTasks([]);
    alert("Token cache cleared. Next authorization attempt will use Dialog fallback.");
  };

  useEffect(() => {
    const fetchTasks = async () => {
      setLoadingTasks(true);
      try {
        let token = localStorage.getItem('msa_fallback_token');
        if (!token) {
            const legacyToken = localStorage.getItem('nexus_microsoft_token') || localStorage.getItem('msa_microsoft_token');
            if (legacyToken && !legacyToken.startsWith('Ew')) {
                token = legacyToken;
            } else if (legacyToken && legacyToken.startsWith('Ew')) {
                localStorage.removeItem('nexus_microsoft_token');
                localStorage.removeItem('msa_microsoft_token');
            }
        }
        if (!token) {
            try {
                if (typeof Office !== 'undefined' && Office.context && Office.context.roamingSettings) {
                    const roamingToken = Office.context.roamingSettings.get('nexus_microsoft_token');
                    if (roamingToken && typeof roamingToken === 'string' && !roamingToken.startsWith('Ew')) {
                        token = roamingToken;
                    } else if (roamingToken && typeof roamingToken === 'string' && roamingToken.startsWith('Ew')) {
                        Office.context.roamingSettings.remove('nexus_microsoft_token');
                        Office.context.roamingSettings.saveAsync();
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
        } else if (res.status === 400 || res.status === 401) {
            // Token likely malformed or expired
            console.warn("[ApplicationHub] Token rejection. Clearing cache and forcing dialog auth.");
            localStorage.removeItem('msa_fallback_token');
            localStorage.removeItem('nexus_microsoft_token');
            localStorage.removeItem('msa_microsoft_token');
            localStorage.setItem('force_dialog_auth', 'true');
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
      <header className="border-b border-slate-700 pb-4 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-blue-400">Career & Identity Hub</h1>
          <p className="text-sm text-slate-400 mt-1">Manage your professional RAG, generate JAMs, and sync identities.</p>
        </div>
        <button 
          onClick={handleClearTokens}
          className="text-slate-600 hover:text-red-400 text-[10px] font-mono border border-slate-800 px-2 py-1 rounded hover:border-red-900/30 transition-colors"
        >
          [RESET AUTH]
        </button>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Memory Ingestion */}
        <div className="bg-slate-800/50 p-5 rounded-xl border border-slate-700">
          <h2 className="text-xl font-semibold mb-4 flex items-center"><Upload className="mr-2 text-blue-400"/> Memory Ingestion Wizard</h2>
          <div 
            className={`border-2 border-dashed ${isDragging ? 'border-emerald-400 bg-emerald-900/20' : 'border-slate-600 hover:border-blue-400 hover:bg-slate-800'} rounded-xl p-10 text-center transition-all cursor-pointer group`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".pdf,.docx,.txt,.md" 
              onChange={handleFileSelect} 
            />
            <FileText className={`mx-auto mb-3 transition-colors ${isDragging ? 'text-emerald-400' : 'text-slate-500 group-hover:text-blue-400'}`} size={40} />
            <p className="font-medium">{uploadStatus === 'uploading' ? 'Parsing & Embedding...' : uploadStatus === 'success' ? 'Document Ingested Successfully' : 'Drag & Drop Documents'}</p>
            <p className="text-xs text-slate-500 mt-2">Resumes, Cover Letters, Portfolios (PDF, DOCX, TXT)</p>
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
                {isAnalyzing ? (
                    <div className="flex flex-col items-center justify-center py-10 space-y-4 text-slate-400">
                        <Loader2 className="animate-spin text-blue-400" size={32} />
                        <p>Analyzing RAG history against job requirements...</p>
                    </div>
                ) : (
                    <div className="p-4 bg-emerald-900/20 border border-emerald-700/50 rounded-lg flex items-start">
                      <MapPin className="text-emerald-400 mr-3 mt-1" size={20} />
                      <div>
                        <h4 className="font-medium text-emerald-400">Analysis Complete</h4>
                        <p className="text-sm text-slate-300 mt-1 whitespace-pre-wrap">{marketFitReport || 'Ready.'}</p>
                      </div>
                    </div>
                )}
              </div>
            )}
            {step === 3 && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
                <h3 className="text-lg font-medium text-white mb-4">Step 3: Select Endpoint</h3>
                <div className="grid grid-cols-2 gap-4">
                  {['Refine Profile (Proposed Changes)', 'Cold Outreach (Email)', 'Recruiter InMail', 'Formal Application'].map(type => (
                    <button 
                        key={type} 
                        onClick={() => handleGenerateJAM(type)}
                        className={`p-4 bg-slate-800 border border-slate-600 rounded-lg h-24 hover:border-blue-400 hover:bg-slate-700 transition-all text-sm font-medium flex items-center justify-center text-center ${type === 'Refine Profile (Proposed Changes)' ? 'border-blue-500/50 bg-blue-900/10' : ''}`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {step === 4 && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
                <h3 className="text-lg font-medium text-white mb-4">Step 4: Generated JAM</h3>
                {isGenerating ? (
                    <div className="flex flex-col items-center justify-center py-10 space-y-4 text-slate-400">
                        <Loader2 className="animate-spin text-blue-400" size={32} />
                        <p>Drafting career copy based on market fit...</p>
                    </div>
                ) : (
                    <div className="p-4 bg-slate-800 border border-slate-600 rounded-lg min-h-32 max-h-96 overflow-y-auto text-sm text-slate-300 font-mono whitespace-pre-wrap">
                      {generatedJAM || '// Generated content will appear here.'}
                    </div>
                )}
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="mt-6 flex justify-between items-center">
            <button disabled={step === 1 || isAnalyzing || isGenerating} onClick={() => setStep(s => s - 1)} className="px-6 py-2 bg-slate-800 text-slate-300 rounded-lg disabled:opacity-50 hover:bg-slate-700 transition-colors font-medium">Back</button>
            {step === 1 && (
              <button 
                onClick={handleAnalyzeMarketFit} 
                disabled={!jobDescText && !jobUrl}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 transition-colors font-medium shadow-lg shadow-blue-900/20"
              >
                Analyze Fit
              </button>
            )}
            {step === 2 && (
              <button 
                onClick={() => setStep(3)} 
                disabled={isAnalyzing || !marketFitReport}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 transition-colors font-medium shadow-lg shadow-blue-900/20"
              >
                Select Material Type
              </button>
            )}
            {step === 4 && (
              <button 
                onClick={navigateToMatrix}
                className={`px-6 py-2 rounded-lg transition-all font-medium shadow-lg flex items-center ${isSentToMatrix ? 'bg-emerald-500 text-white' : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-emerald-900/20'}`}
              >
                {isSentToMatrix ? <CheckCircle size={18} className="mr-2" /> : <Send size={18} className="mr-2" />}
                {isSentToMatrix ? 'Transferred!' : 'Send to Validation Matrix'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
