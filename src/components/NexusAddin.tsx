import React, { useState, useEffect } from 'react';
import { 
    Mail, Calendar, Edit3, Briefcase, Circle, XCircle, 
    GitBranch, Settings, Database, Brain, Play, CheckSquare, Square, 
    ChevronDown, UploadCloud, FileText, Bot, Zap, ShieldCheck, RefreshCw,
    Target, Target as GoalIcon, Rocket, Gauge, Activity, Anchor, AlertCircle, CheckCircle2, ExternalLink, Users, Network, Clock, Paperclip, Loader2, Printer
} from 'lucide-react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';
import ChatPanel from './ChatPanel';
import JasForm from './JasForm';
import NetworkingForm from './NetworkingForm';
import { AIFeatureMan } from '../services/AIFeatureMan';
import CommandCenter from './CommandCenter';
import { showManualActionDialog } from '../utils/routeM';

function cn(...inputs: (string | undefined | null | false)[]) {
    return twMerge(clsx(inputs));
}

type AddinTab = 'context' | 'ado' | 'command' | 'settings' | 'chat' | 'lineage';
type OutlookContext = 'email_job' | 'calendar_foci' | 'compose_email';

const handle401Response = (res: Response) => {
    if (res.status === 401) {
        console.warn("[NexusAddin] Auth token 401 rejection... Clearing caches and forcing dialog auth.");
        localStorage.removeItem('msa_fallback_token');
        localStorage.removeItem('nexus_microsoft_token');
        localStorage.removeItem('msa_microsoft_token');
        localStorage.setItem('force_dialog_auth', 'true');
        
        try {
            if (typeof Office !== 'undefined' && Office.context && Office.context.roamingSettings) {
                Office.context.roamingSettings.remove('nexus_microsoft_token');
                Office.context.roamingSettings.remove('msa_fallback_token');
                Office.context.roamingSettings.remove('msa_microsoft_token');
                Office.context.roamingSettings.saveAsync();
            }
        } catch (e) {
            console.error("[NexusAddin] Failed to clear roamingSettings on 401", e);
        }
        return true;
    }
    return false;
};

