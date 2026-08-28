import React, { createContext, useContext, useState, ReactNode } from 'react';

type ForensicsResult = {
  requirements: Array<{
    skill: string;
    strength: 'HIGH' | 'AMBER' | 'CRITICAL_GAP';
    ragCitations: string[];
    gapCritique: string | null;
    crystalBullet: string | null;
    spinStrategy: string | null;
  }>;
  ghostAnalysis?: {
    isGhost: boolean;
    verdict: string;
    confidenceScore: number;
    redFlags: string[];
  };
  company?: string;
  companyProfile?: any;
  viabilityScore?: number;
  critique?: string;
};

interface JobFlowContextType {
  msaJobDesc: string;
  setMsaJobDesc: (desc: string) => void;
  forensicsJSON: ForensicsResult | null;
  setForensicsJSON: (result: ForensicsResult | null) => void;
  originalMessageId: string | null;
  setOriginalMessageId: (id: string | null) => void;
  status: 'idle' | 'loading' | 'success' | 'error';
  setStatus: (status: 'idle' | 'loading' | 'success' | 'error') => void;
}

const JobFlowContext = createContext<JobFlowContextType | undefined>(undefined);

export const useJobFlow = () => {
  const context = useContext(JobFlowContext);
  if (!context) {
    throw new Error('useJobFlow must be used within a JobFlowProvider');
  }
  return context;
};

export const JobFlowProvider = ({ children }: { children: ReactNode }) => {
  const [msaJobDesc, setMsaJobDesc] = useState(() => localStorage.getItem('jas_msaJobDesc') || '');
  const [forensicsJSON, setForensicsJSON] = useState<ForensicsResult | null>(() => {
    const saved = localStorage.getItem('jas_forensicsJSON');
    return saved ? JSON.parse(saved) : null;
  });
  const [originalMessageId, setOriginalMessageId] = useState<string | null>(() => localStorage.getItem('jas_originalMessageId') || null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>(() => {
    return (localStorage.getItem('jas_status') as any) || 'idle';
  });

  // Persist state
  React.useEffect(() => {
    localStorage.setItem('jas_msaJobDesc', msaJobDesc);
  }, [msaJobDesc]);

  React.useEffect(() => {
    if (forensicsJSON) localStorage.setItem('jas_forensicsJSON', JSON.stringify(forensicsJSON));
    else localStorage.removeItem('jas_forensicsJSON');
  }, [forensicsJSON]);

  React.useEffect(() => {
    if (originalMessageId) localStorage.setItem('jas_originalMessageId', originalMessageId);
    else localStorage.removeItem('jas_originalMessageId');
  }, [originalMessageId]);

  React.useEffect(() => {
    localStorage.setItem('jas_status', status);
  }, [status]);

  return (
    <JobFlowContext.Provider
      value={{
        msaJobDesc,
        setMsaJobDesc,
        forensicsJSON,
        setForensicsJSON,
        originalMessageId,
        setOriginalMessageId,
        status,
        setStatus,
      }}
    >
      {children}
    </JobFlowContext.Provider>
  );
};
