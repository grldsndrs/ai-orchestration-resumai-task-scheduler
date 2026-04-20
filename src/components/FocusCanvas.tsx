import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Trash2 } from 'lucide-react';
import { RoutingService } from '../services/RoutingService';

export default function FocusCanvas() {
    const [events, setEvents] = useState<any[]>([]);
    const [isCreating, setIsCreating] = useState(false);
    const [newSubject, setNewSubject] = useState('');
    const [newCategory, setNewCategory] = useState('Deep Work');

    useEffect(() => {
        loadEvents();
    }, []);

    const loadEvents = async () => {
        const evts = await RoutingService.getFocusCanvasEvents();
        setEvents(evts);
    };

    const handleCreate = async () => {
        if (!newSubject) return;
        setIsCreating(true);
        await RoutingService.createFocusBlock(
            newSubject,
            new Date().toISOString(),
            new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // 2 hours
            newCategory
        );
        setNewSubject('');
        await loadEvents();
        setIsCreating(false);
    };

    const handleDelete = async (id: string) => {
        await RoutingService.deleteFocusBlock(id);
        await loadEvents();
    };

    return (
        <div className="flex flex-col h-full bg-slate-50 p-6 font-sans">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-slate-800 flex items-center">
                    <Calendar className="w-6 h-6 mr-2 text-indigo-600" />
                    Focus Canvas (Capacity Engine)
                </h2>
            </div>

            <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm mb-6">
                <h3 className="text-sm font-semibold text-slate-700 mb-3">Draw New Focus Block</h3>
                <div className="flex space-x-2">
                    <input
                        type="text"
                        value={newSubject}
                        onChange={(e) => setNewSubject(e.target.value)}
                        placeholder="Focus Subject (e.g., Coding Sprint)"
                        className="flex-1 p-2 border border-slate-300 rounded text-sm focus:ring-2 focus:ring-indigo-500"
                    />
                    <select
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        className="p-2 border border-slate-300 rounded text-sm focus:ring-2 focus:ring-indigo-500"
                    >
                        <option value="Deep Work">Deep Work</option>
                        <option value="Admin">Admin</option>
                        <option value="Learning">Learning</option>
                    </select>
                    <button
                        onClick={handleCreate}
                        disabled={isCreating || !newSubject}
                        className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 disabled:opacity-50 flex items-center text-sm font-medium"
                    >
                        <Plus className="w-4 h-4 mr-1" />
                        Draw Block
                    </button>
                </div>
                <p className="text-xs text-slate-500 mt-2">
                    * Drawing a block triggers the <strong>Creation Hook</strong> to automatically schedule matching tasks.
                </p>
            </div>

            <div className="flex-1 overflow-auto">
                <h3 className="text-sm font-semibold text-slate-700 mb-3">Active Focus Blocks</h3>
                {events.length === 0 ? (
                    <p className="text-sm text-slate-500 italic">No focus blocks drawn yet.</p>
                ) : (
                    <div className="space-y-3">
                        {events.map((evt, i) => (
                            <div key={i} className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex justify-between items-center">
                                <div>
                                    <h4 className="font-medium text-slate-800">{evt.subject}</h4>
                                    <p className="text-xs text-slate-500 mt-1">Category: <span className="font-semibold text-indigo-600">{evt.extendedProperties['Nexus.Focus.Category']}</span></p>
                                    <p className="text-xs text-slate-400 mt-1">
                                        {new Date(evt.start).toLocaleTimeString()} - {new Date(evt.end).toLocaleTimeString()}
                                    </p>
                                </div>
                                <button
                                    onClick={() => handleDelete(evt.id)}
                                    className="text-red-500 hover:bg-red-50 p-2 rounded transition-colors"
                                    title="Delete Block (Triggers Eviction Protocol)"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
