import fs from 'node:fs';
import path from 'node:path';
import 'pdf-parse/worker'; // MUST precede main import
import { PDFParse } from 'pdf-parse';
import mammoth from 'mammoth';
import { fileURLToPath } from 'url';
import { PERSONA_PROMPTS, buildWorkerItemPrompt } from './prompts.js';
import { GraphUtility } from './graphUtility.js';
import { AdoService } from './adoService.js';
import { QueueClient } from '@azure/storage-queue';
import { SecurePipeline } from './securePipeline.js';
import { executeAiRequest } from './aiExecutor.js';
import * as Dispatcher from './dispatcher.js';
import db from './db.js';
import { marked } from 'marked';
marked.use({ breaks: true, gfm: true });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isAzure = !!process.env.WEBSITE_SITE_NAME;
const DELTA_STATE_FILE = isAzure 
    ? '/home/data/delta-state.json' 
    : path.join(__dirname, '..', 'delta-state.json');
const ACTIVITY_LOG_FILE = isAzure
    ? '/home/data/activity-log.json'
    : path.join(__dirname, '..', 'activity-log.json');

function logActivity(type, msg) {
    try {
        let logs = [];
        if (fs.existsSync(ACTIVITY_LOG_FILE)) {
            logs = JSON.parse(fs.readFileSync(ACTIVITY_LOG_FILE, 'utf8'));
        }
        logs.unshift({ type, msg, time: new Date().toISOString() });
        if (logs.length > 20) logs = logs.slice(0, 20);
        fs.writeFileSync(ACTIVITY_LOG_FILE, JSON.stringify(logs, null, 2));
    } catch (e) {
        console.error('[WorkerService] Failed to write activity log:', e);
    }
}

class WorkerService {
    constructor() {
        this.pollingInterval = null;
        this.personas = ['Analyst', 'Architect', 'Clerk', 'OperationsGovernor', 'Strategist', 'PublicRelations'];
        this.folderIds = {}; // map persona to folderId
        this.completedFolderId = null;
        this.quarantineFolderId = null;
        this.deltaLinks = this.loadDeltaState();
        
        this.adoService = new AdoService(
            process.env.ADO_ORG_URL || (process.env.VSO_ORG ? `https://dev.azure.com/${process.env.VSO_ORG}` : null),
            process.env.VSO_KEY,
            process.env.ADO_PROJECT
        );

        const connectionString = process.env.AzureWebJobsStorage || 'UseDevelopmentStorage=true';
        this.queueClient = new QueueClient(connectionString, 'nexus-sync-queue');
    }

    loadDeltaState() {
        try {
            if (fs.existsSync(DELTA_STATE_FILE)) {
                return JSON.parse(fs.readFileSync(DELTA_STATE_FILE, 'utf8'));
            }
        } catch (e) {
            console.error('[WorkerService] Failed to load delta state:', e);
        }
        return {};
    }

    saveDeltaState() {
        try {
            fs.writeFileSync(DELTA_STATE_FILE, JSON.stringify(this.deltaLinks, null, 2));
        } catch (e) {
            console.error('[WorkerService] Failed to save delta state:', e);
        }
    }

    stopPolling() {
        this.isRunning = false;
        if (this.pollingInterval) {
            clearTimeout(this.pollingInterval);
            this.pollingInterval = null;
            console.log("[WorkerService] Polling stopped.");
        }
    }

    async startPolling(bootstrapToken) {
        if (this.pollingInterval) clearTimeout(this.pollingInterval);
        console.log("[WorkerService] Starting background polling for Azure Storage Queue messages...");
        
        this.activeBootstrapToken = bootstrapToken;
        console.log(`[WorkerService] activeBootstrapToken set to: ${bootstrapToken ? bootstrapToken.substring(0, 20) : 'null'}...`);

        try {
            await this.queueClient.createIfNotExists();
            console.log("[WorkerService] Local Queue connected successfully.");
        } catch (e) {
            console.warn("[WorkerService] Failed to initialize local Queue... bypassing queue. Error:", e.message);
            this.queueUnavailable = true;
        }

        try {
            const accessToken = await GraphUtility.getGraphToken(this.activeBootstrapToken);
            if (accessToken === 'MOCK_TOKEN_AI_STUDIO_ONLY') {
                console.warn("[WorkerService] 🛡️ Sandbox Mode Detected: Skipping Microsoft Graph MSAL/OBO initialization (needs real token).");
                this.isSandboxMode = true;
            } else {
                this.isSandboxMode = false;
                await this.initializeFolders(accessToken);
            }
        } catch (e) {
            console.error("[WorkerService] Failed to initialize folders during startup:", e.message);
            this.initializationAttempted = false;
            // Let the poll loop attempt auto-recovery
        }

        // Handle Azure WebJob graceful shutdown
        if (process.env.WEBJOBS_SHUTDOWN_FILE) {
            const shutdownFile = process.env.WEBJOBS_SHUTDOWN_FILE;
            console.log(`[WorkerService] Watching for shutdown file at ${shutdownFile}`);
            const checkShutdown = setInterval(() => {
                if (fs.existsSync(shutdownFile)) {
                    console.log("[WorkerService] Shutdown file detected. Stopping gracefully...");
                    this.stopPolling();
                    clearInterval(checkShutdown);
                    process.exit(0);
                }
            }, 1000);
        }

        let lastPeriodicSync = Date.now();
        this.isRunning = true;
        let loopCounter = 0;

        const pollLoop = async () => {
            if (!this.isRunning) return;

            loopCounter++;
            try {
                if (this.queueUnavailable) {
                     if (!this._bypassLogMuted) {
                         console.log('[WorkerService] Bypassing Queue - invoking direct sync...');
                         if (this.isSandboxMode) {
                             console.log('[WorkerService] 🛡️ Sandbox Mode Detected: Muting further bypass logs to prevent console spam.');
                             this._bypassLogMuted = true;
                         }
                     }
                     if (this.isSandboxMode) {
                         this.pollingInterval = setTimeout(pollLoop, 30000);
                         return;
                     }
                     try {
                         const tokenToUse = await GraphUtility.getGraphToken(this.activeBootstrapToken);
                         if (tokenToUse) {
                             await this.pollAllFolders(tokenToUse);
                         }
                     } catch (fallbackErr) {
                         if (fallbackErr.message && fallbackErr.message.includes('OBO_INCOMPATIBLE_MSA_TOKEN')) {
                             console.warn("[WorkerService] Fallback token check skipped: MSA tokens unsupported by OBO.");
                         } else {
                             console.error(`[WorkerService] Fallback polling error: ${fallbackErr.message}`);
                         }
                     }
                     this.pollingInterval = setTimeout(pollLoop, 30000);
                     return;
                }

                const response = await this.queueClient.receiveMessages({ numberOfMessages: 1 });
                let didSync = false;
                
                if (response.receivedMessageItems && response.receivedMessageItems.length > 0) {
                    const message = response.receivedMessageItems[0];
                    console.log(`[WorkerService] Received queue message: ${message.messageText}`);
                    
                    if (message.dequeueCount > 5) {
                        console.warn(`[WorkerService] Poison message detected (dequeueCount > 5). Deleting message: ${message.messageId}`);
                        await this.queueClient.deleteMessage(message.messageId, message.popReceipt);
                    } else {
                        let tokenToUse = null;
                        try {
                            const payload = JSON.parse(Buffer.from(message.messageText, 'base64').toString('utf8'));
                            if (payload.bootstrapToken) {
                                this.activeBootstrapToken = payload.bootstrapToken;
                                tokenToUse = await GraphUtility.getGraphToken(payload.bootstrapToken);
                            } else if (payload.accessToken) {
                                tokenToUse = payload.accessToken;
                            } else {
                                // Fallback to initial token if neither is present (unlikely)
                                tokenToUse = await GraphUtility.getGraphToken(this.activeBootstrapToken);
                            }
                        } catch (err) {
                            console.warn('[WorkerService] Failed to parse queue message payload or exchange token:', err.message);
                        }
                        
                        if (tokenToUse) {
                            // Process the delta sync
                            await this.pollAllFolders(tokenToUse);
                            didSync = true;
                            lastPeriodicSync = Date.now();
                        } else {
                            console.warn('[WorkerService] No valid token available for processing.');
                        }
                        
                        // Delete the message after successful processing
                        await this.queueClient.deleteMessage(message.messageId, message.popReceipt);
                        console.log(`[WorkerService] Deleted queue message: ${message.messageId}`);
                    }
                }

                const timeSinceLastSync = Date.now() - lastPeriodicSync;
                
                if (loopCounter % 15 === 0) {
                     console.log(`[WorkerService] Health Check | isSandboxMode: ${this.isSandboxMode} | didSync: ${didSync} | timeSinceLastSync: ${timeSinceLastSync}ms | loopCounter: ${loopCounter}`);
                }

                if (!didSync && !this.isSandboxMode && timeSinceLastSync >= 60000) {
                    console.log(`[WorkerService] Entering periodic sync block... timeSinceLastSync=${timeSinceLastSync}`);
                    try {
                        console.log(`[WorkerService] About to call getGraphToken with activeBootstrapToken: ${this.activeBootstrapToken ? this.activeBootstrapToken.substring(0, 20) : 'null'}...`);
                        const periodicToken = await GraphUtility.getGraphToken(this.activeBootstrapToken);
                        if (periodicToken && periodicToken !== 'MOCK_TOKEN_AI_STUDIO_ONLY') {
                            console.log(`[WorkerService] Triggering periodic pollAllFolders.`);
                            await this.pollAllFolders(periodicToken);
                        } else {
                            console.log(`[WorkerService] periodicToken invalid or sandbox: ${periodicToken}`);
                        }
                    } catch (syncErr) {
                        if (syncErr.message && syncErr.message.includes('OBO_INCOMPATIBLE_MSA_TOKEN')) {
                            console.warn("[WorkerService] Periodic sync token has expired or is invalid. Pausing periodic syncs until a new token is pushed via the queue.");
                        } else {
                            console.error("[WorkerService] Periodic sync error:", syncErr);
                        }
                    }
                    lastPeriodicSync = Date.now();
                }

                this.pollingInterval = setTimeout(pollLoop, didSync ? 10 : 10000);
            } catch (e) {
                console.error("[WorkerService] Queue polling error:", e);
                this.pollingInterval = setTimeout(pollLoop, 15000);
            }
        };

        pollLoop(); // Poll queue every 10 seconds (balanced for responsiveness vs log noise)
    }

