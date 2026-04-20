import React, { useState } from 'react';
import { Refinery } from './Refinery';
import StackExchangeDrill from './StackExchangeDrill';
import { JobMarketAnalysis, SpinResult, ResurrectionResult, ReconciliationEntry, ViewMode } from '../engine/types';
import { MsaGraphClient } from '../engine/core';

interface CareerHubProps {
  graphClient: MsaGraphClient;
  onNavigate: (view: ViewMode) => void;
  onLog: (logs: ReconciliationEntry[]) => void;
  logs: ReconciliationEntry[];
  persistentMarketAnalysis: JobMarketAnalysis | null;
  setPersistentMarketAnalysis: (data: JobMarketAnalysis | null) => void;
  persistentProductionResult: SpinResult | null;
  setPersistentProductionResult: (data: SpinResult | null) => void;
  persistentResurrectionResult: ResurrectionResult | null;
  setPersistentResurrectionResult: (data: ResurrectionResult | null) => void;
  persistentJobDescription: string;
  setPersistentJobDescription: (val: string) => void;
  pendingDrills: string[];
  setPendingDrills: React.Dispatch<React.SetStateAction<string[]>>;
  onAnalysisComplete: (report: string) => void;
}

export const CareerHub: React.FC<CareerHubProps> = (props) => {
  const [activeTab, setActiveTab] = useState<'REFINERY' | 'STACK_EXCHANGE'>('REFINERY');

  return (
    <div className="flex flex-col h-full w-full bg-slate-950">
      <div className="flex border-b border-slate-800 bg-slate-900">
        <button
          onClick={() => setActiveTab('REFINERY')}
          className={`px-6 py-3 text-sm font-bold uppercase tracking-wider ${activeTab === 'REFINERY' ? 'text-indigo-400 border-b-2 border-indigo-500 bg-slate-800/50' : 'text-slate-400 hover:text-slate-200'}`}
        >
          JAM Generator (Refinery)
        </button>
        <button
          onClick={() => setActiveTab('STACK_EXCHANGE')}
          className={`px-6 py-3 text-sm font-bold uppercase tracking-wider ${activeTab === 'STACK_EXCHANGE' ? 'text-indigo-400 border-b-2 border-indigo-500 bg-slate-800/50' : 'text-slate-400 hover:text-slate-200'}`}
        >
          Strategy Validation (Stack Exchange)
        </button>
      </div>
      <div className="flex-1 overflow-hidden">
        {activeTab === 'REFINERY' && <Refinery {...props} />}
        {activeTab === 'STACK_EXCHANGE' && (
          <StackExchangeDrill
            pendingDrills={props.pendingDrills}
            setPendingDrills={props.setPendingDrills}
            marketAnalysis={props.persistentMarketAnalysis}
            jobDescription={props.persistentJobDescription}
          />
        )}
      </div>
    </div>
  );
};
