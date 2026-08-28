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

export const handle401Response = async (res: Response) => {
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
                await new Promise<void>((resolve) => {
                    Office.context.roamingSettings.saveAsync((result) => {
                        if (result.status === Office.AsyncResultStatus.Failed) {
                            console.warn("[Commands] Failed to save roamingSettings on 401:", result.error.message);
                        }
                        resolve();
                    });
                });
            }
        } catch (e) {
            console.error("[Commands] Failed to clear roamingSettings on 401", e);
        }
    }
};

let activeAuthPromise: Promise<string> | null = null;

const openAuthDialog = (): Promise<string> => {
    if (activeAuthPromise) {
        return activeAuthPromise;
    }

    activeAuthPromise = new Promise((resolve, reject) => {
        const cleanup = () => {
            activeAuthPromise = null;
        };

        let origin = window.location.origin;
        
        const redirectUri = `${origin}/api/auth/microsoft/callback`;
        const loginUrl = `${origin}/api/auth/microsoft/login?redirect_uri=${encodeURIComponent(redirectUri)}`;

        if (typeof Office !== 'undefined' && Office.context && Office.context.ui && Office.context.ui.displayDialogAsync) {
            Office.context.ui.displayDialogAsync(loginUrl, { height: 60, width: 30, promptBeforeOpen: false }, (asyncResult) => {
                if (asyncResult.status === Office.AsyncResultStatus.Failed) {
                    cleanup();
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
                        cleanup();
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
                            cleanup();
                            resolve(messageFromDialog.token);
                        } else if (messageFromDialog.type === 'OAUTH_AUTH_ERROR') {
                            window.removeEventListener('storage', handleStorageFallback);
                            dialog.close();
                            cleanup();
                            reject(new Error('Auth Error: ' + messageFromDialog.error));
                        }
                    } catch (e) {
                        console.error("Error parsing dialog message:", e);
                    }
                });
                
                dialog.addEventHandler(Office.EventType.DialogEventReceived, (arg: any) => {
                    if (arg.error === 12006) {
                        window.removeEventListener('storage', handleStorageFallback);
                        cleanup();
                        reject(new Error('Dialog closed by user.'));
                    }
                });
            });
        } else {
            // Standard Web Browser Fallback (e.g. running in AI Studio UI or Web Dev out of Outlook context)
            const authWindow = window.open(loginUrl, 'oauth_popup', 'width=600,height=700');
            if (!authWindow) {
                cleanup();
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
                    authWindow.close();
                    cleanup();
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
                    cleanup();
                    resolve(event.data.token);
                }
            };
            window.addEventListener('message', handleMessage);
        }
    });

    return activeAuthPromise;
};

// Helper function to get access token
export const getAccessToken = async (silent: boolean = false): Promise<string> => {

    const cacheToken = async (t: string): Promise<string> => {
        try {
            localStorage.setItem('nexus_microsoft_token', t);
        } catch(e) {}
        try {
            if (typeof Office !== 'undefined' && Office.context && Office.context.roamingSettings) {
                Office.context.roamingSettings.set('nexus_microsoft_token', t);
                await new Promise<void>((resolve) => {
                    Office.context.roamingSettings.saveAsync((result) => {
                        if (result.status === Office.AsyncResultStatus.Failed) {
                            console.warn("[Commands] Failed to save to roamingSettings:", result.error.message);
                        } else {
                            console.log("[Commands] Successfully saved token to roamingSettings");
                        }
                        resolve();
                    });
                });
            }
        } catch(e) {}
        return t;
    };

    const forceDialog = localStorage.getItem('force_dialog_auth');
    if (forceDialog === 'true') {
        if (silent) throw new Error("Silent auth failed: force_dialog_auth is enabled");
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
            if (silent) throw new Error("Silent auth failed: IdentityAPI not supported");
            return cacheToken(await openAuthDialog());
        }

        if ((Office as any).auth && typeof (Office as any).auth.getAccessToken === 'function') {
            try {
                console.log("[Commands] Attempting to get Microsoft SSO token...");
                const token = await (Office.auth as any).getAccessToken({ allowSignInPrompt: !silent, allowConsentPrompt: !silent, forMSGraphAccess: true });
                if (token && token.startsWith('Ew')) {
                    console.warn("[Commands] SSO provided an OBO-incompatible legacy MSA token. Falling back to auth dialog.");
                    if (silent) throw new Error("Silent auth failed: OBO incompatible");
                    return cacheToken(await openAuthDialog());
                }
                console.log(`[Commands] getAccessToken: Returning valid SSO token`);
                return cacheToken(token);
            } catch (e: any) {
                console.error("[Commands] Failed to get Office access token", e);
                console.log("[Commands] Falling back to auth dialog...");
                if (silent) throw new Error("Silent auth failed: Office getAccessToken threw error");
                return cacheToken(await openAuthDialog());
            }
        }
        
        console.warn("Office.auth not available. Falling back to dialog.");
        if (silent) throw new Error("Silent auth failed: Office.auth missing");
        return cacheToken(await openAuthDialog());
    }
    
    console.log("[Commands] Office context not available. Launching standalone web auth dialog.");
    if (silent) throw new Error("Silent auth failed: Office context missing");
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
            let callbackFired = false;
            
            // Failsafe timeout to prevent thread lock if replaceAsync callback drops
            const failsafe = setTimeout(() => {
                if (!callbackFired) {
                    console.warn("[Commands] showNotification timed out (Outlook callback dropped). Resolving anyway.");
                    callbackFired = true;
                    resolve();
                }
            }, 3000);

            try {
                item.notificationMessages.replaceAsync(messageId, {
                    type: Office.MailboxEnums.ItemNotificationMessageType.InformationalMessage,
                    message: truncatedMessage,
                    icon: "icon16",
                    persistent: false
                }, (result) => {
                    if (callbackFired) return;
                    callbackFired = true;
                    clearTimeout(failsafe);
                    
                    if (result.status === Office.AsyncResultStatus.Failed) {
                        console.warn("[Commands] Failed to show notification:", result.error.message);
                    }
                    resolve();
                });
            } catch (err: any) {
                if (!callbackFired) {
                    callbackFired = true;
                    clearTimeout(failsafe);
                    console.warn("[Commands] showNotification threw synchronous error:", err);
                    resolve();
                }
            }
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

