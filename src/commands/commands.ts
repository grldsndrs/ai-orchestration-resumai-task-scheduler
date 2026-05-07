import { GraphService } from '../services/graphService';
import { RoutingService } from '../services/RoutingService';
import { AIFeatureMan } from '../services/AIFeatureMan';
import Distributor from '../services/Distributor';

// Determine API Base URL dynamically
const getApiBaseUrl = () => {
    if (typeof window !== 'undefined') {
        let origin = window.location.origin;
        if (origin.includes('localhost:')) {
            return origin.replace('localhost:', '127.0.0.1:');
        }
        return origin;
    }
    return 'https://127.0.0.1:3000'; // Fallback for local dev
};

const API_BASE_URL = getApiBaseUrl();

export const handle401Response = (res: Response) => {
    if (res.status === 401) {
        console.warn("[Commands] Auth token 401 rejection... Clearing caches and forcing dialog auth.");
        localStorage.removeItem('msa_fallback_token');
        localStorage.removeItem('nexus_microsoft_token');
        localStorage.removeItem('msa_microsoft_token');
        localStorage.setItem('force_dialog_auth', 'true');
        
        try {
            if (typeof Office !== 'undefined' && Office.context && Office.context.roamingSettings) {
                Office.context.roamingSettings.remove('nexus_microsoft_token');
                Office.context.roamingSettings.remove('msa_fallback_token');
                Office.context.roamingSettings.saveAsync();
            }
        } catch (e) {
            console.error("[Commands] Failed to clear roamingSettings on 401", e);
        }
    }
};

const openAuthDialog = (): Promise<string> => {
    return new Promise((resolve, reject) => {
        let origin = window.location.origin;
        
        const redirectUri = `${origin}/api/auth/microsoft/callback`;
        const loginUrl = `${origin}/api/auth/microsoft/login?redirect_uri=${encodeURIComponent(redirectUri)}`;

        if (typeof Office !== 'undefined' && Office.context && Office.context.ui && Office.context.ui.displayDialogAsync) {
            Office.context.ui.displayDialogAsync(loginUrl, { height: 60, width: 30, promptBeforeOpen: false }, (asyncResult) => {
                if (asyncResult.status === Office.AsyncResultStatus.Failed) {
                    reject(new Error('Dialog failed: ' + asyncResult.error.message));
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
                        resolve(token);
                    }
                };
                window.addEventListener('storage', handleStorageFallback);

                dialog.addEventHandler(Office.EventType.DialogMessageReceived, (arg: any) => {
                    try {
                        let messageFromDialog;
                        if (typeof arg.message === 'string') {
                            try {
                                messageFromDialog = JSON.parse(arg.message);
                            } catch (parseError) {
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
                            resolve(messageFromDialog.token);
                        } else if (messageFromDialog.type === 'OAUTH_AUTH_ERROR') {
                            window.removeEventListener('storage', handleStorageFallback);
                            dialog.close();
                            reject(new Error('Auth Error: ' + messageFromDialog.error));
                        }
                    } catch (e) {
                        console.error("Error parsing dialog message:", e);
                    }
                });
                
                dialog.addEventHandler(Office.EventType.DialogEventReceived, (arg: any) => {
                    if (arg.error === 12006) {
                        window.removeEventListener('storage', handleStorageFallback);
                        reject(new Error('Dialog closed by user.'));
                    }
                });
            });
        } else {
            // Standard Web Browser Fallback (e.g. running in AI Studio UI or Web Dev out of Outlook context)
            const authWindow = window.open(loginUrl, 'oauth_popup', 'width=600,height=700');
            if (!authWindow) {
                reject(new Error('Popup blocked. Please allow popups.'));
                return;
            }

            const handleStorageFallback = (event: StorageEvent) => {
                if (event.key === 'msa_fallback_token' && event.newValue) {
                    const token = event.newValue;
                    localStorage.removeItem('msa_fallback_token');
                    localStorage.removeItem('msa_auth_status');
                    localStorage.removeItem('force_dialog_auth');
                    window.removeEventListener('storage', handleStorageFallback);
                    // Do not attempt to remove handleMessage immediately, handleMessage will drop out of scope soon
                    authWindow.close();
                    resolve(token);
                }
            };
            window.addEventListener('storage', handleStorageFallback);

            const handleMessage = (event: MessageEvent) => {
                const eventOrigin = event.origin;
                if (eventOrigin !== window.location.origin && !eventOrigin.includes('127.0.0.1')) {
                    return;
                }
                if (event.data?.type === 'OAUTH_AUTH_SUCCESS' && event.data?.provider === 'microsoft') {
                    window.removeEventListener('message', handleMessage);
                    window.removeEventListener('storage', handleStorageFallback);
                    localStorage.removeItem('force_dialog_auth');
                    resolve(event.data.token);
                }
            };
            window.addEventListener('message', handleMessage);
        }
    });
};

