import React, { useState, useEffect } from 'react';
import { Search, Edit3, CheckCircle, MessageSquare, GitCommit } from 'lucide-react';

export default function ValidationMatrix({ initialContent }: { initialContent?: string }) {
  const [content, setContent] = useState(initialContent || "Dear Hiring Team,\n\nI am writing to express my interest in the Senior Engineer role...");

  useEffect(() => {
    if (initialContent) {
      setContent(initialContent);
    }
  }, [initialContent]);

  return (
    <div className="p-6 space-y-6 text-slate-200 h-full overflow-y-auto custom-scrollbar">
      <header className="border-b border-slate-700 pb-4 shrink-0">
        <h1 className="text-2xl font-bold text-purple-400">Validation & Review Matrix</h1>
        <p className="text-sm text-slate-400 mt-1">Validate strategies via Stack Exchange and iterate JAMs in ADO.</p>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 min-h-[600px]">
        {/* Stack Exchange Panel */}
        <div className="bg-slate-800/50 p-5 rounded-xl border border-slate-700 flex flex-col min-h-[400px]">
          <h2 className="text-xl font-semibold mb-4 flex items-center"><Search className="mr-2 text-purple-400"/> Stack Exchange Validation</h2>
          <div className="flex space-x-2 mb-4 shrink-0">
            <input type="text" placeholder="Search community for strategy validation..." className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500 text-sm" />
            <button className="bg-purple-600 px-4 py-2 rounded-lg hover:bg-purple-500 transition-colors font-medium text-sm">Search</button>
          </div>
          <div className="flex-1 bg-slate-900/80 rounded-lg border border-slate-700 p-4 overflow-y-auto space-y-4">
            {/* Mock Results */}
            <div className="p-3 bg-slate-800 rounded border border-slate-600">
              <div className="flex items-center space-x-2 mb-2">
                <span className="bg-green-900/50 text-green-400 text-xs px-2 py-1 rounded font-bold">+42</span>
                <h3 className="text-sm font-medium text-blue-300">Best approach for cold emailing recruiters in 2026?</h3>
              </div>
              <p className="text-xs text-slate-400 line-clamp-2">The consensus is to keep it under 100 words, focus on the specific value add, and avoid attaching PDFs directly on the first touch...</p>
            </div>
          </div>
        </div>

        {/* ADO Crystal Editor */}
        <div className="bg-slate-800/50 p-5 rounded-xl border border-slate-700 flex flex-col min-h-[400px]">
          <h2 className="text-xl font-semibold mb-4 flex items-center"><Edit3 className="mr-2 text-purple-400"/> ADO "Crystal" Editor</h2>
          
          {/* Editor Toolbar Mock */}
          <div className="flex space-x-2 mb-2 p-2 bg-slate-900 rounded-t-lg border border-slate-700 border-b-0 shrink-0">
            <button className="p-1 hover:bg-slate-700 rounded text-slate-400"><b className="font-serif">B</b></button>
            <button className="p-1 hover:bg-slate-700 rounded text-slate-400"><i className="font-serif">I</i></button>
            <div className="w-px h-6 bg-slate-700 mx-1"></div>
            <button className="p-1 hover:bg-slate-700 rounded text-slate-400"><MessageSquare size={16}/></button>
          </div>
          
          <div className="flex-1 bg-slate-900 rounded-b-lg border border-slate-700 p-4 mb-4 relative flex flex-col">
            <textarea 
              className="w-full flex-1 bg-transparent resize-none focus:outline-none text-slate-300 text-sm leading-relaxed overflow-y-auto custom-scrollbar" 
              placeholder="Iterate on JAM here. This syncs directly to Azure DevOps work items..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
            ></textarea>
            <div className="absolute bottom-2 right-2 text-xs text-slate-500 flex items-center bg-slate-900/80 px-2 py-1 rounded">
              <GitCommit size={12} className="mr-1"/> ADO Sync: Active
            </div>
          </div>
          
          <div className="flex justify-end shrink-0">
            <button className="bg-emerald-600 px-6 py-2 rounded-lg hover:bg-emerald-500 transition-colors flex items-center font-medium text-sm shadow-lg shadow-emerald-900/20">
              <CheckCircle className="mr-2" size={18}/> Commit to ADO
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
