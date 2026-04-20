import React, { useState, useEffect } from 'react';
import { Link as LinkIcon, Plus, ExternalLink, CheckCircle, RefreshCw } from 'lucide-react';
import { SurveySession, SurveyUrlType } from '../engine/types';

export default function SurveyAssistantWidget({ onLaunchSurveyWorkspace }: { onLaunchSurveyWorkspace?: () => void }) {
  const [surveyUrl, setSurveyUrl] = useState('');
  const [surveyType, setSurveyType] = useState<SurveyUrlType>('PROFILE');
  const [surveySession, setSurveySession] = useState<SurveySession>({ tasks: [], auditLog: [] });

  useEffect(() => {
    const fetchSurveySession = async () => {
      try {
        const res = await fetch('/api/survey/session');
        if (res.ok) setSurveySession(await res.json());
      } catch(e) {}
    };
    
    fetchSurveySession();
    const interval = setInterval(() => {
        fetchSurveySession();
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleAddSurveyUrl = async () => {
      if (!surveyUrl.trim()) return;
      const taskId = Math.random().toString(36).substring(2);
      const newTask = { 
          id: taskId, 
          url: surveyUrl, 
          type: surveyType, 
          status: 'INGESTING' as const, 
          addedAt: Date.now() 
      };
      
      const updatedTasks = [...surveySession.tasks, newTask].sort((a, b) => {
          const order = { 'PROFILE': 1, 'ROLE': 2, 'SUPPLEMENTAL': 3 };
          return order[a.type] - order[b.type];
      });
      
      const newSession = { 
          ...surveySession, 
          tasks: updatedTasks, 
          auditLog: [`Added ${surveyType} URL: ${surveyUrl}`, ...surveySession.auditLog] 
      };
      
      setSurveySession(newSession);
      
      // 1. Update session with INGESTING task
      await fetch('/api/survey/session', { 
          method: 'POST', 
          headers: {'Content-Type':'application/json'}, 
          body: JSON.stringify(newSession) 
      });
      
      setSurveyUrl('');

      // 2. Trigger background ingestion
      try {
          await fetch('/api/survey/ingest', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ url: newTask.url, taskId })
          });
      } catch (e) {
          console.error("Ingestion trigger failed", e);
      }
  };

  return (
      <div className="bg-slate-800/50 p-5 rounded-xl border border-slate-700 mt-4">
          <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold flex items-center"><LinkIcon className="mr-2 text-amber-400"/> Multi-Page Application Session</h2>
              {onLaunchSurveyWorkspace && (
                  <button 
                      onClick={onLaunchSurveyWorkspace}
                      className="bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded text-sm font-bold flex items-center gap-2 transition-colors"
                  >
                      <ExternalLink size={16} /> Launch Workspace
                  </button>
              )}
          </div>
          <p className="text-sm text-slate-400 mb-4">Paste URLs for profiles, roles, and supplemental forms here. The assistant will organize them and guide you through each one.</p>
          
          <div className="flex gap-2 mb-6">
              <select 
                  value={surveyType} 
                  onChange={(e) => setSurveyType(e.target.value as SurveyUrlType)}
                  className="bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-500 text-slate-200"
              >
                  <option value="PROFILE">Profile Page</option>
                  <option value="ROLE">Role Application</option>
                  <option value="SUPPLEMENTAL">Supplemental Form</option>
              </select>
              <input 
                  type="url" 
                  value={surveyUrl} 
                  onChange={(e) => setSurveyUrl(e.target.value)}
                  placeholder="https://..." 
                  className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-amber-500 text-slate-200"
                  onKeyDown={(e) => e.key === 'Enter' && handleAddSurveyUrl()}
              />
              <button onClick={handleAddSurveyUrl} className="bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-1 font-medium">
                  <Plus size={16} /> Add Link
              </button>
          </div>

          {surveySession.tasks.length > 0 && (
              <div className="bg-slate-900/50 rounded-lg border border-slate-700 overflow-hidden">
                  <table className="w-full text-sm text-left text-slate-200">
                      <thead className="text-xs text-slate-400 uppercase bg-slate-800/80 border-b border-slate-700">
                          <tr>
                              <th className="px-4 py-3">Type</th>
                              <th className="px-4 py-3">URL</th>
                              <th className="px-4 py-3">Status</th>
                          </tr>
                      </thead>
                      <tbody>
                          {surveySession.tasks.map((task, i) => (
                              <tr key={task.id} className="border-b border-slate-700/50 hover:bg-slate-800/50">
                                  <td className="px-4 py-3 font-medium">
                                      <span className={`px-2 py-1 rounded text-[10px] uppercase font-bold ${
                                          task.type === 'PROFILE' ? 'bg-purple-900/50 text-purple-400 border border-purple-700/50' :
                                          task.type === 'ROLE' ? 'bg-blue-900/50 text-blue-400 border border-blue-700/50' :
                                          'bg-slate-700 text-slate-300 border border-slate-600'
                                      }`}>
                                          {task.type}
                                      </span>
                                  </td>
                                  <td className="px-4 py-3 text-slate-300 truncate max-w-[200px] block">{task.url}</td>
                                  <td className="px-4 py-3">
                                      <span className={`flex items-center gap-1 ${
                                          task.status === 'COMPLETED' ? 'text-emerald-400' :
                                          task.status === 'ACTIVE' ? 'text-blue-400' :
                                          task.status === 'INGESTING' ? 'text-amber-400 animate-pulse' :
                                          task.status === 'FAILED' ? 'text-red-400' : 'text-slate-500'
                                      }`}>
                                          {task.status === 'COMPLETED' && <CheckCircle size={14} />}
                                          {task.status === 'INGESTING' && <RefreshCw size={14} className="animate-spin" />}
                                          {task.status}
                                      </span>
                                  </td>
                              </tr>
                          ))}
                      </tbody>
                  </table>
              </div>
          )}
      </div>
  );
}