// Helper function to get access token
export const getAccessToken = async (): Promise<string> => {

    const cacheToken = (t: string) => {
        try {
            localStorage.setItem('nexus_microsoft_token', t);
        } catch(e) {}
        try {
            if (typeof Office !== 'undefined' && Office.context && Office.context.roamingSettings) {
                Office.context.roamingSettings.set('nexus_microsoft_token', t);
                Office.context.roamingSettings.saveAsync();
            }
        } catch(e) {}
        return t;
    };

    const forceDialog = localStorage.getItem('force_dialog_auth');
    if (forceDialog === 'true') {
        console.warn("[Commands] force_dialog_auth flag is set. Bypassing SSO and forcing popup.");
        return cacheToken(await openAuthDialog());
    }

    try {
        const storedToken = localStorage.getItem('msa_fallback_token') || localStorage.getItem('nexus_microsoft_token') || localStorage.getItem('msa_microsoft_token');
        if (storedToken && storedToken !== 'null' && storedToken !== 'undefined') {
            console.log(`[Commands] getAccessToken: Returning token from localStorage (length: ${storedToken.length})`);
            return storedToken;
        }
    } catch (e) {
        // ignore
    }

    if (typeof Office !== 'undefined' && Office.context) {
        try {
            if (Office.context.roamingSettings) {
                const roamingToken = Office.context.roamingSettings.get('nexus_microsoft_token');
                if (roamingToken && roamingToken !== 'null' && roamingToken !== 'undefined') {
                    console.log(`[Commands] getAccessToken: Returning token from roamingSettings (length: ${roamingToken.length})`);
                    return roamingToken as string;
                }
            }
        } catch (e) {
            console.error("[Commands] Failed to read roamingSettings", e);
        }

        if (Office.context.requirements && !Office.context.requirements.isSetSupported('IdentityAPI', '1.3')) {
            console.warn("IdentityAPI 1.3 not supported. Falling back to dialog.");
            return cacheToken(await openAuthDialog());
        }

        if ((Office as any).auth && typeof (Office as any).auth.getAccessToken === 'function') {
            try {
                console.log("[Commands] Attempting to get Microsoft SSO token...");
                const token = await (Office.auth as any).getAccessToken({ allowSignInPrompt: true, allowConsentPrompt: true, forMSGraphAccess: true });
                if (token && token.startsWith('Ew')) {
                    console.warn("[Commands] SSO provided an OBO-incompatible legacy MSA token. Falling back to auth dialog.");
                    return cacheToken(await openAuthDialog());
                }
                console.log(`[Commands] getAccessToken: Returning valid SSO token`);
                return cacheToken(token);
            } catch (e: any) {
                console.error("[Commands] Failed to get Office access token", e);
                console.log("[Commands] Falling back to auth dialog...");
                return cacheToken(await openAuthDialog());
            }
        }
        
        console.warn("Office.auth not available. Falling back to dialog.");
        return cacheToken(await openAuthDialog());
    }
    
    console.log("[Commands] Office context not available. Launching standalone web auth dialog.");
    return cacheToken(await openAuthDialog());
};

// Initialize GraphService (assuming token is handled/stored securely, or we use Office.js SSO)
const getGraphService = async () => {
    const token = await getAccessToken();
    return new GraphService(token);
};

// Helper function for native Outlook notifications
async function showNotification(event: Office.AddinCommands.Event, title: string, message: string): Promise<void> {
    const messageId = "nexusNotification";
    
    // Outlook notification messages have a 150 character limit
    const truncatedMessage = message.length > 150 ? message.substring(0, 147) + "..." : message;
    
    // Check if we are in a read/compose context where notificationMessages is available
    if (Office.context.mailbox && Office.context.mailbox.item && Office.context.mailbox.item.notificationMessages) {
        const item = Office.context.mailbox.item;
        return new Promise<void>((resolve) => {
            item.notificationMessages.replaceAsync(messageId, {
                type: Office.MailboxEnums.ItemNotificationMessageType.InformationalMessage,
                message: truncatedMessage,
                icon: "icon16",
                persistent: false
            }, (result) => {
                if (result.status === Office.AsyncResultStatus.Failed) {
                    console.warn("[Commands] Failed to show notification:", result.error.message);
                }
                resolve();
            });
        });
    } else {
        console.log(`[Commands] Notification (Fallback): ${title} - ${message}`);
        return Promise.resolve();
    }
}

// Helper function to get REST ID from EWS ID
function getRestId(itemId: string): string {
    try {
        if (Office.context.mailbox.convertToRestId) {
            return Office.context.mailbox.convertToRestId(itemId, Office.MailboxEnums.RestVersion.v2_0);
        }
    } catch (e) {
        console.warn("[Commands] Could not convert to REST ID:", e);
    }
    return itemId;
}

// --- RAG Ingestion Commands ---

