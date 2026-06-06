import React, { useState, useEffect } from 'react';
import ChatPanel from './ChatPanel';
import { Calendar, Network, MessageSquare, Clock, MapPin, Users, Target, CheckSquare, Target as GoalIcon, Paperclip, Loader2 } from 'lucide-react';
import { MsaGraphClient } from '../engine/core';
import { AIFeatureMan } from '../services/AIFeatureMan';

interface CalendarWorkspaceProps {
    graphClient?: MsaGraphClient;
}

export default function CalendarWorkspace({ graphClient }: CalendarWorkspaceProps) {
    const [subject, setSubject] = useState('');
    const [location, setLocation] = useState('');
    const [start, setStart] = useState<Date | null>(null);
    const [end, setEnd] = useState<Date | null>(null);
    const [attendees, setAttendees] = useState<any[]>([]);
    const [calendarBodyString, setCalendarBodyString] = useState<string>('');
    const [calendarAttachments, setCalendarAttachments] = useState<any[]>([]);
    
    // Tab state
    const [activeTab, setActiveTab] = useState<'lineage' | 'chat'>('lineage');
    const [lineage, setLineage] = useState<{ goal: string, task: string, priority: string, summary?: string, isLoadingSummary?: boolean }>({
        goal: 'Strategic Initiative',
        task: 'General Alignment',
        priority: 'MEDIUM'
    });

    const [pastedSummary, setPastedSummary] = useState<string>('');
    
    useEffect(() => {
        // Disabled the auto-summarize feature to avoid quota waste and duplication of Copilot features.
        // The user will instead paste a Copilot block to trigger connect-the-dots.
    }, [calendarBodyString]);

    const handleConnectDots = () => {
        if (!pastedSummary) return;
        setLineage(prev => ({ ...prev, isLoadingSummary: true }));
        AIFeatureMan.getInstance().connectContextDots(
            subject, 
            'Calendar Event', 
            pastedSummary
        ).then(summary => {
            setLineage(prev => ({ ...prev, summary, isLoadingSummary: false }));
        }).catch(e => {
            console.error("Failed to connect dots", e);
            setLineage(prev => ({ ...prev, summary: "Failed to connect dots.", isLoadingSummary: false }));
        });
    };

    useEffect(() => {
        // Mock or real Office setup
        if (typeof Office !== 'undefined' && Office.context && Office.context.mailbox) {
            const item = Office.context.mailbox.item;
            if (item) {
                if (item.subject) {
                    if (typeof item.subject.getAsync === 'function') {
                        item.subject.getAsync((res: any) => { 
                            if (res.status === Office.AsyncResultStatus.Succeeded) {
                                setSubject(res.value);
                                setLineage(prev => ({ ...prev, task: res.value.replace(/\[.*\]\s*/, '') }));
                            }
                        });
                    } else if (typeof item.subject === 'string') {
                        setSubject(item.subject);
                        setLineage(prev => ({ ...prev, task: item.subject.replace(/\[.*\]\s*/, '') }));
                    }
                }

                // Fetch extended metadata from Graph
                if (item.itemId && graphClient) {
                    const fetchMeta = async () => {
                        try {
                            const restId = Office.context.mailbox.convertToRestId(item.itemId, Office.MailboxEnums.RestVersion.v2_0);
                            const token = await graphClient.getAccessToken();
                            if (token) {
                                const res = await fetch(`https://graph.microsoft.com/v1.0/me/events/${restId}?$expand=extensions($filter=id eq 'com.nexus.lineage')`, {
                                    headers: { Authorization: `Bearer ${token}` }
                                });
                                if (res.ok) {
                                    const data = await res.json();
                                    if (data.extensions && data.extensions.length > 0) {
                                        const ext = data.extensions[0];
                                        setLineage({
                                            goal: ext.NexusGoal || 'Strategic Initiative',
                                            task: ext.NexusTaskParent || 'General Alignment',
                                            priority: ext.NexusPriority || 'MEDIUM',
                                            summary: ext.NexusSummary
                                        });
                                    }
                                }
                            }
                        } catch (err) {
                            console.error('Failed to fetch extensions', err);
                        }
                    };
                    fetchMeta();
                }
                
                if (item.location) {
                    if (typeof item.location.getAsync === 'function') {
                        item.location.getAsync((res: any) => { if (res.status === Office.AsyncResultStatus.Succeeded) setLocation(res.value); });
                    } else if (typeof item.location === 'string') {
                        setLocation(item.location);
                    }
                }
                if (item.start) {
                    if (typeof item.start.getAsync === 'function') {
                        item.start.getAsync((res: any) => { if (res.status === Office.AsyncResultStatus.Succeeded) setStart(res.value); });
                    } else if (item.start instanceof Date) {
                        setStart(item.start);
                    }
                }
                if (item.end) {
                    if (typeof item.end.getAsync === 'function') {
                        item.end.getAsync((res: any) => { if (res.status === Office.AsyncResultStatus.Succeeded) setEnd(res.value); });
                    } else if (item.end instanceof Date) {
                        setEnd(item.end);
                    }
                }
                
                if (item.requiredAttendees && typeof item.requiredAttendees.getAsync === 'function') {
                    item.requiredAttendees.getAsync((result: any) => {
                        if (result.status === Office.AsyncResultStatus.Succeeded) {
                            setAttendees(result.value);
                        }
                    });
                }
                
                if (item.body && typeof item.body.getAsync === 'function') {
                    item.body.getAsync(Office.CoercionType.Text, (res: any) => {
                        if (res.status === Office.AsyncResultStatus.Succeeded) {
                            setCalendarBodyString(res.value);
                        }
                    });
                }

                if (item.getAttachmentsAsync) {
                    item.getAttachmentsAsync((res: any) => {
                        if (res.status === Office.AsyncResultStatus.Succeeded) {
                            const attachmentsList = res.value.map((a: any) => ({
                                id: a.id,
                                name: a.name,
                                size: a.size
                            }));
                            setCalendarAttachments(attachmentsList);
                        }
                    });
                } else if (item.attachments && Array.isArray(item.attachments)) {
                        const attachmentsList = item.attachments.map((a: any) => ({
                            id: a.id,
                            name: a.name,
                            size: a.size
                        }));
                        setCalendarAttachments(attachmentsList);
                    }
            }
        }
    }, []);

    useEffect(() => {
        if (!subject || typeof Office === 'undefined' || !Office.context?.mailbox?.item) return;
        const item = Office.context.mailbox.item;
        let restId = item.itemId;
        try {
            if (Office.context.mailbox.convertToRestId) {
                restId = Office.context.mailbox.convertToRestId(item.itemId, Office.MailboxEnums.RestVersion.v2_0);
            }
        } catch (e) {
            console.warn("Could not convert to REST ID:", e);
        }

        // Push context to backend for Split-Screen Bridge
        fetch('/api/context/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                itemId: restId,
                subject: subject,
                sender: 'calendar-event@nexus',
                location: location,
                body: calendarBodyString,
                attachments: calendarAttachments
            })
        }).catch(e => console.error("Failed to sync context:", e));

    }, [subject, location, calendarBodyString, calendarAttachments]);

    const calendarContextString = `
[CALENDAR EVENT CONTEXT]
Subject: ${subject}
Location: ${location || 'TBD'}
Start: ${start ? start.toLocaleString() : '...'}
End: ${end ? end.toLocaleString() : '...'}
Body Snippet: ${calendarBodyString ? calendarBodyString : 'None'}
Attachments: ${calendarAttachments.length > 0 ? calendarAttachments.map(a => a.name).join(', ') : 'None'}

[LINEAGE DATA]
Goal: ${lineage.goal}
Task: ${lineage.task}
Priority: ${lineage.priority}
Summary: ${lineage.summary || 'None'}
`;

    return (
        <div className="flex flex-col h-full w-full bg-slate-950 overflow-hidden text-slate-200">
            {/* Header / Tabs */}
            <div className="flex-shrink-0 bg-slate-900 border-b border-slate-800">
                <div className="p-4 pb-0 flex flex-col gap-3">
                    <h2 className="text-lg font-bold text-emerald-400 flex items-center gap-2">
                        <Calendar size={18} /> Calendar Orchestrator
                    </h2>
                    <div className="flex gap-1 border-b border-slate-800">
                        <button 
                            onClick={() => setActiveTab('lineage')}
                            className={`flex items-center gap-2 px-4 py-2 text-sm font-bold border-b-2 transition-all ${
                                activeTab === 'lineage' 
                                ? 'border-emerald-500 text-emerald-400' 
                                : 'border-transparent text-slate-400 hover:text-slate-300'
                            }`}
                        >
                            <Network size={16} /> Lineage
                        </button>
                        <button 
                            onClick={() => setActiveTab('chat')}
                            className={`flex items-center gap-2 px-4 py-2 text-sm font-bold border-b-2 transition-all ${
                                activeTab === 'chat' 
                                ? 'border-emerald-500 text-emerald-400' 
                                : 'border-transparent text-slate-400 hover:text-slate-300'
                            }`}
                        >
                            <MessageSquare size={16} /> Assistant
                        </button>
                    </div>
                </div>
            </div>

            {/* Tab Content */}
            <div className="flex-1 flex flex-col min-h-0 bg-slate-950 relative">
                
                {activeTab === 'lineage' && (
                    <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                        <div className="max-w-xl mx-auto flex flex-col gap-6">
                            
                            {/* Lineage Tree */}
                            <div className="relative border-l-2 border-slate-800 ml-4 py-2 flex flex-col gap-8">
                                
                                {/* Goal Level */}
                                <div className="relative pl-6">
                                    <div className="absolute -left-[17px] top-1 w-8 h-8 rounded-full bg-slate-900 border-2 border-emerald-500 flex items-center justify-center text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.3)]">
                                        <GoalIcon size={16} />
                                    </div>
                                    <div className="bg-slate-900 border border-slate-700/50 rounded-xl p-4 shadow-lg hover:border-emerald-500/30 transition-colors">
                                        <p className="text-xs font-bold text-emerald-500 uppercase tracking-wider mb-1">Strategic Goal</p>
                                        <h3 className="text-lg font-bold text-white">{lineage.goal}</h3>
                                        <p className="text-sm text-slate-400 mt-2">
                                            This time allocation maps back to your overarching strategic objective to drive execution in this domain.
                                        </p>
                                    </div>
                                </div>

                                {/* Task Level */}
                                <div className="relative pl-6">
                                    <div className="absolute -left-[17px] top-1 w-8 h-8 rounded-full bg-slate-900 border-2 border-indigo-500 flex items-center justify-center text-indigo-400 shadow-[0_0_10px_rgba(99,102,241,0.3)]">
                                        <CheckSquare size={16} />
                                    </div>
                                    <div className="bg-slate-900 border border-slate-700/50 rounded-xl p-4 shadow-lg hover:border-indigo-500/30 transition-colors">
                                        <div className="flex justify-between items-start mb-1">
                                            <p className="text-xs font-bold text-indigo-500 uppercase tracking-wider">Active Task</p>
                                            <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                                                lineage.priority === 'HIGH' ? 'bg-rose-500/20 text-rose-400' :
                                                lineage.priority === 'LOW' ? 'bg-slate-500/20 text-slate-400' :
                                                'bg-amber-500/20 text-amber-400'
                                            }`}>
                                                {lineage.priority} Priority
                                            </span>
                                        </div>
                                        <h3 className="text-base font-bold text-slate-200">{lineage.task}</h3>
                                        <div className="mt-3 py-2 px-3 bg-slate-950 rounded border border-slate-800 text-xs text-slate-400 flex items-center gap-2">
                                            <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
                                            Task context is loaded into Orchestrator memory.
                                        </div>
                                    </div>
                                </div>

                                {/* Allocation Level */}
                                <div className="relative pl-6">
                                    <div className="absolute -left-[17px] top-1 w-8 h-8 rounded-full bg-slate-900 border-2 border-amber-500 flex items-center justify-center text-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.3)]">
                                        <Clock size={16} />
                                    </div>
                                    <div className="bg-slate-900 border border-slate-700/50 rounded-xl p-4 shadow-lg">
                                        <p className="text-xs font-bold text-amber-500 uppercase tracking-wider mb-1">Current Allocation</p>
                                        <h3 className="text-sm font-bold text-slate-300 mb-3">{subject}</h3>
                                        
                                        <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-slate-800">
                                            <div className="flex flex-col gap-1">
                                                <span className="text-[10px] uppercase text-slate-500 font-bold">Time Window</span>
                                                <span className="text-xs text-slate-300 flex items-center gap-1">
                                                    <Clock size={12} className="text-amber-400" />
                                                    {start ? start.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '...'} - {end ? end.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '...'}
                                                </span>
                                            </div>
                                            <div className="flex flex-col gap-1">
                                                <span className="text-[10px] uppercase text-slate-500 font-bold">Location</span>
                                                <span className="text-xs text-slate-300 flex items-center gap-1 overflow-hidden text-ellipsis whitespace-nowrap">
                                                    <MapPin size={12} className="text-indigo-400 flex-shrink-0" />
                                                    {location || 'TBD'}
                                                </span>
                                            </div>
                                        </div>
                                        
                                        {calendarAttachments && calendarAttachments.length > 0 && (
                                            <div className="mt-3 pt-3 border-t border-slate-800 flex flex-col gap-2">
                                                <span className="text-[10px] uppercase text-slate-500 font-bold">Attachments ({calendarAttachments.length})</span>
                                                <div className="flex flex-col gap-1">
                                                    {calendarAttachments.map((att) => (
                                                        <span key={att.id} className="text-xs text-slate-300 flex items-center gap-2 overflow-hidden text-ellipsis whitespace-nowrap bg-slate-800/50 p-1.5 rounded">
                                                            <Paperclip size={12} className="text-emerald-400 flex-shrink-0" />
                                                            {att.name}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                        
                                        {lineage.isLoadingSummary ? (
                                            <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-center py-4">
                                                <Loader2 size={16} className="text-emerald-500 animate-spin" />
                                                <span className="ml-2 text-xs text-slate-400">Connecting dots...</span>
                                            </div>
                                        ) : (
                                            <div className="mt-3 pt-3 border-t border-slate-800">
                                                <span className="text-[10px] uppercase text-slate-500 font-bold mb-1 block">Context Injection (Connect the Dots)</span>
                                                <textarea 
                                                    className="w-full text-xs text-slate-300 bg-slate-950 p-2 rounded border border-slate-800/50 focus:border-emerald-500/50 outline-none resize-none h-16 custom-scrollbar mb-2"
                                                    placeholder="Paste Copilot summary here to connect the dots..."
                                                    value={pastedSummary}
                                                    onChange={(e) => setPastedSummary(e.target.value)}
                                                />
                                                <button 
                                                    onClick={handleConnectDots}
                                                    className="w-full py-1.5 bg-emerald-500/20 text-emerald-400 text-xs font-bold rounded hover:bg-emerald-500/30 transition-colors"
                                                >
                                                    Connect to Stack
                                                </button>
                                                {lineage.summary && (
                                                    <div className="mt-3 text-xs text-slate-400 bg-slate-950 p-2 rounded max-h-32 overflow-y-auto whitespace-pre-wrap break-words custom-scrollbar border border-slate-800/50">
                                                        {lineage.summary}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'chat' && (
                    <div className="flex-1 flex flex-col min-h-0 bg-slate-900">
                        <ChatPanel 
                            results={[]} 
                            refineryContext={calendarContextString} 
                            simulationLogs={[]} 
                            activeView="calendar-workspace" 
                            sdkKnowledge={{ lastUpdated: '', analysis: '', snippet: '' }} 
                            storageKey="survey_chat_history" 
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