    async initializeFolders(accessToken, forceReinit = false) {
        if (this.initializationAttempted && !forceReinit) {
            return;
        }

        console.log("[WorkerService] Running SetupService bootstrap to ensure all system folders and categories exist...");
        const { SetupService } = await import('./setupService.js');
        await SetupService.runBootstrap(accessToken);

        // Find Nexus/Completed folder and Persona folders
        let foldersRes = await fetch('https://graph.microsoft.com/v1.0/me/mailFolders?$filter=displayName eq \'Nexus\'', {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        let foldersData = await foldersRes.json();
        if (!foldersRes.ok) {
            console.error(`[WorkerService] Failed to fetch Nexus folder IDs. Status: ${foldersRes.status}, Data:`, foldersData);
        } else if (!foldersData.value || foldersData.value.length === 0) {
             console.warn(`[WorkerService] Nexus folder not found, forcing bootstrap...`);
             await SetupService.runBootstrap(accessToken, true);
             foldersRes = await fetch('https://graph.microsoft.com/v1.0/me/mailFolders?$filter=displayName eq \'Nexus\'', { headers: { 'Authorization': `Bearer ${accessToken}` } });
             foldersData = await foldersRes.json();
        }
        
        if (foldersData.value && foldersData.value.length > 0) {
            this.nexusFolderId = foldersData.value[0].id;
            const childRes = await fetch(`https://graph.microsoft.com/v1.0/me/mailFolders/${this.nexusFolderId}/childFolders`, {
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            const childData = await childRes.json();
            for (const folder of childData.value) {
                if (folder.displayName === 'Completed') {
                    this.completedFolderId = folder.id;
                } else if (folder.displayName === 'Quarantine' || folder.displayName === 'Quarantine (Q)') {
                    this.quarantineFolderId = folder.id;
                } else if (folder.displayName === '_JAS_Pipeline') {
                    this.jasPipelineFolderId = folder.id;
                } else if (folder.displayName === '_JAS_Scheduled') {
                    this.jasScheduledFolderId = folder.id;
                } else if (folder.displayName === 'Needs Intervention') {
                    this.needsInterventionFolderId = folder.id;
                } else if (this.personas.includes(folder.displayName)) {
                    this.folderIds[folder.displayName] = folder.id;
                }
            }
            console.log("[WorkerService] Initialized Nexus folder IDs:", this.folderIds);
        }

        // Get default task list ID
        try {
            this.defaultTaskListId = await GraphUtility.getDefaultTaskList(accessToken);
            console.log("[WorkerService] Initialized default task list ID:", this.defaultTaskListId);
        } catch (e) {
            console.error("[WorkerService] Failed to get default task list ID (Graph ToDo API may not support this token or tenant):", e.message);
            this.defaultTaskListId = null;
        }

        if (this.nexusFolderId && Object.keys(this.folderIds).length > 0) {
            this.initializationAttempted = true;
        } else {
            console.warn("[WorkerService] Folder initialization failed or yielded no folders. Will retry next polling cycle.");
            this.initializationAttempted = false;
        }
    }

    async pollAllFolders(accessToken) {
        if (!Dispatcher.requestPollWindow()) {
            console.log("[WorkerService] 🛑 Distributor denied poll window due to active 429 cooldowns or quota exhaustion. Polling skipped this cycle.");
            return;
        }

        if (accessToken === 'MOCK_TOKEN_AI_STUDIO_ONLY') {
            console.log("[WorkerService] Sandbox Mode Detected via token: Skipping Microsoft Graph polling for this queue message.");
            return;
        }

        // Just-in-time initialization in case the worker booted in sandbox mode but later received a real token
        if (!this.initializationAttempted) {
            console.log("[WorkerService] Uninitialized Graph Folder IDs detected. Attempting JIT Initialization with real token...");
            try {
                await this.initializeFolders(accessToken);
            } catch (e) {
                console.error("[WorkerService] JIT Graph Initialization failed:", e);
                return;
            }
        }

        // 2. Poll Persona Mail Folders and System Folders
        const foldersToPoll = [...this.personas, '_JAS_Pipeline'];

        for (const personaOrFolder of foldersToPoll) {
            let persona = personaOrFolder;
            let folderId = this.folderIds[personaOrFolder];
            
            // If it's the specific JD Pipeline folder, treat it as 'Analyst' for processing purposes
            if (personaOrFolder === '_JAS_Pipeline') {
                persona = 'Analyst';
                folderId = this.jasPipelineFolderId;
            }
            
            // Re-fetch child folders periodically or if missing
            if (!folderId && this.nexusFolderId) {
                try {
                    const childRes = await fetch(`https://graph.microsoft.com/v1.0/me/mailFolders/${this.nexusFolderId}/childFolders`, {
                        headers: { 'Authorization': `Bearer ${accessToken}` }
                    });
                    const childData = await childRes.json();
                    for (const folder of childData.value) {
                        if (this.personas.includes(folder.displayName)) {
                            this.folderIds[folder.displayName] = folder.id;
                        }
                    }
                    folderId = this.folderIds[persona];
                } catch (e) {
                    console.error(`[WorkerService] Failed to dynamically resolve folder ID for ${persona}:`, e);
                }
            }
            
            if (!folderId) continue;

            try {
                console.log(`[WorkerService] Polling ${persona} mail folder...`);
                const messages = await GraphUtility.getMessagesFromFolder(accessToken, folderId);
                
                if (messages && messages.length > 0) {
                    for (const msg of messages) {
                        try {
                            // "If an item is in a persona folder, it needs to be processed. No exceptions."
                            console.log(`[WorkerService] Found item in ${persona} folder, processing: "${msg.subject}"`);
                            
                            await this.processItem(accessToken, msg, 'email', persona, false, (personaOrFolder === '_JAS_Pipeline'));
                        } catch (msgError) {
                            console.error(`[WorkerService] Failed to process message "${msg.subject}" in ${persona} folder:`, msgError);
                            if (msgError.message && (msgError.message.includes('401') || msgError.message.includes('InvalidAuthenticationToken') || msgError.message.includes('IDX14100') || msgError.message.includes('OBO_INCOMPATIBLE_MSA_TOKEN'))) {
                                throw msgError; // Short-circuit on Auth Error
                            }
                        }
                    }
                }
            } catch (e) {
                console.error(`[WorkerService] Error polling ${persona} folder:`, e);
                if (e.message && (e.message.includes('401') || e.message.includes('InvalidAuthenticationToken') || e.message.includes('IDX14100') || e.message.includes('OBO_INCOMPATIBLE_MSA_TOKEN'))) {
                    throw e; // Short-circuit up to pollLoop
                }
            }
        }

        // 2.5 Poll Needs Intervention Folder for dependency resolution or human release
        if (this.needsInterventionFolderId) {
            try {
                console.log(`[WorkerService] Polling Needs Intervention mail folder...`);
                const messages = await GraphUtility.getMessagesFromFolder(accessToken, this.needsInterventionFolderId);
                if (messages && messages.length > 0) {
                    for (const msg of messages) {
                        try {
                            const isFlagged = msg.flag && msg.flag.flagStatus === 'flagged';
                            let shouldRelease = false;

                            const dependencyProp = msg.singleValueExtendedProperties && msg.singleValueExtendedProperties.find(prop => prop.id.includes('Name NexusDependencyIds'));
                            if (dependencyProp && dependencyProp.value) {
                                const depIds = dependencyProp.value.split(',');
                                let allResolved = true;
                                for (const depIdRaw of depIds) {
                                    try {
                                        if (depIdRaw.startsWith('task_')) {
                                            const rawTaskId = depIdRaw.substring(5);
                                            if (this.defaultTaskListId) {
                                                const depTask = await GraphUtility.getTask(accessToken, this.defaultTaskListId, rawTaskId);
                                                if (depTask.status !== 'completed' && depTask.percentComplete !== 100) {
                                                    allResolved = false;
                                                    break;
                                                }
                                            }
                                        } else if (depIdRaw.startsWith('msg_')) {
                                            const rawMsgId = depIdRaw.substring(4);
                                            const depMsg = await GraphUtility.getMessageByInternetId(accessToken, rawMsgId);
                                            if (depMsg.flag?.flagStatus !== 'complete' && depMsg.parentFolderId !== this.deletedItemsFolderId) {
                                                allResolved = false;
                                                break;
                                            }
                                        } else {
                                            // Legacy fallback
                                            const depMsg = await GraphUtility.getMessage(accessToken, depIdRaw);
                                            if (depMsg.flag?.flagStatus !== 'complete' && depMsg.parentFolderId !== this.deletedItemsFolderId) {
                                                allResolved = false;
                                                break;
                                            }
                                        }
                                    } catch (e) {
                                        if (e.message.includes('404')) {
                                            // Item was permanently deleted, so the dependency is considered resolved/trashed
                                        } else {
                                            allResolved = false;
                                            break;
                                        }
                                    }
                                }

                                if (allResolved) {
                                    shouldRelease = true;
                                    console.log(`[WorkerService] All dependencies resolved for item in Needs Intervention: "${msg.subject}". Release triggered.`);
                                }
                            } else if (isFlagged) {
                                // "if the user natively adds a flag to a waiting item, the system instantly interprets this as the release signal."
                                shouldRelease = true;
                                console.log(`[WorkerService] Item "${msg.subject}" locally flagged by user in Needs Intervention. Release triggered.`);
                            }
                            
                            if (shouldRelease) {
                                let targetFolderId = null;
                                
                                // Try to find OriginalFolderId from singleValueExtendedProperties first
                                const origFolderProp = msg.singleValueExtendedProperties && msg.singleValueExtendedProperties.find(prop => prop.id.includes('Name NexusOriginalFolderId'));
                                if (origFolderProp && origFolderProp.value) {
                                    targetFolderId = origFolderProp.value;
                                    console.log(`[WorkerService] Resolved original folder ID from NexusOriginalFolderId extended property: ${targetFolderId}`);
                                } else if (msg.categories) {
                                    // Fallback: check categories
                                    for (const cat of msg.categories) {
                                        if (cat.startsWith('Nexus: ') && this.personas.includes(cat.substring(7))) {
                                            const targetPersona = cat.substring(7);
                                            targetFolderId = this.folderIds[targetPersona];
                                            break;
                                        }
                                    }
                                }
                                
                                if (!targetFolderId) {
                                    console.warn(`[WorkerService] Could not determine original folder for "${msg.subject}". Sending to Analyst as fallback.`);
                                    targetFolderId = this.folderIds['Analyst'];
                                }

                                const updatedCategories = (msg.categories || []).filter(c => c !== 'Needs Attention' && c !== 'Needs Intervention' && c !== 'Nexus: Reviewed');
                                
                                const updatePayload = {
                                    categories: updatedCategories,
                                    singleValueExtendedProperties: [
                                        { id: "SystemTime 0x0F02", value: null },
                                        { id: "String {00020329-0000-0000-C000-000000000046} Name NexusDependencyIds", value: null }, // Clear dependencies
                                        { id: "String {00020329-0000-0000-C000-000000000046} Name NexusOriginalFolderId", value: null } // Clear original folder
                                    ]
                                    // Notice: we DO NOT update msg.flag here to 'notFlagged', to preserve the user's local flag
                                };
                                
                                const updateRes = await GraphUtility.updateMessage(accessToken, msg.id, updatePayload);
                                if (updateRes && updateRes.id) msg.id = updateRes.id;
                                await GraphUtility.moveMessage(accessToken, msg.id, targetFolderId);
                            }
                        } catch (err) {
                            console.error(`[WorkerService] Error processing item in Needs Intervention:`, err);
                            if (err.message && (err.message.includes('401') || err.message.includes('InvalidAuthenticationToken') || err.message.includes('IDX14100') || err.message.includes('OBO_INCOMPATIBLE_MSA_TOKEN'))) throw err;
                        }
                    }
                }
            } catch (err) {
                 console.error(`[WorkerService] Error polling Needs Intervention folder:`, err);
                 if (err.message && (err.message.includes('401') || err.message.includes('InvalidAuthenticationToken') || err.message.includes('IDX14100') || err.message.includes('OBO_INCOMPATIBLE_MSA_TOKEN'))) throw err;
            }
        }

        // 3. Poll Quarantine Folder
        if (this.quarantineFolderId) {
            try {
                console.log(`[WorkerService] Polling Quarantine mail folder...`);
                const messages = await GraphUtility.getMessagesFromFolder(accessToken, this.quarantineFolderId);
                if (messages && messages.length > 0) {
                    for (const msg of messages) {
                         try {
                             const hasPinProp = msg.singleValueExtendedProperties && msg.singleValueExtendedProperties.some(prop => prop.id === 'SystemTime 0x0F02');
                             const isPinned = hasPinProp || (msg.flag && msg.flag.flagStatus === 'flagged');

                             // "Getting out of quarantine means pinning the item in the Quarantine (Q) folder."
                             if (isPinned) {
                                  console.log(`[WorkerService] Found pinned item in Quarantine, sending to Clerk: "${msg.subject}"`);
                                  await this.processItem(accessToken, msg, 'email', 'Clerk', true);
                             }
                         } catch (qErr) {
                             console.error(`[WorkerService] Failed to process message "${msg.subject}" in Quarantine:`, qErr);
                             if (qErr.message && (qErr.message.includes('401') || qErr.message.includes('InvalidAuthenticationToken') || qErr.message.includes('IDX14100') || qErr.message.includes('OBO_INCOMPATIBLE_MSA_TOKEN'))) throw qErr;
                         }
                    }
                }
            } catch (e) {
                console.error(`[WorkerService] Error polling Quarantine folder:`, e);
                if (e.message && (e.message.includes('401') || e.message.includes('InvalidAuthenticationToken') || e.message.includes('IDX14100') || e.message.includes('OBO_INCOMPATIBLE_MSA_TOKEN'))) throw e;
            }
        }
    }

    async processItem(accessToken, item, type, forcedPersona = null, isFromQuarantine = false, isFromJASPipeline = false, isFromScheduler = false) {
        const title = type === 'task' ? item.title : item.subject;
        console.log(`[WorkerService] Processing ${type}: ${title}`);
        
        // Use item.listId if provided by scheduler, otherwise fallback
        const listToUseForItem = type === 'task' ? (item.listId || this.defaultTaskListId) : null;
        
        try {
            // SECURITY CHECK for Emails and Tasks (Whitelist Verification)
            const content = type === 'task' ? (item.body?.content || '') : (item.body?.content || '');
            
            // Collect metadata for verification
            const metadata = {};
            if (item.categories) {
                metadata.categories = item.categories;
                // Auto-sync discovered user-applied tags into the Master Category List to prevent orphans
                try {
                    const { SetupService } = await import('./setupService.js');
                    for (const cat of item.categories) {
                        try { 
                            await SetupService.ensureCategory(accessToken, cat); 
                        } catch (catErr) {
                            if (catErr.message && (catErr.message.includes('401') || catErr.message.includes('InvalidAuthenticationToken') || catErr.message.includes('IDX14100') || catErr.message.includes('OBO_INCOMPATIBLE_MSA_TOKEN'))) throw catErr;
                        }
                    }
                } catch (e) {
                    if (e.message && (e.message.includes('401') || e.message.includes('InvalidAuthenticationToken') || e.message.includes('IDX14100') || e.message.includes('OBO_INCOMPATIBLE_MSA_TOKEN'))) throw e;
                    console.warn('[WorkerService] Could not lazy load SetupService for MCL sync');
                }
            }
            
            metadata.title = title;
            metadata.subject = title;

            // Extract custom extended properties if they exist
            if (item.singleValueExtendedProperties) {
                for (const prop of item.singleValueExtendedProperties) {
                    const match = prop.id.match(/String \{00020329-0000-0000-C000-000000000046\} Name (.*)/);
                    if (match) {
                        metadata[match[1]] = prop.value;
                    }
                }
            }

            // Use the native createdDateTime from the Graph API item
            if (item.createdDateTime) {
                metadata.createdDateTime = item.createdDateTime;
            }

            console.log(`[WorkerService] Authorization phase starting for "${title}"...`);

            let isAuthorized = false;
            
            const hasPinProp = item.singleValueExtendedProperties && item.singleValueExtendedProperties.some(prop => prop.id === 'SystemTime 0x0F02');
            const isPinnedItem = hasPinProp || (item.flag && item.flag.flagStatus === 'flagged');

            if (isFromScheduler) {
                console.log(`[WorkerService] Item directed by Scheduler Daemon. Authorizing.`);
                isAuthorized = true;
            } else if (isFromQuarantine) {
                console.log(`[WorkerService] Item released from Quarantine by human pinning. Authorizing.`);
                isAuthorized = true;
            } else if (this.personas.includes(forcedPersona)) {
                // "The architecture does this for us. if an item is in a persona folder, it needs to be processed. No exceptions."
                console.log(`[WorkerService] Item in Persona folder "${forcedPersona}" is automatically authorized by architecture.`);
                isAuthorized = true;
            } else if (isPinnedItem) {
                console.log(`[WorkerService] Item is already pinned (waiting), authorizing re-evaluation.`);
                isAuthorized = true;
            } else {
                isAuthorized = SecurePipeline.verifyAndConsumeCommand(title, content, metadata);
            }
            
            if (!isAuthorized) {
                console.error(`[WorkerService] SECURITY REJECTION: ${type} "${title}" failed whitelist verification. Metadata: ${JSON.stringify(metadata)}`);
                
                if (type === 'email') {
                    // Move unauthorized email to Quarantine folder
                    if (this.quarantineFolderId) {
                        await GraphUtility.moveMessage(accessToken, item.id, this.quarantineFolderId);
                    } else {
                        const resItem = await GraphUtility.updateMessage(accessToken, item.id, {
                            flag: { flagStatus: "complete" }
                        });
                        if (resItem && resItem.id) item.id = resItem.id;
                    }
                } else if (type === 'task') {
                    // Tasks don't have a quarantine folder, so they get marked completed
                    await GraphUtility.updateTask(accessToken, listToUseForItem, item.id, {
                        status: 'completed'
                    });
                }
                return; // Stop processing
            }

            // 1. Determine Persona and Target Folder
            let persona = forcedPersona;
            let targetFolderName = '_Brain_Ingest';
            let extendedPropName = 'Nexus.Task.Summary';

            if (type === 'task') {
                const categories = item.categories || [];
                const titleLower = title.toLowerCase();

                if (categories.includes('JAS Forensics') || titleLower.includes('forensic') || titleLower.includes('jas')) {
                    persona = 'JAS';
                    targetFolderName = 'JAS_Forensics';
                    extendedPropName = 'Nexus.JAS.Forensics';
                } else if (categories.includes('Project Analysis') || titleLower.includes('project')) {
                    persona = 'Analyst';
                    targetFolderName = '_Brain_Ingest';
                    extendedPropName = 'Nexus.Project.Analysis';
                } else {
                    // Default fallback
                    persona = 'Analyst';
                    targetFolderName = '_Brain_Ingest';
                    extendedPropName = 'Nexus.Task.Summary';
                }
            } else {
                // Email from persona folder
                targetFolderName = forcedPersona; // e.g. Analyst, Architect
                extendedPropName = `Nexus.${forcedPersona}.Analysis`;
                // persona is already set from forcedPersona
            }

            const systemPrompt = PERSONA_PROMPTS[persona] || PERSONA_PROMPTS['Analyst'];
            
            // Shared helper to parse and format attachments
            const parseAttachmentContent = async (att) => {
                let attachmentPart = '';
                const buffer = Buffer.from(att.contentBytes || '', 'base64');
                const ext = (path.extname(att.name) || '').toLowerCase();

                if (ext === '.pdf') {
                    try {
                        const parser = new PDFParse({ data: buffer });
                        const parsed = await parser.getText();
                        const text = parsed.text;
                        await parser.destroy();
                        const truncText = text.length > 50000 ? text.substring(0, 50000) + '...[TRUNCATED]' : text;
                        attachmentPart += `\n\n--- Attachment: ${att.name} (PDF Document) ---\n${truncText}`;
                    } catch (err) {
                        console.log(`[WorkerService] Failed to parse PDF ${att.name}:`, err.message);
                        attachmentPart += `\n\n--- Attachment: ${att.name} (PDF Document) ---\n(Failed to parse PDF content)`;
                    }
                } else if (ext === '.docx') {
                    try {
                        const result = await mammoth.extractRawText({ buffer });
                        const text = result.value;
                        const truncText = text.length > 50000 ? text.substring(0, 50000) + '...[TRUNCATED]' : text;
                        attachmentPart += `\n\n--- Attachment: ${att.name} (DOCX Document) ---\n${truncText}`;
                    } catch (err) {
                        console.log(`[WorkerService] Failed to parse DOCX ${att.name}:`, err.message);
                        attachmentPart += `\n\n--- Attachment: ${att.name} (DOCX Document) ---\n(Failed to parse DOCX content)`;
                    }
                } else if (att.contentType === 'text/html' || att.contentType === 'text/plain' || att.contentType === 'application/json' || att.contentType === 'application/xml') {
                    const text = buffer.toString('utf8');
                    const truncText = text.length > 50000 ? text.substring(0, 50000) + '...[TRUNCATED]' : text;
                    attachmentPart += `\n\n--- Attachment: ${att.name} (${att.contentType}) ---\n${truncText}`;
                } else {
                    attachmentPart += `\n\n--- Attachment: ${att.name} (${att.contentType}) ---\n(Binary/Complex file type. Name provided, but raw bytes omitted. Please infer content from context or email body if possible.)`;
                }
                return attachmentPart;
            };

            let contentToProcess = '';
            
            if (type === 'task') {
                contentToProcess = item.body?.content || '';
                
                // Fetch task attachments
                if (item.hasAttachments) {
                    try {
                        const attUrl = `https://graph.microsoft.com/v1.0/me/todo/lists/${listToUseForItem}/tasks/${item.id}/attachments?$select=id,name,contentType,contentBytes`;
                        const attRes = await fetch(attUrl, {
                            headers: { 'Authorization': `Bearer ${accessToken}` }
                        });
                        if (attRes.ok) {
                            const attData = await attRes.json();
                            if (attData.value && attData.value.length > 0) {
                                contentToProcess += `\n\n--- [TASK ATTACHMENTS FOR ANALYSIS] ---\n`;
                                for (const att of attData.value) {
                                    contentToProcess += await parseAttachmentContent(att);
                                }
                            }
                        }
                    } catch (e) {
                        console.log(`[WorkerService] Failed to parse attachments for task ${title}:`, e.message);
                    }
                }
            } else {
                // Email: We worm back through the email chain to look for both text and documents embedded in predecessor emails
                let conversationMessages = [];
                if (item.conversationId) {
                    console.log(`[WorkerService] Worming back through conversation chain for ID: ${item.conversationId}`);
                    try {
                        conversationMessages = await GraphUtility.getConversationMessages(accessToken, item.conversationId);
                        console.log(`[WorkerService] Found ${conversationMessages.length} messages in conversation thread for: "${title}"`);
                    } catch (convErr) {
                        console.error(`[WorkerService] Failed to fetch conversation thread context:`, convErr);
                    }
                }

                // If conversation fetching returned nothing or failed, fallback to the current/active item
                if (conversationMessages.length === 0) {
                    conversationMessages = [item];
                }

                // Compile conversation messages in chronological order (ascending: oldest first, latest last)
                contentToProcess += `\n\n--- [THREAD CONVERSATION HISTORY START] ---\n`;
                for (const msg of conversationMessages) {
                    const cleanMsgBody = msg.body?.content || '';
                    contentToProcess += `\n\n=========================================\n`;
                    contentToProcess += `[MESSAGE IN CHAIN] Sent: ${msg.createdDateTime || 'Unknown'}\n`;
                    contentToProcess += `Subject: ${msg.subject || '(No Subject)'}\n`;
                    contentToProcess += `-----------------------------------------\n`;
                    contentToProcess += cleanMsgBody;
                    contentToProcess += `\n=========================================\n`;

                    if (msg.hasAttachments) {
                        console.log(`[WorkerService] Thread message ${msg.id} has attachments. Resolving...`);
                        try {
                            const attUrl = `https://graph.microsoft.com/v1.0/me/messages/${msg.id}/attachments?$select=id,name,contentType,contentBytes`;
                            const attRes = await fetch(attUrl, {
                                headers: { 'Authorization': `Bearer ${accessToken}` }
                            });
                            if (attRes.ok) {
                                const attData = await attRes.json();
                                if (attData.value && attData.value.length > 0) {
                                    contentToProcess += `\n\n--- [ATTACHMENTS EMBEDDED IN THIS PREDECESSOR EMAIL STEP] ---\n`;
                                    for (const att of attData.value) {
                                        contentToProcess += await parseAttachmentContent(att);
                                    }
                                }
                            }
                        } catch (attErr) {
                            console.log(`[WorkerService] Failed to fetch/parse predecessor attachment for msg ${msg.id}:`, attErr.message);
                        }
                    }
                }
                contentToProcess += `\n\n--- [THREAD CONVERSATION HISTORY END] ---\n\n`;
            }
            
            const prompt = buildWorkerItemPrompt(title, contentToProcess, type);
            
            console.log(`[WorkerService] Dispatching AI Request for persona: ${persona}...`);
            
            const envelope = {
                id: `worker_process_${type}_${item.id}_${Date.now()}`,
                type: (persona === 'PublicRelations') ? 'DEEP_REASONING' : 'QUICK_ANALYSIS',
                payload: { highFidelity: prompt },
                config: { systemInstruction: systemPrompt }
            };

            const response = await executeAiRequest(envelope);
            if (response.status === 'WAIT') {
                 console.log(`[WorkerService] AI Quota Exhausted (WAIT) for ${type}. Skipping Graph write-back but marking as Needs Intervention.`);
                 // Proceed to DELEGATE_TO_CLIENT logic
                 response.result = { instruction: 'DELEGATE_TO_CLIENT' };
            } else if (response.status !== 'SUCCESS') {
                throw new Error(`AI Execution Failed: ${response.reason}`);
            }

            if (response.result && response.result.instruction === 'DELEGATE_TO_CLIENT') {
                console.log(`[WorkerService] AI Quota Exhausted (DELEGATE_TO_CLIENT) for ${type}. Skipping Graph write-back.`);
                try {
                    const nexusFolderId = await GraphUtility.ensureFolder(accessToken, 'Nexus');
                    
                    if (type === 'email') {
                        const updatedCategories = item.categories ? [...item.categories] : [];
                        if (!updatedCategories.includes('Needs Attention')) updatedCategories.push('Needs Attention');
                        
                        const updateRes = await GraphUtility.updateMessage(accessToken, item.id, {
                            categories: updatedCategories,
                            flag: { flagStatus: "flagged" }
                        });
                        if (updateRes && updateRes.id) item.id = updateRes.id;
                        await GraphUtility.moveMessage(accessToken, item.id, 'inbox');
                        console.log(`[WorkerService] Moved item ${item.id} to Inbox.`);
                    } else if (type === 'task') {
                        const updatedCategories = item.categories ? [...item.categories] : [];
                        if (!updatedCategories.includes('Needs Attention')) updatedCategories.push('Needs Attention');
                        
                        await GraphUtility.updateTask(accessToken, listToUseForItem, item.id, {
                            categories: updatedCategories
                        });
                        console.log(`[WorkerService] Flagged task ${item.id} with Needs Attention category.`);
                    }
                } catch (err) {
                    console.error(`[WorkerService] Failed to move DELEGATE_TO_CLIENT item to Needs Intervention folder:`, err);
                }
                return;
            }

            let aiOutput = response.result.text;
            console.log(`[WorkerService] ${persona} output generated for ${type}.`);
            // We look for any JSON block. It could be an array or an object.
            const blockRegex = /```json\s*([\s\S]*?)\s*```/g;
            const matches = Array.from(aiOutput.matchAll(blockRegex));
            
            let isComplete = false;
            let isPendingRag = false;
            let dependencyIds = [];
            let delegateToPersona = null;
            let targetDelegatedFolderId = null;
            let notifyHumanAction = null;

            if (matches.length > 0) {
                // Extract the text without the raw JSON block for public viewing
                aiOutput = aiOutput.replace(blockRegex, '').trim();

                for (const match of matches) {
                    try {
                        let jsonString = match[1];
                        // Strip out visualization markers if present inside the code block
                        jsonString = jsonString.replace(/={1,10}NEXUS_VIZ_START={1,10}/g, '')
                                             .replace(/={1,10}NEXUS_VIZ_END={1,10}/g, '')
                                             .trim();
                        const parsedData = JSON.parse(jsonString);
                        const actions = Array.isArray(parsedData) ? parsedData : [parsedData];
                        
                        for (const actionData of actions) {
                            if (!actionData || typeof actionData !== 'object') continue;
                            
                            if (actionData.action === 'DELEGATE_TASK') {
                            console.log(`[WorkerService] ${persona} delegates task to ${actionData.persona}`);
                            
                            // Ensure Nexus folder exists
                            const nexusFolderId = await GraphUtility.ensureFolder(accessToken, 'Nexus');
                            
                            // Ensure Target Persona subfolder exists
                            const delegatedFolderId = await GraphUtility.ensureFolder(accessToken, actionData.persona, nexusFolderId);
                            
                            delegateToPersona = actionData.persona;
                            targetDelegatedFolderId = delegatedFolderId;
                            
                            const delegationHeader = `
<div style="background-color: #fcebd7; padding: 10px; border-left: 4px solid #d18721; margin-bottom: 16px;">
    <strong>Status:</strong> Needs Processing by ${actionData.persona}<br>
    <strong>Parent Context:</strong> ${title}<br>
    <strong>Source:</strong> Delegated from ${persona}
</div>
`;

                            aiOutput = delegationHeader + '\n\n' + actionData.body + '\n\n' + aiOutput;
                            aiOutput += `\n\n✅ **System Notice:** Document transferred to ${actionData.persona}'s Nexus folder for processing. Originating task: "${title}".`;
                        }
                        else if (actionData.action === 'NOTIFY_HUMAN') {
                            notifyHumanAction = actionData;
                            console.log(`[WorkerService] ${persona} requesting human intervention: ${actionData.subject}`);
                            
                            const userProfile = await GraphUtility.getUserProfile(accessToken);
                            const userEmail = userProfile.mail || userProfile.userPrincipalName;
                            
                            const notifyHeader = `
<div style="background-color: #fde7e9; padding: 10px; border-left: 4px solid #da3b01; margin-bottom: 16px;">
    <strong>Status:</strong> HUMAN INTERVENTION REQUIRED<br>
    <strong>Context:</strong> Regarding "${title}"<br>
    <strong>Persona:</strong> ${persona}<br>
    <strong>Action Required:</strong> Please provide the requested information. <b>CRITICAL: You MUST move your reply or the requested file into the "Nexus/${persona}" folder</b> so the AI can process it. The AI does not monitor your general Inbox.
</div>
`;

                            await GraphUtility.sendMail(
                                accessToken, 
                                userEmail, 
                                `Attention Required: ${actionData.subject}`, 
                                notifyHeader + actionData.body
                            );
                            
                            aiOutput += `\n\n✅ **System Notice:** User has been notified via email regarding this request. Context: "${title}".`;
                        }
                        else if (actionData.action === 'FETCH_GIT_FILE') {
                            console.log(`[WorkerService] ${persona} fetching file ${actionData.filename} from GitStorage`);
                            try {
                                const { fetchGitFile } = await import('./gitStorageService.js');
                                const result = fetchGitFile(actionData.filename);
                                
                                if (result && result.content) {
                                    aiOutput += `\n\n✅ **System Notice (Git Retrieval):** The file \`${actionData.filename}\` from branch \`${result.branch}\` was retrieved successfully.\n\n### Content of ${actionData.filename}\n\`\`\`\n${result.content.substring(0, 50000)}\n\`\`\``;
                                    console.log(`[WorkerService] Retrieved ${result.content.length} chars from ${actionData.filename}`);
                                    isComplete = false; // Important: Need the AI to process it on next tick
                                } else {
                                    aiOutput += `\n\n❌ **System Notice (Git Retrieval):** The file \`${actionData.filename}\` could not be found in any branch or was empty. CRITICAL INSTRUCTION: You MUST fall back to your general RAG knowledge immediately. DO NOT abort or fail due to the missing file, and DO NOT request this file or a similarly named file again. Proceed with the best context available now.`;
                                    console.log(`[WorkerService] Failed to retrieve ${actionData.filename} from any branch. RAG fallback instructed.`);
                                }
                            } catch (err) {
                                console.error(`[WorkerService] Error fetching git file:`, err);
                                aiOutput += `\n\n❌ **System Notice (Git Retrieval Error):** Failed to fetch \`${actionData.filename}\` - ${err.message}`;
                            }
                        }
                        else if (actionData.action === 'FETCH_INSPIRATIONS') {
                            console.log(`[WorkerService] ${persona} fetching Inspiration context for query: ${actionData.query}`);
                            try {
                                const { executeAiRequest } = await import('./aiExecutor.js');
                                const dbModule = await import('./db.js');
                                const embedResponse = await executeAiRequest({
                                    type: 'EMBEDDING',
                                    payload: { lowLatency: actionData.query || "techniques and inspiration" },
                                    config: { taskType: 'RETRIEVAL_QUERY' }
                                });
                                
                                if (embedResponse.status === 'SUCCESS' && embedResponse.result) {
                                    const results = await dbModule.queryVectors(embedResponse.result, 15, { source: 'Inspiration' });
                                    if (results && results.length > 0) {
                                        let contextStr = results.map(r => `Result Score: ${r.score}\nContent: ${r.text}`).join('\n\n---\n\n');
                                        aiOutput += `\n\n✅ **System Notice (Inspiration Retrieval):** Found ${results.length} relevant techniques/inspirations.\n\n### Inspiration Results\n\`\`\`\n${contextStr.substring(0, 40000)}\n\`\`\``;
                                        isComplete = false; // Let AI process on next tick
                                    } else {
                                        aiOutput += `\n\n❌ **System Notice (Inspiration Retrieval):** No relevant techniques found in the Inspiration silo. CRITICAL INSTRUCTION: You MUST proceed with your analysis using your general knowledge or existing context. DO NOT request Inspiration again for this task.`;
                                    }
                                } else {
                                     aiOutput += `\n\n❌ **System Notice (Inspiration Retrieval Error):** Failed to generate query embedding.`;
                                }
                            } catch (err) {
                                console.error(`[WorkerService] Error fetching inspirations:`, err);
                                aiOutput += `\n\n❌ **System Notice (Inspiration Retrieval Error):** Failed to fetch inspirations - ${err.message}`;
                            }
                        }
                        else if (actionData.action === 'FETCH_LIBRARY_CONTEXT') {
                            const ask = actionData.askProps || {};
                            const queryStr = `${ask.technologyStack || ''} ${ask.searchKeywords || ''} ${ask.desiredDocType || ''}`.trim();
                            const requestingPersona = ask.requestedPersona || persona;
                            
                            console.log(`[WorkerService] ${persona} (originating) fetching Library recipes (acting as ${requestingPersona}) via ASK protocol for: ${queryStr}`);
                            try {
                                const { executeAiRequest } = await import('./aiExecutor.js');
                                const dbModule = await import('./db.js');
                                const embedResponse = await executeAiRequest({
                                    type: 'EMBEDDING',
                                    payload: { lowLatency: `Find concepts relevant for a ${requestingPersona} assessing ${queryStr}` || "reference recipes" },
                                    config: { taskType: 'RETRIEVAL_QUERY' }
                                });
                                
                                if (embedResponse.status === 'SUCCESS' && embedResponse.result) {
                                    // Query vectors specifically mapped to the LIBRARY source type.
                                    const filterProps = { sourceType: 'LIBRARY' };
                                    
                                    // Expand context using structured search
                                    const results = await dbModule.queryVectors(embedResponse.result, 10, filterProps);
                                    if (results && results.length > 0) {
                                        let contextStr = results.map(r => `Result Score: ${r.score}\nContent: ${r.text}`).join('\n\n---\n\n');
                                        aiOutput += `\n\n✅ **System Notice (Library Retrieval [Librarian acting as ${requestingPersona}]):** Found ${results.length} relevant recipes/patterns for [${ask.technologyStack} | ${ask.contextId}].\n\n### Library Results\n\`\`\`\n${contextStr.substring(0, 40000)}\n\`\`\``;
                                        isComplete = false; // Let AI process on next tick
                                    } else {
                                        aiOutput += `\n\n❌ **System Notice (Library Retrieval [Librarian acting as ${requestingPersona}]):** No relevant recipes found in the Library silo for [${ask.technologyStack} | ${ask.contextId}]. Proceed with structural components or use standard capabilities.`;
                                    }
                                } else {
                                     aiOutput += `\n\n❌ **System Notice (Library Retrieval Error):** Failed to generate query embedding.`;
                                }
                            } catch (err) {
                                console.error(`[WorkerService] Error fetching library recipes:`, err);
                                aiOutput += `\n\n❌ **System Notice (Library Retrieval Error):** Failed to fetch library - ${err.message}`;
                            }
                        }
                        else if (actionData.action === 'FETCH_NEXUS_CONTEXT') {
                            try {
                                if (actionData.queryType === 'LEDGER_TIMELINE') {
                                    console.log(`[WorkerService] ${persona} querying Nexus Activity Log (Pass 1)...`);
                                    let contextStr = `\n\n--- [NEXUS ACTIVITY LOG (LEDGER TIMELINE)] ---\n\n`;
                                    const lookbackDays = actionData.ledgerDays || 3;
                                    let startDate = new Date();
                                    startDate.setDate(startDate.getDate() - lookbackDays);
                                    let endDate = new Date();
                                    
                                    const ledgerEvents = await GraphUtility.getActivityLogEvents(accessToken, startDate, endDate);
                                    if (ledgerEvents && ledgerEvents.length > 0) {
                                        for (const ev of ledgerEvents) {
                                            contextStr += `- Log [${ev.start?.dateTime}]: ${ev.subject}\n`;
                                            if (ev.categories && ev.categories.length > 0) contextStr += `  Tags: ${ev.categories.join(', ')}\n`;
                                            if (ev.bodyPreview) contextStr += `  Artifact/Link: ${ev.bodyPreview.replace(/\n/g, ' ').substring(0, 150)}\n`;
                                        }
                                    } else {
                                        contextStr += `No recent activity logs found in the last ${lookbackDays} days.\n`;
                                    }
                                    aiOutput += `\n\n✅ **System Notice:** Activity Log Timeline retrieved.\n\n${contextStr}`;
                                } else if (actionData.queryType === 'TARGETED_FETCH') {
                                    console.log(`[WorkerService] ${persona} executing Targeted Fetch (Pass 2) for IDs: ${JSON.stringify(actionData.targetIds)}`);
                                    let contextStr = `\n\n--- [TARGETED RAW ARTIFACTS] ---\n\n`;
                                    const targetIds = actionData.targetIds || [];
                                    
                                    if (targetIds.length > 0) {
                                        for (const rawId of targetIds) {
                                            try {
                                                let targetItem = null;
                                                let isTask = false;
                                                
                                                if (rawId.includes('::')) {
                                                    isTask = true;
                                                    const parts = rawId.split('::');
                                                    if (parts.length === 2 && parts[0] && parts[1]) {
                                                        const taskData = await GraphUtility.getTask(accessToken, parts[0].trim(), parts[1].trim());
                                                        targetItem = taskData;
                                                    }
                                                } else {
                                                    targetItem = await GraphUtility.getMessageByInternetId(accessToken, rawId).catch(() => null);
                                                    if (!targetItem) targetItem = await GraphUtility.getMessage(accessToken, rawId).catch(() => null);
                                                }
                                                
                                                if (targetItem) {
                                                    const title = isTask ? targetItem.title : targetItem.subject;
                                                    const body = targetItem.body?.content || '';
                                                    contextStr += `\n[Artifact ID: ${rawId}] - ${title}\n`;
                                                    contextStr += `Content:\n${body.replace(/<[^>]+>/g, '').trim()}\n`;
                                                } else {
                                                    contextStr += `\n[Artifact ID: ${rawId}] - Not Found or Access Denied.\n`;
                                                }
                                            } catch (fetchErr) {
                                                console.error(`Failed to fetch targeted artifact ${rawId}`, fetchErr);
                                            }
                                        }
                                    } else {
                                        contextStr += `No target IDs provided.\n`;
                                    }
                                    aiOutput += `\n\n✅ **System Notice:** Targeted raw artifacts retrieved.\n\n${contextStr}`;
                                } else {
                                    aiOutput += `\n\n❌ **System Notice:** FETCH_NEXUS_CONTEXT requires 'queryType' to be 'LEDGER_TIMELINE' or 'TARGETED_FETCH'.`;
                                }
                                isComplete = false; // requires another pass
                            } catch (err) {
                                console.error(`[WorkerService] Error fetching Nexus context:`, err);
                                aiOutput += `\n\n❌ **System Notice (Nexus Context Error):** Failed to fetch contextual items - ${err.message}`;
                            }
                        }
                        else if (actionData.action === 'DATA_SCIENCE_VISUALIZATION') {
                            console.log(`[WorkerService] ${persona} generating Data Science Visualization...`);
                            
                            let htmlTable = `<br><b>📊 ${actionData.visualization.title || 'Data Dashboard'}</b><br><table border="1" cellpadding="5" cellspacing="0" style="border-collapse: collapse; width: 100%; font-family: sans-serif; text-align: left;">`;
                            htmlTable += `<tr style="background-color: #f3f2f1;"><th>${actionData.visualization.xAxisKey || 'Category'}</th><th>${actionData.visualization.dataKey || 'Value'}</th></tr>`;
                            
                            if (actionData.visualization.data && Array.isArray(actionData.visualization.data)) {
                                actionData.visualization.data.forEach(row => {
                                    const xVal = row[actionData.visualization.xAxisKey] || '';
                                    const yVal = row[actionData.visualization.dataKey] || 0;
                                    htmlTable += `<tr><td>${xVal}</td><td>${yVal}</td></tr>`;
                                });
                            }
                            htmlTable += `</table><br><i>💡 Note: To view the interactive chart, please open the Nexus MSA Control Plane Add-in on this email.</i><br><br>`;
                            
                            aiOutput += `\n\n✅ **System Notice (Visualization Generated):**\n\n${htmlTable}\n\n\`\`\`json\n===NEXUS_VIZ_START===\n${JSON.stringify({ action: 'DATA_SCIENCE_VISUALIZATION', visualization: actionData.visualization }, null, 2)}\n===NEXUS_VIZ_END===\n\`\`\`\n`;
                        }
                        else if (actionData.action === 'UPDATE_TASK_STATUS') {
                            console.log(`[WorkerService] ${persona} updating task ${actionData.taskId} to status ${actionData.status}`);
                            try {
                                if (actionData.taskId) {
                                    let listIdToUse = this.defaultTaskListId;
                                    let originalTaskId = actionData.taskId.trim();
                                    
                                    // Remove quotes or asterisks, but DO NOT strip spaces yet so we can catch titles
                                    let cleanTaskId = originalTaskId.replace(/[`*"']/g, '').trim();
                                    
                                    if (cleanTaskId.includes('::')) {
                                        const parts = cleanTaskId.split('::');
                                        listIdToUse = parts[0].trim();
                                        cleanTaskId = parts[1].trim();
                                    }

                                    // Validation: Graph IDs are Base64 and typically very long (e.g. 50+ chars). They don't contain spaces.
                                    if (cleanTaskId.length < 50 || cleanTaskId.includes(' ')) {
                                        aiOutput += `\n\n❌ **System Notice:** Task ID \`${originalTaskId}\` is invalid (must be an alphanumeric ID, not a title). Update failed. Provide the exact Graph ID.`;
                                    } else {
                                        let taskIdToUse = cleanTaskId.replace(/\s/g, ''); // just in case
                                        await GraphUtility.updateTask(accessToken, listIdToUse, taskIdToUse, {
                                            status: actionData.status
                                        }, actionData.breadcrumb || { executionId: "auto-" + Date.now(), lastModifier: persona });
                                        aiOutput += `\n\n✅ **System Notice:** Task \`${taskIdToUse}\` (List: ${listIdToUse}) status updated to \`${actionData.status}\`.`;
                                    }
                                } else {
                                    aiOutput += `\n\n❌ **System Notice:** Task ID missing for status update.`;
                                }
                            } catch (err) {
                                console.error(`[WorkerService] Error updating task status:`, err);
                                if (err.message && (err.message.includes('401') || err.message.includes('InvalidAuthenticationToken') || err.message.includes('IDX14100') || err.message.includes('OBO_INCOMPATIBLE_MSA_TOKEN'))) throw err;
                                aiOutput += `\n\n❌ **System Notice:** Failed to update task ${actionData.taskId} - ${err.message}`;
                            }
                        }
                        else if (actionData.action === 'REQUEST_FEEDBACK') {
                            console.log(`[WorkerService] ${persona} requesting stakeholder feedback: ${actionData.subject}`);
                            
                            const feedbackHeader = `
<div style="background-color: #f3f2f1; padding: 10px; border-left: 4px solid #0078d4; margin-bottom: 16px;">
    <strong>Context:</strong> Feedback Requested on "${title}"<br>
    <strong>Persona:</strong> ${persona}<br>
    <strong>Stakeholder Notice:</strong> ${actionData.message}
</div>
<hr style="border: 0; border-top: 1px solid #edebe9; margin: 16px 0;" />
`;

                            for (const recipient of actionData.recipients || []) {
                                try {
                                    await GraphUtility.sendMail(
                                        accessToken, 
                                        recipient, 
                                        actionData.subject, 
                                        feedbackHeader + aiOutput
                                    );
                                } catch (err) {
                                    console.error(`[WorkerService] Failed to send feedback request to ${recipient}`, err);
                                    if (err.message && (err.message.includes('401') || err.message.includes('InvalidAuthenticationToken') || err.message.includes('IDX14100') || err.message.includes('OBO_INCOMPATIBLE_MSA_TOKEN'))) throw err;
                                }
                            }
                            
                            aiOutput += `\n\n✅ **System Notice:** Feedback request sent to ${actionData.recipients?.join(', ')}. Context: "${title}".`;
                        }
                        else if (actionData.action === 'CREATE_ATOMIC_TASKS' && Array.isArray(actionData.tasks) && this.defaultTaskListId) {
                            console.log(`[WorkerService] ${persona} promoting ${actionData.tasks.length} atomic tasks to ToDo list`);
                            
                            try {
                                const { SetupService } = await import('./setupService.js');
                                for (const t of actionData.tasks) {
                                    // Ensure categories are registered in Master Category List or else they will be orphaned in Classic Outlook
                                    for (const cat of (t.categories || [])) {
                                        await SetupService.ensureCategory(accessToken, cat);
                                    }

                                    let safeImportance = 'normal';

                                    const createdTask = await GraphUtility.createTask(
                                        accessToken,
                                        this.defaultTaskListId,
                                        t.title,
                                        t.body ? marked.parse(t.body) : '',
                                        t.categories || [],
                                        'html',
                                        t.customProperties || {},
                                        safeImportance,
                                        t.breadcrumb || { executionId: "auto-" + Date.now(), lastModifier: persona }
                                    );
                                    
                                    if (createdTask && createdTask.id) {
                                        dependencyIds.push(`task_${createdTask.id}`);
                                        if (item.webLink) {
                                            try {
                                                await GraphUtility.addLinkedResource(
                                                    accessToken,
                                                    this.defaultTaskListId,
                                                    createdTask.id,
                                                    'Outlook',
                                                    'Source Material',
                                                    item.id,
                                                    item.webLink
                                                );
                                            } catch (lrErr) {
                                                console.error(`[WorkerService] Failed to attach linked resource to task:`, lrErr);
                                            }
                                        }
                                    }
                                }
                            } catch (err) {
                                console.error(`[WorkerService] Failed to create atomic tasks:`, err);
                                if (err.message && (err.message.includes('401') || err.message.includes('InvalidAuthenticationToken') || err.message.includes('IDX14100') || err.message.includes('OBO_INCOMPATIBLE_MSA_TOKEN'))) throw err;
                            }
                            
                            aiOutput += `\n\n✅ **System Notice:** Successfully promoted ${actionData.tasks.length} tasks to ToDo list for scheduling and execution.`;
                        }
                        else if (actionData.action === 'COMPLETE') {
                            console.log(`[WorkerService] ${persona} marked task as COMPLETE`);
                            isComplete = true;
                            aiOutput += `\n\n✅ **System Notice:** Analysis complete. Item will be moved to the Completed folder.`;
                        }
                        else if (actionData.action === 'INGEST_RAG') {
                            console.log(`[WorkerService] ${persona} requesting RAG ingestion`);
                            const payloadText = actionData.content || 'No content provided';
                            const payloadSubject = actionData.subject || 'Knowledge Retained';
                            
                            try {
                                const embedResponse = await executeAiRequest({ 
                                    type: 'EMBEDDING', 
                                    payload: { lowLatency: payloadText } 
                                });
                                
                                if (embedResponse.status === 'SUCCESS' && embedResponse.result) {
                                    const vectorId = `ingest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
                                    db.upsertVector(vectorId, payloadText, embedResponse.result, {
                                        source: 'NEXUS_PERSONA',
                                        persona: persona,
                                        subject: payloadSubject,
                                        date: new Date().toISOString()
                                    });
                                    aiOutput += `\n\n✅ **System Notice:** Knowledge successfully ingested into the vector database. Subject: "${payloadSubject}".`;
                                    isComplete = true; // Lock released, ready to move
                                } else {
                                    aiOutput += `\n\n⏳ **System Notice:** RAG Ingestion queued or delayed. Item placed in Pending lock.`;
                                    isComplete = false;
                                    isPendingRag = true;
                                }
                            } catch (e) {
                                console.error(`[WorkerService] Error during INGEST_RAG:`, e);
                                aiOutput += `\n\n⚠️ **System Warning:** Failed to ingest knowledge. Error: ${e.message}`;
                                isComplete = false;
                                isPendingRag = true;
                            }
                        }
                        }
                    } catch (err) {
                        console.error("[WorkerService] Failed to parse and execute action:", err.message);
                        aiOutput += `\n\n⚠️ **System Warning:** Failed to execute AI action. Block could not be parsed or executed correctly.`;
                    }
                }
            } else {
                console.log(`[WorkerService] No explicit JSON action found from ${persona}. Defaulting to COMPLETE.`);
                isComplete = true;
            }
            
            // Inject Item ID and timestamp into payload
            aiOutput = aiOutput.replace(/{{ITEM_ID}}/g, `${item.id}_rev${Date.now()}`);
            
            // 2. Graph Write-Back
            const formattedOutput = marked.parse(aiOutput);
            
            // Dynamic theme based on state
            let stateLabel = 'Analysis Saved - Pending Next Action';
            let stateColor = '#0078d4'; // Default blue
            let bgColor = '#f3f2f1';

            if (isComplete) {
                stateLabel = 'Completed';
                stateColor = '#0078d4'; // Blue
                bgColor = '#dff6dd';
            } else if (matches.some(m => m[1].includes('NOTIFY_HUMAN'))) {
                stateLabel = 'Blocked - Waiting on Human';
                stateColor = '#da3b01'; // Red
                bgColor = '#fde7e9';
            } else if (matches.some(m => m[1].includes('REQUEST_FEEDBACK'))) {
                stateLabel = 'Awaiting Participant Feedback';
                stateColor = '#0078d4'; // Blue
                bgColor = '#f3f2f1';
            } else if (matches.some(m => m[1].includes('DELEGATE_TASK'))) {
                stateLabel = 'Delegated - Awaiting Sub-persona';
                stateColor = '#d18721'; // Orange
                bgColor = '#fcebd7';
            }

            const statusBlock = `
                <p><strong>Nexus AI Log (${persona}) &mdash; ${stateLabel}</strong></p>
                <div style="border-left: 4px solid ${stateColor}; padding-left: 12px; margin-bottom: 20px; color: #323130;">
                    ${formattedOutput}
                </div>
                <hr style="border: 0; border-top: 1px solid #edebe9; margin-bottom: 20px;" />
            `;
            
            const currentBodyHtml = type === 'task' ? (item.body?.content || '') : (item.body?.content || '');
            const newBody = `${statusBlock}${currentBodyHtml}`;
            const newSubject = title;

            if (type === 'task') {
                // We don't add status categories here.
                let updatedCategories = item.categories ? item.categories.filter(c => c !== 'Pinned') : [];
                
                const needsAction = matches.some(m => m[1].includes('NOTIFY_HUMAN') || m[1].includes('REQUEST_FEEDBACK'));
                let importance = 'normal';
                
                // For tasks, Microsoft Graph To-Do doesn't strictly support singleValueExtendedProperties on tasks the same way mail does,
                // but we can just use categories for pinning and FaaQ lookup can be done using title if needed, 
                // or we can try to append Dependency IDs to the task body as a fallback. 
                // However, we will assume DELEGATE_TASK from a Todo Task puts the delegation IDs locally if we want...
                // Actually FaaQ primarily applies to emails in Persona folders. Tasks are simpler.
                
                let finalBody = newBody;
                if (newBody.length > 15000) {
                    console.log(`[WorkerService] Task body too large (${newBody.length} chars). Attaching to task in multiple parts...`);
                    try {
                        const chunkSize = 15000;
                        for (let i = 0; i < newBody.length; i += chunkSize) {
                            await GraphUtility.addTaskAttachment(
                                accessToken,
                                listToUseForItem,
                                item.id,
                                `Analysis_Part_${(i/chunkSize) + 1}.html`,
                                'text/html',
                                newBody.substring(i, i + chunkSize)
                            );
                        }
                        finalBody = `<div style="background-color: #fff4ce; padding: 10px;"><b>Notice:</b> The requested report/document for this task was too large to fit in this task's description box. It has been attached to this task in multiple parts.</div><br/>` + currentBodyHtml;
                    } catch (e) {
                         console.error("[WorkerService] Failed to add large report attachments", e);
                         if (e.message && (e.message.includes('401') || e.message.includes('InvalidAuthenticationToken') || e.message.includes('IDX14100') || e.message.includes('OBO_INCOMPATIBLE_MSA_TOKEN'))) throw e;
                         finalBody = newBody.substring(0, 15000) + "... [TRUNCATED - EXCEEDS TASK SIZE LIMIT]";
                    }
                }

                await GraphUtility.updateTask(accessToken, listToUseForItem, item.id, {
                    title: newSubject,
                    body: {
                        contentType: 'html',
                        content: finalBody + (dependencyIds.length > 0 ? `<div style="display:none;" id="nexus-deps">${dependencyIds.join(',')}</div>` : '')
                    },
                    categories: updatedCategories,
                    ...(isComplete ? { status: 'completed' } : {})
                });

                // --- NATIVE TASK STATUS REPORT (Push Notification) ---
                if (isComplete || needsAction) {
                    try {
                        const userProfile = await GraphUtility.getUserProfile(accessToken);
                        const userEmail = userProfile.mail || userProfile.userPrincipalName;

                        let attachmentArray = [];
                        if (newBody.length > 15000) {
                            const chunkSize = 15000;
                            for (let i = 0; i < newBody.length; i += chunkSize) {
                                attachmentArray.push({
                                    name: `Analysis_Part_${(i / chunkSize) + 1}.html`,
                                    contentType: 'text/html',
                                    content: newBody.substring(i, i + chunkSize)
                                });
                            }
                        }

                        let statusReportHtml = `
                        <div style="font-family: Calibri, Arial, sans-serif; font-size: 11pt; color: #000000;">
                            <div>-----Original Task-----</div>
                            <div><b>Subject:</b> ${newSubject}</div>
                            <div><b>Priority:</b> Normal</div>
                            <br/>
                            <div><b>Status:</b> ${isComplete ? 'Completed' : 'In Progress'}</div>
                            <div><b>% Complete:</b> ${isComplete ? '100%' : '50%'}</div>
                            <br/>
                            <div><b>Worker:</b> Nexus AI (${forcedPersona || persona || 'Agent'})</div>
                            <div style="border-top: 1px solid #ccc; margin-top: 10px; padding-top: 10px;">
                                <b>Analysis / Output:</b><br/>
                                <br/>
                                ${newBody.length > 15000 ? '<p><i>The analysis report was too large and has been attached to this email.</i></p>' : finalBody}
                            </div>
                        </div>`;
                        
                        await GraphUtility.sendMail(
                            accessToken,
                            userEmail,
                            `Task Status Report: ${newSubject}`,
                            statusReportHtml,
                            attachmentArray
                        );
                        console.log(`[WorkerService] Sent Task Status Report via email for task ${item.id}`);
                    } catch (reportErr) {
                        console.error("[WorkerService] Failed to send Task Status Report via email", reportErr);
                        if (reportErr.message && (reportErr.message.includes('401') || reportErr.message.includes('InvalidAuthenticationToken') || reportErr.message.includes('IDX14100') || reportErr.message.includes('OBO_INCOMPATIBLE_MSA_TOKEN'))) throw reportErr;
                    }
                }

                console.log(`[WorkerService] Updated task ${item.id} with AI results. Pinned: ${needsAction}`);
            } else {
                const needsHuman = matches.some(m => m[1].includes('NOTIFY_HUMAN') || m[1].includes('REQUEST_FEEDBACK'));
                const needsAction = needsHuman || (dependencyIds && dependencyIds.length > 0);
                
                let updatedCategories = item.categories ? item.categories.filter(c => c !== 'Pinned') : [];
                if (needsAction && !updatedCategories.includes('Needs Attention')) {
                    updatedCategories.push('Needs Attention');
                }
                
                if (item['@odata.type'] === '#microsoft.graph.eventMessageRequest') {
                    console.log(`[WorkerService] Email ${item.id} is a Meeting Request. Responding to reserve time/quota...`);
                    try {
                        let acceptComment = "I have accepted this meeting as a proposal to reserve my time and quota-space. ";
                        if (isComplete) {
                            acceptComment += "I have already completed my preliminary analysis. See my notes/attachments on the event.";
                        } else {
                            acceptComment += "I will process the deliverables prior to or during the collaboration session.";
                        }
                        await GraphUtility.acceptMeetingRequest(accessToken, item.id, acceptComment);
                        
                        try {
                            const refreshed = await GraphUtility.getMessage(accessToken, item.id);
                            item.id = refreshed.id;
                        } catch(er) {}
                        
                        // Still proceed to attach the analysis to the event message
                        await GraphUtility.addHtmlItemAttachment(accessToken, item.id, `[${persona}] ${stateLabel} - ${new Date().toISOString().replace(/[:.]/g, '-')}`, statusBlock);
                        
                        try {
                            const refreshed2 = await GraphUtility.getMessage(accessToken, item.id);
                            item.id = refreshed2.id;
                        } catch(er) {}
                        
                        const updateRes = await GraphUtility.updateMessage(accessToken, item.id, { categories: updatedCategories });
                        if (updateRes && updateRes.id) item.id = updateRes.id;
                    } catch (e) {
                        console.error(`[WorkerService] Failed to accept meeting request ${item.id}: ${e.message}`);
                        if (e.message && (e.message.includes('401') || e.message.includes('InvalidAuthenticationToken') || e.message.includes('IDX14100') || e.message.includes('OBO_INCOMPATIBLE_MSA_TOKEN'))) throw e;
                    }
                } else if (item.isDraft === false) {
                    // Body and subject are read-only for sent/received emails in MS Graph.
                    
                    let currentId = item.id;
                    // Attempt to resolve 404 proactively or on failure if item was moved
                    try {
                        const testItem = await GraphUtility.getMessage(accessToken, currentId);
                        currentId = testItem.id;
                    } catch (testErr) {
                        if (testErr.message.includes('404') && item.internetMessageId) {
                            console.log(`[WorkerService] Item ${currentId} not found, attempting resolution via internetMessageId...`);
                            try {
                                const resolvedItem = await GraphUtility.getMessageByInternetId(accessToken, item.internetMessageId);
                                currentId = resolvedItem.id;
                                item.id = currentId; // Update globally for downstream
                            } catch (resolveErr) {
                                console.warn(`[WorkerService] Could not resolve item via internetMessageId either: ${resolveErr.message}`);
                            }
                        }
                    }

                    if (isComplete || needsAction || matches.some(m => m[1].includes('DELEGATE_TASK'))) {
                        // Forward/Reply method to make it mutable in a conversational thread
                        console.log(`[WorkerService] Email ${currentId} is not a draft and requires interaction/closure. Creating draft reply.`);
                        try {
                            await GraphUtility.createDraftReply(accessToken, currentId, statusBlock);
                        } catch (e) {
                            console.warn(`[WorkerService] createDraftReply failed, falling back to attachment. Error: ${e.message}`);
                            if (e.message && (e.message.includes('401') || e.message.includes('InvalidAuthenticationToken') || e.message.includes('IDX14100') || e.message.includes('OBO_INCOMPATIBLE_MSA_TOKEN'))) throw e;
                            await GraphUtility.addHtmlItemAttachment(accessToken, currentId, `[${persona}] ${stateLabel} - ${new Date().toISOString().replace(/[:.]/g, '-')}`, statusBlock);
                        }
                    } else {
                        // Attachment method for ongoing analysis reports
                        console.log(`[WorkerService] Email ${currentId} is an ongoing immutable item. Attaching Post item.`);
                        await GraphUtility.addHtmlItemAttachment(accessToken, currentId, `[${persona}] ${stateLabel} - ${new Date().toISOString().replace(/[:.]/g, '-')}`, statusBlock);
                    }
                    
                    // Refetch message to get the latest change key/version before patching categories or flags
                    try {
                        const refreshedItem = await GraphUtility.getMessage(accessToken, currentId);
                        item.id = refreshedItem.id; // updated with new ETag/ChangeKey
                    } catch (e) {
                        console.warn(`[WorkerService] Failed to refetch original message after attachment/reply: ${e.message}`);
                        if (e.message && (e.message.includes('401') || e.message.includes('InvalidAuthenticationToken') || e.message.includes('IDX14100') || e.message.includes('OBO_INCOMPATIBLE_MSA_TOKEN'))) throw e;
                    }
                    
                    if (needsAction || isComplete) {
                        console.log(`[WorkerService] Email ${item.id} needs action or is complete, flagging it.`);
                        
                        try {
                            const extendedProps = [];
                            if (dependencyIds && dependencyIds.length > 0) {
                                extendedProps.push({
                                    id: "String {00020329-0000-0000-C000-000000000046} Name NexusDependencyIds",
                                    value: dependencyIds.join(',')
                                });
                            }
                            if (this.folderIds[persona]) {
                                extendedProps.push({
                                    id: "String {00020329-0000-0000-C000-000000000046} Name NexusOriginalFolderId",
                                    value: this.folderIds[persona]
                                });
                            }
                            
                            // If isComplete and no action Data is provided, default to a timeframe to ensure it gets scheduled.
                            let defaultTimeframe = isComplete ? 'this_week' : 'no_date';
                            let timeframe = notifyHumanAction ? (notifyHumanAction.timeframe || defaultTimeframe).toLowerCase() : defaultTimeframe;
                            let setReminder = notifyHumanAction ? !!notifyHumanAction.setReminder : false;
                            
                            let actuallyComplete = isComplete && (!dependencyIds || dependencyIds.length === 0);
                            let flagObj = { flagStatus: actuallyComplete ? "complete" : "flagged" };
                            
                            if (dependencyIds && dependencyIds.length > 0) {
                                if (!updatedCategories.includes('In Progress')) {
                                    updatedCategories.push('In Progress');
                                }
                            } else if (actuallyComplete) {
                                // Just rely on flagObj
                            }
                            
                            const now = new Date();
                            
                            if (timeframe !== 'no_date' && !actuallyComplete) {
                                let dueDateTimeObj = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
                                let startDateTimeObj = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
                                
                                if (timeframe === 'tomorrow') {
                                    dueDateTimeObj.setDate(now.getDate() + 1);
                                    startDateTimeObj.setDate(now.getDate() + 1);
                                } else if (timeframe === 'this_week') {
                                    const day = now.getDay();
                                    const diff = day <= 5 ? 5 - day : 6;
                                    dueDateTimeObj.setDate(now.getDate() + diff);
                                } else if (timeframe === 'next_week') {
                                    const day = now.getDay();
                                    dueDateTimeObj.setDate(now.getDate() + (7 - day) + 5);
                                    startDateTimeObj.setDate(now.getDate() + (7 - day) + 1);
                                }
                                
                                flagObj.dueDateTime = { dateTime: dueDateTimeObj.toISOString(), timeZone: "UTC" };
                                flagObj.startDateTime = { dateTime: startDateTimeObj.toISOString(), timeZone: "UTC" };
                            }

                            const updatePayload = {
                                isRead: true,
                                categories: updatedCategories,
                                flag: flagObj,
                                singleValueExtendedProperties: extendedProps.length > 0 ? extendedProps : undefined
                            };
                            
                            const resItem = await GraphUtility.updateMessage(accessToken, item.id, updatePayload);
                            if (resItem && resItem.id) item.id = resItem.id;
                        } catch (pinErr) {
                            console.warn(`[WorkerService] Failed to flag message: ${pinErr.message}`);
                            if (pinErr.message && (pinErr.message.includes('401') || pinErr.message.includes('InvalidAuthenticationToken') || pinErr.message.includes('IDX14100') || pinErr.message.includes('OBO_INCOMPATIBLE_MSA_TOKEN'))) throw pinErr;
                        }
                    } else {
                        const safePayload = {
                            isRead: true,
                            categories: updatedCategories,
                            flag: { flagStatus: "notFlagged" }
                        };
                        try {
                            const resItem = await GraphUtility.updateMessage(accessToken, item.id, safePayload);
                            if (resItem && resItem.id) item.id = resItem.id;
                        } catch (err) {
                            console.error(`[WorkerService] Failed to unpin/update message: ${err.message}`);
                            if (err.message && (err.message.includes('401') || err.message.includes('InvalidAuthenticationToken') || err.message.includes('IDX14100') || err.message.includes('OBO_INCOMPATIBLE_MSA_TOKEN'))) throw err;
                        }
                    }
                } else {
                    // It is a draft, we can update subject and body
                    let payload = {
                        subject: newSubject,
                        body: {
                            contentType: 'html',
                            content: newBody
                        },
                        categories: updatedCategories
                    };
                    
                    if (needsAction || isComplete) {
                        console.log(`[WorkerService] Draft Email ${item.id} needs action or is complete. Flagging it for review.`);
                        
                        payload.categories = updatedCategories;
                        
                        let defaultTimeframe = isComplete ? 'this_week' : 'no_date';
                        let timeframe = notifyHumanAction ? (notifyHumanAction.timeframe || defaultTimeframe).toLowerCase() : defaultTimeframe;
                        let setReminder = notifyHumanAction ? !!notifyHumanAction.setReminder : false;
                        
                        let actuallyComplete = isComplete && (!dependencyIds || dependencyIds.length === 0);
                        let flagObj = { flagStatus: actuallyComplete ? "complete" : "flagged" };
                        
                        let extendedProps = [];
                        if (dependencyIds && dependencyIds.length > 0) {
                            if (!updatedCategories.includes('In Progress')) {
                                updatedCategories.push('In Progress');
                            }
                        } else if (actuallyComplete) {
                            // strictly rely on flagStatus
                        }
                        
                        const now = new Date();
                        
                        if (timeframe !== 'no_date' && !actuallyComplete) {
                            let dueDateTimeObj = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
                            let startDateTimeObj = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
                            
                            if (timeframe === 'tomorrow') {
                                dueDateTimeObj.setDate(now.getDate() + 1);
                                startDateTimeObj.setDate(now.getDate() + 1);
                            } else if (timeframe === 'this_week') {
                                const day = now.getDay();
                                const diff = day <= 5 ? 5 - day : 6;
                                dueDateTimeObj.setDate(now.getDate() + diff);
                            } else if (timeframe === 'next_week') {
                                const day = now.getDay();
                                dueDateTimeObj.setDate(now.getDate() + (7 - day) + 5);
                                startDateTimeObj.setDate(now.getDate() + (7 - day) + 1);
                            }
                            
                            flagObj.dueDateTime = { dateTime: dueDateTimeObj.toISOString(), timeZone: "UTC" };
                            flagObj.startDateTime = { dateTime: startDateTimeObj.toISOString(), timeZone: "UTC" };
                        }

                        payload.flag = flagObj;
                        
                        payload.singleValueExtendedProperties = payload.singleValueExtendedProperties || [];
                        if (extendedProps.length > 0) {
                            payload.singleValueExtendedProperties.push(...extendedProps);
                        }
                        if (dependencyIds && dependencyIds.length > 0) {
                            payload.singleValueExtendedProperties.push({
                                id: "String {00020329-0000-0000-C000-000000000046} Name NexusDependencyIds",
                                value: dependencyIds.join(',')
                            });
                        }
                        if (this.folderIds[persona]) {
                            payload.singleValueExtendedProperties.push({
                                id: "String {00020329-0000-0000-C000-000000000046} Name NexusOriginalFolderId",
                                value: this.folderIds[persona]
                            });
                        }
                    } else {
                        // Drafts unpin
                        payload.flag = { flagStatus: "notFlagged" };
                    }
                    const resItem = await GraphUtility.updateMessage(accessToken, item.id, payload);
                    if (resItem && resItem.id) item.id = resItem.id;
                }

                console.log(`[WorkerService] Updated original email ${item.id} with AI results. Action state evaluated.`);
                
                // 5. Native Capture Routing & Persona Movement
                let aiResult = {};
                for (const match of matches) {
                    try {
                        let safeStr = match[1].replace(/={1,10}NEXUS_VIZ_START={1,10}/g, '')
                                              .replace(/={1,10}NEXUS_VIZ_END={1,10}/g, '')
                                              .trim();
                        const parsed = JSON.parse(safeStr);
                        if (parsed && typeof parsed === 'object') {
                            if (Array.isArray(parsed)) {
                                for (const item of parsed) {
                                    if (item && typeof item === 'object') Object.assign(aiResult, item);
                                }
                            } else {
                                Object.assign(aiResult, parsed);
                            }
                        }
                    } catch (e) {
                        // Keep trying other matches if one fails
                        console.warn("[WorkerService] Partial parse failure for routing block:", e.message);
                    }
                }
                const shouldSchedule = aiResult.shouldSchedule === true || metadata.forceSync === 'true';

                if (delegateToPersona && targetDelegatedFolderId) {
                    if (type === 'email') {
                        console.log(`[WorkerService] Moving delegated email ${item.id} to ${delegateToPersona} folder`);
                        await GraphUtility.moveMessage(accessToken, item.id, targetDelegatedFolderId);
                    } else if (type === 'task') {
                        console.log(`[WorkerService] Creating living document for delegated task in ${delegateToPersona} folder`);
                        await GraphUtility.createLivingDocument(
                            accessToken,
                            targetDelegatedFolderId,
                            `[Delegated from ${persona}] ${title}`,
                            `<b>Delegated Task Target</b><br><br>${aiOutput}`
                        );
                    }
                } else if (type === 'email') {
                    if (isFromJASPipeline || shouldSchedule) {
                        const targetFolderId = shouldSchedule ? this.jasScheduledFolderId : this.jasPipelineFolderId;
                        if (targetFolderId && item.parentFolderId !== targetFolderId) {
                            console.log(`[WorkerService] Native Capture: Moving email ${item.id} to ${shouldSchedule ? '_JAS_Scheduled' : '_JAS_Pipeline'}`);
                            await GraphUtility.moveMessage(accessToken, item.id, targetFolderId);
                        } else {
                            console.log(`[WorkerService] Native Capture: Email ${item.id} already in target folder or target missing.`);
                        }
                    } else if (needsAction || isComplete) {
                        try {
                            console.log(`[WorkerService] Moving ${isComplete ? 'completed' : 'actionable'} email ${item.id} to Inbox for user attention`);
                            await GraphUtility.moveMessage(accessToken, item.id, 'inbox');
                        } catch (folderErr) {
                            console.error(`[WorkerService] Failed to move email to Inbox:`, folderErr.message);
                            if (folderErr.message && (folderErr.message.includes('401') || folderErr.message.includes('InvalidAuthenticationToken') || folderErr.message.includes('IDX14100') || folderErr.message.includes('OBO_INCOMPATIBLE_MSA_TOKEN'))) throw folderErr;
                        }
                    }
                }
            }

            // 4. Create ADO Work Item (Already decoupled above)
            try {
                let aiResult = {};
                for (const match of matches) {
                    try {
                        let safeStr = match[1].replace(/={1,10}NEXUS_VIZ_START={1,10}/g, '')
                                              .replace(/={1,10}NEXUS_VIZ_END={1,10}/g, '')
                                              .trim();
                        const parsed = JSON.parse(safeStr);
                        if (parsed && typeof parsed === 'object') {
                            if (Array.isArray(parsed)) {
                                for (const item of parsed) {
                                    if (item && typeof item === 'object') Object.assign(aiResult, item);
                                }
                            } else {
                                Object.assign(aiResult, parsed);
                            }
                        }
                    } catch (e) {
                        // Keep trying other matches if one fails
                        console.warn("[WorkerService] Partial parse failure for routing block:", e.message);
                    }
                }
                const shouldSchedule = aiResult.shouldSchedule === true || metadata.forceSync === 'true';

                if (this.adoService.orgUrl && this.adoService.pat && shouldSchedule) {
                    const adoTitle = `[${persona}] ${title}`;
                    const internetMessageId = item.internetMessageId || item.id;
                    const description = `Generated by Nexus AI (${persona}) from ${type}:\n\n${aiOutput}\n\nNEXUS_LINK: ${internetMessageId}`;
                    await this.adoService.createWorkItem('Task', adoTitle, description);
                    console.log(`[WorkerService] Created ADO Work Item for ${type} ${item.id}`);
                    logActivity('SYNC', `ADO Sync complete: ${adoTitle}`);
                } else {
                    console.log(`[WorkerService] ADO Sync skipped for ${type} ${item.id} (shouldSchedule: ${shouldSchedule})`);
                }
            } catch (adoErr) {
                console.error(`[WorkerService] Failed to create ADO Work Item:`, adoErr);
            }

            logActivity('INGEST', `Assimilated ${type}: "${title}"`);

        } catch (e) {
            console.error(`[WorkerService] AI Processing failed for ${type} ${item.id}:`, e);
            
            if (e.message && (e.message.includes('401') || e.message.includes('InvalidAuthenticationToken') || e.message.includes('IDX14100') || e.message.includes('OBO_INCOMPATIBLE_MSA_TOKEN'))) {
                throw e; // Important: do not swallow Auth tokens, escalate upward to halt loop
            }

            // If it's a persistent error, we should unpin it to prevent infinite loops
            // But for now, just log it. If it's a "Missing permissions" error, unpinning is wise.
            if (e.message.includes('403')) {
                console.warn(`[WorkerService] Auth failure on write-back. Attempting to unpin to prevent loop.`);
                try {
                    await GraphUtility.removeMessagePin(accessToken, item.id);
                } catch (unpinErr) {
                    console.error(`[WorkerService] Could not even unpin:`, unpinErr.message);
                }
            }
        }
    }
}

export default new WorkerService();