export async function assimilateMicroIngestion(event: Office.AddinCommands.Event) {
    console.log('[Commands] assimilateMicroIngestion triggered');
    try {
        const item = Office.context.mailbox.item;
        if (!item) throw new Error("No item found");
        
        const restId = getRestId(item.itemId);

        // Show initial processing notification
        await showNotification(event, "Assimilation", "Processing email for assimilation...");

        // 1. Read body using a Promise to ensure we await it properly
        const text = await new Promise<string>((resolve, reject) => {
            item.body.getAsync(Office.CoercionType.Text, (result) => {
                if (result.status === Office.AsyncResultStatus.Succeeded) {
                    resolve(result.value);
                } else {
                    reject(result.error);
                }
            });
        });

        // 1.5 Extract attachments
        const attachments = item.attachments || [];
        const attachmentData = [];
        
        for (const attachment of attachments) {
            if (attachment.isInline) continue; // Skip inline images
            
            try {
                const contentRes = await new Promise<any>((resolve, reject) => {
                    item.getAttachmentContentAsync(attachment.id, (result) => {
                        if (result.status === Office.AsyncResultStatus.Succeeded) {
                            resolve(result.value);
                        } else {
                            reject(result.error);
                        }
                    });
                });
                
                attachmentData.push({
                    name: attachment.name,
                    contentType: attachment.contentType,
                    content: contentRes.content,
                    format: contentRes.format
                });
            } catch (e) {
                console.error(`[Commands] Failed to get attachment content for ${attachment.name}`, e);
            }
        }

        // 2. Send text and attachments to backend for assimilation (Delta-RAG Git Morphology)
        // We do not embed here. The backend will store it in Git, and the cache rebuild process will embed the diffs.
        const response = await fetch(`${API_BASE_URL}/api/assimilate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, attachments: attachmentData, itemId: restId })
        });
        handle401Response(response);

        if (!response.ok) {
            throw new Error(`Assimilation failed: ${response.statusText}`);
        }

        // 3. Move to archive
        const graph = await getGraphService();
        const folders = await graph.ensureBaseFolders();
        await graph.moveMessage(restId, folders['_Brain_Ingest']);
        
        await showNotification(event, "Assimilation", "✅ Assimilation Complete: Moved to _Brain_Ingest");
    } catch (e: any) {
        console.error('[Commands] Error in assimilateMicroIngestion:', e);
        await showNotification(event, "Error", `❌ Assimilation Failed: ${e.message || e}`);
    } finally {
        event.completed();
    }
}

export async function syncStackExchange(event: Office.AddinCommands.Event) {
    console.log('[Commands] syncStackExchange triggered');
    try {
        await showNotification(event, "Sync", "Syncing StackExchange...");
        const res = await fetch(`${API_BASE_URL}/api/stackexchange/sync`, { method: 'POST' });
        handle401Response(res);
        await showNotification(event, "Sync", "✅ StackExchange Sync Complete");
    } catch (e) {
        console.error(e);
        await showNotification(event, "Error", "❌ StackExchange Sync Failed");
    } finally {
        event.completed();
    }
}

export async function syncGitHub(event: Office.AddinCommands.Event) {
    console.log('[Commands] syncGitHub triggered');
    try {
        await showNotification(event, "Sync", "Syncing GitHub...");
        const res = await fetch(`${API_BASE_URL}/api/github/sync`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ repoName: 'user/repo' }) // Placeholder, should be dynamic
        });
        handle401Response(res);
        await showNotification(event, "Sync", "✅ GitHub Sync Complete");
    } catch (e) {
        console.error(e);
        await showNotification(event, "Error", "❌ GitHub Sync Failed");
    } finally {
        event.completed();
    }
}

export async function syncADO(event: Office.AddinCommands.Event) {
    console.log('[Commands] syncADO triggered');
    try {
        await showNotification(event, "Sync", "Syncing ADO...");
        const res = await fetch(`${API_BASE_URL}/api/ado/sync`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ projectName: 'project' }) // Placeholder, should be dynamic
        });
        handle401Response(res);
        await showNotification(event, "Sync", "✅ ADO Sync Complete");
    } catch (e) {
        console.error(e);
        await showNotification(event, "Error", "❌ ADO Sync Failed");
    } finally {
        event.completed();
    }
}

// --- JAS Workflow Commands ---

export async function executeJASForensicsCore(text: string, subject: string, itemId: string | null, token: string, event?: Office.AddinCommands.Event) {
    console.log('[Commands] Running market forensics via AIFeatureMan...');
    const analysis = await AIFeatureMan.getInstance().performMarketForensics(text);

    if (analysis && analysis.instruction === 'DELEGATE_TO_CLIENT') {
        if (itemId && typeof Office !== 'undefined' && Office.context && Office.context.roamingSettings) {
            Office.context.roamingSettings.set('nexus_pending_manual_action', JSON.stringify({
                prompt: analysis.prompt,
                category: 'MSA: JAS',
                itemId: itemId
            }));
            await new Promise<void>((resolve) => {
                Office.context.roamingSettings.saveAsync(async (result) => {
                    if (result.status === Office.AsyncResultStatus.Failed) {
                        console.error("[Commands] Failed to save roaming settings:", result.error);
                    }
                    if (event) await showNotification(event, "AI Quota Exhausted", "Please close and reopen the Nexus taskpane to complete this action.");
                    resolve();
                });
            });
        }
        return analysis;
    }

    console.log('[Commands] Finalizing ingestion via backend...');
    const response = await fetch(`${API_BASE_URL}/api/ingest/finalize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            category: 'MSA: JAS',
            analysis,
            accessToken: token,
            subject: subject,
            itemId: itemId
        })
    });
    handle401Response(response);
    
    console.log('[Commands] Waiting for response JSON...');
    if (!response.ok) {
        let errorText = await response.text();
        throw new Error(errorText);
    }
    
    console.log('[Commands] JAS Forensics result saved and ingested.');
    if (event) await showNotification(event, "JAS Forensics", "✅ Forensics complete and saved to pipeline.");
    return analysis;
}

