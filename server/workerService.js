import fs from 'node:fs';
import path from 'node:path';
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
        if (this.pollingInterval) {
            clearInterval(this.pollingInterval);
            this.pollingInterval = null;
            console.log("[WorkerService] Polling stopped.");
        }
    }

    async startPolling(bootstrapToken) {
        if (this.pollingInterval) clearInterval(this.pollingInterval);
        console.log("[WorkerService] Starting background polling for Azure Storage Queue messages...");
        
        try {
            await this.queueClient.createIfNotExists();
            const accessToken = await GraphUtility.getGraphToken(bootstrapToken);
            await this.initializeFolders(accessToken);
        } catch (e) {
            console.error("[WorkerService] Failed to initialize queue or folders:", e);
            return;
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

        // Start the Queue Polling loop
        this.pollingInterval = setInterval(async () => {
            try {
                const response = await this.queueClient.receiveMessages({ numberOfMessages: 1 });
                if (response.receivedMessageItems.length > 0) {
                    const message = response.receivedMessageItems[0];
                    console.log(`[WorkerService] Received queue message: ${message.messageText}`);
                    
                    if (message.dequeueCount > 5) {
                        console.warn(`[WorkerService] Poison message detected (dequeueCount > 5). Deleting message: ${message.messageId}`);
                        await this.queueClient.deleteMessage(message.messageId, message.popReceipt);
                        return;
                    }

                    let tokenToUse = null;
                    try {
                        const payload = JSON.parse(Buffer.from(message.messageText, 'base64').toString('utf8'));
                        if (payload.bootstrapToken) {
                            tokenToUse = await GraphUtility.getGraphToken(payload.bootstrapToken);
                        } else if (payload.accessToken) {
                            tokenToUse = payload.accessToken;
                        } else {
                            // Fallback to initial token if neither is present (unlikely)
                            tokenToUse = await GraphUtility.getGraphToken(bootstrapToken);
                        }
                    } catch (err) {
                        console.warn('[WorkerService] Failed to parse queue message payload or exchange token:', err.message);
                    }
                    
                    try {
                        if (tokenToUse) {
                            // Process the delta sync
                            await this.pollAllFolders(tokenToUse);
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
            } catch (e) {
                console.error("[WorkerService] Queue polling error:", e);
            }
        }, 5000); // Poll queue every 5 seconds
    }

    async initializeFolders(accessToken) {
        console.log("[WorkerService] Running SetupService bootstrap to ensure all system folders and categories exist...");
        const { SetupService } = await import('./setupService.js');
        await SetupService.runBootstrap(accessToken);

        // Find Nexus/Completed folder and Persona folders
        let foldersRes = await fetch('https://graph.microsoft.com/v1.0/me/mailFolders?$filter=displayName eq \'Nexus\'', {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        let foldersData = await foldersRes.json();
        
        if (foldersData.value && foldersData.value.length > 0) {
            const nexusFolderId = foldersData.value[0].id;
            const childRes = await fetch(`https://graph.microsoft.com/v1.0/me/mailFolders/${nexusFolderId}/childFolders`, {
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            const childData = await childRes.json();
            for (const folder of childData.value) {
                if (folder.displayName === 'Completed') {
                    this.completedFolderId = folder.id;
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
            console.error("[WorkerService] Failed to get default task list ID:", e);
        }
    }

    async pollAllFolders(accessToken) {
        if (!this.defaultTaskListId) return;
        
        // 1. Poll Tasks
        try {
            console.log("[WorkerService] Polling default task list for pending tasks...");
            const tasks = await GraphUtility.getPendingTasks(accessToken, this.defaultTaskListId);
            
            if (tasks && tasks.length > 0) {
                for (const task of tasks) {
                    // Skip tasks created by the Add-in (they already have MSA categories and are processed)
                    if (task.categories && (task.categories.includes('MSA: JAS') || task.categories.includes('MSA: Project'))) {
                        continue;
                    }
                    
                    await this.processItem(accessToken, task, 'task');
                }
            }
        } catch (e) {
            console.error(`[WorkerService] Error polling tasks:`, e);
            if (e.message === 'EXHAUSTED_DELEGATE') throw e;
        }

        // 2. Poll Persona Mail Folders
        for (const persona of this.personas) {
            const folderId = this.folderIds[persona];
            if (!folderId) continue;

            try {
                console.log(`[WorkerService] Polling ${persona} mail folder...`);
                const messages = await GraphUtility.getMessagesFromFolder(accessToken, folderId);
                
                if (messages && messages.length > 0) {
                    for (const msg of messages) {
                        await this.processItem(accessToken, msg, 'email', persona);
                    }
                }
            } catch (e) {
                console.error(`[WorkerService] Error polling ${persona} folder:`, e);
                if (e.message === 'EXHAUSTED_DELEGATE') throw e;
            }
        }
    }

    async processItem(accessToken, item, type, forcedPersona = null) {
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
            
            // For emails, we might have toAddress if it's a sent item
            if (type === 'email' && item.toRecipients && item.toRecipients.length > 0) {
                metadata.toAddress = item.toRecipients[0].emailAddress.address;
            }

            // Use the native createdDateTime from the Graph API item
            if (item.createdDateTime) {
                metadata.createdDateTime = item.createdDateTime;
            }

            const isAuthorized = SecurePipeline.verifyAndConsumeCommand(title, content, metadata);
            
            if (!isAuthorized) {
                console.error(`[WorkerService] SECURITY REJECTION: ${type} "${title}" failed whitelist verification. Ignoring spoofed or replayed command.`);
                
                if (type === 'email') {
                    // Move unauthorized email to Completed folder (or quarantine) so it doesn't get stuck in the polling loop
                    if (this.completedFolderId) {
                        await GraphUtility.moveMessage(accessToken, item.id, this.completedFolderId);
                    }
                } else if (type === 'task') {
                    // Mark unauthorized task as completed so it doesn't get stuck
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
            const contentToProcess = type === 'task' ? (item.body?.content || '') : (item.body?.content || '');
            
            const prompt = `${systemPrompt}\n\n${type === 'task' ? 'Task Subject' : 'Email Subject'}: ${title}\n\nContent:\n${contentToProcess}`;
            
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

            const aiOutput = response.result.text;
            console.log(`[WorkerService] ${persona} output generated for ${type}.`);
            
            // 2. Graph Write-Back
            // Create Living Document
            const targetFolderId = await GraphUtility.ensureFolder(accessToken, targetFolderName);
            
            const extendedProps = {
                [extendedPropName]: JSON.stringify({ summary: aiOutput })
            };
            
            if (targetFolderId) {
                await GraphUtility.createLivingDocument(
                    accessToken, 
                    targetFolderId, 
                    `[NEXUS] ${title}`, 
                    aiOutput, 
                    [categoryToApply], 
                    extendedProps
                );
                console.log(`[WorkerService] Created Living Document in ${targetFolderName} folder.`);
            }

            // 3. Cleanup
            if (type === 'task') {
                await GraphUtility.updateTask(accessToken, this.defaultTaskListId, item.id, {
                    status: 'completed'
                });
                console.log(`[WorkerService] Marked task ${item.id} as completed.`);
            } else {
                // Move email to Completed folder
                if (this.completedFolderId) {
                    await GraphUtility.moveMessage(accessToken, item.id, this.completedFolderId);
                    console.log(`[WorkerService] Moved email ${item.id} to Nexus/Completed.`);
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
        }
    }
}

export default new WorkerService();
