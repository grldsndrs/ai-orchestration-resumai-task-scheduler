import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Map as MapIcon, Trello, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import { RoutingService } from '../services/RoutingService';
import { AIFeatureMan } from '../services/AIFeatureMan';

export default function LazarusForm() {
    const [activeTab, setActiveTab] = useState<'legacy' | 'plan' | 'context'>('legacy');
    const [itemId, setItemId] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    
    // State mapped to Extended Properties
    const [legacyCode, setLegacyCode] = useState('');
    const [decayAnalysis, setDecayAnalysis] = useState<any>(null);
    const [modernizationPlan, setModernizationPlan] = useState<any>(null);
    const [auditLog, setAuditLog] = useState<string[]>([]);

    useEffect(() => {
        const init = async () => {
            const items = await RoutingService.getNexusItems('IPM.Post.Nexus.Lazarus');
            if (items.length > 0) {
                const item = items[0];
                setItemId(item.id);
                setLegacyCode(item.body);
                
                if (item.extendedProperties) {
                    if (item.extendedProperties['Nexus.Lazarus.DecayAnalysis']) {
                        try { setDecayAnalysis(JSON.parse(item.extendedProperties['Nexus.Lazarus.DecayAnalysis'])); } catch(e){}
                    }
                    if (item.extendedProperties['Nexus.Lazarus.ModernizationPlan']) {
                        try { setModernizationPlan(JSON.parse(item.extendedProperties['Nexus.Lazarus.ModernizationPlan'])); } catch(e){}
                    }
                }
            } else {
                const newId = await RoutingService.createNexusItem('IPM.Post.Nexus.Lazarus', 'New Lazarus Project', '');
                setItemId(newId);
            }
        };
        init();
    }, []);

    const saveState = async (newBody?: string, newAnalysis?: any, newPlan?: any) => {
        if (!itemId) return;
        
        const props: any = {};
        if (newAnalysis) props['Nexus.Lazarus.DecayAnalysis'] = JSON.stringify(newAnalysis);
        if (newPlan) props['Nexus.Lazarus.ModernizationPlan'] = JSON.stringify(newPlan);
        
        await RoutingService.updateNexusItemExtendedProperties(itemId, props);
        
        if (newBody !== undefined) {
            const items = await RoutingService.getNexusItems('IPM.Post.Nexus.Lazarus');
            const item = items.find(i => i.id === itemId);
            if (item) item.body = newBody; // Mock save
        }
    };

    useEffect(() => {
        const handleAIExecute = (e: any) => {
            if (e.detail?.pipeline === 'LAZARUS') {
                if (activeTab !== 'context') setActiveTab('context');
                setTimeout(() => handleAnalyzeDecay(), 500); // Give tab time to mount
            }
        };
        window.addEventListener('EXECUTE_PIPELINE', handleAIExecute);
        return () => window.removeEventListener('EXECUTE_PIPELINE', handleAIExecute);
    }, [legacyCode, activeTab]);

    const handleAnalyzeDecay = async () => {
        if (!legacyCode.trim()) return;
        setIsProcessing(true);
        try {
            const analysis = await AIFeatureMan.getInstance().performResurrection(legacyCode);
            
            setDecayAnalysis(analysis);
            await saveState(legacyCode, analysis, modernizationPlan);
            setActiveTab('plan');
        } catch (e) {
            console.error(e);
        }
        setIsProcessing(false);
    };

    const handleMapToModern = async () => {
        if (!decayAnalysis) return;
        setIsProcessing(true);
        try {
            // Mocking Gemini call for Lazarus
            await new Promise(r => setTimeout(r, 2000));
            const plan = {
                targetArchitecture: 'Microservices',
                phases: [
                    { name: 'Phase 1: Containerization', duration: '2 weeks' },
                    { name: 'Phase 2: Service Extraction', duration: '4 weeks' }
                ]
            };
            setModernizationPlan(plan);
            await saveState(legacyCode, decayAnalysis, plan);
        } catch (e) {
            console.error(e);
        }
        setIsProcessing(false);
    };

    const handleCreateAdoEpic = async () => {
        setIsProcessing(true);
        await new Promise(r => setTimeout(r, 1500));
        const newLog = [`✅ [${new Date().toISOString()}] Created ADO Epic for Modernization Plan.`];
        setAuditLog([...newLog, ...auditLog]);
        setIsProcessing(false);
    };

    return (
        <div className="flex flex-col h-full bg-slate-50 text-slate-900 font-sans">
            {/* Native Ribbon Simulation */}
            <div className="bg-white border-b border-slate-200 p-2 flex items-center space-x-2 shadow-sm">
                <button 
                    onClick={handleAnalyzeDecay}
                    disabled={isProcessing || !legacyCode.trim()}
                    className="flex items-center px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 rounded-md transition-colors"
                >
                    {isProcessing && activeTab === 'legacy' ? <RefreshCw className="w-4 h-4 mr-2 animate-spin text-indigo-500" /> : <Search className="w-4 h-4 mr-2 text-indigo-500" />}
                    Analyze Decay
                </button>
                <button 
                    onClick={handleMapToModern}
                    disabled={isProcessing || !decayAnalysis}
                    className="flex items-center px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 rounded-md transition-colors"
                >
                    {isProcessing && activeTab === 'plan' ? <RefreshCw className="w-4 h-4 mr-2 animate-spin text-purple-500" /> : <MapIcon className="w-4 h-4 mr-2 text-purple-500" />}
                    Map to Modern
                </button>
                <div className="h-4 w-px bg-slate-300 mx-2"></div>
                <button 
                    onClick={handleCreateAdoEpic}
                    disabled={isProcessing || !modernizationPlan}
                    className="flex items-center px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 rounded-md transition-colors"
                >
                    <Trello className="w-4 h-4 mr-2 text-blue-500" />
                    Create ADO Epic
                </button>
            </div>

            {/* Native Tabs Simulation */}
            <div className="bg-slate-100 border-b border-slate-200 px-4 flex space-x-4">
                <button 
                    onClick={() => setActiveTab('legacy')}
                    className={`py-2 px-1 border-b-2 text-sm font-medium ${activeTab === 'legacy' ? 'border-indigo-500 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    1. Legacy Code
                </button>
                <button 
                    onClick={() => setActiveTab('plan')}
                    className={`py-2 px-1 border-b-2 text-sm font-medium ${activeTab === 'plan' ? 'border-indigo-500 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    2. Modernization Plan
                </button>
            </div>

            {/* Form Body */}
            <div className="flex-1 overflow-auto p-6">
                {activeTab === 'legacy' && (
                    <div className="h-full flex flex-col">
                        <label className="text-sm font-semibold text-slate-700 mb-2">Legacy Code (Body)</label>
                        <textarea
                            value={legacyCode}
                            onChange={(e) => setLegacyCode(e.target.value)}
                            onBlur={() => saveState(legacyCode, decayAnalysis, modernizationPlan)}
                            placeholder="Paste the legacy code or architecture description here..."
                            className="flex-1 p-4 border border-slate-300 rounded-lg shadow-inner focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-mono text-sm resize-none"
                        />
                    </div>
                )}

                {activeTab === 'plan' && (
                    <div className="space-y-6">
                        {decayAnalysis && (
                            <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                                <h3 className="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wider">Decay Analysis</h3>
                                <p className="text-sm text-slate-600 mb-2">Health Score: <span className="font-bold text-amber-600">{decayAnalysis.score}/100</span></p>
                                <p className="text-sm text-slate-600 mb-2">Complexity: <span className="font-bold text-red-600">{decayAnalysis.complexity}</span></p>
                                <ul className="list-disc pl-5 text-sm text-slate-600">
                                    {decayAnalysis.issues.map((issue: string, i: number) => <li key={i}>{issue}</li>)}
                                </ul>
                            </div>
                        )}

                        {modernizationPlan && (
                            <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                                <h3 className="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wider">Modernization Plan</h3>
                                <p className="text-sm text-slate-600 mb-2">Target Architecture: <span className="font-bold text-indigo-600">{modernizationPlan.targetArchitecture}</span></p>
                                <div className="space-y-2 mt-4">
                                    {modernizationPlan.phases.map((phase: any, i: number) => (
                                        <div key={i} className="bg-slate-50 p-3 rounded border border-slate-100 flex justify-between items-center">
                                            <span className="text-sm font-medium text-slate-700">{phase.name}</span>
                                            <span className="text-xs text-slate-500 bg-white px-2 py-1 rounded-full border border-slate-200">{phase.duration}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {auditLog.length > 0 && (
                            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                                <h3 className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">ADO Audit Log</h3>
                                {auditLog.map((log, i) => <p key={i} className="text-xs text-slate-600">{log}</p>)}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