export async function runJASForensics(event: Office.AddinCommands.Event) {
    console.log('[Commands] runJASForensics triggered');
    try {
        const item = Office.context.mailbox.item;
        if (!item) throw new Error("No item found");

        const restId = getRestId(item.itemId);

        await showNotification(event, "JAS Forensics", "Running Forensics Analysis...");

        console.log('[Commands] Getting item body text...');
        const text = await new Promise<string>((resolve, reject) => {
            item.body.getAsync(Office.CoercionType.Text, (result) => {
                if (result.status === Office.AsyncResultStatus.Succeeded) {
                    console.log('[Commands] Successfully got item body text.');
                    resolve(result.value);
                } else {
                    console.error('[Commands] Failed to get item body text:', result.error);
                    reject(result.error);
                }
            });
        });

        console.log('[Commands] Getting access token...');
        const token = await getAccessToken();
        console.log('[Commands] Successfully got access token.');

        await executeJASForensicsCore(text, item.subject, restId, token, event);

    } catch (e: any) {
        console.error('[Commands] Error calling JAS Forensics:', e);
        await showNotification(event, "Error", `❌ JAS Ingestion Failed: ${e.message || e}`);
    } finally {
        event.completed();
    }
}

export async function ingestProject(event: Office.AddinCommands.Event) {
    console.log('[Commands] ingestProject triggered');
    try {
        const item = Office.context.mailbox.item;
        if (!item) throw new Error("No item found");

        const restId = getRestId(item.itemId);

        await showNotification(event, "Project Ingestion", "Ingesting into Project Living Document...");

        console.log('[Commands] Getting item body text...');
        const text = await new Promise<string>((resolve, reject) => {
            item.body.getAsync(Office.CoercionType.Text, (result) => {
                if (result.status === Office.AsyncResultStatus.Succeeded) {
                    console.log('[Commands] Successfully got item body text.');
                    resolve(result.value);
                } else {
                    console.error('[Commands] Failed to get item body text:', result.error);
                    reject(result.error);
                }
            });
        });

        // Extract attachments
        const attachments = item.attachments || [];
        const attachmentDataData: any[] = [];
        
        for (const attachment of attachments) {
            if (attachment.isInline) continue; // Skip inline images
            
            try {
                const contentRes = await new Promise<any>((resolve, reject) => {
                    item.getAttachmentContentAsync(attachment.id, (result) => {
                        if (result.status === Office.AsyncResultStatus.Succeeded) {
                            resolve(result.value);
                        } else {
                            reject(result.error);
                        }
                    });
                });
                
                attachmentDataData.push({
                    name: attachment.name,
                    contentType: attachment.contentType,
                    contentBytes: contentRes.content,
                    format: contentRes.format
                });
            } catch (e) {
                console.error(`[Commands] Failed to get attachment content for ${attachment.name}`, e);
            }
        }

        console.log('[Commands] Getting access token...');
        const token = await getAccessToken();
        console.log('[Commands] Successfully got access token.');

        console.log('[Commands] Running project analysis via AIFeatureMan...');
        const analysisResult = await AIFeatureMan.getInstance().performProjectAnalysis(text, attachmentDataData);

        if (analysisResult && analysisResult.instruction === 'DELEGATE_TO_CLIENT') {
            Office.context.roamingSettings.set('nexus_pending_manual_action', JSON.stringify({
                prompt: analysisResult.prompt,
                category: 'MSA: Project',
                itemId: item.itemId
            }));
            await new Promise<void>((resolve) => {
                Office.context.roamingSettings.saveAsync(async (result) => {
                    if (result.status === Office.AsyncResultStatus.Failed) {
                        console.error("[Commands] Failed to save roaming settings:", result.error);
                    }
                    await showNotification(event, "AI Quota Exhausted", "Please close and reopen the Nexus taskpane to complete this action.");
                    resolve();
                });
            });
            return;
        }

        console.log('[Commands] Sending request to /api/ingest/finalize...');
        const response = await fetch(`${API_BASE_URL}/api/ingest/finalize`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                category: 'MSA: Project',
                analysis: analysisResult.analysis,
                accessToken: token,
                subject: item.subject,
                itemId: restId,
                attachments: attachmentDataData
            })
        });
        
        console.log('[Commands] Waiting for response JSON...');
        if (!response.ok) {
            let errorText = await response.text();
            try {
                const errObj = JSON.parse(errorText);
                if (errObj.error) errorText = errObj.error;
            } catch (e) {
                // Ignore parse error
            }
            throw new Error(errorText);
        }
        const data = await response.json();
        console.log('[Commands] Project Ingestion result:', data);
        
        let successMsg = "✅ Living Doc successfully created.";
        if (data.adoSuccess) {
            successMsg = "✅ Living Doc and ADO Project successfully created.";
        } else {
            successMsg += " (ADO not configured/failed)";
        }
        
        await showNotification(event, "Project Set Up", successMsg);
    } catch (e: any) {
        console.error('[Commands] Error calling Project Ingestion:', e);
        await showNotification(event, "Error", `❌ Project setup failed: ${e.message || e}`);
    } finally {
        event.completed();
    }
}

