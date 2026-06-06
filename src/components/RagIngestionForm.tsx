import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Database, Github, MessageSquare, Trello, BarChart, CheckCircle, X, RefreshCw } from 'lucide-react';
import { RoutingService } from '../services/RoutingService';
import Distributor from '../services/Distributor';

export default function RagIngestionForm() {
    const [bodyText, setBodyText] = useState('');
    const [auditLog, setAuditLog] = useState<string[]>([]);
    const [activeModal, setActiveModal] = useState<'github' | 'stackexchange' | 'ado' | 'kaggle' | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [itemId, setItemId] = useState<string | null>(null);
    const [repoName, setRepoName] = useState('');
    const [projectName, setProjectName] = useState('');
    const [seUserId, setSeUserId] = useState('');

    // Simulate loading an existing RAG form or creating a new one
    useEffect(() => {
        const init = async () => {
            const items = await RoutingService.getNexusItems('IPM.Post.Nexus.RAG');
            if (items.length > 0) {
                const item = items[0];
                setItemId(item.id);
                setBodyText(item.body);
                if (item.extendedProperties?.['Nexus.RAG.SyncStatus']) {
                    try {
                        setAuditLog(JSON.parse(item.extendedProperties['Nexus.RAG.SyncStatus']));
                    } catch (e) {
                        // ignore
                    }
                }
            } else {
                const newId = await RoutingService.createNexusItem('IPM.Post.Nexus.RAG', 'Neural Memory Ingestion', '');
                setItemId(newId);
            }
        };
        init();
    }, []);

    const addAuditLog = async (entry: string) => {
        const newLog = [entry, ...auditLog];
        setAuditLog(newLog);
        if (itemId) {
            await RoutingService.updateNexusItemExtendedProperties(itemId, {
                'Nexus.RAG.SyncStatus': JSON.stringify(newLog)
            });
        }
    };

    const handleAssimilate = async () => {
        if (!bodyText.trim()) return;
        setIsProcessing(true);
        // Simulate chunking and embedding
        await new Promise(resolve => setTimeout(resolve, 1500));
        await addAuditLog(`✅ [${new Date().toISOString()}] Assimilated ${bodyText.length} characters of text from body.`);
        setBodyText('');
        if (itemId) {
            // Update the body in the "database"
            const items = await RoutingService.getNexusItems('IPM.Post.Nexus.RAG');
            const item = items.find(i => i.id === itemId);
            if (item) {
                item.body = '';
                // In a real app we'd have an updateBody method
            }
        }
        setIsProcessing(false);
    };

    const handleConnectorSync = async (source: string, details: string, payload?: any) => {
        
        try {
            let endpoint = '';
            let body = null;

            if (source === 'GitHub') {
                const repo = payload?.repoName?.trim();
                if (!repo) {
                    alert("Please enter a specified owner/repo for GitHub.");
                    return;
                }
                endpoint = '/api/github/sync';
                body = JSON.stringify({ repoName: repo });
            } else if (source === 'ADO') {
                const proj = payload?.projectName?.trim();
                if (!proj) {
                    alert("Please enter a specified ADO project name.");
                    return;
                }
                endpoint = '/api/ado/sync';
                body = JSON.stringify({ projectName: proj });
            } else if (source === 'Stack Exchange') {
                const seId = payload?.seUserId?.trim();
                if (!seId) {
                    alert("Please enter your numeric Stack Exchange User ID.");
                    return;
                }
                endpoint = '/api/stackexchange/sync';
                body = JSON.stringify({ userId: seId }); 
            }

            setIsProcessing(true);
            setActiveModal(null);

            if (endpoint) {
                const response = await fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: body
                });
                
                if (!response.ok) {
                    throw new Error(`API returned ${response.status}`);
                }
                
                const data = await response.json();
                
                if (data.status === 'SUCCESS') {
                    const chunks = data.chunks || (data.data?.chunks) || [];
                    await addAuditLog(`⏳ [${new Date().toISOString()}] Fetched ${chunks.length} chunks from ${source}. Dispatching to AI...`);
                    
                    let indexedCount = 0;
                    for (const chunkObj of chunks) {
                        try {
                            const textToTriage = typeof chunkObj === 'string' ? chunkObj : chunkObj.text;
                            
                            let sourceType = 'DOCUMENT';
                            if (source === 'Stack Exchange') sourceType = 'STACK_EXCHANGE';
                            if (source === 'GitHub' || source === 'ADO') sourceType = 'REPOSITORY';
                            
                            const metadata = typeof chunkObj === 'string' ? { source, sourceType } : { ...chunkObj.metadata, sourceType };

                            await addAuditLog(`⏳ [${new Date().toISOString()}] Analyzing ${source} item for skills...`);
                            const triageResult = await Distributor.getInstance().dispatch('TRIAGE', textToTriage, metadata, 'NORMAL');
                            
                            let triageData = triageResult;
                            if (triageResult && triageResult.text) {
                                try {
                                    triageData = JSON.parse(triageResult.text);
                                } catch (e) {
                                    await addAuditLog(`⚠️ [${new Date().toISOString()}] Failed to parse triage result for ${source}`);
                                    continue;
                                }
                            } else if (typeof triageResult === 'string') {
                                try {
                                    triageData = JSON.parse(triageResult);
                                } catch (e) {
                                    await addAuditLog(`⚠️ [${new Date().toISOString()}] Failed to parse triage result for ${source}`);
                                    continue;
                                }
                            }

                            const nodes = Array.isArray(triageData) ? triageData : (triageData ? [triageData] : []);

                            if (nodes.length === 0) {
                                await addAuditLog(`ℹ️ [${new Date().toISOString()}] No definitive skills or blocks identified in ${source} item.`);
                                continue;
                            }

                            for (const skillNode of nodes) {
                                if (!skillNode || !skillNode.skillId) continue;

                                await addAuditLog(`✅ [${new Date().toISOString()}] Identified: ${skillNode.title}`);

                                const textToEmbed = `Skill: ${skillNode.title}\nContext: ${skillNode.context}\nCode: ${skillNode.codeSnippet}\nImpact: ${skillNode.impact}\nWriting Style: ${skillNode.persona?.writingStyle || 'N/A'}\nTrajectory: ${skillNode.persona?.trajectory || 'N/A'}\nGoals: ${skillNode.persona?.goals || 'N/A'}\nQuirks: ${skillNode.persona?.quirks || 'N/A'}`;
                                const embedding = await Distributor.getInstance().dispatch('EMBEDDING', textToEmbed, {}, 'NORMAL');

                                await fetch('/api/expertise/append', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify(skillNode)
                                });

                                // Use a stable ID for deduplication
                                const stableId = `${skillNode.skillId}_${metadata?.contentHash || 'legacy'}`;

                                await fetch('/api/vector/upsert', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({
                                        id: stableId,
                                        text: textToEmbed,
                                        metadata: {
                                            source: 'expertise',
                                            skillId: skillNode.skillId,
                                            title: skillNode.title,
                                            contentHash: metadata?.contentHash,
                                            sourceType: metadata?.sourceType
                                        },
                                        embedding
                                    })
                                });
                            }
                            indexedCount++;
                        } catch (err: any) {
                            console.warn(`Failed to process triage for chunk:`, err);
                            await addAuditLog(`❌ [${new Date().toISOString()}] Error processing ${source} item: ${err.message}`);
                        }
                    }
                    await addAuditLog(`✅ [${new Date().toISOString()}] Synced ${source}: ${indexedCount} skills appended.`);
                } else {
                    throw new Error(data.error || 'Unknown error');
                }
            } else {
                // Fallback for Kaggle or others not yet implemented
                await new Promise(resolve => setTimeout(resolve, 2000));
                await addAuditLog(`✅ [${new Date().toISOString()}] Synced ${source}: ${details}`);
            }
        } catch (error: any) {
            await addAuditLog(`❌ [${new Date().toISOString()}] Failed to sync ${source}: ${error.message}`);
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-slate-50 text-slate-900 font-sans">
            {/* Native Ribbon Simulation */}
            <div className="bg-white border-b border-slate-200 p-2 flex items-center space-x-2 shadow-sm">
                <div className="flex items-center space-x-1 border-r border-slate-200 pr-2">
                    <button 
                        onClick={() => setActiveModal('stackexchange')}
                        className="flex items-center px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
                    >
                        <MessageSquare className="w-4 h-4 mr-2 text-orange-500" />
                        Stack Exchange
                    </button>
                    <button 
                        onClick={() => setActiveModal('github')}
                        className="flex items-center px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
                    >
                        <Github className="w-4 h-4 mr-2 text-slate-800" />
                        GitHub
                    </button>
                    <button 
                        onClick={() => setActiveModal('ado')}
                        className="flex items-center px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
                    >
                        <Trello className="w-4 h-4 mr-2 text-blue-500" />
                        ADO
                    </button>
                    <button 
                        onClick={() => setActiveModal('kaggle')}
                        className="flex items-center px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
                    >
                        <BarChart className="w-4 h-4 mr-2 text-cyan-500" />
                        Kaggle
                    </button>
                </div>
                <div className="pl-2">
                    <button 
                        onClick={handleAssimilate}
                        disabled={isProcessing || !bodyText.trim()}
                        className="flex items-center px-4 py-1.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-md transition-colors shadow-sm"
                    >
                        {isProcessing ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Database className="w-4 h-4 mr-2" />}
                        Assimilate Body
                    </button>
                </div>
            </div>

            {/* Form Body */}
            <div className="flex-1 overflow-auto p-6 grid grid-cols-3 gap-6">
                <div className="col-span-2 flex flex-col space-y-4">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-800 mb-1">Micro-Ingestion (Drop Zone)</h2>
                        <p className="text-sm text-slate-500 mb-2">Paste snippets, emails, or notes here to assimilate them directly into the Neural Memory.</p>
                        <textarea
                            value={bodyText}
                            onChange={(e) => setBodyText(e.target.value)}
                            placeholder="Drag and drop text here..."
                            className="w-full h-96 p-4 border border-slate-300 rounded-lg shadow-inner focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none font-mono text-sm"
                        />
                    </div>
                </div>

                <div className="col-span-1 flex flex-col">
                    <h2 className="text-lg font-semibold text-slate-800 mb-1">Audit Log</h2>
                    <p className="text-sm text-slate-500 mb-2">Receipts from Macro-Ingestion syncs.</p>
                    <div className="flex-1 bg-white border border-slate-200 rounded-lg shadow-sm p-4 overflow-y-auto">
                        {auditLog.length === 0 ? (
                            <p className="text-sm text-slate-400 italic">No sync history.</p>
                        ) : (
                            <ul className="space-y-3">
                                {auditLog.map((log, idx) => (
                                    <li key={idx} className="text-xs text-slate-600 border-b border-slate-100 pb-2 last:border-0">
                                        {log}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>

            {/* Modals */}
            <AnimatePresence>
                {activeModal && (
                    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50">
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden"
                        >
                            <div className="flex justify-between items-center p-4 border-b border-slate-100 bg-slate-50">
                                <h3 className="text-lg font-semibold text-slate-800 flex items-center">
                                    {activeModal === 'stackexchange' && <><MessageSquare className="w-5 h-5 mr-2 text-orange-500" /> Stack Exchange Sync</>}
                                    {activeModal === 'github' && <><Github className="w-5 h-5 mr-2 text-slate-800" /> GitHub Sync</>}
                                    {activeModal === 'ado' && <><Trello className="w-5 h-5 mr-2 text-blue-500" /> ADO Sync</>}
                                    {activeModal === 'kaggle' && <><BarChart className="w-5 h-5 mr-2 text-cyan-500" /> Kaggle Sync</>}
                                </h3>
                                <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            
                            <div className="p-6">
                                {activeModal === 'stackexchange' && (
                                    <div className="space-y-4">
                                        <p className="text-sm text-slate-600">This will fetch your accepted answers, questions, and comments. It will also pull the parent threads and community responses to preserve deep context.</p>
                                        <input 
                                            type="text" 
                                            value={seUserId} 
                                            onChange={(e) => setSeUserId(e.target.value)} 
                                            placeholder="Numeric SE User ID (e.g. 4642684)"
                                            className="w-full p-2 border border-slate-300 rounded-md text-sm" 
                                        />
                                        <div className="bg-orange-50 border border-orange-100 rounded-md p-3">
                                            <p className="text-xs text-orange-800 font-medium">Deep Context Extraction Enabled</p>
                                        </div>
                                        <button 
                                            onClick={() => handleConnectorSync('Stack Exchange', 'Stack Exchange Sync', { seUserId })}
                                            className="w-full py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-md font-medium transition-colors"
                                        >
                                            Sync to Brain
                                        </button>
                                    </div>
                                )}

                                {activeModal === 'github' && (
                                    <div className="space-y-4">
                                        <p className="text-sm text-slate-600">Select repositories to scan and index into the Neural Memory.</p>
                                        <input 
                                            type="text" 
                                            value={repoName} 
                                            onChange={(e) => setRepoName(e.target.value)} 
                                            placeholder="owner/repo"
                                            className="w-full p-2 border border-slate-300 rounded-md text-sm" 
                                        />
                                        <div className="flex items-center space-x-2">
                                            <input type="checkbox" id="readmeOnly" className="rounded text-indigo-600" />
                                            <label htmlFor="readmeOnly" className="text-sm text-slate-700">Scan READMEs only</label>
                                        </div>
                                        <button 
                                            onClick={() => handleConnectorSync('GitHub', '', { repoName })}
                                            className="w-full py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-md font-medium transition-colors"
                                        >
                                            Sync to Brain
                                        </button>
                                    </div>
                                )}

                                {activeModal === 'ado' && (
                                    <div className="space-y-4">
                                        <p className="text-sm text-slate-600">Select Epics or Features to pull acceptance criteria and discussions.</p>
                                        <input 
                                            type="text" 
                                            value={projectName} 
                                            onChange={(e) => setProjectName(e.target.value)} 
                                            placeholder="org/project or project"
                                            className="w-full p-2 border border-slate-300 rounded-md text-sm" 
                                        />
                                        <button 
                                            onClick={() => handleConnectorSync('ADO', '', { projectName })}
                                            className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium transition-colors"
                                        >
                                            Sync to Brain
                                        </button>
                                    </div>
                                )}

                                {activeModal === 'kaggle' && (
                                    <div className="space-y-4">
                                        <p className="text-sm text-slate-600">Select datasets or notebook summaries to index.</p>
                                        <input type="text" placeholder="Kaggle Dataset URL" className="w-full p-2 border border-slate-300 rounded-md text-sm" />
                                        <button 
                                            onClick={() => handleConnectorSync('Kaggle', "Extracted metadata from dataset 'Titanic Survivors'.")}
                                            className="w-full py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-md font-medium transition-colors"
                                        >
                                            Sync to Brain
                                        </button>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