export default function NexusAddin({ 
    onNavigate, 
    graphClient,
    initialTab = 'context'
}: { 
    onNavigate?: (view: string) => void, 
    graphClient?: any,
    initialTab?: AddinTab
}) {
    const [activeTab, setActiveTab] = useState<AddinTab>(initialTab);
    const [detectedContext, setDetectedContext] = useState<OutlookContext | null>(null);
    const [activeItem, setActiveItem] = useState<any>(null);
    const [isOfficeInitialized, setIsOfficeInitialized] = useState(false);
    const [autoDetect, setAutoDetect] = useState(true);
    const [bootstrapState, setBootstrapState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [bootstrapMessage, setBootstrapMessage] = useState('');
    const [workflowMode, setWorkflowMode] = useState<'idle' | 'job_search' | 'projects' | 'project_resurrection'>('idle');
    const [isTagging, setIsTagging] = useState(false);
    const [workflowEmails, setWorkflowEmails] = useState<any[]>([]);
    const [isLoadingEmails, setIsLoadingEmails] = useState(false);
    const [activities, setActivities] = useState<any[]>([]);
    const [marketAnalysis, setMarketAnalysis] = useState<any>(null);
    const [spinStrategy, setSpinStrategy] = useState<any>(null);
    const [projectAnalysis, setProjectAnalysis] = useState<any>(null);
    const [targetRestId, setTargetRestId] = useState<string | null>(null);
    const [authError, setAuthError] = useState<string | null>(null);
    const [apiCapabilities, setApiCapabilities] = useState({ auth: true, extendedProperties: true });
    const [mailboxVersion, setMailboxVersion] = useState<string | null>(null);
    const [hostInfo, setHostInfo] = useState<any>(null);
    const [emailBodyString, setEmailBodyString] = useState<string>('');

    // Lineage State
    const [lineageSubject, setLineageSubject] = useState('');
    const [lineageSender, setLineageSender] = useState('');
    const [lineageDate, setLineageDate] = useState<Date | null>(null);
    const [lineageAttachments, setLineageAttachments] = useState<any[]>([]);
    const [lineageData, setLineageData] = useState<{ goal: string, task: string, priority: string, summary?: string, isLoadingSummary?: boolean }>({
        goal: 'Strategic Initiative',
        task: 'General Alignment',
        priority: 'MEDIUM'
    });

    const [pastedSummary, setPastedSummary] = useState<string>('');
    
    // Disabled the auto-summarize feature to avoid quota waste and duplication of Copilot features.
    // The user will instead paste a Copilot block to trigger connect-the-dots.
    /*
    useEffect(() => {
        if (emailBodyString && !lineageData.summary && !lineageData.isLoadingSummary) {
            setLineageData(prev => ({ ...prev, isLoadingSummary: true }));
            AIFeatureMan.getInstance().summarizeItemContext(
                lineageSubject, 
                lineageSender, 
                emailBodyString, 
                lineageAttachments
            ).then(summary => {
                setLineageData(prev => ({ ...prev, summary, isLoadingSummary: false }));
            }).catch(e => {
                console.error("Failed to summarize body", e);
                setLineageData(prev => ({ ...prev, summary: "Summary generation failed.", isLoadingSummary: false }));
            });
        }
    }, [emailBodyString]);
    */

    const handleConnectDots = () => {
        if (!pastedSummary) return;
        setLineageData(prev => ({ ...prev, isLoadingSummary: true }));
        AIFeatureMan.getInstance().connectContextDots(
            lineageSubject, 
            'Item Context', 
            pastedSummary
        ).then(summary => {
            setLineageData(prev => ({ ...prev, summary, isLoadingSummary: false }));
        }).catch(e => {
            console.error("Failed to connect dots", e);
            setLineageData(prev => ({ ...prev, summary: "Failed to connect dots.", isLoadingSummary: false }));
        });
    };

    useEffect(() => {
        // Mock or real Office setup for lineage
        if (typeof Office !== 'undefined' && Office.context && Office.context.mailbox) {
            const item = Office.context.mailbox.item;
            if (item) {
                if (item.subject) {
                    if (typeof item.subject.getAsync === 'function') {
                        item.subject.getAsync((res: any) => { 
                            if (res.status === Office.AsyncResultStatus.Succeeded) {
                                setLineageSubject(res.value);
                                setLineageData(prev => ({ ...prev, task: res.value.replace(/\[.*\]\s*/, '') }));
                            }
                        });
                    } else if (typeof item.subject === 'string') {
                        setLineageSubject(item.subject);
                        setLineageData(prev => ({ ...prev, task: item.subject.replace(/\[.*\]\s*/, '') }));
                    }
                }

                if (item.from) {
                    if (typeof item.from.getAsync === 'function') {
                        item.from.getAsync((res: any) => {
                            if (res.status === Office.AsyncResultStatus.Succeeded) {
                                setLineageSender(res.value.emailAddress);
                            }
                        });
                    } else if (item.from.emailAddress) {
                        setLineageSender(item.from.emailAddress);
                    }
                }
                
                if (item.dateTimeCreated) {
                    setLineageDate(item.dateTimeCreated);
                }

                // Fetch extended metadata from Graph
                if (item.itemId && graphClient) {
                    const fetchMeta = async () => {
                        try {
                            const restId = Office.context.mailbox.convertToRestId(item.itemId, Office.MailboxEnums.RestVersion.v2_0);
                            const token = await graphClient.getAccessToken();
                            if (token) {
                                const res = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${restId}?$expand=extensions($filter=id eq 'com.nexus.lineage')`, {
                                    headers: { Authorization: `Bearer ${token}` }
                                });
                                if (res.ok) {
                                    const data = await res.json();
                                    if (data.extensions && data.extensions.length > 0) {
                                        const ext = data.extensions[0];
                                        setLineageData({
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
            }
        }
    }, [graphClient, activeItem]);

    React.useEffect(() => {
        const checkAuth = async () => {
            let storedToken = localStorage.getItem('msa_fallback_token') || localStorage.getItem('nexus_microsoft_token') || localStorage.getItem('msa_microsoft_token');
            if (!storedToken) {
                try {
                    if (typeof Office !== 'undefined' && Office.context && Office.context.roamingSettings) {
                        const roamingToken = Office.context.roamingSettings.get('nexus_microsoft_token');
                        if (roamingToken && typeof roamingToken === 'string') {
                            storedToken = roamingToken;
                        }
                    }
                } catch (e) {}
            }
            if (storedToken) {
                setAuthError(null);
                
                // Auto-start worker in background on load
                fetch('/api/worker/start', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ accessToken: storedToken })
                })
                .then(res => {
                    if (handle401Response(res)) {
                        setAuthError("Session expired. Please authorize again.");
                    }
                })
                .catch(e => console.warn("Failed to auto-start worker loop:", e));

                return;
            }
            const office = (window as any).Office;
            if (office && office.auth) {
                if (office.context && office.context.requirements && !office.context.requirements.isSetSupported('IdentityAPI', '1.3')) {
                    console.warn("IdentityAPI 1.3 is not supported. Skipping initial auth check.");
                    setAuthError('IdentityAPI not supported. Please use the fallback login.');
                    setApiCapabilities(prev => ({ ...prev, auth: false }));
                    return;
                }
                
                try {
                    console.log("[NexusAddin] Initial silent auth check...");
                    const token = await office.auth.getAccessToken({ allowSignInPrompt: false, allowConsentPrompt: false });
                    setAuthError(null);
                } catch (e: any) {
                    console.warn("Initial auth check failed:", e);
                    if (e.code === 13012) {
                        console.warn("[NexusAddin] Native interception of 13012. Falling back to dialog auth.");
                        localStorage.setItem('force_dialog_auth', 'true');
                        try {
                            const { getAccessToken } = await import('../commands/commands');
                            await getAccessToken(false);
                            setAuthError(null);
                        } catch (err) {
                            setAuthError('IdentityAPI not supported (13012). Please use fallback login.');
                        }
                    } else {
                        setAuthError(e.code || e.message || 'Auth required');
                    }
                    setApiCapabilities(prev => ({ ...prev, auth: false }));
                }
            }
        };
        checkAuth();
    }, []);

    React.useEffect(() => {
        const fetchActivities = async () => {
            try {
                const res = await fetch('/api/activities');
                if (res.ok) {
                    const data = await res.json();
                    setActivities(data);
                }
            } catch (e) {
                console.error("Failed to fetch activities:", e);
            }
        };
        fetchActivities();
        const interval = setInterval(fetchActivities, 5000);
        return () => clearInterval(interval);
    }, []);

    React.useEffect(() => {
        // Keep backend workers alive with fresh token (checks every 5 mins)
        const keepAliveWorker = async () => {
            try {
                const token = await graphClient?.getAccessToken(true);
                if (token) {
                    const res = await fetch('/api/worker/start', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ accessToken: token })
                    });
                    if (handle401Response(res)) {
                        setAuthError("Session expired. Please authorize again.");
                    }
                }
            } catch (e) {
                console.warn("[NexusAddin] Keep-alive token refresh failed:", e);
            }
        };
        // Run once after 1 minute, then every 5 minutes
        let intervalId: any;
        const initialTimer = setTimeout(() => {
            keepAliveWorker();
            intervalId = setInterval(keepAliveWorker, 300000);
        }, 60000);
        
        return () => {
            clearTimeout(initialTimer);
            if (intervalId) clearInterval(intervalId);
        };
    }, []);

    const fetchWorkflowEmails = async (mode: 'job_search' | 'projects' | 'networking' | 'project_resurrection' | 'idle') => {
        setIsLoadingEmails(true);
        try {
            const token = await graphClient?.getAccessToken();
            if (!token) {
                setIsLoadingEmails(false);
                return;
            }
            const category = mode === 'job_search' ? 'MSA: JAS' : mode === 'networking' ? 'MSA: Networking' : 'MSA: Project';
            const res = await fetch(`https://graph.microsoft.com/v1.0/me/messages?$filter=categories/any(a:a eq '${category}')&$select=id,subject,receivedDateTime,from&$top=10`, {
                headers: { 'Authorization': `Bearer ${token}`,
'Prefer': 'IdType="ImmutableId"' }
            });
            handle401Response(res);
            if (res.ok) {
                const data = await res.json();
                setWorkflowEmails(data.value || []);
            }
        } catch (e) {
            console.error("Failed to fetch workflow emails:", e);
        } finally {
            setIsLoadingEmails(false);
        }
    };

    React.useEffect(() => {
        if (workflowMode !== 'idle') {
            fetchWorkflowEmails(workflowMode);
        } else {
            setWorkflowEmails([]);
        }
    }, [workflowMode]);

    const handleIngestItem = async (category: string) => {
        const office = (window as any).Office;
        if (!office || !office.context || !office.context.mailbox || !office.context.mailbox.item) return;

        setIsTagging(true);
        try {
            const item = office.context.mailbox.item;
            
            // Get the email body text
            const text = await new Promise<string>((resolve, reject) => {
                item.body.getAsync(office.CoercionType.Text, (result: any) => {
                    if (result.status === office.AsyncResultStatus.Succeeded) {
                        let val = result.value || '';
                        if (val.length > 50000) val = val + '...[TRUNCATED]';
                        resolve(val);
                    } else {
                        reject(result.error);
                    }
                });
            });

            const token = await graphClient?.getAccessToken();
            
            // Convert EWS ID to REST ID for Graph API
            let restId = item.itemId;
            try {
                if (office.context.mailbox.convertToRestId) {
                    restId = office.context.mailbox.convertToRestId(item.itemId, office.MailboxEnums.RestVersion.v2_0);
                }
            } catch (e) {
                console.warn("Could not convert to REST ID:", e);
            }

            // Run AI analysis via Distributor first
            let analysis;
            if (category === 'MSA: JAS') {
                analysis = await AIFeatureMan.getInstance().performMarketForensics(text);
            } else if (category === 'MSA: Networking') {
                analysis = await AIFeatureMan.getInstance().performNetworkingForensics(text);
            } else {
                analysis = await AIFeatureMan.getInstance().performProjectAnalysis(text);
            }

            // Extract the actual analysis payload if it's wrapped (Project Analysis returns { status, analysis })
            const analysisToSave = (category === 'MSA: Project' && analysis.analysis) ? analysis.analysis : analysis;

            if (!token) {
                console.error("Token is missing! Cannot finalize ingestion.");
                // Log but don't crash entirely so we can see what's happening
                alert("Auth Token is missing. Please authenticate using the Settings tab.");
            }

            let safeSubject = '';
            if (typeof item.subject === 'string') {
                safeSubject = item.subject;
            } else if (item.subject && typeof (item.subject as any).getAsync === 'function') {
                safeSubject = await new Promise<string>(resolve => 
                    (item.subject as any).getAsync((res: any) => resolve(res.value || ''))
                );
            }

            // Finalize ingestion via backend (Standard Data Request)
            const res = await fetch('/api/ingest/finalize', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    category,
                    analysis: analysisToSave,
                    accessToken: token,
                    subject: safeSubject,
                    itemId: restId,
                    rawBody: text
                })
            });
            handle401Response(res);

            if (res.ok) {
                // Refresh the item context
                handleItemChange();
                if (category === 'MSA: JAS') setWorkflowMode('job_search');
                else if (category === 'MSA: Project') setWorkflowMode('projects');
            }
        } catch (e) {
            console.error("Failed to ingest item:", e);
        } finally {
            setIsTagging(false);
        }
    };

    const [categoryMappings, setCategoryMappings] = useState([
        { id: '1', name: 'Nexus-Work', color: 'bg-blue-500', time: '9AM - 5PM' },
        { id: '2', name: 'Nexus-Play', color: 'bg-green-500', time: 'Irregular' }
    ]);
    const [isAddingMapping, setIsAddingMapping] = useState(false);
    const [newMapping, setNewMapping] = useState({ name: '', color: 'bg-indigo-500', time: '' });

    const handleAddMapping = () => {
        if (!newMapping.name) return;
        const id = Math.random().toString(36).substr(2, 9);
        setCategoryMappings([...categoryMappings, { ...newMapping, id }]);
        setNewMapping({ name: '', color: 'bg-indigo-500', time: '' });
        setIsAddingMapping(false);
    };

    const removeMapping = (id: string) => {
        setCategoryMappings(categoryMappings.filter(m => m.id !== id));
    };

    const handleJasSave = async (newBody?: string, newAnalysis?: any, newSpin?: any) => {
        if (!activeItem) return;
        const office = (window as any).Office;
        let restId = activeItem.itemId;
        if (office?.context?.mailbox?.convertToRestId) {
            restId = office.context.mailbox.convertToRestId(activeItem.itemId, office.MailboxEnums.RestVersion.v2_0);
        }
        
        const finalRestId = targetRestId || restId;

        try {
            const token = await graphClient?.getAccessToken();
            if (token && finalRestId) {
                const utf8ToBase64 = (str: string) => {
                    const bytes = new TextEncoder().encode(str);
                    let binary = '';
                    for (let i = 0; i < bytes.byteLength; i++) {
                        binary += String.fromCharCode(bytes[i]);
                    }
                    return btoa(binary);
                };

                if (newAnalysis) {
                    console.log(`[NexusAddin] Saving Market Analysis to attachment for restId: ${finalRestId}`);
                    const marketAttachment = {
                        "@odata.type": "#microsoft.graph.fileAttachment",
                        "name": "nexus-metadata.json",
                        "contentType": "application/json",
                        "contentBytes": utf8ToBase64(JSON.stringify({ 'Nexus.JAS.MarketAnalysis': newAnalysis }))
                    };
                    const marketRes = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${finalRestId}/attachments`, {
                        method: 'POST',
                        headers: {
                            'Authorization': `Bearer ${token}`,
'Prefer': 'IdType="ImmutableId"',
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(marketAttachment)
                    });
                    handle401Response(marketRes);
                    if (!marketRes.ok) {
                        console.error('[NexusAddin] Failed to save Market Analysis attachment:', await marketRes.text());
                    }
                    setMarketAnalysis(newAnalysis);
                }
                
                if (newSpin) {
                    console.log(`[NexusAddin] Saving Spin Strategy to attachment for restId: ${finalRestId}`);
                    const spinAttachment = {
                        "@odata.type": "#microsoft.graph.fileAttachment",
                        "name": "nexus-spin-strategy.json",
                        "contentType": "application/json",
                        "contentBytes": utf8ToBase64(JSON.stringify({ 'Nexus.JAS.SpinStrategy': newSpin }))
                    };
                    const spinRes = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${finalRestId}/attachments`, {
                        method: 'POST',
                        headers: {
                            'Authorization': `Bearer ${token}`,
'Prefer': 'IdType="ImmutableId"',
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(spinAttachment)
                    });
                    handle401Response(spinRes);
                    if (!spinRes.ok) {
                        console.error('[NexusAddin] Failed to save Spin Strategy attachment:', await spinRes.text());
                    }
                    setSpinStrategy(newSpin);
                }
            }
        } catch (e) {
            console.error("Failed to save JAS state:", e);
        }
    };

    const handleItemChange = async () => {
        const office = (window as any).Office;
        if (!office || !office.context || !office.context.mailbox) return;

        const item = office.context.mailbox.item;
        setActiveItem(item);
        setTargetRestId(null); // Reset target ID on item change
        
        if (item) {
            let restId = item.itemId;
            try {
                if (item.itemId && office.context.mailbox.convertToRestId) {
                    restId = office.context.mailbox.convertToRestId(item.itemId, office.MailboxEnums.RestVersion.v2_0);
                }
            } catch (e) {
                console.warn("Could not convert to REST ID:", e);
            }

            setEmailBodyString('');
            let bodyText = '';
            if (item.body && item.body.getAsync) {
                bodyText = await new Promise<string>((resolve) => {
                    item.body.getAsync(office.CoercionType.Text, (result: any) => {
                        if (result.status === office.AsyncResultStatus.Succeeded) {
                            let val = result.value || '';
                            if (val.length > 50000) val = val + '...[TRUNCATED]';
                            setEmailBodyString(val);
                            resolve(val);
                        } else {
                            resolve('');
                        }
                    });
                });
            }

            let attachmentsList: any[] = [];
            if (item.getAttachmentsAsync) {
                attachmentsList = await new Promise<any[]>((resolve) => {
                    item.getAttachmentsAsync((result: any) => {
                        if (result.status === office.AsyncResultStatus.Succeeded) {
                            resolve(result.value.map((a: any) => ({
                                id: a.id,
                                name: a.name,
                                contentType: a.contentType,
                                size: a.size
                            })));
                        } else {
                            resolve([]);
                        }
                    });
                });
            } else if (item.attachments) {
                attachmentsList = item.attachments.map((a: any) => ({
                    id: a.id,
                    name: a.name,
                    contentType: a.contentType,
                    size: a.size
                }));
            }
            
            setLineageAttachments(attachmentsList);

            let safeSubject = '';
            if (typeof item.subject === 'string') {
                safeSubject = item.subject;
            } else if (item.subject && typeof (item.subject as any).getAsync === 'function') {
                safeSubject = await new Promise<string>(resolve => 
                    (item.subject as any).getAsync((res: any) => resolve(res.value || ''))
                );
            }

            // Push context to backend for Split-Screen Bridge
            fetch('/api/context/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    itemId: restId,
                    subject: safeSubject,
                    sender: item.from?.emailAddress || item.sender?.emailAddress,
                    body: bodyText,
                    attachments: attachmentsList
                })
            }).catch(e => console.error("Failed to sync context:", e));


            const isCompose = item.itemId === null || item.itemId === undefined;
            if (item.itemType === 'appointment') {
                setDetectedContext('calendar_foci');
            } else if (isCompose) {
                setDetectedContext('compose_email');
                
                // Try to infer workflow from subject if forwarding/replying
                if (item.subject && item.subject.getAsync) {
                    item.subject.getAsync((asyncResult: any) => {
                        if (asyncResult.status === office.AsyncResultStatus.Succeeded) {
                            const subj = asyncResult.value || '';
                            if (subj.includes('[JAS]')) setWorkflowMode('job_search');
                            else if (subj.includes('[Project]')) setWorkflowMode('projects');
                        }
                    });
                }
            } else {
                setDetectedContext('email_job');
                
                // Detect workflow from categories
                if (item.categories) {
                    try {
                        item.categories.getAsync((asyncResult: any) => {
                            if (asyncResult.status === office.AsyncResultStatus.Succeeded) {
                                const cats = asyncResult.value;
                                if (cats.includes('MSA: JAS')) setWorkflowMode('job_search');
                                else if (cats.includes('MSA: Project')) setWorkflowMode('projects');
                            }
                        });
                    } catch (e) {
                        console.warn("Categories API not supported or failed:", e);
                    }
                }
            }

            // Fetch metadata via Graph API to see if it's a Living Document
            try {
                const token = await graphClient?.getAccessToken();
                if (token && restId) {
                    let targetId = restId;
                    let meta: any = null;

                    // We no longer attempt to fetch metadata directly from the frontend using the bootstrap token
                    // because it will fail with 401 Unauthorized. Instead, we rely entirely on the backend
                    // /api/ingest/living-document endpoint which uses the OBO flow to get a proper Graph token.

                    if (item.subject) {
                        let subjectStr = '';
                        if (typeof item.subject === 'string') {
                            subjectStr = item.subject;
                        } else if (typeof item.subject.getAsync === 'function') {
                            subjectStr = await new Promise<string>((resolve) => {
                                item.subject.getAsync((asyncRes: any) => resolve(asyncRes.value || ''));
                            });
                        }
                        
                        if (subjectStr) {
                            const category = workflowMode === 'job_search' ? 'MSA: JAS' : 'MSA: Project';
                            const ldRes = await fetch('/api/ingest/living-document', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ subject: subjectStr, category, itemId: restId, accessToken: token })
                            });
                            handle401Response(ldRes);
                            if (ldRes.ok) {
                                const ldData = await ldRes.json();
                                if (ldData.status === 'SUCCESS' && ldData.data.id) {
                                    targetId = ldData.data.id;
                                    setTargetRestId(targetId);
                                    console.log(`[NexusAddin] Found Living Document (ID: ${targetId}).`);
                                    
                                    // The backend endpoint returns the metadata directly in the response if it found it
                                    if (ldData.metadata) {
                                        meta = ldData.metadata;
                                    }
                                }
                            }
                        }
                    }
                    
                    if (meta) {
                        const rawMarket = meta['Nexus.JAS.MarketAnalysis'];
                        if (rawMarket) {
                            try { setMarketAnalysis(typeof rawMarket === 'string' ? JSON.parse(rawMarket) : rawMarket); } catch(e) { setMarketAnalysis(null); }
                        } else { setMarketAnalysis(null); }

                        const rawSpin = meta['Nexus.JAS.SpinStrategy'];
                        if (rawSpin) {
                            try { setSpinStrategy(typeof rawSpin === 'string' ? JSON.parse(rawSpin) : rawSpin); } catch(e) { setSpinStrategy(null); }
                        } else { setSpinStrategy(null); }

                        const rawProject = meta['Nexus.Project.Analysis'];
                        if (rawProject) {
                            try { setProjectAnalysis(typeof rawProject === 'string' ? JSON.parse(rawProject) : rawProject); } catch(e) { setProjectAnalysis(null); }
                        } else { setProjectAnalysis(null); }
                    } else {
                        setMarketAnalysis(null);
                        setSpinStrategy(null);
                        setProjectAnalysis(null);
                    }
                }
            } catch (e) {
                console.error("Failed to fetch metadata:", e);
                setApiCapabilities(prev => ({ ...prev, extendedProperties: false }));
                setMarketAnalysis(null);
                setSpinStrategy(null);
                setProjectAnalysis(null);
            }
        } else {
            setDetectedContext(null);
        }
    };

    useEffect(() => {
        if (detectedContext === 'compose_email') {
            const office = (window as any).Office;
            if (office && office.ribbon) {
                try {
                    office.ribbon.requestUpdate({
                        tabs: [
                            {
                                id: "TabDefault",
                                groups: [
                                    {
                                        id: "jasWorkflowGroup",
                                        controls: [
                                            {
                                                id: "btnDebateStrategy",
                                                enabled: true
                                            }
                                        ]
                                    }
                                ]
                            }
                        ]
                    });
                } catch (e) {
                    console.warn("Failed to update ribbon state:", e);
                }
            }
        }
    }, [detectedContext]);

    React.useEffect(() => {
        let mounted = true;
        let fallbackTimer: any;
        const office = (window as any).Office;
        
        if (typeof office !== 'undefined') {
            fallbackTimer = setTimeout(() => {
                if (mounted && !isOfficeInitialized) {
                    console.warn("[NexusAddin] Office.onReady timeout in component. Forcing initialization...");
                    setIsOfficeInitialized(true);
                    // Do not call handleItemChange here, as calling Office APIs before onReady resolves can deadlock the host.
                    // Just set a default context so the UI renders.
                    setDetectedContext('email_job');
                }
            }, 2000);

            office.onReady((info: any) => {
                clearTimeout(fallbackTimer);
                if (!mounted) return;
                setIsOfficeInitialized(true);
                
                if (info.host === office.HostType.Outlook) {
                    // Detect Mailbox version
                    const versions = ['1.12', '1.11', '1.10', '1.9', '1.8', '1.7', '1.6', '1.5', '1.4', '1.3', '1.2', '1.1'];
                    for (const v of versions) {
                        if (office.context.requirements.isSetSupported('Mailbox', v)) {
                            setMailboxVersion(v);
                            break;
                        }
                    }
                    
                    // Get host info
                    if (office.context.mailbox && office.context.mailbox.diagnostics) {
                        setHostInfo({
                            hostName: office.context.mailbox.diagnostics.hostName,
                            hostVersion: office.context.mailbox.diagnostics.hostVersion,
                            OWAView: office.context.mailbox.diagnostics.OWAView
                        });
                    }

                    // Initial load
                    handleItemChange().catch(e => console.error("Error in initial handleItemChange:", e));

                    // Register ItemChanged handler for pinning support
                    try {
                        if (office.context.requirements.isSetSupported('Mailbox', '1.5')) {
                            office.context.mailbox.addHandlerAsync(office.EventType.ItemChanged, handleItemChange, (result: any) => {
                                if (result.status === office.AsyncResultStatus.Failed) {
                                    console.warn("[NexusAddin] Failed to register ItemChanged handler:", result.error.message);
                                } else {
                                    console.log("[NexusAddin] ItemChanged handler registered successfully.");
                                }
                            });
                        }
                    } catch (e) {
                        console.warn("[NexusAddin] Exception registering ItemChanged handler:", e);
                    }
                }
            });
        } else {
            // Fallback for local browser testing
            if (mounted) {
                setDetectedContext('email_job');
            }
        }
        return () => { 
            mounted = false;
            clearTimeout(fallbackTimer);
            
            // Cleanup ItemChanged handler
            if (window.Office && window.Office.context && window.Office.context.mailbox) {
                try {
                    if (window.Office.context.requirements.isSetSupported('Mailbox', '1.5')) {
                        window.Office.context.mailbox.removeHandlerAsync(window.Office.EventType.ItemChanged, {}, (result: any) => {
                            if (result.status === window.Office.AsyncResultStatus.Failed) {
                                console.warn("[NexusAddin] Failed to remove ItemChanged handler:", result.error.message);
                            } else {
                                console.log("[NexusAddin] ItemChanged handler removed successfully.");
                            }
                        });
                    }
                } catch (e) {
                    console.warn("[NexusAddin] Exception removing ItemChanged handler:", e);
                }
            }
        };
    }, []);

    useEffect(() => {
        const handleExecutePipeline = (e: any) => {
            const pipeline = e.detail?.pipeline?.toUpperCase();
            if (pipeline === 'FORENSICS' || pipeline === 'STRATEGY') {
                setWorkflowMode('job_search');
                setActiveTab('context');
            } else if (pipeline === 'LAZARUS') {
                setWorkflowMode('project_resurrection');
                setActiveTab('context');
            }
        };

        window.addEventListener('EXECUTE_PIPELINE', handleExecutePipeline);
        return () => window.removeEventListener('EXECUTE_PIPELINE', handleExecutePipeline);
    }, []);

    // Context: Calendar Tasks
    const [tasks, setTasks] = useState([
        { id: 1, text: 'Review PR #42 for faceTracker', status: 'pending' },
        { id: 2, text: 'Draft ADO Epic for Nexus Add-in', status: 'done' },
        { id: 3, text: 'Respond to Recruiter Email', status: 'partial' }
    ]);

    // ADO Bridge State
    const [adoState, setAdoState] = useState<'idle' | 'loading' | 'success'>('idle');

    const [activePersona, setActivePersona] = useState('Architect');
    const [activeTemplate, setActiveTemplate] = useState('JAS: Forensics');
    const [isGeneratingPersona, setIsGeneratingPersona] = useState(false);

    const handleInjectPrompt = async () => {
        setIsGeneratingPersona(true);
        try {
            let promptText = '';
            
            // Check if this is a Copilot Prompt template that we can fulfill locally
            if (activeTemplate.includes('(Copilot Prompt)')) {
                if (activeTemplate.includes('JAS: Forward Analysis')) {
                    promptText = marketAnalysis?.copilotBrief?.forwardingPrompt || marketAnalysis?.copilotBrief?.prompt || '';
                } else if (activeTemplate.includes('JAS: Forward to Recruiter')) {
                    promptText = spinStrategy?.copilotBrief?.forwardingPrompt || spinStrategy?.copilotBrief?.prompt || '';
                } else if (activeTemplate.includes('Project: Forward Analysis')) {
                    promptText = projectAnalysis?.copilotBrief?.forwardingPrompt || projectAnalysis?.copilotBrief?.prompt || '';
                }
            }

            if (promptText) {
                try {
                    const result = await showManualActionDialog(promptText);
                    // It's a text string, so wrap it
                    const data = { status: 'SUCCESS', text: result };
                    
                    // Save directly to backend
                    const office = (window as any).Office;
                    const item = office?.context?.mailbox?.item;
                    const token = await graphClient?.getAccessToken();
                    if (!token) {
                        alert("Auth Token is missing. Please authenticate using the Settings tab.");
                    }
                    let restId = item?.itemId;
                    if (office?.context?.mailbox?.convertToRestId && item?.itemId) {
                        restId = office.context.mailbox.convertToRestId(item.itemId, office.MailboxEnums.RestVersion.v2_0);
                    }

                    const res = await fetch('/api/ingest/finalize', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ 
                            category: workflowMode === 'job_search' ? 'MSA: JAS' : 'MSA: Project',
                            analysis: data.text,
                            accessToken: token,
                            subject: item?.subject || 'Generated Response',
                            itemId: restId
                        })
                    });
                    handle401Response(res);

                    if (res.ok) {
                        handleItemChange();
                        alert("Response generated and saved to pipeline.");
                    } else {
                        alert("Failed to save generated response.");
                    }
                } catch (e: any) {
                    if (e.message !== 'ROUTE_M_CANCELLED') {
                        console.error(e);
                        alert("Failed to capture manual generation.");
                    }
                }
                setIsGeneratingPersona(false);
            } else {
                // Fallback to server-side generation for other templates
                const data = await AIFeatureMan.getInstance().generatePersonaResponse(activePersona, activeTemplate);
                
                if (data.status === 'SUCCESS') {
                    // Save directly to backend
                    const office = (window as any).Office;
                    const item = office?.context?.mailbox?.item;
                    const token = await graphClient?.getAccessToken();
                    if (!token) {
                        alert("Auth Token is missing. Please authenticate using the Settings tab.");
                    }
                    let restId = item?.itemId;
                    if (office?.context?.mailbox?.convertToRestId && item?.itemId) {
                        restId = office.context.mailbox.convertToRestId(item.itemId, office.MailboxEnums.RestVersion.v2_0);
                    }

                    const res = await fetch('/api/ingest/finalize', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ 
                            category: workflowMode === 'job_search' ? 'MSA: JAS' : 'MSA: Project',
                            analysis: data.text,
                            accessToken: token,
                            subject: item?.subject || 'Generated Response',
                            itemId: restId
                        })
                    });
                    handle401Response(res);

                    if (res.ok) {
                        handleItemChange();
                        alert("Response generated and saved to pipeline.");
                    } else {
                        alert("Failed to save generated response.");
                    }
                }
            }
        } catch (e) {
            console.error(e);
        }
        setIsGeneratingPersona(false);
    };

    const renderContextTab = () => {
const handleLoadContext = async () => {
    try {
        if (!activeItem || !activeItem.conversationId) throw new Error("No active conversation");
        const token = localStorage.getItem('nexus_microsoft_token') || localStorage.getItem('msa_fallback_token');
        const res = await fetch(`/api/networking/load-context?conversationId=${activeItem.conversationId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error || 'Failed');
        }
        const data = await res.json();
        
        // Populate JobFlowContext (which persists to localStorage)
        if (data.jobDescription) localStorage.setItem('jas_msaJobDesc', data.jobDescription);
        if (data.forensics) localStorage.setItem('jas_forensicsJSON', JSON.stringify(data.forensics));
        if (data.surveyContext) localStorage.setItem('survey_chat_history', JSON.stringify([{ role: 'system', content: data.surveyContext }]));
        
        alert("Anchored Context Loaded into Memory!");
        // Force reload to pick up local storage if necessary, or just let it be picked up by the context if we can.
        window.location.reload();
    } catch (e: any) {
        console.error("Load context error", e);
        alert("Error loading context: " + e.message);
    }
};

        const subjectStr = typeof activeItem?.subject === 'string' ? activeItem.subject : '';
        const hasJASTag = activeItem && activeItem.categories && typeof activeItem.categories.getAsync === 'function';
        const hasProjectTag = activeItem && activeItem.categories && typeof activeItem.categories.getAsync === 'function';
        
        const isJAS = workflowMode === 'job_search' || 
                      (hasJASTag && activeItem.categories.includes && activeItem.categories.includes('MSA: JAS')) ||
                      subjectStr.includes('[JAS]');
        const isProject = workflowMode === 'projects' || 
                          (hasProjectTag && activeItem.categories.includes && activeItem.categories.includes('MSA: Project')) ||
                          subjectStr.includes('[Project]');

        return (
            <div className="flex flex-col h-full space-y-6 animate-in fade-in duration-500">
                {/* Command Center block that is now ALWAYS visible */}
                <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-700/50">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <Gauge size={14} /> Command Center
                    </h3>
                    
                    <div className="grid grid-cols-1 gap-3 mb-4">
                        <button 
                            onClick={() => setWorkflowMode('job_search')}
                            className={cn(
                                "flex items-center gap-4 p-4 rounded-lg border transition-all text-left group",
                                workflowMode === 'job_search' ? "bg-indigo-600/20 border-indigo-500" : "bg-slate-800 border-slate-700 hover:border-slate-500"
                            )}
                        >
                            <div className={cn("p-2 rounded-lg", workflowMode === 'job_search' ? "bg-indigo-600 text-white" : "bg-slate-700 text-slate-400 group-hover:text-white")}>
                                <Briefcase size={20} />
                            </div>
                            <div>
                                <div className="text-sm font-bold text-white">Look for Work</div>
                                <div className="text-[10px] text-slate-400">Activate JAS Workflow Engine</div>
                            </div>
                        </button>

                        <button 
                            onClick={() => setWorkflowMode('projects')}
                            className={cn(
                                "flex items-center gap-4 p-4 rounded-lg border transition-all text-left group",
                                workflowMode === 'projects' ? "bg-emerald-600/20 border-emerald-500" : "bg-slate-800 border-slate-700 hover:border-slate-500"
                            )}
                        >
                            <div className={cn("p-2 rounded-lg", workflowMode === 'projects' ? "bg-emerald-600 text-white" : "bg-slate-700 text-slate-400 group-hover:text-white")}>
                                <Target size={20} />
                            </div>
                            <div>
                                <div className="text-sm font-bold text-white">Manage Projects</div>
                                <div className="text-[10px] text-slate-400">Project Evolution & Handoff</div>
                            </div>
                        </button>
                    </div>

                    {workflowMode !== 'idle' ? (
                        <div className="space-y-4">
                            <div className="bg-indigo-900/10 border border-indigo-500/20 rounded-lg p-4 animate-in slide-in-from-top-2 flex items-center justify-between">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <RefreshCw size={14} className="text-indigo-400 animate-spin-slow" />
                                        <span className="text-xs font-bold text-indigo-300 uppercase">Active Mode: {workflowMode === 'job_search' ? 'JAS' : 'Project'}</span>
                                    </div>
                                    <p className="text-[11px] text-slate-400 leading-relaxed">
                                        Select an email below or in Outlook to begin.
                                    </p>
                                </div>
                                <button 
                                    onClick={() => setWorkflowMode('idle')}
                                    className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-md transition-colors"
                                    title="Exit Workflow"
                                >
                                    <XCircle size={16} />
                                </button>
                            </div>

                            <div className="bg-slate-800/30 border border-slate-700/50 rounded-lg overflow-hidden">
                                <div className="px-3 py-2 bg-slate-800/80 border-b border-slate-700/50 flex items-center justify-between">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                        {workflowMode === 'job_search' ? 'Job Opportunities' : 'Active Projects'}
                                    </span>
                                    {isLoadingEmails && <RefreshCw size={12} className="text-slate-500 animate-spin" />}
                                </div>
                                <div className="max-h-60 overflow-y-auto custom-scrollbar">
                                    {workflowEmails.length > 0 ? (
                                        <div className="divide-y divide-slate-700/50">
                                            {workflowEmails.map(email => (
                                                <button 
                                                    key={email.id}
                                                    onClick={() => {
                                                        const office = (window as any).Office;
                                                        if (office && office.context && office.context.mailbox) {
                                                            office.context.mailbox.displayMessageForm(email.id);
                                                        }
                                                    }}
                                                    className="w-full text-left p-3 hover:bg-slate-800/50 transition-colors group"
                                                >
                                                    <div className="text-xs font-bold text-slate-200 truncate group-hover:text-indigo-400 transition-colors">
                                                        {email.subject || '(No Subject)'}
                                                    </div>
                                                    <div className="flex items-center justify-between mt-1">
                                                        <div className="text-[10px] text-slate-500 truncate max-w-[70%]">
                                                            {email.from?.emailAddress?.name || email.from?.emailAddress?.address || 'Unknown Sender'}
                                                        </div>
                                                        <div className="text-[9px] text-slate-600 font-mono">
                                                            {new Date(email.receivedDateTime).toLocaleDateString()}
                                                        </div>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="p-6 text-center text-slate-500 text-xs">
                                            {isLoadingEmails ? 'Loading emails...' : 'No emails found for this workflow.'}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : (
                        !activeItem && (
                            <div className="text-center p-8">
                                <Mail size={40} className="mx-auto text-slate-700 mb-3 opacity-20" />
                                <p className="text-xs text-slate-500 italic">Select an item to begin orchestration</p>
                            </div>
                        )
                    )}
                </div>

                {activeItem && (
                    <div className="space-y-6">
                        {/* Detected Context Header */}
                        <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                                    {isJAS ? 'JAS Workflow' : isProject ? 'Project Context' : 'Current Context'}
                                </span>
                                <button 
                                    onClick={handleItemChange}
                                    className="p-1 hover:bg-slate-700 rounded text-slate-400 hover:text-slate-200 transition-colors"
                                    title="Refresh Data"
                                >
                                    <RefreshCw size={12} />
                                </button>
                            </div>
                            <div className="flex items-center gap-2">
                                {workflowMode !== 'idle' && (
                                    <button 
                                        onClick={() => setWorkflowMode('idle')}
                                        className="text-[10px] font-bold px-2 py-1 rounded uppercase bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors"
                                        title="Exit Workflow"
                                    >
                                        Exit
                                    </button>
                                )}
                                <span className={cn(
                                    "text-[10px] font-bold px-2 py-1 rounded uppercase",
                                    isJAS ? "bg-indigo-500/20 text-indigo-400" : 
                                    isProject ? "bg-emerald-500/20 text-emerald-400" : 
                                    "bg-slate-700 text-slate-400"
                                )}>
                                    {detectedContext === 'email_job' && 'Reading Email'}
                                    {detectedContext === 'calendar_foci' && 'Calendar Event'}
                                    {detectedContext === 'compose_email' && 'Composing Email'}
                                    {!detectedContext && 'Detecting...'}
                                </span>
                            </div>
                        </div>

                {/* Contextual UI based on actual Outlook context */}
                {detectedContext === 'email_job' && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        {isJAS ? (
                            <>
                                <div className="h-[500px] border border-slate-700 rounded-lg overflow-hidden">
                                    <JasForm 
                                        initialMarketAnalysis={marketAnalysis} 
                                        initialSpinStrategy={spinStrategy} 
                                        itemId={activeItem?.itemId}
                                        onSave={handleJasSave}
                                    />
                                </div>
                            </>
                        ) : (isProject ? (
                            projectAnalysis ? (
                                <div className="space-y-4">
                                    <div className="bg-emerald-900/20 border border-emerald-500/30 rounded-lg p-4">
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-2">
                                                <Target size={16} className="text-emerald-400" />
                                                <span className="text-sm font-bold text-emerald-100">Project Evolution Hub</span>
                                            </div>
                                            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">ACTIVE</span>
                                        </div>
                                        <div className="mt-4 space-y-3">
                                            <div>
                                                <h4 className="text-xs font-bold text-slate-400 uppercase mb-1">Summary</h4>
                                                <p className="text-sm text-slate-300">{projectAnalysis.summary || 'No summary available.'}</p>
                                            </div>
                                            {/* Add more project analysis fields here as needed */}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div className="bg-emerald-900/20 border border-emerald-500/30 rounded-lg p-4">
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-2">
                                                <Target size={16} className="text-emerald-400" />
                                                <span className="text-sm font-bold text-emerald-100">Project Ingestion</span>
                                            </div>
                                            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">PENDING</span>
                                        </div>
                                        <p className="text-xs text-slate-400 mt-2">
                                            This item is tagged for Project Evolution but has not been ingested yet.
                                        </p>
                                    </div>
                                    {!hasProjectTag && (
                                        <button 
                                            onClick={() => handleIngestItem('MSA: Project')}
                                            disabled={isTagging}
                                            className="w-full py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 text-[10px] font-bold rounded border border-emerald-500/30 transition-colors disabled:opacity-50"
                                        >
                                            {isTagging ? 'Tagging...' : 'Tag as Project'}
                                        </button>
                                    )}
                                    <button 
                                        onClick={() => handleIngestItem('MSA: Project')}
                                        disabled={isTagging || !apiCapabilities.extendedProperties}
                                        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded-md transition-colors shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
                                    >
                                        <Rocket size={16} />
                                        {isTagging ? 'Ingesting...' : !apiCapabilities.extendedProperties ? 'API Unsupported' : 'Ingest to Project Pipeline'}
                                    </button>
                                </div>
                            )
                        ) : (
                            <>
                                <div className="bg-slate-800 border border-slate-700 rounded-lg p-4 text-center">
                                    <p className="text-xs text-slate-400 mb-3">This email is not yet part of a managed workflow.</p>
                                    <div className="flex gap-2">
                                        <button 
                                            onClick={() => handleIngestItem('MSA: JAS')}
                                            disabled={isTagging}
                                            className="flex-1 py-2 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 text-[10px] font-bold rounded border border-indigo-500/30 transition-colors disabled:opacity-50"
                                        >
                                            {isTagging ? 'Tagging...' : 'Tag as Job Search'}
                                        </button>
                                        <button 
                                            onClick={() => handleIngestItem('MSA: Project')}
                                            disabled={isTagging}
                                            className="flex-1 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 text-[10px] font-bold rounded border border-emerald-500/30 transition-colors disabled:opacity-50"
                                        >
                                            {isTagging ? 'Tagging...' : 'Tag as Project'}
                                        </button>
                                    </div>
                                </div>
                            </>
                        ))}
                    </div>
                )}

                {detectedContext === 'calendar_foci' && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="flex items-center gap-3 p-3 bg-blue-900/20 border border-blue-500/30 rounded-lg">
                            <div className="w-3 h-3 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
                            <div>
                                <div className="text-xs font-bold text-blue-400 uppercase tracking-wider">Current Foci</div>
                                <div className="text-sm font-bold text-white">Nexus-Work</div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Atomic Tasks</h4>
                            {tasks.map(task => (
                                <div key={task.id} className="flex items-start gap-3 p-3 bg-slate-800/50 border border-slate-700/50 rounded-lg hover:bg-slate-800 transition-colors">
                                    <div className="flex flex-col gap-1 mt-0.5">
                                        <button onClick={() => setTasks(tasks.map(t => t.id === task.id ? {...t, status: 'done'} : t))} title="Done">
                                            {task.status === 'done' ? <CheckCircle2 size={16} className="text-emerald-500" /> : <Circle size={16} className="text-slate-500 hover:text-emerald-400" />}
                                        </button>
                                        <button onClick={() => setTasks(tasks.map(t => t.id === task.id ? {...t, status: 'partial'} : t))} title="Partial">
                                            {task.status === 'partial' ? <CheckSquare size={16} className="text-amber-500" /> : <Square size={16} className="text-slate-500 hover:text-amber-400" />}
                                        </button>
                                        <button onClick={() => setTasks(tasks.map(t => t.id === task.id ? {...t, status: 'dropped'} : t))} title="Dropped">
                                            {task.status === 'dropped' ? <XCircle size={16} className="text-red-500" /> : <XCircle size={16} className="text-slate-500 hover:text-red-400" />}
                                        </button>
                                    </div>
                                    <span className={cn("text-sm", task.status === 'done' ? "text-slate-500 line-through" : "text-slate-200")}>
                                        {task.text}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {detectedContext === 'compose_email' && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-3">
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                    <Bot size={14} /> Persona Command Hub
                                </h4>
                                <div className="flex gap-1">
                                    <button 
                                        onClick={() => setWorkflowMode('job_search')}
                                        className={cn("px-2 py-0.5 rounded text-[9px] font-bold uppercase transition-colors", workflowMode === 'job_search' ? "bg-indigo-600 text-white" : "bg-slate-900 text-slate-500 hover:text-slate-300")}
                                        title="Force JAS Mode"
                                    >
                                        JAS
                                    </button>
                                    <button 
                                        onClick={() => setWorkflowMode('projects')}
                                        className={cn("px-2 py-0.5 rounded text-[9px] font-bold uppercase transition-colors", workflowMode === 'projects' ? "bg-emerald-600 text-white" : "bg-slate-900 text-slate-500 hover:text-slate-300")}
                                        title="Force Project Mode"
                                    >
                                        PRJ
                                    </button>
                                    {workflowMode !== 'idle' && (
                                        <button 
                                            onClick={() => setWorkflowMode('idle')}
                                            className="px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-slate-700 text-slate-400 hover:text-white transition-colors"
                                            title="Reset Mode"
                                        >
                                            <RefreshCw size={8} />
                                        </button>
                                    )}
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2 mb-4">
                                {['Architect', 'Strategist', 'Analyst', 'Copilot'].map(persona => (
                                    <button 
                                        key={persona} 
                                        onClick={() => setActivePersona(persona)}
                                        className={cn(
                                            "p-2 text-xs font-bold border rounded transition-colors",
                                            activePersona === persona ? "bg-indigo-600 border-indigo-500 text-white" : "bg-slate-900 border-slate-700 text-slate-400 hover:border-indigo-500 hover:text-indigo-400"
                                        )}
                                    >
                                        {persona}
                                    </button>
                                ))}
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs text-slate-400">Template</label>
                                <select 
                                    className="w-full bg-slate-900 border border-slate-700 text-white text-xs rounded py-1.5 px-2"
                                    value={activeTemplate}
                                    onChange={(e) => setActiveTemplate(e.target.value)}
                                >
                                    {isJAS && (
                                        <optgroup label="JAS Workspace (Active)">
                                            <option value="JAS: Forensics">JAS: Forensics</option>
                                            <option value="JAS: Strategy">JAS: Strategy</option>
                                            <option value="JAS: Drills">JAS: Drills</option>
                                            <option value="JAS: ADO Commit">JAS: ADO Commit</option>
                                            <option value="JAS: Request Resume Tailoring">JAS: Request Resume Tailoring</option>
                                            <option value="JAS: Request Cover Letter">JAS: Request Cover Letter</option>
                                            <option value="JAS: Generate Interview Prep">JAS: Generate Interview Prep</option>
                                            <option value="JAS: Draft Spin Strategy">JAS: Draft Spin Strategy</option>
                                            <option value="JAS: Draft Follow-up">JAS: Draft Follow-up</option>
                                            <option value="JAS: Forward to Recruiter (Copilot Prompt)">JAS: Forward to Recruiter (Copilot Prompt)</option>
                                            <option value="JAS: Forward Analysis (Copilot Prompt)">JAS: Forward Analysis (Copilot Prompt)</option>
                                        </optgroup>
                                    )}
                                    {isProject && (
                                        <optgroup label="Project Forwarding (Active)">
                                            <option value="Project: Request Architecture Review">Project: Request Architecture Review</option>
                                            <option value="Project: Generate Task Breakdown">Project: Generate Task Breakdown</option>
                                            <option value="Project: Status Update">Project: Status Update</option>
                                            <option value="Project: Blocker Escalation">Project: Blocker Escalation</option>
                                            <option value="Project: Forward Analysis (Copilot Prompt)">Project: Forward Analysis (Copilot Prompt)</option>
                                        </optgroup>
                                    )}
                                    <optgroup label="General Templates">
                                        <option value="Project Kickoff">Project Kickoff</option>
                                        <option value="Code Review Request">Code Review Request</option>
                                        <option value="Architecture Proposal">Architecture Proposal</option>
                                        <option value="Summarize Thread">Summarize Thread</option>
                                        <option value="Extract Action Items">Extract Action Items</option>
                                    </optgroup>
                                    {!isJAS && (
                                        <optgroup label="JAS Workspace">
                                            <option value="JAS: Forensics">JAS: Forensics</option>
                                            <option value="JAS: Strategy">JAS: Strategy</option>
                                            <option value="JAS: Drills">JAS: Drills</option>
                                            <option value="JAS: ADO Commit">JAS: ADO Commit</option>
                                            <option value="JAS: Request Resume Tailoring">JAS: Request Resume Tailoring</option>
                                            <option value="JAS: Request Cover Letter">JAS: Request Cover Letter</option>
                                            <option value="JAS: Generate Interview Prep">JAS: Generate Interview Prep</option>
                                            <option value="JAS: Draft Spin Strategy">JAS: Draft Spin Strategy</option>
                                            <option value="JAS: Draft Follow-up">JAS: Draft Follow-up</option>
                                            <option value="JAS: Forward to Recruiter (Copilot Prompt)">JAS: Forward to Recruiter (Copilot Prompt)</option>
                                            <option value="JAS: Forward Analysis (Copilot Prompt)">JAS: Forward Analysis (Copilot Prompt)</option>
                                        </optgroup>
                                    )}
                                    {!isProject && (
                                        <optgroup label="Project Forwarding">
                                            <option value="Project: Request Architecture Review">Project: Request Architecture Review</option>
                                            <option value="Project: Generate Task Breakdown">Project: Generate Task Breakdown</option>
                                            <option value="Project: Status Update">Project: Status Update</option>
                                            <option value="Project: Blocker Escalation">Project: Blocker Escalation</option>
                                            <option value="Project: Forward Analysis (Copilot Prompt)">Project: Forward Analysis (Copilot Prompt)</option>
                                        </optgroup>
                                    )}
                                </select>
                            </div>
                        </div>
                        <button 
                            onClick={handleInjectPrompt}
                            disabled={isGeneratingPersona}
                            className="w-full py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm font-bold rounded-md transition-colors flex items-center justify-center gap-2"
                        >
                            {isGeneratingPersona ? <RefreshCw size={16} className="animate-spin" /> : <Edit3 size={16} />}
                            {isGeneratingPersona ? 'Generating...' : 'Inject Prompt'}
                        </button>
                    </div>
                )}
                
                {isJAS && (
                    <div className="mt-4 bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                        <h3 className="text-sm font-bold text-slate-200 mb-2">Survey Assistant</h3>
                        <p className="text-xs text-slate-400 mb-3">Launch the workspace to manage multi-page applications.</p>
                        <button 
                            onClick={() => {
                                const url = `${window.location.origin}/?route=survey-workspace`;
                                if (typeof Office !== 'undefined' && Office.context?.requirements?.isSetSupported('OpenBrowserWindowApi', '1.1')) {
                                    Office.context.ui.openBrowserWindow(url);
                                } else {
                                    const a = document.createElement('a');
                                    a.href = url;
                                    a.target = '_blank';
                                    a.rel = 'noopener noreferrer';
                                    document.body.appendChild(a);
                                    a.click();
                                    document.body.removeChild(a);
                                }
                            }}
                            className="w-full bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                        >
                            <ExternalLink size={16} /> Launch Workspace
                        </button>
                    </div>
                )}
                

                    </div>
                )}
            </div>
        );
    };

    const renderAdoTab = () => {
        return (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <GitBranch size={14} /> Project Handoff (Lazarus)
                    </h4>
                    
                    <div className="space-y-4">
                        <div>
                            <label className="text-xs text-slate-400 block mb-1">Architecture</label>
                            <select className="w-full bg-slate-900 border border-slate-700 text-white text-sm rounded-md py-2 px-3">
                                <option>Microservices</option>
                                <option>Monolith</option>
                                <option>Serverless</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-xs text-slate-400 block mb-1">Stack</label>
                            <select className="w-full bg-slate-900 border border-slate-700 text-white text-sm rounded-md py-2 px-3">
                                <option>React + Node.js</option>
                                <option>Next.js Fullstack</option>
                                <option>Python FastAPI</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-xs text-slate-400 block mb-1">Constraints</label>
                            <textarea 
                                className="w-full bg-slate-900 border border-slate-700 text-white text-sm rounded-md py-2 px-3 h-20 resize-none"
                                placeholder="e.g., Must use Tailwind, strict 50ms latency..."
                            />
                        </div>
                    </div>
                </div>

                {adoState === 'idle' && (
                    <button 
                        onClick={async () => {
                            setAdoState('loading');
                            try {
                                const res = await fetch('/api/lazarus/handoff', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({
                                        provider: 'ado',
                                        repoName: 'nexus-lazarus-demo',
                                        description: 'Initialized by Lazarus Handoff'
                                    })
                                });
                                
                                // Generate Hierarchy
                                const hierarchyRes = await fetch('/api/ado/hierarchy', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({
                                        hierarchy: {
                                            epic: {
                                                title: 'Nexus Lazarus Modernization',
                                                description: 'Modernize legacy systems using Lazarus Handoff',
                                                features: [
                                                    {
                                                        title: 'Core Infrastructure Setup',
                                                        description: 'Establish the base repository and CI/CD pipelines',
                                                        stories: [
                                                            {
                                                                title: 'Initialize Git Repository',
                                                                description: 'Create the base structure for the new application',
                                                                tasks: []
                                                            }
                                                        ]
                                                    }
                                                ]
                                            }
                                        }
                                    })
                                });

                                if (res.ok && hierarchyRes.ok) {
                                    setAdoState('success');
                                } else {
                                    setAdoState('idle');
                                    console.error('Failed to initialize ADO repo or hierarchy');
                                }
                            } catch (e) {
                                console.error(e);
                                setAdoState('idle');
                            }
                        }}
                        className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold rounded-md transition-colors shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2"
                    >
                        <Play size={16} />
                        Initialize in ADO
                    </button>
                )}

                {adoState === 'loading' && (
                    <div className="w-full py-2.5 bg-slate-800 text-slate-400 text-sm font-bold rounded-md flex items-center justify-center gap-2">
                        <div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                        Generating Epics & Repo...
                    </div>
                )}

                {adoState === 'success' && (
                    <div className="bg-emerald-900/20 border border-emerald-500/30 rounded-lg p-4 text-center">
                        <CheckCircle2 size={32} className="mx-auto text-emerald-500 mb-2" />
                        <h4 className="text-sm font-bold text-emerald-100 mb-1">Project Initialized</h4>
                        <p className="text-xs text-emerald-200/70 mb-4">Epics, Features, and Repo boilerplate created.</p>
                        <button 
                            onClick={() => setAdoState('idle')}
                            className="text-xs font-bold text-emerald-400 hover:text-emerald-300 underline underline-offset-2"
                        >
                            Open in Azure DevOps
                        </button>
                    </div>
                )}
            </div>
        );
    };

    const renderCommandTab = () => {
        return (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                {/* Foci Management */}
                <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Calendar size={14} /> Foci Management
                    </h4>
                    <div className="space-y-2">
                        {categoryMappings.map(mapping => (
                            <div key={mapping.id} className="flex items-center justify-between p-2 bg-slate-900 rounded border border-slate-700 group">
                                <div className="flex items-center gap-2">
                                    <div className={cn("w-3 h-3 rounded-full", mapping.color)} />
                                    <span className="text-xs text-slate-300">{mapping.name}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-[10px] text-slate-500 font-mono">{mapping.time}</span>
                                    <button 
                                        onClick={() => removeMapping(mapping.id)}
                                        className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-opacity"
                                    >
                                        <XCircle size={12} />
                                    </button>
                                </div>
                            </div>
                        ))}

                        {isAddingMapping ? (
                            <div className="p-3 bg-slate-900 rounded border border-indigo-500/50 space-y-3 animate-in fade-in zoom-in-95 duration-200">
                                <input 
                                    autoFocus
                                    className="w-full bg-slate-950 border border-slate-700 text-white text-xs rounded py-1.5 px-2 outline-none focus:border-indigo-500"
                                    placeholder="Category Name"
                                    value={newMapping.name}
                                    onChange={e => setNewMapping({...newMapping, name: e.target.value})}
                                />
                                <div className="flex gap-2">
                                    <input 
                                        className="flex-1 bg-slate-950 border border-slate-700 text-white text-xs rounded py-1.5 px-2 outline-none focus:border-indigo-500"
                                        placeholder="Time (e.g. 9AM-5PM)"
                                        value={newMapping.time}
                                        onChange={e => setNewMapping({...newMapping, time: e.target.value})}
                                    />
                                    <select 
                                        className="bg-slate-950 border border-slate-700 text-white text-[10px] rounded px-1"
                                        value={newMapping.color}
                                        onChange={e => setNewMapping({...newMapping, color: e.target.value})}
                                    >
                                        <option value="bg-blue-500">Blue</option>
                                        <option value="bg-green-500">Green</option>
                                        <option value="bg-indigo-500">Indigo</option>
                                        <option value="bg-rose-500">Rose</option>
                                        <option value="bg-amber-500">Amber</option>
                                    </select>
                                </div>
                                <div className="flex gap-2">
                                    <button 
                                        onClick={handleAddMapping}
                                        className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold rounded transition-colors"
                                    >
                                        Save
                                    </button>
                                    <button 
                                        onClick={() => setIsAddingMapping(false)}
                                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold rounded transition-colors"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <button 
                                onClick={() => setIsAddingMapping(true)}
                                className="w-full py-1.5 mt-2 text-xs font-bold text-slate-400 hover:text-white border border-dashed border-slate-600 rounded hover:bg-slate-700 transition-colors"
                            >
                                + Add Category Mapping
                            </button>
                        )}
                    </div>
                </div>

                {/* RAG Material Processor */}
                <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Database size={14} /> RAG Ingestion
                    </h4>
                    <div className="border-2 border-dashed border-slate-600 rounded-lg p-6 text-center hover:border-indigo-500 hover:bg-indigo-900/10 transition-colors cursor-pointer group">
                        <UploadCloud size={24} className="mx-auto text-slate-500 group-hover:text-indigo-400 mb-2" />
                        <p className="text-xs text-slate-400 group-hover:text-indigo-200">Drop documents or emails here</p>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-[10px] text-slate-500">
                        <span>Indexed: 1,204 chunks</span>
                        <span className="text-emerald-500 flex items-center gap-1"><CheckCircle2 size={10}/> Synced</span>
                    </div>
                </div>

                {/* Prompt Orchestrator */}
                <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Brain size={14} /> Prompt Orchestrator
                    </h4>
                    <p className="text-xs text-slate-400 mb-3">Craft optimized instructions for GitHub Copilot.</p>
                    <div className="space-y-3">
                        <select className="w-full bg-slate-900 border border-slate-700 text-white text-xs rounded py-1.5 px-2">
                            <option>Role: Clerk (Boilerplate)</option>
                            <option>Role: Strategist (Architecture)</option>
                            <option>Role: Analyst (Review)</option>
                            <option>Role: Copilot (Drafting)</option>
                        </select>
                        <textarea 
                            className="w-full bg-slate-900 border border-slate-700 text-white text-xs rounded py-2 px-2 h-16 resize-none"
                            placeholder="High-level intent..."
                        />
                        <button className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded transition-colors">
                            Generate Copilot Prompt
                        </button>
                    </div>
                </div>

                {/* System Activity Feed */}
                <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Activity size={14} /> System Activity
                    </h4>
                    <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar pr-2">
                        {activities.length > 0 ? activities.map((act, i) => (
                            <div key={i} className="flex items-start gap-2 text-[10px] border-b border-slate-700/50 pb-2 last:border-0">
                                <span className={cn(
                                    "px-1.5 py-0.5 rounded font-bold",
                                    act.type === 'INGEST' ? "bg-blue-500/20 text-blue-400" :
                                    act.type === 'SYNC' ? "bg-emerald-500/20 text-emerald-400" :
                                    "bg-slate-700 text-slate-300"
                                )}>
                                    {act.type}
                                </span>
                                <div className="flex-1">
                                    <div className="text-slate-300">{act.msg}</div>
                                    <div className="text-slate-500 font-mono mt-0.5">{new Date(act.time).toLocaleTimeString()}</div>
                                </div>
                            </div>
                        )) : (
                            <div className="text-xs text-slate-500 text-center py-4">No recent activity</div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    const renderLineageTab = () => {
        return (
            <div className="flex-1 overflow-y-auto p-2">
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
                                <h3 className="text-lg font-bold text-white">{lineageData.goal}</h3>
                                <p className="text-sm text-slate-400 mt-2">
                                    This email applies to your overarching strategic objective to drive execution in this domain.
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
                                        lineageData.priority === 'HIGH' ? 'bg-rose-500/20 text-rose-400' :
                                        lineageData.priority === 'LOW' ? 'bg-slate-500/20 text-slate-400' :
                                        'bg-amber-500/20 text-amber-400'
                                    }`}>
                                        {lineageData.priority} Priority
                                    </span>
                                </div>
                                <h3 className="text-base font-bold text-slate-200">{lineageData.task}</h3>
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
                                <p className="text-xs font-bold text-amber-500 uppercase tracking-wider mb-1">Current Item</p>
                                <h3 className="text-sm font-bold text-slate-300 mb-3">{lineageSubject || 'Unknown Subject'}</h3>
                                
                                <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-slate-800">
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[10px] uppercase text-slate-500 font-bold">Sender</span>
                                        <span className="text-xs text-slate-300 flex items-center gap-1 overflow-hidden text-ellipsis whitespace-nowrap">
                                            <Users size={12} className="text-indigo-400 flex-shrink-0" />
                                            {lineageSender || 'Unknown'}
                                        </span>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[10px] uppercase text-slate-500 font-bold">Received</span>
                                        <span className="text-xs text-slate-300 flex items-center gap-1">
                                            <Clock size={12} className="text-amber-400" />
                                            {lineageDate ? lineageDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '...'}
                                        </span>
                                    </div>
                                </div>
                                
                                {lineageAttachments && lineageAttachments.length > 0 && (
                                    <div className="mt-3 pt-3 border-t border-slate-800 flex flex-col gap-2">
                                        <span className="text-[10px] uppercase text-slate-500 font-bold">Attachments ({lineageAttachments.length})</span>
                                        <div className="flex flex-col gap-1">
                                            {lineageAttachments.map((att) => (
                                                <span key={att.id} className="text-xs text-slate-300 flex items-center gap-2 overflow-hidden text-ellipsis whitespace-nowrap bg-slate-800/50 p-1.5 rounded">
                                                    <Paperclip size={12} className="text-emerald-400 flex-shrink-0" />
                                                    {att.name}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                
                                {lineageData.isLoadingSummary ? (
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
                                        {lineageData.summary && (
                                            <div className="mt-3 text-xs text-slate-400 bg-slate-950 p-2 rounded max-h-32 overflow-y-auto whitespace-pre-wrap break-words custom-scrollbar border border-slate-800/50">
                                                {lineageData.summary}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                        
                    </div>
                </div>
            </div>
        );
    };

    const handleGlobalAuthorize = async () => {
        try {
            setBootstrapState('loading');
            setBootstrapMessage('Requesting SSO token...');
            const office = (window as any).Office;
            
            const openFallbackDialog = () => {
                setBootstrapMessage('Opening fallback auth dialog...');
                
                const origin = window.location.origin;
                const redirectUri = `${origin}/api/auth/microsoft/callback`;
                const loginUrl = `${origin}/api/auth/microsoft/login?redirect_uri=${encodeURIComponent(redirectUri)}`;

                office.context.ui.displayDialogAsync(loginUrl, { height: 60, width: 30, promptBeforeOpen: false }, (asyncResult: any) => {
                    if (asyncResult.status === office.AsyncResultStatus.Failed) {
                        setBootstrapState('error');
                        setBootstrapMessage('Dialog failed: ' + asyncResult.error.message);
                        return;
                    }
                    
                    const dialog = asyncResult.value;
                    
                    const handleStorageFallback = (event: StorageEvent) => {
                        if (event.key === 'msa_fallback_token' && event.newValue) {
                            const token = event.newValue;
                            localStorage.removeItem('msa_fallback_token');
                            localStorage.removeItem('msa_auth_status');
                            localStorage.removeItem('force_dialog_auth');
                            window.removeEventListener('storage', handleStorageFallback);
                            
                            dialog.close();
                            if (token && graphClient?.setFallbackToken) {
                                graphClient.setFallbackToken(token);
                                fetch('/api/worker/start', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ accessToken: token })
                                }).catch(console.error);
                            }
                            setBootstrapState('success');
                            setBootstrapMessage('Authorization complete (via fallback)!');
                            setAuthError(null);
                        }
                    };
                    window.addEventListener('storage', handleStorageFallback);

                    dialog.addEventHandler(office.EventType.DialogMessageReceived, (arg: any) => {
                        try {
                            let messageFromDialog;
                            if (typeof arg.message === 'string') {
                                try {
                                    messageFromDialog = JSON.parse(arg.message);
                                } catch (parseError) {
                                    console.log("Message is not JSON, treating as raw string:", arg.message);
                                    if (arg.message.includes('eyJ')) {
                                        messageFromDialog = { type: 'OAUTH_AUTH_SUCCESS', token: arg.message };
                                    } else {
                                        messageFromDialog = { type: 'UNKNOWN', data: arg.message };
                                    }
                                }
                            } else if (typeof arg.message === 'object') {
                                messageFromDialog = arg.message;
                            } else {
                                messageFromDialog = { type: 'UNKNOWN', data: arg.message };
                            }
                            
                            if (messageFromDialog.type === 'OAUTH_AUTH_SUCCESS') {
                                window.removeEventListener('storage', handleStorageFallback);
                                localStorage.removeItem('force_dialog_auth');
                                dialog.close();
                                if (messageFromDialog.token && graphClient?.setFallbackToken) {
                                    graphClient.setFallbackToken(messageFromDialog.token);
                                    fetch('/api/worker/start', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ accessToken: messageFromDialog.token })
                                    }).catch(console.error);
                                }
                                setBootstrapState('success');
                                setBootstrapMessage('Authorization complete!');
                                setAuthError(null);
                            } else if (messageFromDialog.type === 'OAUTH_AUTH_ERROR') {
                                window.removeEventListener('storage', handleStorageFallback);
                                dialog.close();
                                setBootstrapState('error');
                                setBootstrapMessage('Auth Error: ' + messageFromDialog.error);
                            }
                        } catch (e) {
                            console.error("Error parsing dialog message:", e);
                        }
                    });
                    
                    dialog.addEventHandler(office.EventType.DialogEventReceived, (arg: any) => {
                        if (arg.error === 12006) {
                            setBootstrapState('error');
                            setBootstrapMessage('Dialog closed by user.');
                        }
                    });
                });
            };

            if (office && office.auth && typeof office.auth.getAccessToken === 'function') {
                try {
                    console.log("[NexusAddin] Attempting to get Microsoft SSO token...");
                    const token = await office.auth.getAccessToken({ allowSignInPrompt: true, allowConsentPrompt: true });
                    
                    console.log(`[SSO INSPECTION] Token starts with: ${token.substring(0, 15)}...`);
                    
                    if (token && token.startsWith('Ew')) {
                        console.warn("SSO provided an OBO-incompatible legacy MSA token. Falling back to Office Dialog API to get a Converged Graph token.");
                        openFallbackDialog();
                    } else {
                        setBootstrapState('success');
                        setBootstrapMessage('SSO Authorization complete!');
                        setAuthError(null);
                    }
                } catch (ssoError: any) {
                    console.warn("SSO failed, falling back to Office Dialog API:", ssoError);
                    openFallbackDialog();
                }
            } else if (office && office.context && office.context.ui) {
                console.warn("Office.auth not available, falling back to Office Dialog API directly.");
                openFallbackDialog();
            } else {
                throw new Error("Office.js not initialized or UI API not available");
            }
        } catch (e: any) {
            setBootstrapState('error');
            setBootstrapMessage('SSO Error: ' + (e.message || e.code || e));
        }
    };

    const renderSettingsTab = () => {
        const handleBootstrap = async () => {
            setBootstrapState('loading');
            setBootstrapMessage('Authenticating with Microsoft Graph...');
            
            try {
                let authWindow: Window | null = null;
                try {
                    authWindow = window.open(
                        '',
                        'oauth_popup',
                        'width=600,height=700'
                    );

                    if (!authWindow) {
                        setBootstrapState('error');
                        setBootstrapMessage('Popup blocked. Please allow popups.');
                        return;
                    }

                    const origin = window.location.origin;
                    const redirectUri = `${origin}/api/auth/microsoft/callback`;
                    const response = await fetch(`/api/auth/microsoft/url?redirect_uri=${encodeURIComponent(redirectUri)}`);
                    if (!response.ok) {
                        authWindow.close();
                        throw new Error('Failed to get auth URL');
                    }
                    const { url } = await response.json();
                    authWindow.location.href = url;

                    const handleMessage = async (event: MessageEvent) => {
                    const origin = event.origin;
                    // Allow messages from the current origin (e.g. azurewebsites.net) and local development
                    if (origin !== window.location.origin && !origin.includes('127.0.0.1')) {
                        return;
                    }
                    if (event.data?.type === 'OAUTH_AUTH_SUCCESS' && event.data?.provider === 'microsoft') {
                        window.removeEventListener('message', handleMessage);
                        window.removeEventListener('storage', handleStorage);
                        setBootstrapMessage('Bootstrapping system...');
                        try {
                            const res = await fetch('/api/setup/bootstrap', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ accessToken: event.data.token, force: true })
                            });
                            const data = await res.json();
                            if (data.success) {
                                setBootstrapState('success');
                                setBootstrapMessage('Bootstrap complete! Categories and calendar created.');
                                
                                fetch('/api/worker/start', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ accessToken: event.data.token })
                                }).catch(console.error);

                                setTimeout(() => setBootstrapState('idle'), 5000);
                            } else {
                                setBootstrapState('error');
                                setBootstrapMessage('Bootstrap failed: ' + data.error);
                            }
                        } catch (e: any) {
                            setBootstrapState('error');
                            setBootstrapMessage('Error running bootstrap: ' + e.message);
                        }
                    }
                };

                const handleStorage = async (event: StorageEvent) => {
                    if (event.key === 'msa_fallback_token' && event.newValue) {
                        const token = event.newValue;
                        // Clean up immediately
                        localStorage.removeItem('msa_fallback_token');
                        localStorage.removeItem('msa_auth_status');
                        
                        window.removeEventListener('message', handleMessage);
                        window.removeEventListener('storage', handleStorage);
                        
                        setBootstrapMessage('Bootstrapping system (via fallback)...');
                        try {
                            const res = await fetch('/api/setup/bootstrap', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ accessToken: token, force: true })
                            });
                            const data = await res.json();
                            if (data.success) {
                                setBootstrapState('success');
                                setBootstrapMessage('Bootstrap complete! Categories and calendar created.');
                                
                                fetch('/api/worker/start', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ accessToken: token })
                                }).catch(console.error);

                                setTimeout(() => setBootstrapState('idle'), 5000);
                            } else {
                                setBootstrapState('error');
                                setBootstrapMessage('Bootstrap failed: ' + data.error);
                            }
                        } catch (e: any) {
                            setBootstrapState('error');
                            setBootstrapMessage('Error running bootstrap: ' + e.message);
                        }
                    }
                };

                window.addEventListener('message', handleMessage);
                window.addEventListener('storage', handleStorage);
                } catch (e: any) {
                    if (authWindow) {
                        authWindow.close();
                    }
                    throw e;
                }
            } catch (e: any) {
                setBootstrapState('error');
                setBootstrapMessage('Error initiating auth: ' + e.message);
            }
        };

        return (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                {authError && (
                    <div className="bg-red-900/30 border border-red-500/50 rounded-lg p-3 flex items-start gap-3">
                        <div className="text-red-400 mt-0.5">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                        </div>
                        <div>
                            <h4 className="text-sm font-bold text-red-400">Authentication Required</h4>
                            <p className="text-xs text-red-300 mt-1">{authError}</p>
                            <p className="text-[10px] text-red-500 mt-1 uppercase tracking-wider font-bold">Please use Bootstrap below to fallback login.</p>
                        </div>
                    </div>
                )}
                <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">System Actions</h4>
                    
                    <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-sm font-bold text-slate-200">Bootstrap System</div>
                                <div className="text-xs text-slate-500">Run initial setup (Folders & Categories)</div>
                            </div>
                            <button 
                                onClick={handleBootstrap}
                                disabled={bootstrapState === 'loading'}
                                className={cn(
                                    "px-3 py-1.5 rounded text-xs font-bold transition-colors shadow-sm",
                                    bootstrapState === 'loading' ? "bg-slate-700 text-slate-400 cursor-not-allowed" :
                                    bootstrapState === 'success' ? "bg-emerald-600 text-white" :
                                    "bg-indigo-600 hover:bg-indigo-500 text-white"
                                )}
                            >
                                {bootstrapState === 'loading' ? 'Running...' : 
                                 bootstrapState === 'success' ? 'Complete!' : 
                                 'Bootstrap'}
                            </button>
                        </div>
                        
                        <div className="text-[10px] text-slate-500 bg-slate-900/50 p-2 rounded border border-slate-700/50 break-all select-all font-mono">
                            <span className="font-bold text-slate-400">Required Redirect URI:</span><br/>
                            {`${window.location.origin}/api/auth/microsoft/callback`}
                        </div>
                        
                        {bootstrapState !== 'idle' && (
                            <div className={cn(
                                "text-xs p-2 rounded border",
                                bootstrapState === 'loading' ? "bg-blue-900/20 border-blue-500/30 text-blue-400" :
                                bootstrapState === 'success' ? "bg-emerald-900/20 border-emerald-500/30 text-emerald-400" :
                                "bg-red-900/20 border-red-500/30 text-red-400"
                            )}>
                                {bootstrapMessage}
                            </div>
                        )}

                        <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-700/50">
                            <div>
                                <div className="text-sm font-bold text-slate-200">Authorize Add-in (SSO)</div>
                                <div className="text-xs text-slate-500">Grant permissions for ribbon commands</div>
                            </div>
                            <button 
                                onClick={handleGlobalAuthorize}
                                className="px-3 py-1.5 rounded text-xs font-bold transition-colors shadow-sm bg-indigo-600 hover:bg-indigo-500 text-white"
                            >
                                Authorize
                            </button>
                        </div>
                    </div>
                </div>

                <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <Activity className="w-3 h-3" />
                        System Diagnostics
                    </h4>
                    
                    <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-400">Mailbox Requirement Set:</span>
                            <span className={cn(
                                "font-mono font-bold px-1.5 py-0.5 rounded",
                                mailboxVersion ? "bg-emerald-900/30 text-emerald-400" : "bg-slate-900 text-slate-500"
                            )}>
                                {mailboxVersion ? `v${mailboxVersion}` : 'Detecting...'}
                            </span>
                        </div>
                        
                        {hostInfo && (
                            <>
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-slate-400">Host Application:</span>
                                    <span className="text-slate-200 font-bold">{hostInfo.hostName || 'Outlook'}</span>
                                </div>
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-slate-400">Host Version:</span>
                                    <span className="text-slate-200 font-mono">{hostInfo.hostVersion || 'Unknown'}</span>
                                </div>
                                {hostInfo.OWAView && (
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-slate-400">OWA View:</span>
                                        <span className="text-slate-200 font-bold uppercase">{hostInfo.OWAView}</span>
                                    </div>
                                )}
                            </>
                        )}

                        {!mailboxVersion && isOfficeInitialized && (
                            <div className="text-[10px] text-amber-400 bg-amber-900/20 p-2 rounded border border-amber-500/30">
                                Warning: Could not detect Mailbox requirement set. This usually indicates an older Exchange server or unsupported host.
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Add-in Preferences</h4>
                    
                    <div className="flex items-center justify-between py-2 border-b border-slate-700/50">
                        <div>
                            <div className="text-sm font-bold text-slate-200">Auto-detect Job Opportunities</div>
                            <div className="text-xs text-slate-500">Scan incoming emails for job alerts</div>
                        </div>
                        <button 
                            onClick={() => setAutoDetect(!autoDetect)}
                            className={cn(
                                "relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none",
                                autoDetect ? "bg-indigo-500" : "bg-slate-600"
                            )}
                        >
                            <span className={cn(
                                "inline-block h-3 w-3 transform rounded-full bg-white transition-transform",
                                autoDetect ? "translate-x-5" : "translate-x-1"
                            )} />
                        </button>
                    </div>

                    <div className="flex items-center justify-between py-2">
                        <div>
                            <div className="text-sm font-bold text-slate-200">Sync with ADO</div>
                            <div className="text-xs text-slate-500">Push task updates to Azure DevOps</div>
                        </div>
                        <button className="relative inline-flex h-5 w-9 items-center rounded-full bg-indigo-500 transition-colors focus:outline-none">
                            <span className="inline-block h-3 w-3 transform rounded-full bg-white transition-transform translate-x-5" />
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="absolute inset-0 flex flex-col bg-slate-950 overflow-hidden">
            <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col w-full h-full">
                <div className="w-full bg-slate-900 flex flex-col min-h-full">
                    
                    {/* Header */}
                    <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
                                <ShieldCheck size={18} className="text-white" />
                            </div>
                            <div>
                                <h2 className="text-sm font-black text-white uppercase tracking-wider">Nexus Add-in</h2>
                                <p className="text-[10px] text-slate-400">Orchestrate in Outlook</p>
                            </div>
                        </div>
                        {onNavigate && (
                            <button 
                                onClick={() => {
                                    const url = window.location.origin;
                                    // RUNIT PROTOCOL: Use native Office API if available
                                    if (typeof Office !== 'undefined' && Office.context?.requirements?.isSetSupported('OpenBrowserWindowApi', '1.1')) {
                                        Office.context.ui.openBrowserWindow(url);
                                    } else {
                                        const a = document.createElement('a');
                                        a.href = url;
                                        a.target = '_blank';
                                        a.rel = 'noopener noreferrer';
                                        document.body.appendChild(a);
                                        a.click();
                                        document.body.removeChild(a);
                                    }
                                }}
                                className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
                                title="Switch to Control Plane"
                            >
                                <Zap size={16} />
                            </button>
                        )}
                    </div>



                    {/* Navigation */}
                    <div className="flex border-b border-slate-800 bg-slate-900/50">
                        <button 
                            onClick={() => setActiveTab('context')}
                            className={cn("flex-1 py-3 text-[10px] font-bold uppercase tracking-wider border-b-2 transition-colors", activeTab === 'context' ? "border-indigo-500 text-indigo-400" : "border-transparent text-slate-500 hover:text-slate-300")}
                        >
                            Context
                        </button>
                        <button 
                            onClick={() => setActiveTab('lineage')}
                            className={cn("flex-1 py-3 text-[10px] font-bold uppercase tracking-wider border-b-2 transition-colors flex justify-center items-center", activeTab === 'lineage' ? "border-emerald-500 text-emerald-400" : "border-transparent text-slate-500 hover:text-slate-300")}
                            title="Lineage"
                        >
                            <Network size={14} />
                        </button>
                        <button 
                            onClick={() => setActiveTab('ado')}
                            className={cn("flex-1 py-3 text-[10px] font-bold uppercase tracking-wider border-b-2 transition-colors", activeTab === 'ado' ? "border-indigo-500 text-indigo-400" : "border-transparent text-slate-500 hover:text-slate-300")}
                        >
                            ADO Bridge
                        </button>
                        <button 
                            onClick={() => setActiveTab('command')}
                            className={cn("flex-1 py-3 text-[10px] font-bold uppercase tracking-wider border-b-2 transition-colors", activeTab === 'command' ? "border-indigo-500 text-indigo-400" : "border-transparent text-slate-500 hover:text-slate-300")}
                        >
                            Command
                        </button>
                        <button 
                            onClick={() => setActiveTab('settings')}
                            className={cn("flex-1 py-3 text-[10px] font-bold uppercase tracking-wider border-b-2 transition-colors", activeTab === 'settings' ? "border-indigo-500 text-indigo-400" : "border-transparent text-slate-500 hover:text-slate-300")}
                        >
                            <Settings size={14} className="mx-auto" />
                        </button>
                        <button 
                            onClick={() => setActiveTab('chat')}
                            className={cn("flex-1 py-3 text-[10px] font-bold uppercase tracking-wider border-b-2 transition-colors flex justify-center items-center", activeTab === 'chat' ? "border-emerald-500 text-emerald-400" : "border-transparent text-slate-500 hover:text-slate-300")}
                            title="Chat"
                        >
                            <Bot size={14} />
                        </button>
                        <button 
                            onClick={handleGlobalAuthorize}
                            className="flex-none px-4 py-3 border-b-2 border-transparent text-slate-500 hover:text-indigo-400 transition-colors flex justify-center items-center"
                            title="Authorize Add-in"
                        >
                            <ShieldCheck size={14} />
                        </button>
                        <button 
                            onClick={() => {
                                if ((window as any).renderPrintDashboard) {
                                    (window as any).renderPrintDashboard({ completed: () => {} });
                                } else {
                                    alert('Print macro not found on window object.');
                                }
                            }}
                            className="flex-none px-4 py-3 border-b-2 border-transparent text-slate-500 hover:text-white transition-colors flex justify-center items-center"
                            title="Print Dashboard"
                        >
                            <Printer size={14} />
                        </button>
                    </div>

                    {/* Content Area */}
                    <div className="flex-1 overflow-y-auto p-4 custom-scrollbar relative">
                        {activeTab === 'context' && renderContextTab()}
                        {activeTab === 'ado' && renderAdoTab()}
                        {activeTab === 'command' && (
                            <CommandCenter />
                        )}
                        {activeTab === 'settings' && renderSettingsTab()}
                        {activeTab === 'lineage' && renderLineageTab()}
                        {activeTab === 'chat' && (
                            <div className="absolute inset-0">
                                <ChatPanel 
                                    results={[]} 
                                    refineryContext={`[EMAIL CONTEXT]\nSubject: ${lineageSubject}\nSender: ${lineageSender || 'Unknown'}\nDate: ${lineageDate ? lineageDate.toLocaleString() : '...'}\nBody Snippet: ${emailBodyString ? emailBodyString : 'None'}\nAttachments: ${lineageAttachments.length > 0 ? lineageAttachments.map(a => a.name).join(', ') : 'None'}\n\n[LINEAGE DATA]\nGoal: ${lineageData.goal}\nTask: ${lineageData.task}\nPriority: ${lineageData.priority}\nSummary: ${lineageData.summary || 'None'}\n\n[JOB APPLICATION CONTEXT]\nSurvey Q&A: ${localStorage.getItem('survey_chat_history') ? localStorage.getItem('survey_chat_history')! : 'None'}\n\nJob Description: ${localStorage.getItem('jas_msaJobDesc') ? localStorage.getItem('jas_msaJobDesc')! : 'None'}\nForensics: ${localStorage.getItem('jas_forensicsJSON') ? localStorage.getItem('jas_forensicsJSON')! : 'None'}`}
                                    simulationLogs={[]} 
                                    activeView="outlook-addin" 
                                    sdkKnowledge={{ lastUpdated: '', analysis: '', snippet: '' }} 
                                    storageKey="nexus_chat_history" 
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