export async function runJASDebateStrategy(event: Office.AddinCommands.Event) {
    console.log('[Commands] runJASDebateStrategy triggered');
    try {
        const item = Office.context.mailbox.item;
        if (!item) throw new Error("No item found");

        const restId = getRestId(item.itemId);
        await showNotification(event, "JAS Strategy", "Initiating Strategy Debate...");

        console.log('[Commands] Getting access token...');
        const token = await getAccessToken();
        console.log('[Commands] Successfully got access token.');

        let marketAnalysis = null;
        let targetRestId = restId; // Default to current item
        
        const base64ToUtf8 = (base64: string) => {
            const cleanBase64 = base64.replace(/\s/g, '');
            const binary = atob(cleanBase64);
            const bytes = new Uint8Array(binary.length);
            for (let i = 0; i < binary.length; i++) {
                bytes[i] = binary.charCodeAt(i);
            }
            return new TextDecoder().decode(bytes);
        };

        const utf8ToBase64 = (str: string) => {
            const bytes = new TextEncoder().encode(str);
            let binary = '';
            for (let i = 0; i < bytes.byteLength; i++) {
                binary += String.fromCharCode(bytes[i]);
            }
            return btoa(binary);
        };
        
        const fetchMetadata = async (msgId: string) => {
            let result: { analysis: any, jobDescription: string | null } = { analysis: null, jobDescription: null };
            // Try Attachments first
            try {
                const attRes = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${msgId}/attachments`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                handle401Response(attRes);
                if (attRes.ok) {
                    const attData = await attRes.json();
                    const metaAtt = attData.value?.find((a: any) => a.name === 'nexus-metadata.json');
                    if (metaAtt && metaAtt.contentBytes) {
                        const meta = JSON.parse(base64ToUtf8(metaAtt.contentBytes));
                        const raw = meta['Nexus.JAS.MarketAnalysis'];
                        const rawJobDesc = meta['Nexus.JAS.JobDescription'];
                        if (rawJobDesc) result.jobDescription = rawJobDesc;
                        if (raw) {
                            result.analysis = typeof raw === 'string' ? JSON.parse(raw) : raw;
                            console.log(`[Commands] Found marketAnalysis in attachment of ${msgId}`);
                            return result;
                        }
                    }
                }
            } catch (e) { console.error('[Commands] Attachment fetch error:', e); }

            // Try Extended Properties (Legacy)
            try {
                const marketPropId = `String {00020329-0000-0000-C000-000000000046} Name Nexus.JAS.MarketAnalysis`;
                const jobDescId = `String {00020329-0000-0000-C000-000000000046} Name Nexus.JAS.JobDescription`;
                const filterQuery = `id eq '${marketPropId}' or id eq '${jobDescId}'`;
                const extRes = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${msgId}?$expand=singleValueExtendedProperties($filter=${encodeURIComponent(filterQuery)})`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                handle401Response(extRes);
                if (extRes.ok) {
                    const extData = await extRes.json();
                    const prop = extData.singleValueExtendedProperties?.find((p: any) => p.id === marketPropId);
                    const jobProp = extData.singleValueExtendedProperties?.find((p: any) => p.id === jobDescId);
                    
                    if (jobProp && jobProp.value) {
                         result.jobDescription = jobProp.value;
                    }

                    if (prop && prop.value) {
                        result.analysis = JSON.parse(prop.value);
                        console.log(`[Commands] Found marketAnalysis in extended properties of ${msgId}`);
                        return result;
                    }
                }
            } catch (e) { console.error('[Commands] Extended properties fetch error:', e); }
            
            return result.analysis ? result : null;
        };

        let metaResult = await fetchMetadata(targetRestId);
        marketAnalysis = metaResult?.analysis;
        let jobDescriptionFromMeta = metaResult?.jobDescription || null;
        
        // Fallback: If not found on current item, check if there's a Living Document
        if (!marketAnalysis) {
            let subject = '';
            if (typeof item.subject === 'string') {
                subject = item.subject;
            } else if (item.subject && typeof (item.subject as any).getAsync === 'function') {
                subject = await new Promise<string>((resolve) => {
                    (item.subject as any).getAsync((asyncRes: any) => resolve(asyncRes.value || ''));
                });
            }
            
            if (subject) {
                const ldRes = await fetch(`${API_BASE_URL}/api/ingest/living-document`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ subject, category: 'MSA: JAS', accessToken: token })
                });
                handle401Response(ldRes);
                if (ldRes.ok) {
                    const ldData = await ldRes.json();
                    if (ldData.status === 'SUCCESS' && ldData.data.id) {
                        targetRestId = ldData.data.id; // Update target ID to the Living Document
                        console.log(`[Commands] Found Living Document (ID: ${targetRestId}). Fetching metadata...`);
                        metaResult = await fetchMetadata(targetRestId);
                        marketAnalysis = metaResult?.analysis;
                        jobDescriptionFromMeta = metaResult?.jobDescription || null;
                    }
                }
            }
        }

        if (!marketAnalysis) {
            throw new Error("Market Analysis not found. Please run Phase 1: Forensics first.");
        }

        // Get job description (Current Item Body fallback)
        let jobDescription = jobDescriptionFromMeta;
        if (!jobDescription) {
            jobDescription = await new Promise<string>((resolve, reject) => {
                item.body.getAsync(Office.CoercionType.Text, (result) => {
                    if (result.status === Office.AsyncResultStatus.Succeeded) {
                        resolve(result.value);
                    } else {
                        reject(result.error);
                    }
                });
            });
        }

        console.log('[Commands] Running Spin Doctor via AIFeatureMan...');
        const strategyResult = await AIFeatureMan.getInstance().performSpinDoctor(jobDescription, marketAnalysis);
        console.log('[Commands] JAS Debate Strategy result:', strategyResult);
        
        // Save back to attachments on the correct target item
        console.log('[Commands] Saving Spin Strategy to attachment...');
        const spinAttachment = {
            "@odata.type": "#microsoft.graph.fileAttachment",
            "name": "nexus-spin-strategy.json",
            "contentType": "application/json",
            "contentBytes": utf8ToBase64(JSON.stringify({ 'Nexus.JAS.SpinStrategy': strategyResult }))
        };
        
        const spinRes = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${targetRestId}/attachments`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(spinAttachment)
        });
        handle401Response(spinRes);
        if (!spinRes.ok) {
            const errText = await spinRes.text();
            console.error('[Commands] Failed to save Spin Strategy attachment:', errText);
        }

        // Attach Spin Strategy as a human-readable text file
        if (strategyResult) {
            let plainText = `=== JAS SPIN STRATEGY ===\n\n`;
            
            if (strategyResult.strategy) {
                plainText += `--- STRATEGY ---\n`;
                plainText += `Theme: ${strategyResult.strategy.theme || 'N/A'}\n`;
                plainText += `Tone: ${strategyResult.strategy.tone || 'N/A'}\n`;
                if (strategyResult.strategy.painPoints && strategyResult.strategy.painPoints.length > 0) {
                    plainText += `Pain Points:\n`;
                    strategyResult.strategy.painPoints.forEach((p: string) => {
                        plainText += `  - ${p}\n`;
                    });
                }
                if (strategyResult.strategy.keywords && strategyResult.strategy.keywords.length > 0) {
                    plainText += `Keywords: ${strategyResult.strategy.keywords.join(', ')}\n`;
                }
                plainText += `\n`;
            }

            if (strategyResult.trajectory) {
                plainText += `--- TRAJECTORY ---\n`;
                plainText += `Momentum: ${strategyResult.trajectory.momentum || 'N/A'}\n`;
                plainText += `${strategyResult.trajectory.narrative || 'N/A'}\n\n`;
                if (strategyResult.trajectory.evidencePoints && strategyResult.trajectory.evidencePoints.length > 0) {
                    plainText += `Evidence Points:\n`;
                    strategyResult.trajectory.evidencePoints.forEach((ep: string) => { plainText += `  - ${ep}\n`; });
                    plainText += `\n`;
                }
            }

            if (strategyResult.emailStructure) {
                plainText += `--- EMAIL STRUCTURE ---\n`;
                plainText += `Subject: ${strategyResult.emailStructure.subject || 'N/A'}\n`;
                plainText += `Salutation: ${strategyResult.emailStructure.salutation || 'N/A'}\n`;
                plainText += `Hook: ${strategyResult.emailStructure.openingHook || 'N/A'}\n`;
                plainText += `Bridge: ${strategyResult.emailStructure.narrativeBridge || 'N/A'}\n`;
                plainText += `Value Prop: ${strategyResult.emailStructure.valueProposition || 'N/A'}\n`;
                plainText += `Differentiation: ${strategyResult.emailStructure.differentiation || 'N/A'}\n`;
                plainText += `Call to Action: ${strategyResult.emailStructure.closingAsk || 'N/A'}\n`;
                plainText += `Signoff: ${strategyResult.emailStructure.signoff || 'N/A'}\n\n`;
            }

            if (strategyResult.oneNoteDrafts && strategyResult.oneNoteDrafts.length > 0) {
                plainText += `--- DRAFTS ---\n`;
                strategyResult.oneNoteDrafts.forEach((draft: any) => {
                    plainText += `Title: ${draft.title}\n`;
                    plainText += `${draft.content}\n\n`;
                });
            }

            const copilotPrompt = strategyResult.copilotBrief?.prompt || "";
            const forwardingPrompt = strategyResult.copilotBrief?.forwardingPrompt || "";
            
            if (copilotPrompt || forwardingPrompt) {
                plainText += `=== COPILOT BRIEF ===\n\n`;
                if (copilotPrompt) {
                    plainText += `DRAFT PROMPT:\n${copilotPrompt}\n\n`;
                }
                if (forwardingPrompt) {
                    plainText += `FORWARDING PROMPT:\n${forwardingPrompt}\n\n`;
                }
            }

            const base64Content = utf8ToBase64(plainText);

            if (item.addFileAttachmentFromBase64Async) {
                console.log('[Commands] Attaching Strategy-Debate.txt via Office.js...');
                await new Promise<void>((resolve) => {
                    item.addFileAttachmentFromBase64Async(
                        base64Content,
                        "Strategy-Debate.txt",
                        { isInline: false },
                        (asyncResult) => {
                            if (asyncResult.status === Office.AsyncResultStatus.Failed) {
                                console.error("[Commands] Failed to attach txt file:", asyncResult.error.message);
                            } else {
                                console.log("[Commands] Successfully attached Strategy-Debate.txt");
                            }
                            resolve();
                        }
                    );
                });
            } else {
                // Fallback for Read mode: Update via Graph API
                console.log('[Commands] addFileAttachmentFromBase64Async not available. Attaching via Graph API...');
                try {
                    const txtAttachment = {
                        "@odata.type": "#microsoft.graph.fileAttachment",
                        "name": "Strategy-Debate.txt",
                        "contentType": "text/plain",
                        "contentBytes": base64Content
                    };
                    const updateRes = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${targetRestId}/attachments`, {
                        method: 'POST',
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(txtAttachment)
                    });
                    handle401Response(updateRes);
                    if (!updateRes.ok) console.error('[Commands] Failed to attach txt file via Graph API');
                } catch (e) {
                    console.error('[Commands] Error attaching txt file:', e);
                }
            }
        }

        console.log('[Commands] JAS Debate Strategy result: Success');
        await showNotification(event, "JAS Strategy", "✅ Strategy Debate Complete");
    } catch (e: any) {
        console.error('[Commands] Error calling JAS Debate Strategy:', e);
        await showNotification(event, "Error", e.message || "❌ Strategy Debate Failed");
    } finally {
        event.completed();
    }
}

