import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle, Clock, PlayCircle, Server } from 'lucide-react';

export const KanbanBoard: React.FC = () => {
    const [adoItems, setAdoItems] = useState<any[]>([]);
    const [exchangeItems, setExchangeItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch ADO Items
                const adoRes = await fetch('/api/ado/workitems');
                if (adoRes.ok) {
                    const adoData = await adoRes.json();
                    setAdoItems(adoData.value || []);
                }

                // Exchange items would be fetched via Graph API here. 
                // For the federated view, we simulate the Exchange tasks that the worker is processing.
                setExchangeItems([
                    { id: '1', title: 'Analyze Q3 Report', status: 'inProgress', source: 'Exchange', persona: 'Analyst' },
                    { id: '2', title: 'Schedule Sync', status: 'notStarted', source: 'Exchange', persona: 'Clerk' }
                ]);
            } catch (e) {
                console.error("Failed to fetch kanban data", e);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const renderColumn = (title: string, statusFilter: string) => {
        const colAdo = adoItems.filter(i => {
            const state = i.fields?.['System.State'];
            if (statusFilter === 'notStarted') return state === 'New' || state === 'To Do';
            if (statusFilter === 'inProgress') return state === 'Active' || state === 'In Progress' || state === 'Doing';
            if (statusFilter === 'completed') return state === 'Resolved' || state === 'Closed' || state === 'Done';
            return false;
        });
        const colEx = exchangeItems.filter(i => i.status === statusFilter);

        return (
            <div className="flex-1 bg-slate-800/50 rounded-xl p-4 border border-white/10">
                <h3 className="text-lg font-medium text-white mb-4 flex items-center gap-2">
                    {statusFilter === 'notStarted' && <Clock className="w-5 h-5 text-slate-400" />}
                    {statusFilter === 'inProgress' && <PlayCircle className="w-5 h-5 text-blue-400" />}
                    {statusFilter === 'completed' && <CheckCircle className="w-5 h-5 text-emerald-400" />}
                    {title}
                </h3>
                <div className="space-y-3">
                    {colAdo.map(item => (
                        <motion.div key={item.id} layout className="bg-slate-900 p-3 rounded-lg border border-indigo-500/30 shadow-sm">
                            <div className="text-xs text-indigo-400 font-mono mb-1 flex items-center gap-1"><Server className="w-3 h-3"/> ADO #{item.id}</div>
                            <div className="text-sm text-white">{item.fields?.['System.Title']}</div>
                        </motion.div>
                    ))}
                    {colEx.map(item => (
                        <motion.div key={item.id} layout className="bg-slate-900 p-3 rounded-lg border border-emerald-500/30 shadow-sm">
                            <div className="text-xs text-emerald-400 font-mono mb-1 flex items-center gap-1">Exchange • {item.persona}</div>
                            <div className="text-sm text-white">{item.title}</div>
                        </motion.div>
                    ))}
                    {colAdo.length === 0 && colEx.length === 0 && (
                        <div className="text-xs text-slate-500 italic text-center py-4">No items</div>
                    )}
                </div>
            </div>
        );
    };

    if (loading) return <div className="p-8 text-center text-slate-400">Loading Federated Kanban...</div>;

    return (
        <div className="p-6 h-full flex flex-col">
            <div className="mb-6">
                <h2 className="text-2xl font-semibold text-white tracking-tight">Command Center</h2>
                <p className="text-slate-400 text-sm mt-1">Federated view of Exchange Tasks and ADO Work Items.</p>
            </div>
            <div className="flex gap-6 flex-1 overflow-hidden">
                {renderColumn('To Do', 'notStarted')}
                {renderColumn('In Progress', 'inProgress')}
                {renderColumn('Completed', 'completed')}
            </div>
        </div>
    );
};
