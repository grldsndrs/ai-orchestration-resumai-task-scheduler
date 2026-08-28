import React, { useState, useEffect, useRef } from 'react';
import { 
  Database, FolderSync, Cloud, Code, BrainCircuit, RefreshCw, CheckCircle, CheckCircle2,
  LogIn, HardDrive, MessageSquare, ShieldAlert, AlertTriangle, Link, Github, Activity, 
  Clock, Zap, Cpu, Layers, FileText, ArrowRight, Play, Server, GitBranch, Sparkles, AlertCircle
} from 'lucide-react';
import Distributor from '../services/Distributor';

type LogEntry = {timestamp: string, message: string, type: 'info' | 'success' | 'warning' | 'error'};

export interface SiloMetric {
  key: string;
  name: string;
  sourceType: string;
  primaryBranch: string;
  secondaryBranch?: string;
  branches: string[];
  indexedVectors: number;
  vectorized: number;
  unvectorized: number;
  dimensions: number;
  gitBackups: number;
  missingInDb: number;
  missingSampleIds: string[];
  status: 'IN_SYNC' | 'DESYNCHRONIZED' | 'UNBACKED' | 'EMPTY';
  lastCommit: {
    hash: string;
    fullHash?: string;
    date: string;
    message: string;
  };
}

export interface SiloTelemetryData {
  status: string;
  timestamp: string;
  global: {
    totalIndexedVectors: number;
    totalVectorized: number;
    totalUnvectorized: number;
    totalGitBackups: number;
    totalParityGap: number;
    globalHealth: 'IN_SYNC' | 'RECONCILIATION_NEEDED' | 'DESYNCHRONIZED';
  };
  silos: Record<string, SiloMetric>;
}

let globalDiscoveryLog: LogEntry[] = [];
try {
  const saved = sessionStorage.getItem('discoveryLog');
  if (saved) globalDiscoveryLog = JSON.parse(saved);
} catch (e) {}

let globalUploadState = {
  isUploading: false,
  isEmbedding: false,
  isPaused: false,
  uploadStatus: null as string | null,
  failedFiles: [] as {name: string, error: string}[],
  cancelUpload: false,
  queuedFiles: [] as File[],
  pendingTasks: [] as {chunkObj: any, sourceName: string, sourceType: string}[]
};

let globalKnowledgeBaseStats = {
  evidenceExtracted: 0,
  componentsIndexed: 0
};

const logListeners = new Set<React.Dispatch<React.SetStateAction<LogEntry[]>>>();
const uploadStateListeners = new Set<React.Dispatch<React.SetStateAction<typeof globalUploadState>>>();

const addGlobalLog = (message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
  globalDiscoveryLog = [{timestamp: new Date().toLocaleTimeString(), message, type}, ...globalDiscoveryLog].slice(0, 50);
  sessionStorage.setItem('discoveryLog', JSON.stringify(globalDiscoveryLog));
  logListeners.forEach(l => l([...globalDiscoveryLog]));
};

const updateGlobalUploadState = (updates: Partial<typeof globalUploadState>) => {
  globalUploadState = { ...globalUploadState, ...updates };
  uploadStateListeners.forEach(l => l({...globalUploadState}));
};