// --- Lazarus Workflow Commands ---

export async function runLazarusModernize(event: Office.AddinCommands.Event) {
    console.log('[Commands] runLazarusModernize triggered');
    try {
        const item = Office.context.mailbox.item;
        if (!item) throw new Error("No item found");

        await showNotification(event, "Lazarus", "Modernizing Code...");

        const text = await new Promise<string>((resolve, reject) => {
            item.body.getAsync(Office.CoercionType.Text, (result) => {
                if (result.status === Office.AsyncResultStatus.Succeeded) {
                    resolve(result.value);
                } else {
                    reject(result.error);
                }
            });
        });

        const data = await AIFeatureMan.getInstance().modernizeCode(text);
        console.log('[Commands] Lazarus Modernize result:', data);
        await showNotification(event, "Lazarus", "✅ Code Modernization Complete");
    } catch (e: any) {
        console.error('[Commands] Error calling Lazarus Modernize:', e);
        await showNotification(event, "Error", `❌ Code Modernization Failed: ${e.message || e}`);
    } finally {
        event.completed();
    }
}

export async function launchSurveyAssistant(event: Office.AddinCommands.Event) {
    console.log('[Commands] launchSurveyAssistant triggered');
    try {
        const item = Office.context.mailbox.item;
        if (!item) throw new Error("No item found");

        let subject = '';
        if (typeof item.subject === 'string') {
            subject = item.subject;
        } else if (item.subject && typeof (item.subject as any).getAsync === 'function') {
            subject = await new Promise<string>(resolve => (item.subject as any).getAsync((res: any) => resolve(res.value || '')));
        }
        
        let hasJASTag = subject.includes('[JAS]');
        
        if (!hasJASTag && item.categories) {
            hasJASTag = await new Promise<boolean>(resolve => {
                (item.categories as any).getAsync((res: any) => {
                    if (res.status === Office.AsyncResultStatus.Succeeded && res.value) {
                        resolve(res.value.some((c: any) => {
                            if (typeof c === 'string') return c === 'MSA: JAS';
                            return c.displayName === 'MSA: JAS';
                        }));
                    } else {
                        resolve(false);
                    }
                });
            });
        }

        const openWorkspace = async () => {
            try {
                const token = await getAccessToken();
                localStorage.setItem('nexus_microsoft_token', token);
            } catch (e) {
                console.warn("[Commands] Could not get token before opening workspace", e);
            }
            const url = `${API_BASE_URL}/?route=survey-workspace`;
            if (Office.context.requirements.isSetSupported('OpenBrowserWindowApi', '1.1')) {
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
            event.completed();
        };

        if (hasJASTag) {
            openWorkspace();
        } else {
            const dialogUrl = `${API_BASE_URL}/jas-prompt.html`;
            Office.context.ui.displayDialogAsync(dialogUrl, { height: 30, width: 25, promptBeforeOpen: false }, (asyncResult) => {
                if (asyncResult.status === Office.AsyncResultStatus.Failed) {
                    console.error('[Commands] Dialog failed:', asyncResult.error.message);
                    event.completed();
                    return;
                }
                const dialog = asyncResult.value;
                dialog.addEventHandler(Office.EventType.DialogMessageReceived, async (arg: any) => {
                    dialog.close();
                    if (arg.message === 'yes') {
                        try {
                            await showNotification(event, "JAS Flow", "Running Forensics...");
                            
                            const restId = getRestId(item.itemId);
                            
                            const text = await new Promise<string>((resolve, reject) => {
                                item.body.getAsync(Office.CoercionType.Text, (result) => {
                                    if (result.status === Office.AsyncResultStatus.Succeeded) {
                                        resolve(result.value);
                                    } else {
                                        reject(result.error);
                                    }
                                });
                            });
                            
                            const token = await getAccessToken();
                            
                            await executeJASForensicsCore(text, subject, restId, token, event);
                            
                            if (item.categories) {
                                item.categories.addAsync(['MSA: JAS'], (res) => {
                                    if (res.status === Office.AsyncResultStatus.Succeeded) {
                                        console.log("[Commands] Added MSA: JAS category.");
                                    }
                                    openWorkspace();
                                });
                            } else {
                                openWorkspace();
                            }
                        } catch (e) {
                            console.error(e);
                            openWorkspace(); // Fallback to opening workspace even on error
                        }
                    } else {
                        // User selected 'no' (Skip Email) -> just open the workspace directly
                        openWorkspace();
                    }
                });
                
                dialog.addEventHandler(Office.EventType.DialogEventReceived, (arg: any) => {
                    if (arg.error === 12006) {
                        // Dialog closed by user (X button) -> just open the workspace directly
                        openWorkspace();
                    }
                });
            });
        }
    } catch (e) {
        console.error('[Commands] Error in launchSurveyAssistant:', e);
        event.completed();
    }
}

// Register functions globally for Office.js
Office.onReady(() => {
    Office.actions.associate('assimilateMicroIngestion', assimilateMicroIngestion);
    Office.actions.associate('syncStackExchange', syncStackExchange);
    Office.actions.associate('syncGitHub', syncGitHub);
    Office.actions.associate('syncADO', syncADO);
    Office.actions.associate('runJASForensics', runJASForensics);
    Office.actions.associate('runJASDebateStrategy', runJASDebateStrategy);
    Office.actions.associate('runLazarusModernize', runLazarusModernize);
    Office.actions.associate('ingestProject', ingestProject);
    Office.actions.associate('launchSurveyAssistant', launchSurveyAssistant);
});

// Also attach to window object to satisfy static analysis and older clients
(window as any).assimilateMicroIngestion = assimilateMicroIngestion;
(window as any).syncStackExchange = syncStackExchange;
(window as any).syncGitHub = syncGitHub;
(window as any).syncADO = syncADO;
(window as any).runJASForensics = runJASForensics;
(window as any).runJASDebateStrategy = runJASDebateStrategy;
(window as any).runLazarusModernize = runLazarusModernize;
(window as any).ingestProject = ingestProject;
(window as any).launchSurveyAssistant = launchSurveyAssistant;
