import React, { useState, useEffect } from 'react';
import { Settings, Activity, Server, ShieldCheck, PieChart, ChevronDown, ChevronUp, RefreshCw, Save, AlertCircle } from 'lucide-react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import NexusHub from './NexusHub';
import SimulationDashboard from './SimulationDashboard';
import NexusModule from './NexusModule';
import CiDashboard from './CiDashboard';

export const AdminLayout = (props: any) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [quotas, setQuotas] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [strategyOpen, setStrategyOpen] = useState(false);

  const currentPath = location.pathname.split('/').pop() || 'nexus';

  const fetchQuotas = async () => {
      setLoading(true);
      try {
          const res = await fetch('/api/admin/quotas');
          if (res.ok) {
              const data = await res.json();
              setQuotas(data);
          }
      } catch (e) {
          console.error('Failed to fetch quotas', e);
      } finally {
          setLoading(false);
      }
  };

  useEffect(() => {
      fetchQuotas();
  }, []);

  const handleConstraintChange = (route: string, field: string, value: number) => {
      setQuotas((prev: any) => ({
          ...prev,
          constraints: {
              ...prev.constraints,
              [route]: {
                  ...prev.constraints[route],
                  [field]: value
              }
          }
      }));
  };

  const handleParameterChange = (route: string, parameter: string, value: number | string | null) => {
      setQuotas((prev: any) => ({
          ...prev,
          [parameter]: {
              ...prev[parameter],
              [route]: value
          }
      }));
  };

  const handleSave = async () => {
      setSaving(true);
      try {
          const res = await fetch('/api/admin/quotas', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(quotas.constraints) // Note: Need to update backend if saving other params
          });
          
          // Wait, the dispatcher currently expects just constraints, or do we want to send the other adaptive parameters?
          // Actually, adaptive limits are typically updated by the AI (Quota Architect).
          // Let's just save constraints.
          
          if (res.ok) {
              alert('Strategy updated successfully.');
          } else {
              alert('Failed to update strategy.');
          }
      } catch (e) {
          alert('Error updating strategy.');
      } finally {
          setSaving(false);
      }
  };

  const routeConfigs = ['A', 'B', 'C', 'D', 'E', 'M'];

  return (
    <div className="flex flex-col h-full overflow-hidden bg-slate-950 text-slate-200">
      {/* Global Header & HUD */}
      <div className="bg-slate-900 border-b border-slate-700 flex flex-col">
          <div className="p-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-200 flex items-center gap-2">
                <Settings size={20} /> Governance HUD
              </h2>
              <div className="flex items-center gap-6 text-sm">
                  <div className="flex items-center gap-2">
                      <span className="text-slate-400">Azure Monitor:</span>
                      <span className={`font-mono font-bold ${quotas?.azure?.modelAvailabilityRate >= 0.95 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {quotas?.azure?.modelAvailabilityRate !== undefined ? (quotas.azure.modelAvailabilityRate * 100).toFixed(1) + '%' : 'N/A'}
                      </span>
                  </div>
                  <button 
                      onClick={() => setStrategyOpen(!strategyOpen)}
                      className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-700"
                  >
                      <PieChart size={16} /> Strategy Board
                      {strategyOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
              </div>
          </div>
          
          {strategyOpen && quotas && quotas.constraints && (
              <div className="p-4 border-t border-slate-800 bg-slate-900/50 max-h-[50vh] overflow-y-auto custom-scrollbar">
                  <div className="flex items-center justify-between mb-4">
                      <div className="text-sm text-slate-400">Full 5-Parameter Coupled Control Set</div>
                      <div className="flex items-center gap-3">
                          <button onClick={fetchQuotas} className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs font-bold hover:bg-slate-700">
                              <RefreshCw size={14} /> Refresh
                          </button>
                          <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-3 py-1.5 bg-pink-600 hover:bg-pink-700 disabled:opacity-50 text-white rounded-lg text-xs font-bold">
                              <Save size={14} /> {saving ? 'Saving...' : 'Save Strategy'}
                          </button>
                      </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {routeConfigs.map(route => {
                          const c = quotas.constraints[route];
                          const rpm = quotas.rpm[route] || 0;
                          const rpd = quotas.rpd[route] || 0;
                          const tpm = quotas.tpm[route] || 0;
                          const adaptiveTpm = quotas.adaptiveTpmLimits?.[route] || c.tpm;
                          const timeout = quotas.adaptiveTimeouts?.[route] || 150000;
                          const padding = quotas.adaptivePadding?.[route] || 0.5;
                          const topP = quotas.adaptiveTopP?.[route] || 0.95;
                          const isReasoning = route === 'A'; // Simple heuristic for GPT-5 reasoning constraint

                          return (
                              <div key={route} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
                                  <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                                      <h3 className="font-bold text-white">Route {route}</h3>
                                      <div className="text-right text-xs font-mono text-slate-500">
                                          <div>RPM: <span className="text-white">{rpm}/{quotas.adaptiveLimits?.[route] || c.start}</span></div>
                                          <div>TPM: <span className="text-white">{(tpm/1000).toFixed(1)}k/{(adaptiveTpm/1000).toFixed(0)}k</span></div>
                                      </div>
                                  </div>
                                  <div className="grid grid-cols-2 gap-3">
                                      <label className="flex flex-col gap-1">
                                          <span className="text-[10px] uppercase font-bold text-slate-500">Base RPM</span>
                                          <input type="number" className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white" value={c.start} onChange={e => handleConstraintChange(route, 'start', parseInt(e.target.value))} />
                                      </label>
                                      <label className="flex flex-col gap-1">
                                          <span className="text-[10px] uppercase font-bold text-slate-500">TPM Limit</span>
                                          <input type="number" className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white" value={adaptiveTpm} readOnly title="Managed by QA" />
                                      </label>
                                      <label className="flex flex-col gap-1">
                                          <span className="text-[10px] uppercase font-bold text-slate-500">Timeout (ms)</span>
                                          <input type="number" className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white" value={timeout} readOnly title="Managed by QA" />
                                      </label>
                                      <label className="flex flex-col gap-1">
                                          <span className="text-[10px] uppercase font-bold text-slate-500">Padding</span>
                                          <input type="number" step="0.1" className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white" value={padding} readOnly title="Managed by QA" />
                                      </label>
                                      <label className="flex flex-col gap-1 col-span-2">
                                          <span className="text-[10px] uppercase font-bold text-slate-500">TopP</span>
                                          <input type="number" step="0.05" className={`bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs ${isReasoning ? 'text-slate-500 opacity-50 cursor-not-allowed' : 'text-white'}`} value={isReasoning ? '' : topP} readOnly title={isReasoning ? "Unsupported for reasoning models" : "Managed by QA"} disabled={isReasoning} />
                                      </label>
                                  </div>
                              </div>
                          );
                      })}
                  </div>
              </div>
          )}
      </div>

      <div className="flex flex-1 overflow-hidden">
          <div className="w-64 bg-slate-900 border-r border-slate-700 flex flex-col">
            <nav className="flex-1 p-2 space-y-1">
              <button onClick={() => navigate('/admin/nexus')} className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentPath === 'nexus' || currentPath === 'admin' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
                <ShieldCheck size={16} /> Nexus Hub
              </button>
              <button onClick={() => navigate('/admin/simulation')} className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentPath === 'simulation' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
                <Activity size={16} /> Simulation
              </button>
              <button onClick={() => navigate('/admin/module')} className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentPath === 'module' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
                <Server size={16} /> Command Module
              </button>
              <button onClick={() => navigate('/admin/ci')} className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentPath === 'ci' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}>
                <Activity size={16} /> CI/CD Traffic
              </button>
            </nav>
          </div>
          
          <div className="flex-1 overflow-hidden relative">
            <Routes>
              <Route path="/" element={<NexusHub onNavigate={() => {}} />} />
              <Route path="nexus" element={<NexusHub onNavigate={() => {}} />} />
              <Route path="simulation" element={<SimulationDashboard graphClient={props.graphClient} logs={props.simLogs} onAddLogs={props.handleSimLogsUpdate} />} />
              <Route path="module" element={<NexusModule />} />
              <Route path="ci" element={<CiDashboard mode="integration" onResultsUpdate={props.handleResultsUpdate} onNavigate={() => {}} />} />
            </Routes>
          </div>
      </div>
    </div>
  );
};
