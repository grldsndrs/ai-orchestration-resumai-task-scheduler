import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, CheckCircle, Loader2, Zap } from 'lucide-react';
import { useJobFlow } from '../contexts/JobFlowContext';

const getApiBaseUrl = () => {
    return window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
        ? 'https://127.0.0.1:3000' 
        : window.location.origin;
};

export default function ApplicationHub() {
  const navigate = useNavigate();
  const { msaJobDesc, setMsaJobDesc, setForensicsJSON, status, setStatus } = useJobFlow();
  
  React.useEffect(() => {
    if (status === 'loading') {
      setStatus('idle');
    }
  }, []);

  // Drag and Drop Ingestion State
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');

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
      formData.append('file', file);
      
      const response = await fetch(`${getApiBaseUrl()}/api/ingest/file`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('msa_fallback_token') || 'local'}`
        },
        body: formData
      });
      
      if (!response.ok) throw new Error('Ingestion failed');
      
      const data = await response.json();
      if (data.status === 'SUCCESS' && data.chunks) {
         const fullText = data.chunks.map((c: any) => c.text).join('\n');
         setMsaJobDesc(fullText);
      }
      setUploadStatus('success');
      setTimeout(() => setUploadStatus('idle'), 3000);
    } catch (e) {
      setUploadStatus('error');
      setTimeout(() => setUploadStatus('idle'), 3000);
    }
  };
  
  const handleLaunchForensics = async () => {
    if (!msaJobDesc) return;
    setStatus('loading');
    navigate('/validation-matrix'); 
    
    try {
      const resp = await fetch(`${getApiBaseUrl()}/api/jas/hone`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ jdText: msaJobDesc })
      });
      if (!resp.ok) {
        let errMsg = 'Forensics API failed';
        try {
          const errData = await resp.json();
          errMsg = errData.error || errMsg;
        } catch (e) {}
        throw new Error(errMsg);
      }
      const data = await resp.json();
      if (data.status === 'GHOST_JOB_DETECTED') {
        setStatus('error');
        setForensicsJSON(data.forensics);
        return;
      }
      setForensicsJSON(data);
      setStatus('success');
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  return (
    <div className="flex h-full flex-col bg-slate-900 border-l border-slate-800">
      <div className="flex-none p-6 border-b border-slate-800 bg-slate-800/20">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Target className="text-blue-400" size={24} />
          Target Acquisition
        </h2>
        <p className="text-sm text-slate-400 mt-1">Ingest job descriptions for deep RAG forensics.</p>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-3xl mx-auto space-y-6">
          <div 
            className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center transition-colors ${
              isDragging ? 'border-blue-500 bg-blue-500/10' : 'border-slate-700 bg-slate-800/30 hover:bg-slate-800/50 hover:border-slate-600'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            {uploadStatus === 'uploading' ? (
              <div className="flex flex-col items-center justify-center h-full">
                <Loader2 className="animate-spin text-blue-400" size={32} />
              </div>
            ) : uploadStatus === 'success' ? (
              <div className="flex flex-col items-center text-emerald-400 justify-center h-full">
                <CheckCircle size={32} className="mb-2" />
                <span className="font-medium">File ingested successfully</span>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center w-full">
                <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4 text-slate-400">
                  <Upload size={24} />
                </div>
                <h3 className="text-lg font-medium text-white mb-2">Drop Job Description File</h3>
                <p className="text-sm text-slate-400 text-center max-w-md mb-6">
                  Upload a PDF or Word document containing the target role's requirements. Our RAG engine will extract and vectorize the constraints.
                </p>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  onChange={handleFileSelect}
                  accept=".pdf,.doc,.docx,.txt"
                />
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-md transition-colors text-sm font-medium"
                >
                  Browse Files
                </button>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-medium text-white mb-4">Paste Requirements Overview</h3>
            <textarea 
              placeholder="Or paste raw job description text here..." 
              className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 h-64 resize-none"
              value={msaJobDesc}
              onChange={(e) => setMsaJobDesc(e.target.value)}
            ></textarea>
          </div>
          
          <div className="mt-6 flex justify-end items-center">
            <button 
              onClick={handleLaunchForensics} 
              disabled={!msaJobDesc || status === 'loading'}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 transition-colors font-medium shadow-lg shadow-blue-900/20 flex items-center gap-2"
            >
              <span className="flex items-center justify-center w-4 h-4">
                {status === 'loading' ? <Loader2 className="animate-spin" size={16} /> : <Zap size={16} />}
              </span>
              Launch Forensics
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Target(props: any) {
    return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>;
}