export default function KnowledgeIngestion() {
  const [activeTab, setActiveTab] = useState<'resume' | 'stack' | 'vso' | 'github' | 'kaggle' | 'database' | 'inspiration'>('stack');
  const [isGithubIngesting, setIsGithubIngesting] = useState(false);
  const [githubStatus, setGithubStatus] = useState<string | null>(null);
  
  // Inspiration State
  const [inspirationUrl, setInspirationUrl] = useState('');
  const [inspirationText, setInspirationText] = useState('');
  const [resourceCategory, setResourceCategory] = useState<'EXTERNAL_INSPIRATION' | 'LIBRARY'>('EXTERNAL_INSPIRATION');

  // Stack Exchange State
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<string>('');
  const [isIngesting, setIsIngesting] = useState(false);
  const [ingestStatus, setIngestStatus] = useState<string | null>(null);
  const [autoSync, setAutoSync] = useState(true);

  // Database & Telemetry State
  const [dbVectors, setDbVectors] = useState<any[]>([]);
  const [isFetchingDb, setIsFetchingDb] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  
  const [siloTelemetry, setSiloTelemetry] = useState<SiloTelemetryData | null>(null);
  const [isFetchingTelemetry, setIsFetchingTelemetry] = useState(false);
  const [telemetryError, setTelemetryError] = useState<string | null>(null);
  const [reconcilingSilos, setReconcilingSilos] = useState<Record<string, boolean>>({});
  const [isReconcilingAll, setIsReconcilingAll] = useState(false);
  const [reconcileStatusMsg, setReconcileStatusMsg] = useState<string | null>(null);

  const [isRecovering, setIsRecovering] = useState(false);
  const [recoveryStatus, setRecoveryStatus] = useState<{ category: string, msg: string } | null>(null);

  const [scanResult, setScanResult] = useState<any>(null);
  const [isScanning, setIsScanning] = useState(false);

  const fetchSiloTelemetry = async () => {
    setIsFetchingTelemetry(true);
    setTelemetryError(null);
    try {
      const res = await fetch('/api/rag/silo-metrics');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: SiloTelemetryData = await res.json();
      if (data.status === 'SUCCESS') {
        setSiloTelemetry(data);
        globalKnowledgeBaseStats.componentsIndexed = data.global.totalIndexedVectors;
        globalKnowledgeBaseStats.evidenceExtracted = Math.floor(data.global.totalIndexedVectors * 1.5);
        addGlobalLog(`[Telemetry] Scanned 5 silos: ${data.global.totalIndexedVectors} vectors, ${data.global.totalGitBackups} Git chunks, Gap: ${data.global.totalParityGap}`, data.global.totalParityGap === 0 ? 'success' : 'warning');
      } else {
        throw new Error("Telemetry scan failed");
      }
    } catch (e: any) {
      setTelemetryError(e.message);
      addGlobalLog(`[Telemetry] Error fetching silo metrics: ${e.message}`, 'error');
    } finally {
      setIsFetchingTelemetry(false);
    }
  };

  const handleReconcileSilo = async (siloKey: string) => {
    if (reconcilingSilos[siloKey]) return;
    
    setReconcilingSilos(prev => ({ ...prev, [siloKey]: true }));
    setReconcileStatusMsg(`Reconciling silo: ${siloKey}...`);
    addGlobalLog(`[Strategy C] Initiating reconciliation for ${siloKey}`, 'info');

    const branchMap: Record<string, { branches: string[], sourceType: string }> = {
      DOCUMENT: { branches: ['resume_rag'], sourceType: 'DOCUMENT' },
      REPOSITORY: { branches: ['github', 'vso'], sourceType: 'REPOSITORY' },
      STACK_EXCHANGE: { branches: ['stackexchange'], sourceType: 'STACK_EXCHANGE' },
      LIBRARY: { branches: ['library'], sourceType: 'EXTERNAL_INSPIRATION' },
      NATIVE_DRILL: { branches: ['native_drill', 'vector_chunk'], sourceType: 'NATIVE_DRILL' }
    };

    const targetConfig = branchMap[siloKey] || { branches: [siloKey.toLowerCase()], sourceType: 'DOCUMENT' };
    let totalRecovered = 0;

    try {
      for (const branchCategory of targetConfig.branches) {
        while (true) {
          const res = await fetch(`/api/ingest/recover-git/${branchCategory}?limit=5`);
          const data = await res.json();
          if (!res.ok || data.error) throw new Error(data.error || `Failed on branch ${branchCategory}`);

          const chunks = data.chunks || [];
          if (chunks.length === 0) break;

          for (const chunk of chunks) {
            let textToTriage = chunk.text;
            if (!textToTriage && chunk.metadata && typeof chunk.metadata === 'object' && chunk.metadata.text) {
              textToTriage = chunk.metadata.text;
            }
            if (!textToTriage) continue;

            const sourceType = chunk.metadata?.originalSourceType || chunk.metadata?.sourceType || targetConfig.sourceType;
            const metadata = { ...chunk.metadata, sourceType, isRecovery: true };

            setReconcileStatusMsg(`[${siloKey}] Triaging ${chunk.id} (${totalRecovered + 1})...`);
            
            // Dispatch Triage (standard priority)
            const triageResult = await Distributor.getInstance().dispatch('TRIAGE', textToTriage, metadata, 'NORMAL');
            
            let triageData = triageResult;
            if (triageResult && triageResult.text) {
              try { triageData = JSON.parse(triageResult.text); } catch (e) {}
            } else if (typeof triageResult === 'string') {
              try { triageData = JSON.parse(triageResult); } catch (e) {}
            }

            const rawNodes = Array.isArray(triageData) ? triageData : (triageData?.results ? triageData.results : (triageData ? [triageData] : []));
            const nodes = Array.isArray(rawNodes) ? rawNodes : [];

            for (const skillNode of nodes) {
              if (!skillNode || !skillNode.skillId) continue;
              const textToEmbed = `Skill: ${skillNode.title || skillNode.skillId}\nContext: ${skillNode.context}\nCode: ${skillNode.codeSnippet}`;
              const embedResult = await Distributor.getInstance().dispatch('EMBEDDING', textToEmbed, {}, 'NORMAL');
              const stableId = `${skillNode.skillId}_${chunk.id}`;

              await fetch('/api/vector/upsert', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  id: stableId,
                  text: textToEmbed,
                  metadata: { ...metadata, skillId: skillNode.skillId },
                  embedding: embedResult
                })
              });
              globalKnowledgeBaseStats.evidenceExtracted++;
            }

            // Embed the chunk itself to mark it processed
            const embedResult2 = await Distributor.getInstance().dispatch('EMBEDDING', textToTriage, {}, 'NORMAL');
            await fetch('/api/vector/upsert', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                id: chunk.id,
                text: textToTriage,
                metadata: metadata,
                embedding: embedResult2
              })
            });

            globalKnowledgeBaseStats.componentsIndexed++;
            totalRecovered++;
          }

          if (!data.remaining) break;
        }
      }

      addGlobalLog(`[Strategy C] Reconciled ${totalRecovered} chunks for ${siloKey}.`, 'success');
      setReconcileStatusMsg(`Successfully reconciled ${totalRecovered} chunks for ${siloKey}!`);
      setTimeout(() => setReconcileStatusMsg(null), 4000);
      await fetchSiloTelemetry();
      await fetchDatabase();
    } catch (e: any) {
      addGlobalLog(`[Strategy C] Reconciliation failed for ${siloKey}: ${e.message}`, 'error');
      setReconcileStatusMsg(`Reconciliation failed: ${e.message}`);
    } finally {
      setReconcilingSilos(prev => ({ ...prev, [siloKey]: false }));
    }
  };

  const handleReconcileAll = async () => {
    if (isReconcilingAll || !siloTelemetry) return;
    setIsReconcilingAll(true);
    setReconcileStatusMsg("Starting bulk reconciliation across all desynchronized silos...");
    addGlobalLog("[Strategy C] Starting bulk auto-reconciliation across all silos", "info");

    try {
      for (const siloKey of Object.keys(siloTelemetry.silos)) {
        const silo = siloTelemetry.silos[siloKey];
        if (silo.missingInDb > 0 || silo.status === 'DESYNCHRONIZED') {
          await handleReconcileSilo(siloKey);
        }
      }
      setReconcileStatusMsg("Bulk reconciliation finished. All silos updated.");
      addGlobalLog("[Strategy C] Bulk auto-reconciliation completed successfully.", "success");
      setTimeout(() => setReconcileStatusMsg(null), 4000);
    } catch (e: any) {
      addGlobalLog(`[Strategy C] Bulk reconciliation error: ${e.message}`, "error");
    } finally {
      setIsReconcilingAll(false);
    }
  };

  const handleQuickScan = async () => {
    setIsScanning(true);
    try {
      const res = await fetch('/api/ingest/scan-git');
      if (res.ok) {
        setScanResult(await res.json());
      }
    } catch (e) {
       console.error("Scan error", e);
    }
    setIsScanning(false);
  };

  const handleRecoverGit = async (category: string) => {
    if (isRecovering) return;
    setIsRecovering(true);
    setRecoveryStatus({ category, msg: `Recovering ${category} chunks...` });
    
    let totalRecovered = 0;
    
    try {
      while (true) {
        const res = await fetch(`/api/ingest/recover-git/${category}?limit=5`);
        const data = await res.json();
        
        if (!res.ok || data.error) throw new Error(data.error || "Recovery failed");
        
        const chunks = data.chunks || [];
        if (chunks.length === 0) {
          break;
        }
        
        for (const chunk of chunks) {
           let textToTriage = chunk.text;
           if (!textToTriage && chunk.metadata && typeof chunk.metadata === 'object' && chunk.metadata.text) {
               textToTriage = chunk.metadata.text;
           }
           if (!textToTriage) continue;
  
           let sourceType = chunk.metadata?.originalSourceType || chunk.metadata?.sourceType || 'REPOSITORY';
           if (category === 'resume_rag') sourceType = 'DOCUMENT';
           if (category === 'stackexchange') sourceType = 'STACK_EXCHANGE';
           if (category === 'library') sourceType = chunk.metadata?.originalSourceType || 'EXTERNAL_INSPIRATION';
           
           const metadata = { ...chunk.metadata, sourceType, isRecovery: true };
  
           setRecoveryStatus({ category, msg: `Triaging item ${chunk.id} (${totalRecovered + 1})...` });
           const triageResult = await Distributor.getInstance().dispatch('TRIAGE', textToTriage, metadata, 'NORMAL');
           
           let triageData = triageResult;
           if (triageResult && triageResult.text) { try { triageData = JSON.parse(triageResult.text); } catch(e){} }
           else if (typeof triageResult === 'string') { try { triageData = JSON.parse(triageResult); } catch(e){} }
  
           const rawNodes = Array.isArray(triageData) ? triageData : (triageData?.results ? triageData.results : (triageData ? [triageData] : []));
           const nodes = Array.isArray(rawNodes) ? rawNodes : [];
  
           for (const skillNode of nodes) {
                if (!skillNode || !skillNode.skillId) continue;
                const textToEmbed = `Skill: ${skillNode.title || skillNode.skillId}\nContext: ${skillNode.context}\nCode: ${skillNode.codeSnippet}`;
                const embedResult = await Distributor.getInstance().dispatch('EMBEDDING', textToEmbed, {}, 'NORMAL');
                
                const stableId = `${skillNode.skillId}_${chunk.id}`;
  
                await fetch('/api/vector/upsert', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id: stableId, text: textToEmbed, metadata: { ...metadata, skillId: skillNode.skillId }, embedding: embedResult })
                });
                globalKnowledgeBaseStats.evidenceExtracted++;
           }
           
           // Embed the chunk itself to mark it processed
           const embedResult2 = await Distributor.getInstance().dispatch('EMBEDDING', textToTriage, {}, 'NORMAL');
           await fetch('/api/vector/upsert', {
               method: 'POST',
               headers: { 'Content-Type': 'application/json' },
               body: JSON.stringify({ id: chunk.id, text: textToTriage, metadata: metadata, embedding: embedResult2 })
           });
           
           globalKnowledgeBaseStats.componentsIndexed++;
        }
        
        totalRecovered += chunks.length;
        
        if (!data.remaining) {
          break;
        }
      }
      setRecoveryStatus({ category, msg: `Complete! Recovered ${totalRecovered} missing chunks.` });
      addLog(`Recovered ${totalRecovered} chunks from ${category}.`, 'success');
      setTimeout(() => setRecoveryStatus(null), 5000);
      fetchDatabase();
    } catch (e: any) {
      setRecoveryStatus({ category, msg: `Failed: ${e.message}` });
      addLog(`Recovery failed: ${e.message}`, 'error');
    } finally {
      setIsRecovering(false);
    }
  };

  const addLog = (msg: string, type: 'info'|'warning'|'success'|'error') => {
      console.log(`[Ingestion Log] [${type}] ${msg}`);
      setIngestStatus(msg);
  };

  const fetchDatabase = async () => {
    setIsFetchingDb(true);
    setDbError(null);
    try {
      const res = await fetch('/api/vector/all');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.status === 'SUCCESS') {
        setDbVectors(data.vectors);
      } else {
        throw new Error(data.reason);
      }
    } catch (e: any) {
      setDbError(e.message);
    }
    setIsFetchingDb(false);
  };

  useEffect(() => {
    if (activeTab === 'database') {
      fetchDatabase();
      fetchSiloTelemetry();
    }
  }, [activeTab]);

  const [discoveryLog, setDiscoveryLog] = useState(globalDiscoveryLog);
  const [uploadState, setUploadState] = useState(globalUploadState);
  const [queueStatus, setQueueStatus] = useState<any>(null);

  const [selectedToParse, setSelectedToParse] = useState<Set<string>>(new Set());
  const [selectedToEmbed, setSelectedToEmbed] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (uploadState.queuedFiles.length > 0) {
      setSelectedToParse(prev => {
        const next = new Set(prev);
        let changed = false;
        uploadState.queuedFiles.forEach(f => {
          if (!next.has(f.name)) {
            next.add(f.name);
            changed = true;
          }
        });
        return changed ? next : prev;
      });
    }
  }, [uploadState.queuedFiles]);

  useEffect(() => {
    if (uploadState.pendingTasks.length > 0) {
      setSelectedToEmbed(prev => {
        const next = new Set(prev);
        let changed = false;
        uploadState.pendingTasks.forEach(t => {
          if (!next.has(t.sourceName)) {
            next.add(t.sourceName);
            changed = true;
          }
        });
        return changed ? next : prev;
      });
    }
  }, [uploadState.pendingTasks]);

  const fetchDatabaseStats = async () => {
    try {
      const res = await fetch('/api/vector/all');
      if (res.ok) {
        const data = await res.json();
        if (data.status === 'SUCCESS') {
          globalKnowledgeBaseStats.componentsIndexed = data.vectors.length || data.count || 0;
          globalKnowledgeBaseStats.evidenceExtracted = Math.floor((data.vectors.length || data.count || 0) * 1.5); // Estimate
        }
      }
    } catch(e) {}
  };

  useEffect(() => {
    fetchDatabaseStats();
    fetchSiloTelemetry();
    logListeners.add(setDiscoveryLog);
    uploadStateListeners.add(setUploadState);
    
    // Poll the distributor status to show progress to the user
    const interval = setInterval(() => {
      setQueueStatus(Distributor.getInstance().getStatus());
    }, 1000);

    return () => {
      logListeners.delete(setDiscoveryLog);
      uploadStateListeners.delete(setUploadState);
      clearInterval(interval);
    };
  }, []);

  const { isUploading, isEmbedding, isPaused, uploadStatus, failedFiles, pendingTasks } = uploadState;

  const handleInspirationUrlSubmit = async () => {
    let urlTarget = inspirationUrl.trim();
    if (!urlTarget) return;

    // Handle case where user pasted an iframe embed code
    const srcMatch = urlTarget.match(/src=["'](.*?)["']/);
    if (srcMatch) {
      urlTarget = srcMatch[1];
    }

    updateGlobalUploadState({
      isUploading: true,
      cancelUpload: false,
      uploadStatus: 'Downloading article/post from cloud...'
    });
    try {
      const res = await fetch('/api/ingest/url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlTarget, lineage: 'library', sourceType: resourceCategory })
      });
      const data = await res.json();
      if (data.status === 'SUCCESS') {
        const chunks = data.chunks || [];
        updateGlobalUploadState({ uploadStatus: `Parsed ${chunks.length} chunks from URL. Extracting skills and embedding...`, isUploading: true });
        for (const chunkObj of chunks) {
          if (globalUploadState.cancelUpload) break;
          await processTriageAndAppend(chunkObj, urlTarget, resourceCategory);
        }
        if (globalUploadState.cancelUpload) {
          updateGlobalUploadState({ uploadStatus: 'Upload cancelled by user.', isUploading: false });
        } else {
          updateGlobalUploadState({ 
            uploadStatus: `Completed ingestion from URL.`,
            isUploading: false
          });
          setInspirationUrl('');
        }
      } else {
        updateGlobalUploadState({ uploadStatus: `Error: ${data.error}` });
      }
    } catch (err: any) {
      updateGlobalUploadState({ uploadStatus: `Error: ${err.message}` });
    }
    updateGlobalUploadState({ isUploading: false });
  };

  const handleInspirationTextSubmit = async () => {
    const textToIngest = inspirationText.trim();
    if (!textToIngest) return;
    
    const sourceName = `Manual Paste - ${new Date().toLocaleTimeString()}`;
    
    setInspirationText('');
    addLog(`Ingesting Manual Paste...`, 'info');
    
    updateGlobalUploadState({ uploadStatus: `Processing text...`, isUploading: true });
    try {
       const res = await fetch('/api/ingest/text', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ text: textToIngest, lineage: 'library', sourceType: resourceCategory, filename: sourceName })
       });
       const data = await res.json();
       if (data.status === 'SUCCESS') {
         const chunks = data.chunks || [];
         for (const chunkObj of chunks) {
            if (globalUploadState.cancelUpload) break;
            await processTriageAndAppend(chunkObj, sourceName, resourceCategory);
         }
         updateGlobalUploadState({ uploadStatus: `Completed parsing ${sourceName}`, isUploading: false });
       } else {
         updateGlobalUploadState({ uploadStatus: `Error: ${data.error}`, isUploading: false });
       }
    } catch(e: any) {
        updateGlobalUploadState({ uploadStatus: `Error: ${e.message}`, isUploading: false });
    }
  };

  const handleInspirationFileSubmit = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const target = event.target;
    const files = target.files ? Array.from(target.files) : [];
    if (files.length === 0) return;
    const file = files[0];
    
    updateGlobalUploadState({
      isUploading: true,
      uploadStatus: `Uploading ${file.name}...`
    });

    const formData = new FormData();
    formData.append('file', file);
    formData.append('lineage', 'library');
    formData.append('sourceType', resourceCategory);

    try {
      const res = await fetch('/api/ingest/file', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.status === 'SUCCESS') {
        const chunks = data.chunks || [];
        updateGlobalUploadState({ uploadStatus: `Processing ${chunks.length} chunks from ${file.name}...` });
        for (const chunkObj of chunks) {
            if (globalUploadState.cancelUpload) break;
            await processTriageAndAppend(chunkObj, file.name, resourceCategory);
        }
        updateGlobalUploadState({ uploadStatus: `Completed parsing ${file.name}`, isUploading: false });
      } else {
        updateGlobalUploadState({ uploadStatus: `Error: ${data.error}`, isUploading: false });
      }
    } catch (e: any) {
        updateGlobalUploadState({ uploadStatus: `Error: ${e.message}`, isUploading: false });
    }
    
    if ('value' in event.target) {
        event.target.value = '';
    }
  };

  const processTriageAndAppend = async (chunkObj: any, sourceName: string, sourceType: 'DOCUMENT' | 'STACK_EXCHANGE' | 'REPOSITORY' | 'EXTERNAL_INSPIRATION' | 'LIBRARY' = 'DOCUMENT') => {
    try {
      addLog(`Analyzing ${sourceName} for skills...`, 'info');
      
      const metadata = { ...chunkObj.metadata, sourceType };

      // Dispatch Raw Chunk Embedding (in background, handled by Distributor batching)
      const rawChunkStableId = `raw_${sourceType}_${chunkObj.metadata?.contentHash || Date.now() + Math.random().toString(36).substring(7)}`;
      Distributor.getInstance().dispatch('EMBEDDING', chunkObj.text, {
          postProcess: {
              action: 'UPSERT_VECTOR',
              vectorData: {
                  id: rawChunkStableId,
                  text: chunkObj.text,
                  metadata: {
                      ...metadata,
                      source: sourceType,
                      type: 'raw_chunk',
                      sourceFile: sourceName,
                      rawText: chunkObj.text
                  }
              }
          }
      }, 'NORMAL').catch(e => console.error("Raw embedding failed:", e));
      
      // We pass postProcess instructions so the Distributor can finish the job even if the UI reloads
      const triageResult = await Distributor.getInstance().dispatch('TRIAGE', chunkObj.text, {
        ...metadata,
        postProcess: {
          action: 'PROCESS_TRIAGE',
          sourceName,
          sourceType,
          contentHash: chunkObj.metadata?.contentHash,
          chunkMetadata: chunkObj.metadata,
          rawText: chunkObj.text
        }
      }, 'NORMAL');
      
      let triageData = triageResult;
      if (triageResult && triageResult.text) {
        try {
          triageData = JSON.parse(triageResult.text);
        } catch (e: any) {
          console.error(`Failed to parse triage result for ${sourceName}. Raw text:`, triageResult.text);
          addLog(`Failed to parse triage result for ${sourceName}: ${e.message}`, 'warning');
          return;
        }
      } else if (typeof triageResult === 'string') {
        try {
          triageData = JSON.parse(triageResult);
        } catch (e: any) {
          console.error(`Failed to parse triage result for ${sourceName}. Raw string:`, triageResult);
          addLog(`Failed to parse triage result for ${sourceName}: ${e.message}`, 'warning');
          return;
        }
      }

      const nodes = Array.isArray(triageData) ? triageData : (triageData ? [triageData] : []);
      
      if (nodes.length === 0) {
        addLog(`No definitive skills or blocks identified in ${sourceName}. (AI returned empty set for ${chunkObj.text.length} chars)`, 'info');
        console.log(`[Triage] AI returned empty array for ${sourceName}. Raw text length: ${chunkObj.text.length}`);
        return;
      }

      for (const skillNode of nodes) {
        if (!skillNode || !skillNode.id) continue;

        addLog(`Identified: ${skillNode.label} (${skillNode.id})`, 'success');

        const textToEmbed = `Type: ${skillNode.type || 'skill'}
Label: ${skillNode.label}
Aliases: ${(skillNode.aliases || []).join(', ')}
Description: ${skillNode.description}
Tags: ${(skillNode.tags || []).join(', ')}
Evidence: ${skillNode.evidenceSnippet}
Attributes: ${JSON.stringify(skillNode.attributes || {})}
Persona: ${JSON.stringify(skillNode.persona || {})}`;

        const enrichedNode = {
          ...skillNode,
          sourceFile: sourceName,
          sourceType: sourceType,
          contentHash: chunkObj.metadata?.contentHash
        };

        const stableId = `${skillNode.id}_${chunkObj.metadata?.contentHash || 'legacy'}`;

                // Pass postProcess instructions for the embedding task
                const embedding = await Distributor.getInstance().dispatch('EMBEDDING', textToEmbed, {
                  postProcess: {
                    action: 'UPSERT_VECTOR',
                    enrichedNode,
                    vectorData: {
                      id: stableId,
                      text: textToEmbed,
                      metadata: {
                        source: 'expertise',
                        skillId: skillNode.id,
                        type: skillNode.type,
                        label: skillNode.label,
                        contentHash: chunkObj.metadata?.contentHash,
                        attributes: skillNode.attributes,
                        persona: skillNode.persona,
                        aliases: skillNode.aliases,
                        tags: skillNode.tags,
                        description: skillNode.description,
                        evidenceSnippet: skillNode.evidenceSnippet,
                        rawText: chunkObj.text,
                        sourceType: sourceType,
                        ...chunkObj.metadata
                      }
                    }
                  }
                }, 'NORMAL');

        // Note: The Distributor will now handle the actual fetch calls via postProcess
        // but we still do it here for the immediate UI session if it didn't reload.
        // Actually, to avoid double-upserting, we should let the Distributor handle it exclusively,
        // OR we can just rely on the Distributor's postProcess and not await the upsert here.
        // But since we want the UI to show "Appended to Git Node", we can just let the Distributor do it
        // and we can just log success here. The backend upsert is idempotent anyway.
        
        // We'll let the Distributor's postProcess handle the actual network calls to avoid duplication.
        // The postProcess runs synchronously before resolve() is called.
        
        addLog(`Appended to Git Node: ${skillNode.id}.json`, 'success');
      }
    } catch (err: any) {
      addLog(`Error processing ${sourceName}: ${err.message}`, 'error');
    }
  };

  const cancelUpload = () => {
    updateGlobalUploadState({ cancelUpload: true, uploadStatus: "Operation cancelling..." });
  };

  const pauseEmbedding = () => {
    updateGlobalUploadState({ isPaused: true, uploadStatus: "Pausing embedding..." });
  };

  const handleEmbedSelected = async () => {
    if (globalUploadState.isEmbedding) return;
    
    const tasksToEmbed = globalUploadState.pendingTasks.filter(t => selectedToEmbed.has(t.sourceName));
    if (tasksToEmbed.length === 0) return;

    updateGlobalUploadState({
      isEmbedding: true,
      cancelUpload: false,
      isPaused: false,
      uploadStatus: `Queuing ${tasksToEmbed.length} chunks via Distributor batch...`
    });

    const executionPromises = tasksToEmbed.map(async (task) => {
        if (globalUploadState.cancelUpload || globalUploadState.isPaused) {
            return;
        }

        try {
            await processTriageAndAppend(task.chunkObj, task.sourceName, task.sourceType as any);
            
            // Remove processed task gracefully on resolution
            const currentTasks = globalUploadState.pendingTasks.filter(t => t !== task);
            updateGlobalUploadState({ pendingTasks: currentTasks });
        } catch (e) {
            console.error("Task execution failed", e);
        }
    });

    // Wait for all the distributed tasks to settle via the Distributor network
    await Promise.all(executionPromises);

    if (globalUploadState.cancelUpload) {
      updateGlobalUploadState({ isEmbedding: false, uploadStatus: "Embedding cancelled." });
    } else if (globalUploadState.isPaused) {
      updateGlobalUploadState({ isEmbedding: false, uploadStatus: "Embedding paused." });
    } else {
      updateGlobalUploadState({ isEmbedding: false, uploadStatus: "Embedding complete.", isPaused: false });
    }
  };

  const handleFileSelect = (files: File[]) => {
      // Just enqueue them
      const newFiles = [...globalUploadState.queuedFiles, ...files];
      updateGlobalUploadState({ queuedFiles: newFiles });
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
      const target = event.target;
      const files = target.files ? Array.from(target.files) : [];
      if (files.length === 0) return;
      handleFileSelect(files);
      if ('value' in event.target) {
          event.target.value = '';
      }
  };

  const handleParseSelected = async () => {
    if (globalUploadState.isUploading) return;
    
    const filesToParse = globalUploadState.queuedFiles.filter(f => selectedToParse.has(f.name));
    if (filesToParse.length === 0) return;

    updateGlobalUploadState({
      isUploading: true,
      cancelUpload: false,
      failedFiles: [],
      uploadStatus: `Uploading and parsing ${filesToParse.length} file(s)...`
    });

    let successCount = 0;
    const currentFailures: {name: string, error: string}[] = [];
    let remainingFiles = [...globalUploadState.queuedFiles];

    for (let i = 0; i < filesToParse.length; i++) {
      if (globalUploadState.cancelUpload) {
        addLog("Upload cancelled by user.", "warning");
        break;
      }
      
      const file = filesToParse[i];
      
      if (file.size === 0) {
        currentFailures.push({ name: file.name, error: "0-byte file" });
        remainingFiles = remainingFiles.filter(f => f !== file);
        updateGlobalUploadState({ queuedFiles: remainingFiles });
        continue;
      }

      const formData = new FormData();
      formData.append('file', file);

      try {
        const res = await fetch('/api/ingest/file', {
          method: 'POST',
          body: formData,
        });
        const data = await res.json();
        
        let fileQueueMatches = remainingFiles.filter(f => f.name === file.name);
        // Only strip out one instance (the one we just processed) in case duplicates with same name exist
        const idxMatched = remainingFiles.indexOf(file);
        if (idxMatched > -1) remainingFiles.splice(idxMatched, 1);

        if (data.status === 'SUCCESS') {
          const chunks = data.chunks || [];
          const newTasks: any[] = [];
          for (const chunkObj of chunks) {
            if (globalUploadState.cancelUpload) break;
            newTasks.push({ chunkObj, sourceName: file.name, sourceType: 'DOCUMENT' });
          }
          if (!globalUploadState.cancelUpload) {
            updateGlobalUploadState({ 
                pendingTasks: [...globalUploadState.pendingTasks, ...newTasks],
                queuedFiles: [...remainingFiles]
            });
            successCount++;
          }
        } else {
          currentFailures.push({ name: file.name, error: data.error || "Unknown server error" });
          updateGlobalUploadState({ queuedFiles: [...remainingFiles] });
        }
      } catch (e: any) {
        currentFailures.push({ name: file.name, error: e.message || "Network error" });
        const idxMatched = remainingFiles.indexOf(file);
        if (idxMatched > -1) remainingFiles.splice(idxMatched, 1);
        updateGlobalUploadState({ queuedFiles: [...remainingFiles] });
      }
    }

    if (globalUploadState.cancelUpload) {
        updateGlobalUploadState({ isUploading: false, uploadStatus: "Parse cancelled." });
    } else {
        updateGlobalUploadState({
          failedFiles: currentFailures,
          uploadStatus: `Parse complete. Handled ${successCount} files. ${currentFailures.length > 0 ? `Failed: ${currentFailures.length}` : ''}`,
          isUploading: false
        });
    }
  };

  // VSO State
  const [isVsoIngesting, setIsVsoIngesting] = useState(false);
  const [vsoStatus, setVsoStatus] = useState<string | null>(null);

  const handleGithubIngest = async () => {
    setIsGithubIngesting(true);
    setGithubStatus("Connecting to GitHub...");
    let queuedCount = 0;
    try {
      const res = await fetch('/api/github/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });

      if (!res.body) throw new Error("ReadableStream not supported in this browser.");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const data = JSON.parse(line);
            if (data.type === 'progress') {
              setGithubStatus(data.message);
            } else if (data.type === 'chunk') {
              const chunkObj = data.chunk;
              processTriageAndAppend(chunkObj, chunkObj.metadata?.path || chunkObj.metadata?.repo || 'GitHub Item', 'REPOSITORY');
              queuedCount++;
              setGithubStatus(`Queued ${queuedCount} components from GitHub...`);
              // Push directly to global stats 
              globalKnowledgeBaseStats.componentsIndexed++;
            } else if (data.type === 'error') {
              setGithubStatus(`Error: ${data.message}`);
              addLog(`GitHub Ingest Error: ${data.message}`, 'error');
            } else if (data.type === 'done') {
              setGithubStatus(`Successfully scheduled ${queuedCount} components for ingestion.`);
              addLog(`GitHub Sync queued ${queuedCount} components.`, 'success');
            }
          } catch(e) {
            console.warn("Failed to parse ndjson", line);
          }
        }
      }
    } catch (e: any) {
      setGithubStatus(`Ingestion failed: ${e.message}`);
      addLog(`GitHub Sync failed: ${e.message}`, 'error');
    } finally {
      setIsGithubIngesting(false);
    }
  };

  const handleVsoIngest = async () => {
    setIsVsoIngesting(true);
    setVsoStatus("Connecting to Azure DevOps...");
    let queuedCount = 0;
    try {
      const res = await fetch('/api/vso/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });

      if (!res.body) throw new Error("ReadableStream not supported in this browser.");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const data = JSON.parse(line);
            
            if (data.type === 'progress') {
              setVsoStatus(`${data.message}`);
              addLog(data.message, 'info');
            } else if (data.type === 'chunk') {
              const chunkObj = data.chunk;
              processTriageAndAppend(chunkObj, chunkObj.metadata?.path || chunkObj.metadata?.repo || 'VSO Item', 'REPOSITORY');
              queuedCount++;
            } else if (data.type === 'error') {
              setVsoStatus(`Error: ${data.message}`);
            } else if (data.type === 'done') {
              setVsoStatus(`Successfully queued ${queuedCount} chunks of Azure DevOps history and code for embedding.`);
            }
          } catch (e) {
            console.warn("Failed to parse stream line:", line, e);
          }
        }
      }
    } catch (e: any) {
      setVsoStatus(`Error: ${e.message}`);
    }
    setIsVsoIngesting(false);
  };

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS' && event.data?.provider === 'stackexchange') {
        setAccessToken(event.data.token);
      }
    };
    window.addEventListener('message', handleMessage);

    // Prevent default drag behaviors globally to stop files from opening in the browser
    const preventDefault = (e: DragEvent) => {
      e.preventDefault();
    };
    window.addEventListener('dragover', preventDefault);
    window.addEventListener('drop', preventDefault);

    return () => {
      window.removeEventListener('message', handleMessage);
      window.removeEventListener('dragover', preventDefault);
      window.removeEventListener('drop', preventDefault);
    };
  }, []);

  const handleStackLogin = async () => {
    const authWindow = window.open('', 'oauth_popup', 'width=600,height=700');
    if (!authWindow) {
      alert('Popup blocked. Please allow popups for this site.');
      return;
    }
    try {
      // Force 127.0.0.1 for local dev to match Stack Apps OAuth domain, otherwise use origin
      const origin = window.location.origin.replace('localhost', '127.0.0.1');
      const redirectUri = `${origin}/api/auth/stackexchange/callback`;
      const res = await fetch(`/api/auth/stackexchange/url?redirect_uri=${encodeURIComponent(redirectUri)}`);
      const data = await res.json();
      if (data.url) {
        authWindow.location.href = data.url;
      } else {
        authWindow.close();
      }
    } catch (e) {
      console.error("Login error", e);
      authWindow.close();
    }
  };

  const handleStackIngest = async () => {
    if (!userId) return alert("Please enter your Stack Exchange User ID.");
    setIsIngesting(true);
    setIngestStatus("Fetching complete interactions across 21 sites... this may take a minute.");
    try {
      const res = await fetch('/api/stackexchange/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, accessToken })
      });
      
      const contentType = res.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await res.text();
        throw new Error(`Server returned non-JSON response (Status: ${res.status}). This usually indicates a timeout or proxy error. Response snippet: ${text.substring(0, 100)}...`);
      }

      const data = await res.json();
      if (data.status === 'SUCCESS') {
        const chunks = data.chunks || [];
        setIngestStatus(`Fetched ${chunks.length} chunks. Dispatching to AI for triage and embedding...`);
        
        let indexedCount = 0;
        for (const chunkObj of chunks) {
            try {
                await processTriageAndAppend(chunkObj, 'StackExchange', 'STACK_EXCHANGE');
                indexedCount++;
                setIngestStatus(`Processed ${indexedCount}/${chunks.length} chunks...`);
            } catch (err: any) {
                console.warn(`Failed to process chunk ${chunkObj.id}:`, err);
            }
        }
        setIngestStatus(`Successfully processed ${indexedCount} chunks of evidence. Periodic sync is ${autoSync ? 'enabled' : 'disabled'}.`);
      } else {
        setIngestStatus(`Error: ${data.error}`);
      }
    } catch (e: any) {
      setIngestStatus(`Error: ${e.message}`);
    }
    setIsIngesting(false);
  };

  return (
    <div className="h-full overflow-y-auto p-6 bg-slate-900 text-slate-200">
      <div className="max-w-5xl mx-auto space-y-6">
        
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Database className="text-emerald-400" />
              Knowledge Base & RAG Ingestion
            </h1>
            <p className="text-slate-400 mt-2 text-sm">
              Manage the data sources that power your Resume RAG and Evidence RAG.
            </p>
          </div>
          
          {/* Distributor Real-time Status */}
          {queueStatus && (queueStatus.inboxCount > 0 || queueStatus.latchCount > 0 || isUploading) && (
             <div className="bg-slate-800 border border-slate-700 rounded-lg p-3 text-xs flex items-center gap-4">
                <div className="flex flex-col">
                  <span className="text-slate-400 font-semibold uppercase">Queue Size</span>
                  <span className="text-white font-mono text-lg">{queueStatus.inboxCount + queueStatus.latchCount}</span>
                </div>
                <div className="h-8 w-px bg-slate-700"></div>
                <div className="flex flex-col">
                  <span className="text-slate-400 font-semibold uppercase">Est. Time</span>
                  <span className="text-emerald-400 font-mono text-lg">
                    {Math.ceil(((queueStatus.inboxCount + queueStatus.latchCount) * 30) / 60)}m
                  </span>
                </div>
                <div className="h-8 w-px bg-slate-700"></div>
                <div className="flex flex-col">
                  <span className="text-slate-400 font-semibold uppercase">Clock</span>
                  <div className="w-16 h-2 bg-slate-900 rounded-full mt-2 overflow-hidden relative">
                    <div className="h-full bg-emerald-500 transition-all duration-1000 ease-linear" style={{ width: `${queueStatus.pctComplete}%` }}></div>
                  </div>
                </div>
             </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex space-x-2 border-b border-slate-700 mb-6">
          <button onClick={() => setActiveTab('resume')} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'resume' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
            <div className="flex items-center gap-2"><HardDrive size={16}/> Resume RAG (Local/OneDrive)</div>
          </button>
          <button onClick={() => setActiveTab('stack')} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'stack' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
            <div className="flex items-center gap-2"><MessageSquare size={16}/> Stack Exchange</div>
          </button>
          <button onClick={() => setActiveTab('vso')} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'vso' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
            <div className="flex items-center gap-2"><Code size={16}/> Visual Studio Online</div>
          </button>
          <button onClick={() => setActiveTab('github')} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'github' ? 'border-slate-300 text-slate-200' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
            <div className="flex items-center gap-2"><Github size={16}/> GitHub</div>
          </button>
          <button onClick={() => setActiveTab('inspiration')} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'inspiration' ? 'border-amber-500 text-amber-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
            <div className="flex items-center gap-2"><MessageSquare size={16}/> Inspiration (Social/Web)</div>
          </button>
          <button onClick={() => setActiveTab('kaggle')} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'kaggle' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
            <div className="flex items-center gap-2"><BrainCircuit size={16}/> Kaggle</div>
          </button>
          <button onClick={() => setActiveTab('database')} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'database' ? 'border-purple-500 text-purple-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
            <div className="flex items-center gap-2"><Database size={16}/> Vector DB</div>
          </button>
        </div>

        {/* Tab Content */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          
          {activeTab === 'resume' && (
            <div className="space-y-4 animate-in fade-in">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <FolderSync className="text-emerald-400" /> Local & OneDrive Sync
              </h2>
              <p className="text-sm text-slate-400">
                Upload your historical artifacts to build the Resume RAG. Supported formats: .pdf, .docx, .txt, .md, .xmind, .mmap, .map, .xlsx, .pptx, .url, .html.
              </p>
              <div 
                className="p-8 border-2 border-dashed border-slate-600 rounded-lg bg-slate-900/50 flex flex-col items-center justify-center text-center space-y-4 hover:border-emerald-500/50 transition-colors relative"
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onDrop={async (e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  
                  const items = e.dataTransfer.items;
                  if (items && items.length > 0) {
                    const files: File[] = [];
                    
                    const traverseFileTree = async (item: any, path: string = '') => {
                      if (item.isFile) {
                        const file = await new Promise<File>((resolve) => item.file(resolve));
                        files.push(file);
                      } else if (item.isDirectory) {
                        const dirReader = item.createReader();
                        
                        const readAllEntries = async () => {
                          let allEntries: any[] = [];
                          let readEntries = async () => {
                            const entries = await new Promise<any[]>((resolve) => dirReader.readEntries(resolve));
                            if (entries.length > 0) {
                              allEntries = allEntries.concat(entries);
                              await readEntries();
                            }
                          };
                          await readEntries();
                          return allEntries;
                        };
                        
                        const entries = await readAllEntries();
                        for (const entry of entries) {
                          await traverseFileTree(entry, path + item.name + "/");
                        }
                      }
                    };

                    for (let i = 0; i < items.length; i++) {
                      const item = items[i].webkitGetAsEntry();
                      if (item) {
                        await traverseFileTree(item);
                      }
                    }
                    
                    if (files.length > 0) {
                      handleFileUpload({ target: { files } } as any);
                    }
                  } else if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                    handleFileUpload({ target: { files: Array.from(e.dataTransfer.files) } } as any);
                  }
                }}
              >
                <Cloud size={48} className="text-slate-500" />
                <div className="text-sm text-slate-300">
                  Drag and drop files here, or click to browse.
                  <br/>
                  <span className="text-xs text-slate-500 mt-2 block">Mind maps will be parsed to extract all text, notes, and comments.</span>
                </div>
                
                <input 
                  type="file" 
                  multiple 
                  accept=".pdf,.docx,.txt,.md,.xmind,.mmap,.map,.mmp,.png,.jpg,.jpeg,.gif,.svg,.xlsx,.xlsm,.xlsb,.pptx,.url,.html,.htm,.xmt,.r,.m,.vpp,.rtf"
                  onChange={handleFileUpload}
                  className={`absolute inset-0 w-full h-full opacity-0 cursor-pointer ${isUploading ? 'cursor-not-allowed' : ''}`}
                />
                
                <div className="flex gap-2">
                  <button 
                    disabled={isUploading}
                    className="bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white px-6 py-2 rounded-lg text-sm transition-colors pointer-events-none"
                  >
                    {isUploading ? 'Parsing...' : 'Browse Files'}
                  </button>

                  {(isUploading || isEmbedding || (pendingTasks && pendingTasks.length > 0) || (uploadState.queuedFiles.length > 0)) && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); cancelUpload(); }}
                      className="bg-rose-600 hover:bg-rose-500 text-white px-6 py-2 rounded-lg text-sm transition-colors z-10 relative pointer-events-auto"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>

              {/* Lists Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 relative z-10">
                {/* Queue List (Files to Parse) */}
                <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-4 flex flex-col">
                  <h3 className="text-md font-semibold text-white mb-2 flex justify-between items-center">
                    <span>Files to Parse ({uploadState.queuedFiles.length})</span>
                    <div className="flex gap-2 text-xs">
                      <button onClick={() => setSelectedToParse(new Set(uploadState.queuedFiles.map(f => f.name)))} className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 pointer-events-auto">All</button>
                      <button onClick={() => setSelectedToParse(new Set())} className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 pointer-events-auto">None</button>
                      <button onClick={() => { setUploadState(prev => ({ ...prev, queuedFiles: [] })); setSelectedToParse(new Set()); }} className="px-2 py-1 bg-rose-900/50 hover:bg-rose-800/50 rounded text-rose-300 pointer-events-auto">Clear</button>
                    </div>
                  </h3>
                  <div className="flex-1 overflow-y-auto max-h-64 space-y-1 bg-slate-950/50 rounded border border-slate-800 p-2 mb-4">
                    {uploadState.queuedFiles.length === 0 ? (
                      <div className="text-slate-500 text-sm text-center py-4">No files staged.</div>
                    ) : (
                      uploadState.queuedFiles.map((f, i) => (
                        <div key={`${f.name}-${i}`} className="flex items-center gap-2 text-sm text-slate-300">
                          <input type="checkbox" checked={selectedToParse.has(f.name)} onChange={(e) => {
                            const next = new Set(selectedToParse);
                            if (e.target.checked) next.add(f.name);
                            else next.delete(f.name);
                            setSelectedToParse(next);
                          }} className="rounded bg-slate-800 border-slate-600 text-emerald-500 focus:ring-emerald-500 pointer-events-auto" />
                          <span className="truncate flex-1">{f.name}</span>
                        </div>
                      ))
                    )}
                  </div>
                  <button disabled={uploadState.queuedFiles.length === 0 || isUploading} onClick={handleParseSelected} className="bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white px-6 py-2 rounded-lg text-sm transition-colors w-full pointer-events-auto">
                    {isUploading ? 'Parsing...' : 'Parse Selected'}
                  </button>
                </div>

                {/* Pending List (Parsed chunks to Embed) */}
                <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-4 flex flex-col">
                  <h3 className="text-md font-semibold text-white mb-2 flex justify-between items-center">
                    <span>Parsed Files ({uploadState.pendingTasks.length} chunks)</span>
                    <div className="flex gap-2 text-xs">
                      <button onClick={() => setSelectedToEmbed(new Set(uploadState.pendingTasks.map(t => t.sourceName)))} className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 pointer-events-auto">All</button>
                      <button onClick={() => setSelectedToEmbed(new Set())} className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 pointer-events-auto">None</button>
                      <button onClick={() => { setUploadState(prev => ({ ...prev, pendingTasks: [] })); setSelectedToEmbed(new Set()); }} className="px-2 py-1 bg-rose-900/50 hover:bg-rose-800/50 rounded text-rose-300 pointer-events-auto">Clear</button>
                    </div>
                  </h3>
                  <div className="flex-1 overflow-y-auto max-h-64 space-y-1 bg-slate-950/50 rounded border border-slate-800 p-2 mb-4">
                    {uploadState.pendingTasks.length === 0 ? (
                      <div className="text-slate-500 text-sm text-center py-4">No parsed chunks.</div>
                    ) : (
                      Object.entries(
                        uploadState.pendingTasks.reduce((acc, task) => {
                          acc[task.sourceName] = (acc[task.sourceName] || 0) + 1;
                          return acc;
                        }, {} as Record<string, number>)
                      ).map(([source, count], i) => (
                        <div key={`${source}-${i}`} className="flex items-center gap-2 text-sm text-slate-300">
                          <input type="checkbox" checked={selectedToEmbed.has(source)} onChange={(e) => {
                            const next = new Set(selectedToEmbed);
                            if (e.target.checked) next.add(source);
                            else next.delete(source);
                            setSelectedToEmbed(next);
                          }} className="rounded bg-slate-800 border-slate-600 text-emerald-500 focus:ring-emerald-500 pointer-events-auto" />
                          <span className="truncate flex-1" title={source}>{source}</span>
                          <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded whitespace-nowrap">{count} chunks</span>
                        </div>
                      ))
                    )}
                  </div>
                  
                  <div className="flex gap-2">
                    <button disabled={uploadState.pendingTasks.filter(t => selectedToEmbed.has(t.sourceName)).length === 0 || isEmbedding} onClick={handleEmbedSelected} className="flex-1 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm transition-colors pointer-events-auto">
                      {isEmbedding && !isPaused ? 'Embedding...' : 'Embed Selected'}
                    </button>
                    {isEmbedding && !isPaused && (
                      <button onClick={pauseEmbedding} className="bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-lg text-sm transition-colors pointer-events-auto">Pause</button>
                    )}
                    {isPaused && (
                      <button onClick={handleEmbedSelected} className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm transition-colors pointer-events-auto">Resume</button>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 mt-4">
                <div className="flex-1 h-px bg-slate-700"></div>
                <span className="text-xs text-slate-500 uppercase font-semibold">OR</span>
                <div className="flex-1 h-px bg-slate-700"></div>
              </div>

              <div className="flex gap-2 mt-4">
                <input 
                  type="text" 
                  placeholder="Paste OneDrive or SharePoint sharing link..." 
                  className="flex-1 bg-slate-900/50 border border-slate-600 rounded-lg px-4 py-2 text-sm text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                  onKeyDown={async (e) => {
                    if (e.key === 'Enter') {
                      const url = e.currentTarget.value;
                      if (!url) return;
                      updateGlobalUploadState({
                        isUploading: true,
                        cancelUpload: false,
                        uploadStatus: 'Downloading file from cloud...'
                      });
                      try {
                        const res = await fetch('/api/ingest/url', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ url })
                        });
                        const data = await res.json();
                        if (data.status === 'SUCCESS') {
                          const chunks = data.chunks || [];
                          const newTasks: {chunkObj: any, sourceName: string, sourceType: string}[] = [];
                          for (const chunkObj of chunks) {
                            if (globalUploadState.cancelUpload) break;
                            newTasks.push({ chunkObj, sourceName: 'Cloud URL', sourceType: 'DOCUMENT' });
                          }
                          if (globalUploadState.cancelUpload) {
                            updateGlobalUploadState({ uploadStatus: 'Upload cancelled by user.', isUploading: false });
                          } else {
                            updateGlobalUploadState({ 
                              uploadStatus: `Parsed ${newTasks.length} chunks from cloud. Ready to embed.`,
                              pendingTasks: [...globalUploadState.pendingTasks, ...newTasks],
                              isUploading: false
                            });
                            e.currentTarget.value = '';
                          }
                        } else {
                          updateGlobalUploadState({ uploadStatus: `Error: ${data.error}` });
                        }
                      } catch (err: any) {
                        updateGlobalUploadState({ uploadStatus: `Error: ${err.message}` });
                      }
                      updateGlobalUploadState({ isUploading: false });
                    }
                  }}
                />
              </div>
              
              {uploadStatus && (
                <div className="mt-4 space-y-3">
                  <div className={`p-3 border rounded-lg text-sm flex items-center justify-between ${failedFiles.length > 0 ? 'bg-amber-400/10 border-amber-400/20 text-amber-400' : 'bg-emerald-400/10 border-emerald-400/20 text-emerald-400'}`}>
                    <div className="flex items-center gap-2">
                      {isUploading ? <RefreshCw size={16} className="animate-spin" /> : (failedFiles.length > 0 ? <ShieldAlert size={16} /> : <CheckCircle size={16} />)}
                      {uploadStatus}
                    </div>
                    {!isUploading && (
                      <button 
                        onClick={() => { updateGlobalUploadState({ uploadStatus: null, failedFiles: [] }); }}
                        className="text-xs hover:underline opacity-70"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  {failedFiles.length > 0 && (
                    <div className="bg-slate-900/80 border border-slate-700 rounded-lg overflow-hidden">
                      <div className="px-3 py-2 bg-slate-800 border-b border-slate-700 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        Failed Items ({failedFiles.length})
                      </div>
                      <div className="max-h-48 overflow-y-auto">
                        {failedFiles.map((f, idx) => (
                          <div key={idx} className="px-3 py-2 border-b border-slate-800 last:border-0 flex flex-col">
                            <span className="text-sm text-slate-200 font-medium">{f.name}</span>
                            <span className="text-xs text-rose-400/80">{f.error}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'stack' && (
            <div className="space-y-6 animate-in fade-in">
              <div>
                <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-2">
                  <MessageSquare className="text-indigo-400" /> Stack Exchange Evidence
                </h2>
                <p className="text-sm text-slate-400">
                  Ingest your complete interactions (questions, answers, comments, and public responses) across 21 sites. After the initial full ingest, the system will periodically check for new additions.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                {!accessToken ? (
                  <button onClick={handleStackLogin} className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2">
                    <LogIn size={16} /> Connect Account
                  </button>
                ) : (
                  <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium bg-emerald-400/10 px-3 py-1.5 rounded-md border border-emerald-400/20">
                    <CheckCircle size={16} /> Authenticated
                  </div>
                )}
                
                <div className="flex-1 flex gap-2 w-full">
                  <input 
                    type="text" 
                    placeholder="User ID (e.g., 123456)" 
                    value={userId}
                    onChange={e => setUserId(e.target.value)}
                    className="flex-1 bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                  <button 
                    onClick={handleStackIngest}
                    disabled={isIngesting || !userId}
                    className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap"
                  >
                    {isIngesting ? <RefreshCw size={16} className="animate-spin" /> : <Database size={16} />}
                    Full Ingest
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  id="auto-sync"
                  checked={autoSync}
                  onChange={e => setAutoSync(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="auto-sync" className="text-sm text-slate-300 select-none">
                  Periodically check for new additions automatically
                </label>
              </div>

              {ingestStatus && (
                <div className="text-sm text-slate-300 bg-slate-900 p-3 rounded-lg border border-slate-700">
                  {ingestStatus}
                </div>
              )}
            </div>
          )}

          {activeTab === 'vso' && (
            <div className="space-y-6 animate-in fade-in">
              <div>
                <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-2">
                  <Code className="text-blue-400" /> Visual Studio Online (Azure DevOps)
                </h2>
                <p className="text-sm text-slate-400">
                  Ingest your development history from Azure DevOps. This acts as the core record of your foundational projects, bridging your local experiments and OneNote documentation.
                </p>
              </div>

              <div className="bg-slate-900/50 p-5 rounded-lg border border-slate-700 space-y-4">
                <div className="flex items-center gap-3 p-3 bg-emerald-900/20 border border-emerald-500/30 rounded-lg text-emerald-400 text-sm">
                  <ShieldAlert size={20} />
                  <div>
                    <span className="font-bold">Securely Configured</span>
                    <p className="text-slate-300 text-xs mt-1">Using <code className="bg-slate-800 px-1 rounded">VSO_KEY</code> from environment variables. Organization: <code className="bg-slate-800 px-1 rounded">grldsndrs</code>.</p>
                  </div>
                </div>

                <div className="pt-2 flex gap-3">
                  <button 
                    onClick={handleVsoIngest}
                    disabled={isVsoIngesting}
                    className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                  >
                    {isVsoIngesting ? <RefreshCw size={16} className="animate-spin" /> : <Database size={16} />}
                    Connect & Ingest
                  </button>
                  {isVsoIngesting && (
                    <button 
                      onClick={() => {
                        setIsVsoIngesting(false);
                        setVsoStatus('Ingestion cancelled by user.');
                        addLog('VSO Ingestion cancelled by user.', 'warning');
                      }}
                      className="bg-slate-700 hover:bg-slate-600 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>

              {vsoStatus && (
                <div className="text-sm text-slate-300 bg-slate-900 p-3 rounded-lg border border-slate-700 flex items-start gap-2">
                  {isVsoIngesting ? <RefreshCw size={16} className="animate-spin text-blue-400 mt-0.5" /> : <CheckCircle size={16} className="text-emerald-400 mt-0.5" />}
                  <span className="flex-1">{vsoStatus}</span>
                </div>
              )}
            </div>
          )}

          {activeTab === 'github' && (
            <div className="space-y-6 animate-in fade-in">
              <div>
                <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-2">
                  <Github className="text-slate-400" /> Foundry Models
                </h2>
                <p className="text-sm text-slate-400">
                  Ingest all of your open source contributions and repositories using your GitHub token.
                </p>
              </div>

              <div className="bg-slate-900/50 p-5 rounded-lg border border-slate-700 space-y-4">
                <div className="flex items-center gap-3 p-3 bg-emerald-900/20 border border-emerald-500/30 rounded-lg text-emerald-400 text-sm">
                  <ShieldAlert size={20} />
                  <div>
                    <span className="font-bold">Securely Configured</span>
                    <p className="text-slate-300 text-xs mt-1">Using <code className="bg-slate-800 px-1 rounded">GITHUB_TOKEN</code> from environment variables.</p>
                  </div>
                </div>

                <div className="pt-2 flex gap-3">
                  <button 
                    onClick={handleGithubIngest}
                    disabled={isGithubIngesting}
                    className="bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                  >
                    {isGithubIngesting ? <RefreshCw size={16} className="animate-spin" /> : <Database size={16} />}
                    Connect & Ingest
                  </button>
                  {isGithubIngesting && (
                    <button 
                      onClick={() => {
                        setIsGithubIngesting(false);
                        setGithubStatus('Ingestion cancelled by user.');
                        addLog('GitHub Ingestion cancelled by user.', 'warning');
                      }}
                      className="bg-slate-700 hover:bg-slate-600 text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>

              {githubStatus && (
                <div className="text-sm text-slate-300 bg-slate-900 p-3 rounded-lg border border-slate-700 flex items-start gap-2">
                  {isGithubIngesting ? <RefreshCw size={16} className="animate-spin text-slate-400 mt-0.5" /> : <CheckCircle size={16} className="text-emerald-400 mt-0.5" />}
                  <span className="flex-1">{githubStatus}</span>
                </div>
              )}
            </div>
          )}

          {activeTab === 'inspiration' && (
            <div className="space-y-4 animate-in fade-in">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <MessageSquare className="text-amber-400" /> Inspiration & Library
              </h2>
              <p className="text-sm text-slate-400">
                Paste ideas, techniques, or Library references (code snippets, API docs) here. Select the right category and, optionally, affiliate them with a Project to ensure they resolve safely when referenced later.
              </p>
              
              <div className="bg-slate-900 border border-slate-700 p-4 rounded-xl space-y-4">
                <div className="flex gap-4 mb-4">
                  <select 
                    value={resourceCategory} 
                    onChange={(e) => setResourceCategory(e.target.value as 'EXTERNAL_INSPIRATION' | 'LIBRARY')}
                    className="bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-amber-500 w-64"
                  >
                    <option value="EXTERNAL_INSPIRATION">Inspiration / Ideas</option>
                    <option value="LIBRARY">Reference / Library</option>
                  </select>
                </div>
                <div className="flex gap-2">
                  <div className="flex-1 relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                      <Link size={16} />
                    </div>
                    <input 
                      type="url" 
                      placeholder="Paste LinkedIn post URL (or embed iframe code) or Article URL..." 
                      className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
                      value={inspirationUrl}
                      onChange={(e) => setInspirationUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleInspirationUrlSubmit();
                        }
                      }}
                    />
                  </div>
                  <button 
                    onClick={handleInspirationUrlSubmit}
                    disabled={!inspirationUrl.trim() || isUploading}
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-medium text-sm transition-colors whitespace-nowrap"
                  >
                    Ingest URL
                  </button>
                </div>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-700"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-slate-900 text-slate-500">OR</span>
                  </div>
                </div>

                <div>
                  <textarea 
                    className="w-full h-32 bg-slate-800 border border-slate-700 text-white rounded-lg p-3 text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors resize-none mb-2"
                    placeholder="Paste the raw text of the idea/technique here..."
                    value={inspirationText}
                    onChange={(e) => setInspirationText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && e.metaKey) {
                        e.preventDefault();
                        handleInspirationTextSubmit();
                      }
                    }}
                  ></textarea>
                  <div className="flex justify-between items-center">
                    <div className="text-xs text-slate-500">Press Cmd+Enter (or Ctrl+Enter) to ingest</div>
                    <button 
                      onClick={handleInspirationTextSubmit}
                      disabled={!inspirationText.trim() || isUploading}
                      className="px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-medium text-sm transition-colors"
                    >
                      Ingest Text
                    </button>
                  </div>
                </div>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-700"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-slate-900 text-slate-500">OR</span>
                  </div>
                </div>

                <div>
                   <div className="border border-slate-700 bg-slate-800 rounded-lg p-4 flex flex-col items-center justify-center space-y-3">
                     <span className="text-sm text-slate-300">Upload a full file (PDF, TXT, DOCX, html) for Inspiration/Library</span>
                     <label className="cursor-pointer bg-slate-700 hover:bg-slate-600 px-6 py-2 rounded-lg text-sm text-white font-medium transition-colors disabled:opacity-50 inline-flex">
                        <input type="file" className="hidden" accept=".pdf,.doc,.docx,.txt,.md,.html,.htm" onChange={handleInspirationFileSubmit} disabled={isUploading} />
                        Select File
                     </label>
                   </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'kaggle' && (
            <div className="space-y-4 animate-in fade-in">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <BrainCircuit className="text-cyan-400" /> Kaggle
              </h2>
              <p className="text-sm text-slate-400">
                [Placeholder] Connect to Kaggle to ingest notebook code, competition results, and forum discussions as evidence of data science and machine learning competencies.
              </p>
              <button className="bg-slate-700 text-slate-400 px-4 py-2 rounded-lg text-sm cursor-not-allowed">
                Integration Coming Soon
              </button>
            </div>
          )}

          {activeTab === 'database' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Header & Controls */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-700 p-4 rounded-xl">
                <div>
                  <div className="flex items-center gap-2">
                    <Database className="text-purple-400" size={22} />
                    <h2 className="text-lg font-bold text-white tracking-wide">
                      Multi-Silo Discovery Dashboard
                    </h2>
                    {siloTelemetry && (
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${
                        siloTelemetry.global.totalParityGap === 0 
                          ? "bg-emerald-950 text-emerald-400 border border-emerald-500/40" 
                          : "bg-amber-950 text-amber-400 border border-amber-500/40"
                      }`}>
                        {siloTelemetry.global.totalParityGap === 0 ? "Parity: In Sync" : `Reconciliation Gap: ${siloTelemetry.global.totalParityGap}`}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Strategy C Live Telemetry: Differential parity scan across Vector DB, <span className="text-slate-300 font-mono">.nexus</span> Git backup lineages, and Distributor queue.
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button 
                    onClick={() => {
                      fetchSiloTelemetry();
                      fetchDatabase();
                    }}
                    disabled={isFetchingTelemetry || isFetchingDb}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors disabled:opacity-50 shadow-sm"
                  >
                    <RefreshCw size={13} className={isFetchingTelemetry || isFetchingDb ? "animate-spin text-purple-400" : ""} />
                    Refresh Telemetry
                  </button>

                  <button 
                    onClick={handleReconcileAll}
                    disabled={isReconcilingAll || (siloTelemetry?.global?.totalParityGap === 0)}
                    className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-md"
                  >
                    {isReconcilingAll ? (
                      <>
                        <RefreshCw size={13} className="animate-spin" />
                        Reconciling All...
                      </>
                    ) : (
                      <>
                        <Zap size={13} className="text-amber-300" />
                        Reconcile All Desynced
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Strategy C Live Status Alert */}
              {reconcileStatusMsg && (
                <div className="bg-purple-950/40 border border-purple-500/40 text-purple-200 px-4 py-2.5 rounded-lg text-xs flex items-center justify-between animate-in fade-in">
                  <div className="flex items-center gap-2">
                    <Activity size={14} className="text-purple-400 animate-pulse" />
                    <span>{reconcileStatusMsg}</span>
                  </div>
                  {isReconcilingAll && (
                    <span className="text-[11px] text-purple-400 font-mono">Strategy C Batching...</span>
                  )}
                </div>
              )}

              {/* Global Health & Distributor Telemetry Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {/* Metric 1: Vector DB */}
                <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-medium text-slate-400">Vector DB Store</span>
                    <Database size={15} className="text-purple-400" />
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-2xl font-bold font-mono text-white">
                      {siloTelemetry ? siloTelemetry.global.totalIndexedVectors : dbVectors.length}
                    </span>
                    <span className="text-xs text-slate-400">active vectors</span>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex justify-between">
                    <span>Vectorized: <span className="text-emerald-400 font-mono">{siloTelemetry?.global?.totalVectorized ?? dbVectors.length}</span></span>
                    <span>Pending: <span className="text-amber-400 font-mono">{siloTelemetry?.global?.totalUnvectorized ?? 0}</span></span>
                  </div>
                </div>

                {/* Metric 2: Git Storage Backup */}
                <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-medium text-slate-400">.nexus Git Backup</span>
                    <GitBranch size={15} className="text-blue-400" />
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-2xl font-bold font-mono text-blue-400">
                      {siloTelemetry ? siloTelemetry.global.totalGitBackups : (scanResult?.totalRawChunksInNexus ?? '...')}
                    </span>
                    <span className="text-xs text-slate-400">persisted chunks</span>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex justify-between">
                    <span>Lineages: <span className="text-slate-300 font-mono">5 active</span></span>
                    <span className="text-emerald-400">Immunity store</span>
                  </div>
                </div>

                {/* Metric 3: Parity Gap */}
                <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-medium text-slate-400">Differential Parity Gap</span>
                    <Layers size={15} className={siloTelemetry?.global?.totalParityGap === 0 ? "text-emerald-400" : "text-amber-400"} />
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className={`text-2xl font-bold font-mono ${
                      (siloTelemetry?.global?.totalParityGap ?? 0) === 0 ? "text-emerald-400" : "text-amber-400"
                    }`}>
                      {siloTelemetry ? siloTelemetry.global.totalParityGap : (scanResult?.overallGap ?? 0)}
                    </span>
                    <span className="text-xs text-slate-400">missing embeddings</span>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] flex justify-between">
                    <span className="text-slate-400">Parity Status:</span>
                    <span className={`font-semibold ${
                      (siloTelemetry?.global?.totalParityGap ?? 0) === 0 ? "text-emerald-400" : "text-amber-400"
                    }`}>
                      {(siloTelemetry?.global?.totalParityGap ?? 0) === 0 ? "100% IN SYNC" : "DESYNC DETECTED"}
                    </span>
                  </div>
                </div>

                {/* Metric 4: Distributor Queue Heartbeat */}
                <div className="bg-slate-900 border border-slate-800 p-3.5 rounded-xl flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-medium text-slate-400">Distributor Heartbeat</span>
                    <Cpu size={15} className="text-cyan-400" />
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className={`inline-block w-2.5 h-2.5 rounded-full ${
                        queueStatus?.clockState === 'HIGH' ? "bg-amber-400 animate-ping" : "bg-emerald-400"
                      }`} />
                      <span className="font-mono text-sm font-semibold text-slate-200">
                        {queueStatus?.clockState || 'LOW'} CLOCK
                      </span>
                    </div>
                    <span className="text-xs font-mono text-cyan-400">
                      {queueStatus?.pctComplete ?? 0}% cycle
                    </span>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex justify-between">
                    <span>Inbox: <span className="text-slate-200 font-mono">{queueStatus?.inboxCount ?? 0}</span></span>
                    <span>Latch: <span className="text-slate-200 font-mono">{queueStatus?.latchCount ?? 0}</span></span>
                    <span>Cycle: <span className="text-slate-300 font-mono">30s</span></span>
                  </div>
                </div>
              </div>

              {/* 5-Card Silo Telemetry Matrix */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                    <Layers size={15} className="text-purple-400" /> Multi-Silo Knowledge Parity Matrix
                  </h3>
                  <span className="text-xs text-slate-500">
                    5 Taxonomy Silos Monitored
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5">
                  {/* Render 5 Silo Cards */}
                  {siloTelemetry ? (
                    Object.keys(siloTelemetry.silos).map((siloKey) => {
                      const silo = siloTelemetry.silos[siloKey];
                      const isDesynced = silo.missingInDb > 0;
                      const isReconciling = reconcilingSilos[siloKey] || isReconcilingAll;

                      return (
                        <div 
                          key={siloKey} 
                          className={`bg-slate-900 border rounded-xl p-4 flex flex-col justify-between transition-all ${
                            isDesynced 
                              ? "border-amber-500/40 shadow-amber-950/20 shadow-md bg-slate-900/90" 
                              : "border-slate-800 hover:border-slate-700"
                          }`}
                        >
                          <div>
                            {/* Card Header */}
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <div>
                                <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                                  {siloKey === 'DOCUMENT' && <FileText size={14} className="text-emerald-400" />}
                                  {siloKey === 'REPOSITORY' && <Code size={14} className="text-blue-400" />}
                                  {siloKey === 'STACK_EXCHANGE' && <MessageSquare size={14} className="text-indigo-400" />}
                                  {siloKey === 'LIBRARY' && <Sparkles size={14} className="text-amber-400" />}
                                  {siloKey === 'NATIVE_DRILL' && <BrainCircuit size={14} className="text-purple-400" />}
                                  {silo.name}
                                </h4>
                                <span className="text-[10px] font-mono text-slate-500 block mt-0.5">
                                  lineage/{silo.primaryBranch}
                                </span>
                              </div>

                              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider shrink-0 ${
                                silo.status === 'IN_SYNC' ? "bg-emerald-950 text-emerald-400 border border-emerald-500/30" :
                                silo.status === 'DESYNCHRONIZED' ? "bg-rose-950 text-rose-300 border border-rose-500/30" :
                                silo.status === 'UNBACKED' ? "bg-blue-950 text-blue-300 border border-blue-500/30" :
                                "bg-slate-800 text-slate-400 border border-slate-700"
                              }`}>
                                {silo.status.replace('_', ' ')}
                              </span>
                            </div>

                            {/* Telemetry Details */}
                            <div className="space-y-2 mt-3 text-xs bg-slate-950/50 p-2.5 rounded-lg border border-slate-800/80">
                              <div className="flex justify-between items-center">
                                <span className="text-slate-400">Vector DB:</span>
                                <span className="font-mono text-white font-medium">{silo.indexedVectors} nodes</span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-slate-400">Git Lineage:</span>
                                <span className="font-mono text-blue-300 font-medium">{silo.gitBackups} chunks</span>
                              </div>
                              <div className="flex justify-between items-center pt-1 border-t border-slate-800">
                                <span className="text-slate-400">Parity Delta:</span>
                                <span className={`font-mono font-bold ${isDesynced ? "text-rose-400" : "text-emerald-400"}`}>
                                  {silo.missingInDb === 0 ? "0 (Synchronized)" : `${silo.missingInDb} missing`}
                                </span>
                              </div>
                            </div>

                            {/* Git Commit Hash Info */}
                            <div className="mt-2.5 text-[11px] text-slate-500 space-y-0.5 font-mono">
                              <div className="flex items-center gap-1 text-slate-400 truncate">
                                <GitBranch size={10} />
                                <span className="text-slate-300">{silo.lastCommit?.hash || 'none'}</span>
                                <span className="truncate text-slate-500 text-[10px]">· {silo.lastCommit?.message || 'No commits'}</span>
                              </div>
                            </div>
                          </div>

                          {/* Card Action Footer */}
                          <div className="mt-4 pt-3 border-t border-slate-800/80">
                            <button
                              onClick={() => handleReconcileSilo(siloKey)}
                              disabled={isReconciling || silo.missingInDb === 0}
                              className={`w-full py-1.5 px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                                isDesynced
                                  ? "bg-amber-600 hover:bg-amber-500 text-white shadow"
                                  : "bg-slate-800 hover:bg-slate-700 text-slate-400 border border-slate-700"
                              } disabled:opacity-40 disabled:cursor-not-allowed`}
                            >
                              {isReconciling ? (
                                <>
                                  <RefreshCw size={12} className="animate-spin" />
                                  <span>Reconciling...</span>
                                </>
                              ) : isDesynced ? (
                                <>
                                  <Zap size={12} className="text-amber-200" />
                                  <span>Reconcile Silo</span>
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 size={12} className="text-emerald-400" />
                                  <span>Silo In Sync</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    // Skeleton Loading Cards
                    [1, 2, 3, 4, 5].map(i => (
                      <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl p-4 animate-pulse space-y-3">
                        <div className="h-4 bg-slate-800 rounded w-2/3"></div>
                        <div className="h-16 bg-slate-950 rounded"></div>
                        <div className="h-8 bg-slate-800 rounded"></div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Vector Database Nodes Explorer */}
              <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-700 bg-slate-800/80 flex justify-between items-center flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <Database size={15} className="text-purple-400" />
                    <span className="text-sm font-semibold text-slate-200">Active Knowledge Store ({dbVectors.length} nodes)</span>
                  </div>
                  <span className="text-xs text-slate-400 font-mono">
                    Dim: 768 · Vector DB Status: Healthy
                  </span>
                </div>
                
                <div className="max-h-[380px] overflow-y-auto p-4 space-y-3">
                  {isFetchingDb && dbVectors.length === 0 ? (
                    <div className="text-center py-8 text-slate-500 flex items-center justify-center gap-2">
                      <RefreshCw size={14} className="animate-spin" /> Loading vector store...
                    </div>
                  ) : dbVectors.length === 0 ? (
                    <div className="text-center py-8 text-slate-500">Database is empty. Ingest knowledge documents or code to populate.</div>
                  ) : (
                    dbVectors.map((vec, i) => (
                      <div key={i} className="bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm">
                        <div className="flex justify-between items-start mb-2">
                          <span className="font-mono text-xs text-purple-400">{vec.id}</span>
                          <span className="text-xs text-slate-500">{new Date(vec.created_at).toLocaleString()}</span>
                        </div>
                        <div className="text-slate-300 mb-2 whitespace-pre-wrap line-clamp-3 text-xs">{vec.text}</div>
                        {vec.metadata && (
                          <div className="bg-slate-950 rounded p-2 text-xs font-mono text-slate-400 overflow-x-auto max-h-24">
                            {JSON.stringify(vec.metadata, null, 2)}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Discovery Log (Global) */}
      <div className="mt-6 bg-slate-900 border border-slate-700 rounded-lg overflow-hidden flex flex-col h-64 shrink-0">
        <div className="bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-700 flex justify-between items-center">
          <span>Discovery Log</span>
          <span className="text-emerald-400 flex items-center gap-1"><RefreshCw size={12} className={isUploading || isVsoIngesting || isIngesting ? "animate-spin" : ""} /> Live</span>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2 font-mono text-xs">
          {discoveryLog.length === 0 ? (
            <div className="text-slate-500 italic">Awaiting ingestion tasks...</div>
          ) : (
            discoveryLog.map((log, i) => (
              <div key={i} className="flex items-start gap-3">
                <span className="text-slate-500 shrink-0">[{log.timestamp}]</span>
                <span className={`
                  ${log.type === 'info' ? 'text-slate-300' : ''}
                  ${log.type === 'success' ? 'text-emerald-400' : ''}
                  ${log.type === 'warning' ? 'text-amber-400' : ''}
                  ${log.type === 'error' ? 'text-rose-400' : ''}
                `}>
                  {log.message}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
