import React, { useState } from 'react';
import CiDashboard from './CiDashboard';
import { ViewMode } from '../engine/types';
import { MsaGraphClient } from '../engine/core';

interface ProjectHubProps {
  graphClient: MsaGraphClient;
  onNavigate: (view: ViewMode) => void;
}

export const ProjectHub: React.FC<ProjectHubProps> = (props) => {
  const [activeTab, setActiveTab] = useState<'CI_DASHBOARD' | 'LAZARUS'>('CI_DASHBOARD');

  return (
    <div className="flex flex-col h-full w-full bg-slate-950">
      <div className="flex border-b border-slate-800 bg-slate-900">
        <button
          onClick={() => setActiveTab('CI_DASHBOARD')}
          className={`px-6 py-3 text-sm font-bold uppercase tracking-wider ${activeTab === 'CI_DASHBOARD' ? 'text-indigo-400 border-b-2 border-indigo-500 bg-slate-800/50' : 'text-slate-400 hover:text-slate-200'}`}
        >
          CI / CD Dashboard
        </button>
        <button
          onClick={() => setActiveTab('LAZARUS')}
          className={`px-6 py-3 text-sm font-bold uppercase tracking-wider ${activeTab === 'LAZARUS' ? 'text-indigo-400 border-b-2 border-indigo-500 bg-slate-800/50' : 'text-slate-400 hover:text-slate-200'}`}
        >
          Lazarus Protocol
        </button>
      </div>
      <div className="flex-1 overflow-hidden">
        {activeTab === 'CI_DASHBOARD' && <CiDashboard mode="unit" onResultsUpdate={() => {}} onNavigate={props.onNavigate} />}
        {activeTab === 'LAZARUS' && (
          <div className="p-8 text-slate-300">
            <h2 className="text-2xl font-bold mb-4 text-emerald-400">Lazarus Protocol Active</h2>
            <p>This module manages automated project resurrection, dependency updates, and lifecycle management.</p>
            {/* Future Lazarus specific components here */}
          </div>
        )}
      </div>
    </div>
  );
};
