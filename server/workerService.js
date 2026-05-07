import fs from 'node:fs';
import path from 'node:path';
import 'pdf-parse/worker'; // MUST precede main import
import { PDFParse } from 'pdf-parse';
import mammoth from 'mammoth';
import { fileURLToPath } from 'url';
import { PERSONA_PROMPTS } from './prompts.js';
import { GraphUtility } from './graphUtility.js';
import { AdoService } from './adoService.js';
import { QueueClient } from '@azure/storage-queue';
import { SecurePipeline } from './securePipeline.js';
import { executeAiRequest } from './aiExecutor.js';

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
        this.personas = ['Analyst', 'Architect', 'Clerk', 'Strategist'];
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
            clearInterval(this.pollingInterval);
            this.pollingInterval = null;
            console.log("[WorkerService] Polling stopped.");
        }
    }

    async startPolling(bootstrapToken) {
        if (this.pollingInterval) clearInterval(this.pollingInterval);
        console.log("[WorkerService] Starting background polling for Azure Storage Queue messages...");
        
        this.activeBootstrapToken = bootstrapToken;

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
            throw e;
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
                     const tokenToUse = await GraphUtility.getGraphToken(this.activeBootstrapToken);
                     if (tokenToUse) {
                         await this.pollAllFolders(tokenToUse);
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
                        
                        try {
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
                        } catch (err) {
                            if (err.message === 'EXHAUSTED_DELEGATE') {
                                console.log(`[WorkerService] AI Quota Exhausted. Aborting processing and skipping deleteMessage to allow visibility timeout requeue.`);
                            } else {
                                throw err;
                            }
                        }
                    }
                }

                const timeSinceLastSync = Date.now() - lastPeriodicSync;
                
                if (loopCounter % 15 === 0) {
                     console.log(`[WorkerService] Health Check | isSandboxMode: ${this.isSandboxMode} | didSync: ${didSync} | timeSinceLastSync: ${timeSinceLastSync}ms | loopCounter: ${loopCounter}`);
                }

                if (!didSync && !this.isSandboxMode && timeSinceLastSync >= 60000) {
                    console.log(`[WorkerService] Entering periodic sync block... timeSinceLastSync=${timeSinceLastSync}`);
                    try {
                        const periodicToken = await GraphUtility.getGraphToken(bootstrapToken);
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

        // 2. Poll Persona Mail Folders
        for (const persona of this.personas) {
            let folderId = this.folderIds[persona];
            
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
                        const hasPinProp = msg.singleValueExtendedProperties && msg.singleValueExtendedProperties.some(prop => prop.id === 'SystemTime 0x0F02');
                        let isPinned = hasPinProp;

                        if (isPinned) {
                            const dependencyProp = msg.singleValueExtendedProperties && msg.singleValueExtendedProperties.find(prop => prop.id.includes('Name NexusDependencyIds'));
                            if (dependencyProp && dependencyProp.value) {
                                const depIds = dependencyProp.value.split(',');
                                let allResolved = true;
                                for (const depId of depIds) {
                                    try {
                                        const depMsg = await GraphUtility.getMessage(accessToken, depId);
                                        // Check if it is in Completed or Deleted Items folder
                                        if (depMsg.parentFolderId !== this.completedFolderId && depMsg.parentFolderId !== this.deletedItemsFolderId) {
                                            allResolved = false;
                                            break;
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
                                    console.log(`[WorkerService] All dependencies resolved for pinned item "${msg.subject}". Unpinning to resume processing.`);
                                    
                                    // Fallback to updateMessage if unpin delete fails
                                    try {
                                        await GraphUtility.removeMessagePin(accessToken, msg.id);
                                    } catch (pinErr) {
                                        const safePayload = {
                                            singleValueExtendedProperties: [
                                                { id: "SystemTime 0x0F02", value: null },
                                                { id: "String {00020329-0000-0000-C000-000000000046} Name NexusDependencyIds", value: null } // Clear dependencies
                                            ]
                                        };
                                        await GraphUtility.updateMessage(accessToken, msg.id, safePayload);
                                    }
                                    
                                    isPinned = false; // no longer pinned for the processing phase below
                                } else {
                                    console.log(`[WorkerService] Item "${msg.subject}" is still waiting on pending FaaQ dependencies. Skipping until resolved.`);
                                    continue;
                                }
                            } else {
                                // Pinned without explicit tracking dependencies
                                if (msg.categories && msg.categories.includes('Nexus: Delegated') && (!msg.categories.includes('Nexus: Reviewed'))) {
                                    console.log(`[WorkerService] Auto-unpinning mistakenly pinned un-reviewed delegated item "${msg.subject}".`);
                                    try { await GraphUtility.removeMessagePin(accessToken, msg.id); } catch(e){}
                                    isPinned = false; // allow to fall through to processItem
                                } else {
                                    // (maybe REQUEST_FEEDBACK or NOTIFY_HUMAN waiting on a reply)
                                    console.log(`[WorkerService] Item in ${persona} folder is pinned (awaiting generic action): "${msg.subject}". Skipping until human unpins it.`);
                                    continue;
                                }
                            }
                        }

                        // "If an item is in a persona folder, it needs to be processed. No exceptions."
                        console.log(`[WorkerService] Found item in ${persona} folder, processing: "${msg.subject}"`);
                        
                        await this.processItem(accessToken, msg, 'email', persona);
                    }
                }
            } catch (e) {
                console.error(`[WorkerService] Error polling ${persona} folder:`, e);
                if (e.message === 'EXHAUSTED_DELEGATE') throw e;
            }
        }

        // 3. Poll Quarantine Folder
        if (this.quarantineFolderId) {
            try {
                console.log(`[WorkerService] Polling Quarantine mail folder...`);
                const messages = await GraphUtility.getMessagesFromFolder(accessToken, this.quarantineFolderId);
                if (messages && messages.length > 0) {
                    for (const msg of messages) {
                         const hasPinProp = msg.singleValueExtendedProperties && msg.singleValueExtendedProperties.some(prop => prop.id === 'SystemTime 0x0F02');
                         const isPinned = hasPinProp;

                         // "Getting out of quarantine means pinning the item in the Quarantine (Q) folder."
                         if (isPinned) {
                              console.log(`[WorkerService] Found pinned item in Quarantine, sending to Clerk: "${msg.subject}"`);
                              await this.processItem(accessToken, msg, 'email', 'Clerk', true);
                         }
                    }
                }
            } catch (e) {
                console.error(`[WorkerService] Error polling Quarantine folder:`, e);
                if (e.message === 'EXHAUSTED_DELEGATE') throw e;
            }
        }
    }

    async processItem(accessToken, item, type, forcedPersona = null, isFromQuarantine = false) {
        const title = type === 'task' ? item.title : item.subject;
        console.log(`[WorkerService] Processing ${type}: ${title}`);
        
        try {
            // SECURITY CHECK for Emails and Tasks (Whitelist Verification)
            const content = type === 'task' ? (item.body?.content || '') : (item.body?.content || '');
            
            // Collect metadata for verification
            const metadata = {};
            if (item.categories) metadata.categories = item.categories;
            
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
            const isPinnedItem = hasPinProp;

            if (isFromQuarantine) {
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
                    } else if (this.completedFolderId) {
                        await GraphUtility.moveMessage(accessToken, item.id, this.completedFolderId);
                    }
                } else if (type === 'task') {
                    // Tasks don't have a quarantine folder, so they get marked completed
                    await GraphUtility.updateTask(accessToken, this.defaultTaskListId, item.id, {
                        status: 'completed'
                    });
                }
                return; // Stop processing
            }

            // 1. Determine Persona and Target Folder
            let persona = forcedPersona;
            let targetFolderName = '_Brain_Ingest';
            let extendedPropName = 'Nexus.Task.Summary';
            let categoryToApply = 'MSA: Project';

            if (type === 'task') {
                const categories = item.categories || [];
                const titleLower = title.toLowerCase();

                if (categories.includes('JAS Forensics') || titleLower.includes('forensic') || titleLower.includes('jas')) {
                    persona = 'JAS';
                    targetFolderName = 'JAS_Forensics';
                    extendedPropName = 'Nexus.JAS.Forensics';
                    categoryToApply = 'MSA: JAS';
                } else if (categories.includes('Project Analysis') || titleLower.includes('project')) {
                    persona = 'Analyst';
                    targetFolderName = '_Brain_Ingest';
                    extendedPropName = 'Nexus.Project.Analysis';
                    categoryToApply = 'MSA: Project';
                } else {
                    // Default fallback
                    persona = 'Analyst';
                    targetFolderName = '_Brain_Ingest';
                    extendedPropName = 'Nexus.Task.Summary';
                    categoryToApply = 'MSA: Task';
                }
            } else {
                // Email from persona folder
                targetFolderName = forcedPersona; // e.g. Analyst, Architect
                extendedPropName = `Nexus.${forcedPersona}.Analysis`;
                categoryToApply = 'Nexus: Review';
                // persona is already set from forcedPersona
            }

            const systemPrompt = PERSONA_PROMPTS[persona] || PERSONA_PROMPTS['Analyst'];
            let contentToProcess = type === 'task' ? (item.body?.content || '') : (item.body?.content || '');
            
            // SECURITY/FEATURE CHECK: Fetch and append attachments for full context
            if (item.hasAttachments && type !== 'task') {
                try {
                    const attRes = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${item.id}/attachments?$select=id,name,contentType,contentBytes`, {
                        headers: { 'Authorization': `Bearer ${accessToken}` }
                    });
                    if (attRes.ok) {
                        const attData = await attRes.json();
                        if (attData.value && attData.value.length > 0) {
                            contentToProcess += `\n\n--- [ATTACHMENTS INCLUDED FOR ANALYSIS] ---\n`;
                            for (const att of attData.value) {
                                // Skip internal state and previously generated metadata
                                if (att.name === 'nexus-metadata.json' || att.name.startsWith('Nexus Analysis')) continue;
                                
                                const buffer = Buffer.from(att.contentBytes || '', 'base64');
                                const ext = (path.extname(att.name) || '').toLowerCase();

                                if (ext === '.pdf') {
                                    try {
                                        const parser = new PDFParse({ data: buffer });
                                        const parsed = await parser.getText();
                                        const text = parsed.text;
                                        await parser.destroy();
                                        const truncText = text.length > 100000 ? text.substring(0, 100000) + '...[TRUNCATED]' : text;
                                        contentToProcess += `\n\n--- Attachment: ${att.name} (PDF Document) ---\n${truncText}`;
                                    } catch (err) {
                                        console.log(`[WorkerService] Failed to parse PDF ${att.name}:`, err.message);
                                        contentToProcess += `\n\n--- Attachment: ${att.name} (PDF Document) ---\n(Failed to parse PDF content)`;
                                    }
                                } else if (ext === '.docx') {
                                    try {
                                        const result = await mammoth.extractRawText({ buffer });
                                        const text = result.value;
                                        const truncText = text.length > 100000 ? text.substring(0, 100000) + '...[TRUNCATED]' : text;
                                        contentToProcess += `\n\n--- Attachment: ${att.name} (DOCX Document) ---\n${truncText}`;
                                    } catch (err) {
                                        console.log(`[WorkerService] Failed to parse DOCX ${att.name}:`, err.message);
                                        contentToProcess += `\n\n--- Attachment: ${att.name} (DOCX Document) ---\n(Failed to parse DOCX content)`;
                                    }
                                } else if (att.contentType === 'text/html' || att.contentType === 'text/plain' || att.contentType === 'application/json' || att.contentType === 'application/xml') {
                                    const text = buffer.toString('utf8');
                                    // Truncate to reasonable length to avoid quota blowing
                                    const truncText = text.length > 100000 ? text.substring(0, 100000) + '...[TRUNCATED]' : text;
                                    contentToProcess += `\n\n--- Attachment: ${att.name} (${att.contentType}) ---\n${truncText}`;
                                } else {
                                    contentToProcess += `\n\n--- Attachment: ${att.name} (${att.contentType}) ---\n(Binary/Complex file type. Name provided, but raw bytes omitted. Please infer content from context or email body if possible.)`;
                                }
                            }
                        }
                    }
                } catch (e) {
                    console.log(`[WorkerService] Failed to parse attachments for ${title}:`, e.message);
                }
            }
            
            const prompt = `${systemPrompt}\n\n${type === 'task' ? 'Task Subject' : 'Email Subject'}: ${title}\n\nContent:\n${contentToProcess}`;
            
            console.log(`[WorkerService] Dispatching AI Request for persona: ${persona}...`);
            
            const envelope = {
                id: `worker_process_${type}_${item.id}_${Date.now()}`,
                type: 'QUICK_ANALYSIS',
                payload: { highFidelity: prompt }
            };

            const response = await executeAiRequest(envelope);
            if (response.status === 'EXHAUSTED_DELEGATE') {
                throw new Error('EXHAUSTED_DELEGATE');
            }
            if (response.status !== 'SUCCESS') {
                throw new Error(`AI Execution Failed: ${response.reason}`);
            }

            if (response.result && response.result.instruction === 'DELEGATE_TO_CLIENT') {
                console.log(`[WorkerService] AI Quota Exhausted (DELEGATE_TO_CLIENT) for ${type}. Skipping Graph write-back.`);
                return;
            }

            let aiOutput = response.result.text;
            console.log(`[WorkerService] ${persona} output generated for ${type}.`);
            // We look for any JSON block. It could be an array or an object.
            const blockRegex = /```json\s*([\s\S]*?)\s*```/g;
            const matches = Array.from(aiOutput.matchAll(blockRegex));
            
            let isComplete = false;
            let dependencyIds = [];
            let delegateToPersona = null;
            let targetDelegatedFolderId = null;

            if (matches.length > 0) {
                // Extract the text without the raw JSON block for public viewing
                aiOutput = aiOutput.replace(blockRegex, '').trim();

                for (const match of matches) {
                    try {
                        const parsedData = JSON.parse(match[1]);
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
                            console.log(`[WorkerService] ${persona} requesting human intervention: ${actionData.subject}`);
                            
                            const userProfile = await GraphUtility.getUserProfile(accessToken);
                            const userEmail = userProfile.mail || userProfile.userPrincipalName;
                            
                            const notifyHeader = `
                                <div style="background-color: #fde7e9; padding: 10px; border-left: 4px solid #da3b01; margin-bottom: 16px;">
                                    <strong>Status:</strong> HUMAN INTERVENTION REQUIRED<br>
                                    <strong>Context:</strong> Regarding "${title}"<br>
                                    <strong>Persona:</strong> ${persona}<br>
                                    <strong>Action Required:</strong> Please address and reply or drop back into folder.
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
                                        feedbackHeader + contentToProcess // FIXED: bodyHtml was undefined
                                    );
                                } catch (err) {
                                    console.error(`[WorkerService] Failed to send feedback request to ${recipient}`, err);
                                }
                            }
                            
                            aiOutput += `\n\n✅ **System Notice:** Feedback request sent to ${actionData.recipients?.join(', ')}. Context: "${title}".`;
                        }
                        else if (actionData.action === 'CREATE_ATOMIC_TASKS' && Array.isArray(actionData.tasks) && this.defaultTaskListId) {
                            console.log(`[WorkerService] ${persona} promoting ${actionData.tasks.length} atomic tasks to ToDo`);
                            
                            for (const t of actionData.tasks) {
                                try {
                                    await GraphUtility.createTask(
                                        accessToken,
                                        this.defaultTaskListId,
                                        `[NEXUS] ${t.title}`,
                                        t.body,
                                        t.categories || ['Nexus: Execution'],
                                        'html'
                                    );
                                } catch (err) {
                                    console.error(`[WorkerService] Failed to create atomic task: ${t.title}`, err);
                                }
                            }
                            
                            aiOutput += `\n\n✅ **System Notice:** Successfully promoted ${actionData.tasks.length} atomic tasks to your primary ToDo list for scheduling and execution.`;
                        }
                        else if (actionData.action === 'COMPLETE') {
                            console.log(`[WorkerService] ${persona} marked task as COMPLETE`);
                            isComplete = true;
                            aiOutput += `\n\n✅ **System Notice:** Analysis complete. Item will be moved to the Completed folder.`;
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
            
            // 2. Graph Write-Back
            const formattedOutput = aiOutput.replace(/\n/g, '<br/>');
            
            // Dynamic theme based on state
            let stateLabel = 'Analysis Saved - Pending Next Action';
            let stateColor = '#0078d4'; // Default blue
            let bgColor = '#f3f2f1';

            if (isComplete) {
                stateLabel = 'Completed';
                stateColor = '#107c41'; // Green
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
                <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: ${bgColor}; border-left: 4px solid ${stateColor}; padding: 12px; margin-bottom: 20px; border-radius: 4px;">
                    <h3 style="margin-top: 0; color: ${stateColor}; font-size: 16px;">Nexus AI Log (${persona}) &mdash; ${stateLabel}</h3>
                    <div style="font-size: 14px; color: #323130;">
                        ${formattedOutput}
                    </div>
                </div>
                <hr style="border: 0; border-top: 1px solid #edebe9; margin-bottom: 20px;" />
            `;
            
            const currentBodyHtml = type === 'task' ? (item.body?.content || '') : (item.body?.content || '');
            const newBody = `${statusBlock}${currentBodyHtml}`;
            const newSubject = title.startsWith('[NEXUS]') ? title : `[NEXUS] ${title}`;

            if (type === 'task') {
                let updatedCategories = item.categories ? item.categories.filter(c => c !== 'Pinned') : [];
                if (!updatedCategories.includes('Nexus: Reviewed')) updatedCategories.push('Nexus: Reviewed');
                
                const needsAction = matches.some(m => m[1].includes('NOTIFY_HUMAN') || m[1].includes('REQUEST_FEEDBACK'));
                let importance = 'normal';
                if (needsAction) {
                    importance = 'high';
                }
                
                // For tasks, Microsoft Graph To-Do doesn't strictly support singleValueExtendedProperties on tasks the same way mail does,
                // but we can just use categories for pinning and FaaQ lookup can be done using title if needed, 
                // or we can try to append Dependency IDs to the task body as a fallback. 
                // However, we will assume DELEGATE_TASK from a Todo Task puts the delegation IDs locally if we want...
                // Actually FaaQ primarily applies to emails in Persona folders. Tasks are simpler.
                
                await GraphUtility.updateTask(accessToken, this.defaultTaskListId, item.id, {
                    title: newSubject,
                    importance: importance,
                    body: {
                        contentType: 'html',
                        content: newBody + (dependencyIds.length > 0 ? `<div style="display:none;" id="nexus-deps">${dependencyIds.join(',')}</div>` : '')
                    },
                    categories: updatedCategories,
                    ...(isComplete ? { status: 'completed' } : {})
                });
                console.log(`[WorkerService] Updated task ${item.id} with AI results. Pinned: ${needsAction}`);
            } else {
                let updatedCategories = item.categories ? item.categories.filter(c => c !== 'Pinned') : [];
                if (!updatedCategories.includes('Nexus: Reviewed')) updatedCategories.push('Nexus: Reviewed');
                
                if (item.isDraft === false) {
                    // Body and subject are read-only for sent/received emails in MS Graph.
                    
                    const needsAction = matches.some(m => m[1].includes('NOTIFY_HUMAN') || m[1].includes('REQUEST_FEEDBACK'));
                    
                    if (isComplete || needsAction || matches.some(m => m[1].includes('DELEGATE_TASK'))) {
                        // Forward/Reply method to make it mutable in a conversational thread
                        console.log(`[WorkerService] Email ${item.id} is not a draft and requires interaction/closure. Creating draft reply.`);
                        try {
                            await GraphUtility.createDraftReply(accessToken, item.id, statusBlock);
                        } catch (e) {
                            console.warn(`[WorkerService] createDraftReply failed, falling back to attachment. Error: ${e.message}`);
                            await GraphUtility.addHtmlItemAttachment(accessToken, item.id, `Nexus Analysis - ${stateLabel}`, statusBlock);
                        }
                    } else {
                        // Attachment method for ongoing analysis reports
                        console.log(`[WorkerService] Email ${item.id} is an ongoing immutable item. Attaching Post item.`);
                        await GraphUtility.addHtmlItemAttachment(accessToken, item.id, `Nexus Analysis - ${stateLabel}`, statusBlock);
                    }
                    
                    if (needsAction) {
                        console.log(`[WorkerService] Email ${item.id} needs action, pinning it (to wait for parts).`);
                        try {
                            const extendedProps = [{ id: "SystemTime 0x0F02", value: "4500-09-30T00:00:00Z" }];
                            if (dependencyIds && dependencyIds.length > 0) {
                                extendedProps.push({
                                    id: "String {00020329-0000-0000-C000-000000000046} Name NexusDependencyIds",
                                    value: dependencyIds.join(',')
                                });
                            }
                            await GraphUtility.updateMessage(accessToken, item.id, {
                                categories: updatedCategories,
                                singleValueExtendedProperties: extendedProps
                            });
                        } catch (pinErr) {
                            console.warn(`[WorkerService] Failed to pin message: ${pinErr.message}`);
                        }
                    } else {
                        try {
                            await GraphUtility.removeMessagePin(accessToken, item.id);
                        } catch (pinErr) {
                            console.warn(`[WorkerService] Failed to remove message pin via DELETE, falling back to PATCH. Error: ${pinErr.message}`);
                            const safePayload = {
                                categories: updatedCategories,
                                singleValueExtendedProperties: [{ id: "SystemTime 0x0F02", value: null }] // Unpin fallback
                            };
                            await GraphUtility.updateMessage(accessToken, item.id, safePayload);
                        }
                    }
                } else {
                    // It is a draft, we can update subject and body
                    const needsAction = matches.some(m => m[1].includes('NOTIFY_HUMAN') || m[1].includes('REQUEST_FEEDBACK'));
                    let payload = {
                        subject: newSubject,
                        body: {
                            contentType: 'html',
                            content: newBody
                        },
                        categories: updatedCategories
                    };
                    
                    if (needsAction) {
                        console.log(`[WorkerService] Draft Email ${item.id} needs action, pinning it.`);
                        payload.categories = updatedCategories;
                        payload.singleValueExtendedProperties = [{ id: "SystemTime 0x0F02", value: "4500-09-30T00:00:00Z" }];
                        if (dependencyIds && dependencyIds.length > 0) {
                            payload.singleValueExtendedProperties.push({
                                id: "String {00020329-0000-0000-C000-000000000046} Name NexusDependencyIds",
                                value: dependencyIds.join(',')
                            });
                        }
                    } else {
                        try {
                            await GraphUtility.removeMessagePin(accessToken, item.id);
                        } catch (e) {
                             // Ignore error on draft unpin delete
                        }
                    }
                    await GraphUtility.updateMessage(accessToken, item.id, payload);
                }

                console.log(`[WorkerService] Updated original email ${item.id} with AI results. Action state evaluated.`);
                
                if (isComplete && this.completedFolderId) {
                    console.log(`[WorkerService] Moving completed email ${item.id} to Completed folder`);
                    await GraphUtility.moveMessage(accessToken, item.id, this.completedFolderId);
                } else if (delegateToPersona && targetDelegatedFolderId) {
                    console.log(`[WorkerService] Moving delegated email ${item.id} to ${delegateToPersona} folder`);
                    await GraphUtility.moveMessage(accessToken, item.id, targetDelegatedFolderId);
                }
            }

            // 4. Create ADO Work Item
            try {
                if (this.adoService.orgUrl && this.adoService.pat) {
                    const adoTitle = `[${persona}] ${title}`;
                    const description = `Generated by Nexus AI (${persona}) from ${type}:\n\n${aiOutput}`;
                    await this.adoService.createWorkItem('Task', adoTitle, description);
                    console.log(`[WorkerService] Created ADO Work Item for ${type} ${item.id}`);
                    logActivity('SYNC', `ADO Sync complete: ${adoTitle}`);
                }
            } catch (adoErr) {
                console.error(`[WorkerService] Failed to create ADO Work Item:`, adoErr);
            }

            logActivity('INGEST', `Assimilated ${type}: "${title}"`);

        } catch (e) {
            console.error(`[WorkerService] AI Processing failed for ${type} ${item.id}:`, e);
            if (e.message === 'EXHAUSTED_DELEGATE') {
                throw e;
            }
            
            // If it's a persistent error, we should unpin it to prevent infinite loops
            // But for now, just log it. If it's a "Missing permissions" error, unpinning is wise.
            if (e.message.includes('403') || e.message.includes('401')) {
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
