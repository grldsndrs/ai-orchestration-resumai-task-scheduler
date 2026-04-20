import React from 'react';
import { Settings, Activity, Server, ShieldCheck, PieChart } from 'lucide-react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import NexusHub from './NexusHub';
import SimulationDashboard from './SimulationDashboard';
import NexusModule from './NexusModule';
import CiDashboard from './CiDashboard';
import QuotaManager from './QuotaManager';

export const AdminLayout = (props: any) => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Extract the sub-path, e.g., '/admin/simulation' -> 'simulation'
  const currentPath = location.pathname.split('/').pop() || 'nexus';
  
  return (
    <div className="flex h-full overflow-hidden">
      <div className="w-64 bg-slate-900 border-r border-slate-700 flex flex-col">
        <div className="p-4 border-b border-slate-800">
          <h2 className="text-lg font-bold text-slate-200 flex items-center gap-2">
            <Settings size={18} /> Governance
          </h2>
        </div>
        <nav className="flex-1 p-2 space-y-1">
          <button 
            onClick={() => navigate('/admin/nexus')} 
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentPath === 'nexus' || currentPath === 'admin' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <ShieldCheck size={16} /> Nexus Hub
          </button>
          <button 
            onClick={() => navigate('/admin/simulation')} 
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentPath === 'simulation' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <Activity size={16} /> Simulation
          </button>
          <button 
            onClick={() => navigate('/admin/module')} 
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentPath === 'module' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <Server size={16} /> Command Module
          </button>
          <button 
            onClick={() => navigate('/admin/ci')} 
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentPath === 'ci' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <Activity size={16} /> CI/CD Traffic
          </button>
          <button 
            onClick={() => navigate('/admin/quotas')} 
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentPath === 'quotas' ? 'bg-pink-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <PieChart size={16} /> Quota Strategy
          </button>
        </nav>
      </div>
      <div className="flex-1 overflow-hidden relative">
        <Routes>
          <Route path="/" element={<NexusHub onNavigate={() => {}} />} />
          <Route path="nexus" element={<NexusHub onNavigate={() => {}} />} />
          <Route path="simulation" element={
            <SimulationDashboard 
              graphClient={props.graphClient} 
              logs={props.simLogs} 
              onAddLogs={props.handleSimLogsUpdate} 
            />
          } />
          <Route path="module" element={<NexusModule />} />
          <Route path="ci" element={
            <CiDashboard 
              mode="integration" 
              onResultsUpdate={props.handleResultsUpdate} 
              onNavigate={() => {}} 
            />
          } />
          <Route path="quotas" element={<QuotaManager />} />
        </Routes>
      </div>
    </div>
  );
};