// Helper function: Promise wrapper around Office.context.mailbox.item.saveAsync
export async function saveItemAsync(): Promise<string> {
    return new Promise<string>((resolve, reject) => {
        const item = Office.context?.mailbox?.item;
        if (!item || typeof item.saveAsync !== 'function') {
            return reject(new Error("Office.context.mailbox.item.saveAsync is not available"));
        }
        item.saveAsync((result: Office.AsyncResult<string>) => {
            if (result.status === Office.AsyncResultStatus.Succeeded) {
                console.log('[Commands] saveItemAsync succeeded. Canonical itemId:', result.value);
                resolve(result.value);
            } else {
                reject(new Error(result.error?.message || "Failed to save item asynchronously"));
            }
        });
    });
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
                    resolve(result.value as any);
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
                            resolve(result.value as any);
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
        await handle401Response(response);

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
        await handle401Response(res);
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
    if (Office.context.ui && Office.context.ui.displayDialogAsync) {
        const dialogUrl = `${API_BASE_URL}/github-sync-dialog.html`;
        Office.context.ui.displayDialogAsync(dialogUrl, { height: 30, width: 25, promptBeforeOpen: false }, (asyncResult) => {
            if (asyncResult.status === Office.AsyncResultStatus.Failed) {
                console.error('[Commands] displayDialogAsync failed:', asyncResult.error.message);
                event.completed();
                return;
            }
            const dialog = asyncResult.value;
            dialog.addEventHandler(Office.EventType.DialogMessageReceived, async (arg: any) => {
                dialog.close();
                let parsed;
                try {
                    parsed = JSON.parse(arg.message);
                } catch(e) {
                    event.completed();
                    return;
                }
                
                if (parsed.action === 'submit' && parsed.repo) {
                    const repoName = parsed.repo;
                    try {
                        await showNotification(event, "Sync", `Syncing GitHub: ${repoName}...`);
                        const res = await fetch(`${API_BASE_URL}/api/github/sync`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ repoName: repoName })
                        });
                        await handle401Response(res);
                        const resultData = await res.json();

                        if (resultData.status === 'SUCCESS' && resultData.data?.chunks) {
                            const chunks = resultData.data.chunks;
                            for (const chunkObj of chunks) {
                                const chunkText = typeof chunkObj === 'string' ? chunkObj : chunkObj.text;
                                const originalMeta = typeof chunkObj === 'string' ? {} : (chunkObj.metadata || {});
                                
                                // Raw chunk embedding
                                Distributor.getInstance().dispatch('EMBEDDING', chunkText, {
                                    postProcess: {
                                        action: 'UPSERT_VECTOR',
                                        vectorData: {
                                            id: `raw_github_${originalMeta.chunkIndex || Date.now()}_${Math.random().toString(36).substring(7)}`,
                                            text: chunkText,
                                            metadata: { ...originalMeta, sourceType: 'REPOSITORY' }
                                        }
                                    }
                                }, 'NORMAL').catch(console.error);

                                // Triage skills
                                Distributor.getInstance().dispatch('TRIAGE', chunkText, {
                                    ...originalMeta,
                                    sourceType: 'REPOSITORY',
                                    postProcess: {
                                        action: 'PROCESS_TRIAGE',
                                        sourceName: repoName,
                                        sourceType: 'REPOSITORY'
                                    }
                                }, 'NORMAL').catch(console.error);
                            }
                            await showNotification(event, "Sync", `✅ GitHub Sync Queued ${chunks.length} components: ${repoName}`);
                        } else {
                            await showNotification(event, "Sync", `✅ GitHub Sync Complete: ${repoName}`);
                        }
                    } catch (e) {
                        console.error(e);
                        await showNotification(event, "Error", "❌ GitHub Sync Failed");
                    } finally {
                        event.completed();
                    }
                } else {
                    event.completed();
                }
            });
        });
    } else {
        console.error('[Commands] displayDialogAsync not available');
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
        await handle401Response(res);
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
    await handle401Response(response);
    
    console.log('[Commands] Waiting for response JSON...');
    if (!response.ok) {
        let errorText = await response.text();
        throw new Error(errorText);
    }
    
    console.log("[Commands] JAS Forensics result saved and ingested.");
    fetch(`${API_BASE_URL}/api/worker/trigger`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessToken: token })
    }).catch(e => console.warn("[Commands] Failed to trigger worker", e));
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
                    resolve(result.value as any);
                } else {
                    console.error('[Commands] Failed to get item body text:', result.error);
                    reject(result.error);
                }
            });
        });

        console.log('[Commands] Getting access token...');
        const token = await getAccessToken();
        console.log('[Commands] Successfully got access token.');

        let safeSubject = '';
        if (typeof item.subject === 'string') {
            safeSubject = item.subject;
        } else if (item.subject && typeof (item.subject as any).getAsync === 'function') {
            safeSubject = await new Promise<string>(resolve => 
                (item.subject as any).getAsync((res: any) => resolve(res.value || ''))
            );
        }

        await executeJASForensicsCore(text, safeSubject, restId, token, event);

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
                    resolve(result.value as any);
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
                            resolve(result.value as any);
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
        
        let safeSubject = '';
        if (typeof item.subject === 'string') {
            safeSubject = item.subject;
        } else if (item.subject && typeof (item.subject as any).getAsync === 'function') {
            safeSubject = await new Promise<string>(resolve => 
                (item.subject as any).getAsync((res: any) => resolve(res.value || ''))
            );
        }

        const response = await fetch(`${API_BASE_URL}/api/ingest/finalize`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                category: 'MSA: Project',
                analysis: analysisResult.analysis,
                accessToken: token,
                subject: safeSubject,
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
                    headers: { 'Authorization': `Bearer ${token}`,
'Prefer': 'IdType="ImmutableId"' }
                });
                await handle401Response(attRes);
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
                    headers: { 'Authorization': `Bearer ${token}`,
'Prefer': 'IdType="ImmutableId"' }
                });
                await handle401Response(extRes);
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
                await handle401Response(ldRes);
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
                        resolve(result.value as any);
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
'Prefer': 'IdType="ImmutableId"',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(spinAttachment)
        });
        await handle401Response(spinRes);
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
'Prefer': 'IdType="ImmutableId"',
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(txtAttachment)
                    });
                    await handle401Response(updateRes);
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
                    resolve(result.value as any);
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

