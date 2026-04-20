import React from 'react';
import { Refinery } from './Refinery';
import LazarusForm from './LazarusForm';
import { Rocket } from 'lucide-react';

export const ProjectEvolution = (props: any) => {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-slate-700 bg-slate-800/30 flex items-center gap-2">
        <Rocket className="text-amber-400" />
        <h2 className="text-xl font-bold text-white">Project Evolution (Lazarus Hub)</h2>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
         <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
           <LazarusForm />
         </div>
         <div className="border-t border-slate-700 pt-6">
           <Refinery {...props} />
         </div>
      </div>
    </div>
  );
};
