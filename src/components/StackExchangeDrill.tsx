import React, { useState, useEffect } from 'react';
import { Play, CheckCircle, RefreshCw, BookOpen, PenTool, CheckSquare, CalendarClock, ListTodo, Target } from 'lucide-react';
import { JobMarketAnalysis } from '../engine/types';
import { AIFeatureMan } from '../services/AIFeatureMan';

interface SkillDrillProps {
  pendingDrills: string[];
  setPendingDrills: React.Dispatch<React.SetStateAction<string[]>>;
  marketAnalysis: JobMarketAnalysis | null;
  jobDescription: string;
}

export default function SkillDrill({ pendingDrills, setPendingDrills, marketAnalysis, jobDescription }: SkillDrillProps) {
  const [skillTag, setSkillTag] = useState('');
  const [isOnResume, setIsOnResume] = useState(true);
  
  const [stage, setStage] = useState<number | null>(null);
  const [tasks, setTasks] = useState<string[]>([]);
  const [isDecomposing, setIsDecomposing] = useState(false);

  const [selectedTask, setSelectedTask] = useState<string | null>(null);
  const [reversePrompt, setReversePrompt] = useState<{ prompt: string, rubric: string[] } | null>(null);
  const [isPrompting, setIsPrompting] = useState(false);

  const [userAnswer, setUserAnswer] = useState('');
  const [critique, setCritique] = useState<{ editedDraft: string, rationale: string } | null>(null);
  const [isCritiquing, setIsCritiquing] = useState(false);

  const [isScheduling, setIsScheduling] = useState(false);
  const [scheduleStatus, setScheduleStatus] = useState<string | null>(null);

  const [strategicPlan, setStrategicPlan] = useState<any[] | null>(null);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);

  // Auto-select first pending drill if input is empty
  useEffect(() => {
    if (!skillTag && pendingDrills && pendingDrills.length > 0) {
      setSkillTag(pendingDrills[0]);
    }
  }, [pendingDrills, skillTag]);

  const handleGenerateStrategicPlan = async () => {
    if (!jobDescription || !marketAnalysis) {
      alert("Please run the Market Forensics analysis in the Refinery tab first.");
      return;
    }
    setIsGeneratingPlan(true);
    setStrategicPlan(null);
    try {
      const data = await AIFeatureMan.getInstance().generateDrillPlan(jobDescription, marketAnalysis);
      if (data.status === 'SUCCESS') {
        setStrategicPlan(data.plan);
        // Automatically set the first skill from the plan
        if (data.plan && data.plan.length > 0) {
          setSkillTag(data.plan[0].skill);
          setStage(data.plan[0].stage);
          setTasks(data.plan[0].tasks);
        }
      } else {
        alert("Failed to generate strategic plan: " + data.error);
      }
    } catch (e: any) {
      console.error(e);
      alert("Error generating strategic plan: " + e.message);
    }
    setIsGeneratingPlan(false);
  };

  const handleDecompose = async () => {
    if (!skillTag) return;
    setIsDecomposing(true);
    setStage(null);
    setTasks([]);
    setReversePrompt(null);
    setCritique(null);
    try {
      const data = await AIFeatureMan.getInstance().decomposeSkill(skillTag, isOnResume);
      if (data.status === 'SUCCESS') {
        setStage(data.stage);
        setTasks(data.tasks);
        // Remove from pending if it was there
        setPendingDrills(prev => prev.filter(p => p !== skillTag));
      }
    } catch (e) {
      console.error(e);
    }
    setIsDecomposing(false);
  };

  const handleGeneratePrompt = async (task: string) => {
    setSelectedTask(task);
    setIsPrompting(true);
    setReversePrompt(null);
    setCritique(null);
    setUserAnswer('');
    try {
      const data = await AIFeatureMan.getInstance().generateReversePrompt(task);
      if (data.status === 'SUCCESS') {
        setReversePrompt({ prompt: data.prompt, rubric: data.rubric });
      }
    } catch (e) {
      console.error(e);
    }
    setIsPrompting(false);
  };

  const handleCritique = async () => {
    if (!userAnswer || !reversePrompt) return;
    setIsCritiquing(true);
    try {
      const data = await AIFeatureMan.getInstance().critiqueAnswer(selectedTask || '', userAnswer);
      if (data.status === 'SUCCESS') {
        setCritique({ editedDraft: data.editedDraft, rationale: data.rationale });
      }
    } catch (e) {
      console.error(e);
    }
    setIsCritiquing(false);
  };

  const handleScheduleDrill = async () => {
    if (!selectedTask || !reversePrompt) return;
    setIsScheduling(true);
    setScheduleStatus(null);
    
    try {
      // Get Office token
      const accessToken = await new Promise<string>((resolve, reject) => {
        if (typeof Office === 'undefined' || !Office.context) {
          reject(new Error("Office Context not available"));
          return;
        }
        
        const context = Office.context as any;
        if (!context.auth) {
          reject(new Error("Office.context.auth is not available in this environment."));
          return;
        }

        context.auth.getAccessTokenAsync((result: any) => {
          if (result.status === "succeeded") {
            resolve(result.value);
          } else {
            reject(new Error(result.error.message));
          }
        });
      });

      const bodyContent = `
        <h3>Skill Drill: ${skillTag}</h3>
        <p><strong>Stage:</strong> ${stage}</p>
        <p><strong>Task:</strong> ${selectedTask}</p>
        <hr />
        <p><strong>Prompt:</strong> ${reversePrompt.prompt}</p>
        <p><strong>Rubric:</strong></p>
        <ul>${reversePrompt.rubric.map(r => `<li>${r}</li>`).join('')}</ul>
      `;

      const result = await AIFeatureMan.getInstance().scheduleDrillTask(
        accessToken,
        `Drill: ${skillTag} - ${selectedTask.substring(0, 50)}...`,
        bodyContent,
        stage || 0,
        skillTag
      );

      if (result.status === 'SUCCESS') {
        setScheduleStatus(`Successfully scheduled to Tasklist. [ID: ${result.data.id.substring(0, 8)}...]`);
      } else {
        setScheduleStatus(`Error: ${result.error}`);
      }
    } catch (e: any) {
      console.error(e);
      setScheduleStatus(`Failed to schedule: ${e.message}. (Are you in the Outlook Add-in?)`);
    }
    setIsScheduling(false);
  };

  return (
    <div className="h-full overflow-y-auto p-6 bg-slate-900 text-slate-200">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Play className="text-purple-400" />
              Active Skill Drill
            </h1>
            <p className="text-slate-400 mt-2 text-sm">
              Execute a targeted drill based on the 5-Stage RAG loop. Drills can be triggered manually or automatically by the Job Application Spin process.
            </p>
          </div>
          <button
            onClick={handleGenerateStrategicPlan}
            disabled={isGeneratingPlan || !jobDescription || !marketAnalysis}
            className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
          >
            {isGeneratingPlan ? <RefreshCw size={16} className="animate-spin" /> : <Target size={16} />}
            Generate Strategic Plan
          </button>
        </div>

        {/* Strategic Plan View */}
        {strategicPlan && (
          <div className="bg-purple-900/20 border border-purple-500/30 rounded-xl p-5 animate-in fade-in">
            <h2 className="text-lg font-semibold text-purple-300 mb-4 flex items-center gap-2">
              <Target size={18} />
              Strategic Drill Plan
            </h2>
            <p className="text-sm text-purple-200/70 mb-4">
              Based on your job description and resume gaps, here is a prioritized sequence of skills to drill.
            </p>
            <div className="space-y-3">
              {strategicPlan.map((planItem, idx) => (
                <div 
                  key={idx} 
                  onClick={() => {
                    setSkillTag(planItem.skill);
                    setStage(planItem.stage);
                    setTasks(planItem.tasks);
                    setSelectedTask(null);
                    setReversePrompt(null);
                    setCritique(null);
                  }}
                  className={`p-4 rounded-lg border cursor-pointer transition-all ${
                    skillTag === planItem.skill 
                    ? 'bg-purple-600/20 border-purple-500 text-purple-200' 
                    : 'bg-slate-900/50 border-slate-700/50 text-slate-300 hover:border-slate-600 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-base">{planItem.skill}</span>
                      {planItem.isGap && <span className="px-2 py-0.5 bg-red-900/50 text-red-400 text-[10px] font-bold uppercase rounded border border-red-800/50">Gap</span>}
                    </div>
                    <div className="text-xs font-mono text-slate-400">Stage {planItem.stage}</div>
                  </div>
                  <p className="text-xs text-slate-400 mb-3">{planItem.reason}</p>
                  <div className="flex gap-2 text-[10px] uppercase font-bold text-slate-500">
                    <span>Importance: {planItem.importance}/10</span>
                    <span>•</span>
                    <span>{planItem.tasks?.length || 0} Tasks</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pending Drills Queue */}
        {pendingDrills && pendingDrills.length > 0 && (
          <div className="bg-indigo-900/20 border border-indigo-500/30 rounded-xl p-4 animate-in fade-in">
            <h3 className="text-sm font-bold text-indigo-300 flex items-center gap-2 mb-3">
              <ListTodo size={16} /> Pending Drills from Refinery
            </h3>
            <div className="flex flex-wrap gap-2">
              {pendingDrills.map((drill, idx) => (
                <button
                  key={idx}
                  onClick={() => setSkillTag(drill)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    skillTag === drill 
                    ? 'bg-indigo-600 text-white' 
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
                  }`}
                >
                  {drill}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Drill Setup */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            1. Target Skill & Stage Assessment
          </h2>
          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex-1 w-full">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Target Skill</label>
              <input 
                type="text" 
                placeholder="e.g., Python Pandas, React Hooks, SQL Optimization" 
                value={skillTag}
                onChange={e => setSkillTag(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:ring-2 focus:ring-purple-500 outline-none"
              />
            </div>
            <div className="flex items-center gap-2 pb-2">
              <input 
                type="checkbox" 
                id="on-resume"
                checked={isOnResume}
                onChange={e => setIsOnResume(e.target.checked)}
                className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-purple-600 focus:ring-purple-500 focus:ring-offset-slate-900"
              />
              <label htmlFor="on-resume" className="text-sm text-slate-300 select-none">Currently on Résumé?</label>
            </div>
            <button 
              onClick={handleDecompose}
              disabled={isDecomposing || !skillTag}
              className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
            >
              {isDecomposing ? <RefreshCw size={16} className="animate-spin" /> : <Play size={16} />}
              Assess Stage & Decompose
            </button>
          </div>
        </div>

        {/* Stage & Tasks */}
        {stage !== null && (
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-indigo-500/20 border border-indigo-500/50 flex items-center justify-center text-indigo-400 font-black text-lg">
                {stage}
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Stage {stage} Drill</h3>
                <p className="text-xs text-slate-400">
                  {stage === 1 && "Reinforce: Skill on résumé with demonstrable proof."}
                  {stage === 2 && "Generate Artifact: Skill on résumé without demonstrable proof."}
                  {stage === 3 && "Surface Hidden Competence: Skill not on résumé but is demonstrable."}
                  {stage === 4 && "Build Foundation: Skill not on résumé and not demonstrable."}
                  {stage === 5 && "Expand Domain: Skill outside your domain."}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Targeted Open Questions & Tasks</label>
              {tasks.map((taskItem, idx) => {
                // Ensure task is a string
                const task = typeof taskItem === 'string' ? taskItem : (taskItem as any)?.task || (taskItem as any)?.question || (taskItem as any)?.title || JSON.stringify(taskItem);
                
                // Simple regex to find URLs and make them clickable
                const urlRegex = /(https?:\/\/[^\s]+)/g;
                const parts = task.split(urlRegex);
                
                return (
                  <div 
                    key={idx} 
                    onClick={() => handleGeneratePrompt(task)}
                    className={`p-3 rounded-lg border cursor-pointer transition-all ${
                      selectedTask === task 
                      ? 'bg-indigo-600/20 border-indigo-500 text-indigo-200' 
                      : 'bg-slate-900/50 border-slate-700/50 text-slate-300 hover:border-slate-600 hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <CheckSquare size={16} className={`mt-0.5 shrink-0 ${selectedTask === task ? 'text-indigo-400' : 'text-slate-500'}`} />
                      <span className="text-sm">
                        {parts.map((part: string, i: number) => 
                          part.match(urlRegex) ? (
                            <a 
                              key={i} 
                              href={part} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-blue-400 hover:underline"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {part}
                            </a>
                          ) : (
                            <span key={i}>{part}</span>
                          )
                        )}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Reverse Prompt & Answer */}
        {isPrompting && (
          <div className="flex items-center gap-2 text-indigo-400 text-sm p-4">
            <RefreshCw size={16} className="animate-spin" /> Generating targeted prompt...
          </div>
        )}

        {reversePrompt && (
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <BookOpen size={18} className="text-blue-400" />
                2. The Challenge
              </h2>
              <button 
                onClick={handleScheduleDrill}
                disabled={isScheduling}
                className="bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-2"
              >
                {isScheduling ? <RefreshCw size={14} className="animate-spin" /> : <CalendarClock size={14} />}
                Schedule to Tasklist
              </button>
            </div>
            
            {scheduleStatus && (
              <div className="mb-4 text-xs text-emerald-300 bg-emerald-900/20 border border-emerald-500/30 p-2 rounded-lg">
                {scheduleStatus}
              </div>
            )}

            <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4 mb-4">
              <p className="text-blue-100 text-sm leading-relaxed">{reversePrompt.prompt}</p>
            </div>

            <div className="mb-4">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Grading Rubric</label>
              <ul className="list-disc list-inside text-xs text-slate-400 space-y-1">
                {reversePrompt.rubric.map((r, i) => <li key={i}>{r}</li>)}
              </ul>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Your Answer</label>
              <textarea 
                value={userAnswer}
                onChange={e => setUserAnswer(e.target.value)}
                placeholder="Explain or solve the task here..."
                className="w-full h-32 bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-white focus:ring-2 focus:ring-blue-500 outline-none resize-none font-mono"
              />
              <div className="flex justify-end">
                <button 
                  onClick={handleCritique}
                  disabled={isCritiquing || !userAnswer}
                  className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                >
                  {isCritiquing ? <RefreshCw size={16} className="animate-spin" /> : <PenTool size={16} />}
                  Submit for Critique
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Critique Result */}
        {critique && (
          <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5 animate-in fade-in slide-in-from-bottom-4">
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <CheckCircle size={18} className="text-emerald-400" />
              3. Review & Final Draft
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Editor's Rationale</label>
                <p className="text-sm text-emerald-300 bg-emerald-900/20 border border-emerald-500/30 p-3 rounded-lg">
                  {critique.rationale}
                </p>
              </div>
              
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Polished Artifact</label>
                <div className="bg-slate-900 border border-slate-700 p-4 rounded-lg">
                  <p className="text-sm text-slate-200 whitespace-pre-wrap font-mono">
                    {critique.editedDraft}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