export async function renderPrintDashboard(event: Office.AddinCommands.Event) {
    console.log('[Commands] renderPrintDashboard triggered');
    try {
        const item = Office.context.mailbox.item;
        if (!item) throw new Error("No item found");
        let activeItemId = item.itemId;

        // 🟢 Force Save for New Drafts: Ensure canonical itemId exists before proceeding
        if (!item.itemId) {
            console.log('[Commands] Draft has no itemId. Triggering saveItemAsync()...');
            try {
                const canonicalId = await saveItemAsync();
                activeItemId = canonicalId;
                console.log(`[Commands] Draft saved successfully. Canonical itemId: ${canonicalId}`);
            } catch (saveError: any) {
                console.error('[Commands] Failed to save draft:', saveError);
                await showNotification(event, "Error", `❌ Failed to save draft to server: ${saveError.message || saveError}`);
                event.completed();
                return;
            }
        }

        console.log('[Commands] renderPrintDashboard: Showing notification...');
        await showNotification(event, "Print Dashboard", "Generating PR/Clerk Report...");
        console.log('[Commands] renderPrintDashboard: Notification shown.');

        let emailSubject = "Print View";
        try {
            if (item.subject && typeof (item.subject as any).getAsync === 'function') {
                emailSubject = await new Promise<string>((resolve) => {
                    (item.subject as any).getAsync((res: any) => {
                        if (res.status === Office.AsyncResultStatus.Succeeded) {
                            resolve(res.value || "Print View");
                        } else {
                            resolve("Print View");
                        }
                    });
                });
            } else if (item.subject && typeof item.subject === 'string') {
                emailSubject = item.subject || "Print View";
            }
        } catch(e) {
            console.warn('[Commands] Failed to get email subject', e);
        }

        console.log('[Commands] renderPrintDashboard: Calling getAsync for body...');
        let text = await new Promise<string>((resolve, reject) => {
            if (!item.body || !item.body.getAsync) {
                 console.warn('[Commands] item.body.getAsync is missing!');
                 return reject(new Error("item.body.getAsync is not available"));
            }

            let callbackFired = false;
            const failsafe = setTimeout(() => {
                if (!callbackFired) {
                    console.error("[Commands] renderPrintDashboard: getAsync timed out!");
                    callbackFired = true;
                    reject(new Error("getAsync Timed Out"));
                }
            }, 7000);

            try {
                // Get the raw HTML so that formatting is preserved
                item.body.getAsync(Office.CoercionType.Html, (result) => {
                    if (callbackFired) return;
                    callbackFired = true;
                    clearTimeout(failsafe);

                    console.log(`[Commands] renderPrintDashboard: getAsync HTML completed with status: ${result.status}`);
                    if (result.status === Office.AsyncResultStatus.Succeeded) {
                        resolve(result.value as any);
                    } else {
                        reject(result.error);
                    }
                });
            } catch (err) {
                 if (!callbackFired) {
                     callbackFired = true;
                     clearTimeout(failsafe);
                     reject(err);
                 }
            }
        });
        console.log(`[Commands] renderPrintDashboard: HTML Text extracted. Length: ${text.length}`);

        let origin = window.location.origin;
        if (origin.includes('localhost:')) {
            origin = origin.replace('localhost:', '127.0.0.1:');
        }

        // Generate dynamically scoped uid
        const uid = item.itemId ? item.itemId.replace(/[^a-zA-Z0-9]/g, '') : "draft" + Date.now();
        console.log(`[Commands] Using Print UID: ${uid}`);

        // MITIGATION: Strip massive Base64 images before sending to LLM API to avoid token limits
        const imageDictionary: Record<string, string> = {};
        const images: { id: string, mimeType: string, base64: string }[] = [];
        let imageCounter = 0;
        
        const getAlphabeticToken = (index: number): string => {
            const charIndex = index % 26;
            const cycle = Math.floor(index / 26);
            const upper = String.fromCharCode(65 + charIndex);
            const lower = String.fromCharCode(97 + charIndex);
            
            if (cycle === 0) return upper;
            if (cycle === 1) return lower;
            
            let result = '';
            const numPairs = Math.floor((cycle + 1) / 2);
            for(let i=0; i<numPairs; i++) result += upper + lower;
            return cycle % 2 === 0 ? result + upper : result;
        };

        // NEW: Resolve inline CID attachments (Office.js Compose Mode)
        if (item.getAttachmentsAsync && item.getAttachmentContentAsync) {
            try {
                const attachments = await new Promise<Office.AttachmentDetails[]>((resolve, reject) => {
                    item.getAttachmentsAsync((result) => {
                        if (result.status === Office.AsyncResultStatus.Succeeded) {
                            resolve(result.value as any);
                        } else {
                            reject(result.error);
                        }
                    });
                });
                
                const inlineAttachments = attachments; // Iterate all, in case Outlook Web misflags isInline
                for (const att of inlineAttachments) {
                    try {
                        const contentResult = await new Promise<any>((resolve, reject) => {
                            item.getAttachmentContentAsync(att.id, (result) => {
                                if (result.status === Office.AsyncResultStatus.Succeeded) {
                                    resolve(result.value as any);
                                } else {
                                    reject(result.error);
                                }
                            });
                        });
                        
                        if (contentResult.content) {
                            const placeholderId = `NEXUS_IMG_${getAlphabeticToken(imageCounter)}`;
                            
                            let mimeType = 'image/png';
                            if (att.name.toLowerCase().endsWith('.jpg') || att.name.toLowerCase().endsWith('.jpeg')) mimeType = 'image/jpeg';
                            if (att.name.toLowerCase().endsWith('.svg')) mimeType = 'image/svg+xml';
                            if (att.name.toLowerCase().endsWith('.gif')) mimeType = 'image/gif';

                            imageDictionary[placeholderId] = `data:${mimeType};base64,${contentResult.content}`;
                            images.push({
                                id: placeholderId,
                                mimeType: mimeType,
                                base64: contentResult.content
                            });
                            imageCounter++;

                            // Replace cid:name
                            const escapedName = att.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                            const cidRegex = new RegExp(`src\\s*=\\s*["']cid:${escapedName}[^"']*["']`, 'gi');
                            text = text.replace(cidRegex, `src="${placeholderId}"`);
                            // Fallback for pasted images where CID != att.name
                            text = text.replace(/src\s*=\s*["'](?:cid:|blob:)[^"']*["']/i, `src="${placeholderId}"`);

                        }
                    } catch (attErr) {
                        console.warn(`[Commands] Failed to resolve inline attachment ${att.id}:`, attErr);
                    }
                }
            } catch (attListErr) {
                console.warn(`[Commands] Failed to retrieve attachments:`, attListErr);
            }
        }

        let strippedText = text.replace(/src=["']data:image\/([^;]+);base64,([^"']+)["']/gi, (match, mime, base64data) => {
            const placeholderId = `NEXUS_IMG_${getAlphabeticToken(imageCounter)}`;
            imageDictionary[placeholderId] = `data:image/${mime};base64,${base64data}`;
            
            images.push({
                id: placeholderId,
                mimeType: `image/${mime}`,
                base64: base64data
            });
            imageCounter++;
            return `src="${placeholderId}"`;
        });

        console.log(`[Commands] Extracted ${imageCounter} base64 images to reduce payload size. Stripped length: ${strippedText.length}`);

        let requiresHumanIntervention = false;

        try {
            console.log(`[Commands] renderPrintDashboard: Pre-processing text via ${origin}/api/print/prepare...`);
            const prepareRes = await fetch(`${origin}/api/print/prepare`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ html: strippedText, uid: uid, itemId: activeItemId, images: images })
            });

            if (!prepareRes.ok) {
                const errData = await prepareRes.json().catch(() => ({}));
                throw new Error(errData.error || `Backend preparation failed with HTTP status ${prepareRes.status}`);
            }

            let prepareData = await prepareRes.json();

            // 🟢 Polling Loop
            if (prepareData.status === 'PROCESSING') {
                    const jobId = prepareData.jobId;
                    let attempts = 0;
                    const maxAttempts = 60; // 5 minutes max
                    let didComplete = false;
                    
                    while (attempts < maxAttempts) {
                        await new Promise(resolve => setTimeout(resolve, 5000)); // Sleep 5s
                        
                        const pollRes = await fetch(`${origin}/api/drafts/status/${jobId}`);
                        if (pollRes.ok) {
                            const pollData = await pollRes.json();
                            if (pollData.status === 'COMPLETED' || pollData.status === 'HUMAN_INTERVENTION_REQUIRED') {
                                prepareData = pollData;
                                didComplete = true;
                                break;
                            } else if (pollData.status === 'FAILED') {
                                throw new Error(pollData.reason || 'Backend processing failed');
                            }
                        }
                        attempts++;
                    }

                    if (!didComplete) {
                        throw new Error("Due to high AI demand and quota limits, this formatting job is taking longer than 5 minutes. It has been securely queued on the server. Please close this window and try viewing the draft again later.");
                    }
                }

                if (prepareData.status === 'EXHAUSTED_DELEGATE') {
                    console.warn(`[Commands] ⚠️ AI Formatting aborted due to rate limit (Quota Exhausted). Falling back to offline extraction.`);
                }
                if (prepareData.status === 'HUMAN_INTERVENTION_REQUIRED') {
                    requiresHumanIntervention = true;
                }
                if (prepareData.html) {
                    strippedText = prepareData.html;
                    console.log(`[Commands] renderPrintDashboard: HTML prepared. New stripped length: ${strippedText.length}`);
                }
        } catch (e: any) {
            console.error('[Commands] Prepare API error:', e);
            await showNotification(event, "Print Preparation", e.message || "Failed to prepare print view.");
            return;
        }

        // Re-inject the massive Base64 images back into the HTML
        Object.keys(imageDictionary).forEach(placeholder => {
            const regex = new RegExp(placeholder, 'gi');
            strippedText = strippedText.replace(regex, imageDictionary[placeholder]);
        });
        
        text = strippedText;

        let finalDocText = "";
        let segments: any[] = [];
        
        try {
            console.log('[Commands] renderPrintDashboard: Extracting content and visualization via DOMParser...');
            
            let cleanText = text;
            
            // Semantic Boundary Strictness: slice between Start and End of Document Print View
            const startMarker = "(Start of Document Print View)";
            const endMarker = "(End of Document Print View)";
            const startIndex = cleanText.indexOf(startMarker);
            const endIndex = cleanText.lastIndexOf(endMarker);
            
            if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
                cleanText = cleanText.substring(startIndex + startMarker.length, endIndex);
            }
            
            cleanText = cleanText.replace(/Register=[^\s<]+/gi, '');
            cleanText = cleanText.replace(/Priority=[^\s<]+/gi, '');
            
            const parser = new DOMParser();
            const doc = parser.parseFromString(cleanText, 'text/html');

            // 2. DOM Purification / Surgical excision 
            const msoNormals = doc.querySelectorAll('.MsoNormal');
            for (let i = 0; i < msoNormals.length; i++) {
                msoNormals[i].classList.remove('MsoNormal');
            }
            
            const oTags = doc.querySelectorAll('o\\:p, p[class="MsoNormal"]');
            for (let i = 0; i < oTags.length; i++) {
                const el = oTags[i];
                if (el.tagName.toLowerCase() === 'o:p') {
                    const fragment = doc.createDocumentFragment();
                    while(el.firstChild) {
                        fragment.appendChild(el.firstChild);
                    }
                    if (el.parentNode) {
                        el.parentNode.replaceChild(fragment, el);
                    }
                }
            }

            // Robust VIZ Sanitizer
            const vizNodes = doc.querySelectorAll('#nexus-viz, [id*="nexus-viz"]');
            for (let i = 0; i < vizNodes.length; i++) {
                const node = vizNodes[i];
                let payload = node.textContent || '';
                const textNode = doc.createTextNode(`===NEXUS_VIZ_START=== ${payload} ===NEXUS_VIZ_END===`);
                if (node.parentNode) {
                    node.parentNode.replaceChild(textNode, node);
                }
            }

            // 3. Extract Document Content using resilience stitched parsing
            const targetClass = `nexus-print-view-${uid}`;
            // Hybrid anchor support added
            const printViewNodesArr = Array.from(doc.querySelectorAll(`.${targetClass}, [data-nexus-print="${uid}"]`));
            
            let finalDocHtml = "";
            if (printViewNodesArr.length > 0) {
                console.log(`[Commands] Found ${printViewNodesArr.length} print view blocks.`);
                // Deduplicate nested nodes (Superfluous Chart fix)
                const rootNodes = printViewNodesArr.filter(node => {
                    return !printViewNodesArr.some(other => other !== node && other.contains(node));
                });
                
                // Only select the topmost canonical iteration (Ours vs Theirs merge strategy)
                if (rootNodes.length > 0) {
                    rootNodes.forEach(node => {
                        finalDocHtml += node.innerHTML;
                    });
                }
            } else {
                console.warn('[Commands] No direct match for print view classes/attributes. Attempting fallback regex.');
                const regexString = `<div[^>]*class="[^"]*nexus-print-view-${uid}[^"]*"[^>]*>([\\s\\S]*?)<\\/div>`;
                const fallbackRegex = new RegExp(regexString, 'gi');
                let match;
                let foundMatch = false;
                while ((match = fallbackRegex.exec(cleanText)) !== null) {
                    finalDocHtml += match[1];
                    foundMatch = true;
                }
                if (!foundMatch) {
                    console.warn('[Commands] Fallback failed. Using entire body minus basic head/scripts.');
                    finalDocHtml = doc.body ? doc.body.innerHTML : cleanText;
                }
            }

            // Marker Stripping - normalize HTML to handle Outlook injecting <p> or <br> mid marker
            finalDocHtml = finalDocHtml.replace(/={1,3}\s*(?:<[^>]+>\s*)*NEXUS_VIZ_START(?:<[^>]+>\s*)*={0,3}/gi, '===NEXUS_VIZ_START===');
            finalDocHtml = finalDocHtml.replace(/={1,3}\s*(?:<[^>]+>\s*)*NEXUS_VIZ_END(?:<[^>]+>\s*)*={0,3}/gi, '===NEXUS_VIZ_END===');

            // 4. Multi-Chart Segment Mapping with Extraction Resilience
            let cursor = 0;
            const simpleMarkerRegex = /===NEXUS_VIZ_START===([\s\S]*?)(?:===NEXUS_VIZ_END===|$)/gi;
            
            let matchViz;
            while ((matchViz = simpleMarkerRegex.exec(finalDocHtml)) !== null) {
                if (matchViz.index > cursor) {
                    segments.push({ type: 'html', content: finalDocHtml.substring(cursor, matchViz.index) });
                }
                
                let rawPayload = matchViz[1];
                let payloadLength = rawPayload.length;
                
                // Narrow down to JSON bounds {...}
                const firstBrace = rawPayload.indexOf('{');
                const lastBrace = rawPayload.lastIndexOf('}');
                
                if (firstBrace !== -1 && lastBrace !== -1 && firstBrace <= lastBrace) {
                    rawPayload = rawPayload.substring(firstBrace, lastBrace + 1);
                    // Update index if we used bounded extraction without VIZ_END
                    if (!matchViz[0].includes('===NEXUS_VIZ_END===')) {
                        simpleMarkerRegex.lastIndex = matchViz.index + matchViz[0].indexOf(rawPayload) + rawPayload.length;
                    }
                }
                
                // Remove all HTML tags injected by Outlook
                rawPayload = rawPayload.replace(/<[^>]+>/g, '');
                
                // Unescape entities & remove wrapper
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = rawPayload;
                let candidate = tempDiv.textContent || '';
                
                candidate = candidate.replace(/```(?:json|html|javascript)?\s*/gi, '');
                candidate = candidate.replace(/```/g, '');
                candidate = candidate.trim();
                candidate = candidate.replace(/[\u201C\u201D\u201E\u201F\u2033\u2036]/g, '"');
                candidate = candidate.replace(/\u00A0/g, ' ');
                candidate = candidate.replace(/[\u2018\u2019]/g, "'");

                try {
                    const payload = JSON.parse(candidate);
                    let chartData = payload.action === 'DATA_SCIENCE_VISUALIZATION' || payload.visualization ? payload.visualization : (payload.data ? payload : payload);
                    segments.push({ type: 'chart', data: chartData });
                    console.log('[Commands] renderPrintDashboard: Visualization extracted and parsed from segment sequence.');
                } catch (e) {
                    console.error('[Commands] renderPrintDashboard: JSON parse failed for segment', e);
                }
                
                cursor = simpleMarkerRegex.lastIndex;
            }

            if (cursor < finalDocHtml.length) {
                segments.push({ type: 'html', content: finalDocHtml.substring(cursor) });
            }
            
            finalDocText = finalDocHtml; 
            
        } catch (e) {
            console.error('[Commands] Extractor error:', e);
            finalDocText = text;
        }

        
        // Debug injection
        try {
            const imgMatch = text.match(/<img[^>]+src=["']([^"']+)["']/gi);
            const imgMatchesStr = imgMatch ? imgMatch.map(m => m.replace(/</g, '&lt;')).join('<br/>') : 'none';
            finalDocText += `<div style="border: 1px solid red; padding: 10px; margin-top: 20px;">
                <strong>Debug Info:</strong><br/>
                Images extracted: ${images.length}<br/>
                Img tags in HTML: <br/>${imgMatchesStr}
            </div>`;
        } catch(e) {}

        let vizData: any = {
            title: emailSubject,
            segments: segments,
            documentText: finalDocText.trim(),
            status: requiresHumanIntervention ? 'HUMAN_INTERVENTION_REQUIRED' : 'SUCCESS',
            itemId: activeItemId, // Needed to resolve the item back
            subject: item.subject
        };
        
        const firstChart = segments.find(s => s.type === 'chart');
        if (firstChart && firstChart.data) {
            // Keep chart properties isolated within the segment.
            // Do NOT merge firstChart.data into vizData to prevent chart titles from hijacking the document header.
        } else if (segments.length === 0) {
            console.warn('[Commands] No visualization found. Clean fallback.');
        }

        const dataString = JSON.stringify(vizData);
        let vizId: string | null = null;
        
        console.log(`[Commands] renderPrintDashboard: Sending data to ${origin}/api/print/store (Length: ${dataString.length})...`);
        try {
            const res = await fetch(`${origin}/api/print/store`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ data: dataString })
            });
            console.log(`[Commands] renderPrintDashboard: Fetch response status: ${res.status}`);
            if (res.ok) {
                const parsedRes = await res.json();
                if (parsedRes.status === 'SUCCESS' && parsedRes.id) {
                    vizId = parsedRes.id;
                    console.log(`[Commands] renderPrintDashboard: Store successful with ID ${vizId}`);
                }
            } else {
                throw new Error(`Failed to store print data: ${res.statusText}`);
            }
        } catch (e) {
            console.error('[Commands] Failed to store print data securely:', e);
            throw e;
        }

        let printUrl = `${origin}/index.html?v=${Date.now()}&outlook=true&route=print-dashboard`;
        if (vizId) {
            printUrl += `&vizId=${vizId}`;
        }
        
        console.log(`[Commands] renderPrintDashboard: Opening printUrl: ${printUrl}`);
        let interventionAction: string | null = null;
        if (Office.context.ui && Office.context.ui.displayDialogAsync) {
            await new Promise<void>((resolve) => {
                Office.context.ui.displayDialogAsync(printUrl, { height: 90, width: 80, displayInIframe: true }, (asyncResult) => {
                    if (asyncResult.status === Office.AsyncResultStatus.Failed) {
                        console.error(`[Commands] displayDialogAsync failed: ${asyncResult.error.message}`);
                        resolve();
                    } else {
                        const dialog = asyncResult.value;
                        dialog.addEventHandler(Office.EventType.DialogEventReceived, (arg: any) => {
                            if (arg.error === 12006) {
                                console.log('[Commands] Dialog closed by user.');
                                resolve();
                            }
                        });
                        dialog.addEventHandler(Office.EventType.DialogMessageReceived, async (arg: any) => {
                            console.log(`[Commands] Dialog sent a message: ${arg.message}`);
                            try {
                                const msg = JSON.parse(arg.message);
                                if (msg.action === 'INTERVENTION_REJECTED') {
                                    interventionAction = 'REJECTED';
                                    dialog.close();
                                    try {
                                        await showNotification(event, "Intervention", "🔄 Resuming Deep Thought with user feedback...");
                                        
                                        // Re-submit the task with resume flag and human feedback
                                        const response = await fetch(`${origin}/api/print/prepare`, {
                                            method: 'POST',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({
                                                itemId: msg.itemId,
                                                subject: emailSubject,
                                                resume: true,
                                                feedback: msg.feedback
                                                // 🛑 REMOVED: html: msg.html 
                                            })
                                        });

                                        if (!response.ok) {
                                            const errorData = await response.json().catch(() => ({}));
                                            throw new Error(errorData.error || `Server returned status ${response.status}`);
                                        }
                                        
                                        let result = await response.json();

                                        // 🟢 Polling Loop for Resumption
                                        if (result.status === 'PROCESSING') {
                                            const jobId = result.jobId;
                                            let attempts = 0;
                                            const maxAttempts = 60; // 5 minutes max
                                            let didComplete = false;
                                            
                                            while (attempts < maxAttempts) {
                                                await new Promise(resolve => setTimeout(resolve, 5000)); // Sleep 5s
                                                
                                                const pollRes = await fetch(`${origin}/api/drafts/status/${jobId}`);
                                                if (pollRes.ok) {
                                                    const pollData = await pollRes.json();
                                                    if (pollData.status === 'COMPLETED' || pollData.status === 'HUMAN_INTERVENTION_REQUIRED') {
                                                        result = pollData;
                                                        didComplete = true;
                                                        break;
                                                    } else if (pollData.status === 'FAILED') {
                                                        throw new Error(pollData.reason || 'Backend processing failed');
                                                    }
                                                }
                                                attempts++;
                                            }

                                            if (!didComplete) {
                                                throw new Error("Due to high AI demand and quota limits, this formatting job is taking longer than 5 minutes. It has been securely queued on the server. Please close this window and try viewing the draft again later.");
                                            }
                                        }

                                        if (result.printUrl || result.status === 'SUCCESS' || result.status === 'COMPLETED' || result.status === 'HUMAN_INTERVENTION_REQUIRED') {
                                            await renderPrintDashboard(event);
                                        }
                                    } catch (err: any) {
                                        console.error('[Commands] Continuation failed:', err);
                                        await showNotification(event, "Intervention", err.message || "❌ Failed to resume processing.");
                                    }
                                    resolve();
                                } else if (msg.action === 'INTERVENTION_APPROVED') {
                                    interventionAction = 'APPROVED';
                                    try {
                                        const token = await getAccessToken();
                                        const graph = new GraphService(token);
                                        await graph.updateMessage(msg.itemId, {
                                            categories: ['Nexus: Completed']
                                        });
                                        console.log('[Commands] Intervention approved. Dialog remains open for print view.');
                                    } catch (err) {
                                        console.error('[Commands] Graph update failed during approval:', err);
                                    }
                                    resolve();
                                }
                            } catch(e) {
                                console.error('[Commands] Failed to process dialog message:', e);
                                resolve();
                            }
                        });
                    }
                });
            });
        } else {
            window.open(printUrl, '_blank');
        }
        
        if (!interventionAction) {
            console.log('[Commands] renderPrintDashboard: Calling final showNotification...');
            await showNotification(event, "Print Dashboard", "✅ Dashboard ready.");
        }
        console.log('[Commands] renderPrintDashboard: Finished successfully.');
    } catch (e: any) {
        console.error('[Commands] Error calling renderPrintDashboard:', e);
        await showNotification(event, "Error", `❌ Dashboard Failed: ${e.message || e}`);
    } finally {
        console.log('[Commands] renderPrintDashboard: Calling event.completed()...');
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
                                        resolve(result.value as any);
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

export async function contextualizeSelectedItems(event: Office.AddinCommands.Event) {
    console.log('[Commands] contextualizeSelectedItems triggered');
    try {
        if (!Office.context.mailbox.item) {
            if (Office.context.mailbox.getSelectedItemsAsync) {
                Office.context.mailbox.getSelectedItemsAsync(async (result) => {
                    if (result.status === Office.AsyncResultStatus.Succeeded) {
                        const items = result.value;
                        const restIds = items.map(item => getRestId(item.itemId));
                        console.log(`[Commands] Selected ${restIds.length} items for contextualization.`);
                        
                        await showNotification(event, "Contextualization", `Sending ${restIds.length} items to backend...`);
                        
                        const token = await getAccessToken();
                        const response = await fetch(`${API_BASE_URL}/api/contextualize`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                            body: JSON.stringify({ itemIds: restIds })
                        });
                        
                        if (response.ok) {
                            await showNotification(event, "Success", `${restIds.length} items contextualized.`);
                        } else {
                            await showNotification(event, "Error", `Failed to contextualize items.`);
                        }
                    } else {
                        await showNotification(event, "Error", `Could not get selected items.`);
                    }
                    event.completed();
                });
                return; // Wait for callback
            } else {
                throw new Error("getSelectedItemsAsync is not supported in this client.");
            }
        } else {
            // Fallback for single item view
            const restId = getRestId(Office.context.mailbox.item.itemId);
            const token = await getAccessToken();
            await showNotification(event, "Contextualization", `Sending 1 item to backend...`);
            await fetch(`${API_BASE_URL}/api/contextualize`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ itemIds: [restId] })
            });
            await showNotification(event, "Success", `1 item contextualized.`);
        }
    } catch (e: any) {
        console.error('[Commands] Error in contextualizeSelectedItems:', e);
        await showNotification(event, "Error", `❌ Contextualization Failed: ${e.message || e}`);
    }
    event.completed();
}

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
    Office.actions.associate('contextualizeSelectedItems', contextualizeSelectedItems);
    Office.actions.associate('renderPrintDashboard', renderPrintDashboard);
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
(window as any).contextualizeSelectedItems = contextualizeSelectedItems;
(window as any).renderPrintDashboard = renderPrintDashboard;
