import dotenv from 'dotenv';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';
import fetch from 'node-fetch';
import { GraphUtility } from '../server/graphUtility.js';

import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = process.env.ENV_PATH;
dotenv.config({ path: envPath });

/**
 * Retrofits existing tasks and flagged emails with the Conversation Blueprint (v2.0).
 * Employs Nexus Activity Logs (Drafts and Inbox emails) to trace lineage.
 */
async function runRetrofit() {
    console.log('[Retrofit] Starting Conversation Blueprint Retrofit...');
    try {
        let token = process.env.GRAPH_ACCESS_TOKEN;
        
        if (!token && process.env.BOOTSTRAP_TOKEN) {
            token = await GraphUtility.getGraphToken(process.env.BOOTSTRAP_TOKEN);
        }
        
        if (!token) {
            console.error("No access token available. Please provide a GRAPH_ACCESS_TOKEN or BOOTSTRAP_TOKEN in your environment or .env file.");
            return;
        }
        
        const listId = await GraphUtility.getDefaultTaskList(token);
        
        console.log(`[Retrofit] Fetching pending tasks...`);
        const tasks = await GraphUtility.getPendingTasks(token, listId);
        console.log(`[Retrofit] Found ${tasks.length} pending tasks.`);

        // Map tasks by ID for easy lookup
        const pendingTasksMap = new Map();
        for (const t of tasks) {
            pendingTasksMap.set(t.id, t);
        }

        console.log(`[Retrofit] Fetching Nexus Activity Logs (Drafts)...`);
        const draftsRes = await fetch(`https://graph.microsoft.com/v1.0/me/mailFolders/drafts/messages?$top=100&$select=id,conversationId,subject,singleValueExtendedProperties&$expand=singleValueExtendedProperties($filter=id eq 'SystemTime 0x0F02' or id eq 'String {00020329-0000-0000-C000-000000000046} Name NexusDependencyIds')`, {
            headers: { 'Authorization': `Bearer ${token}`, 'Prefer': 'outlook.body-content-type="text"' }
        });
        const drafts = await draftsRes.json();
        const livingDocuments = drafts.value || [];
        
        console.log(`[Retrofit] Fetching inbox messages to trace lineage...`);
        const inboxRes = await fetch(`https://graph.microsoft.com/v1.0/me/mailFolders/inbox/messages?$top=100&$select=id,conversationId,subject,singleValueExtendedProperties&$expand=singleValueExtendedProperties($filter=id eq 'SystemTime 0x0F02' or id eq 'String {00020329-0000-0000-C000-000000000046} Name NexusDependencyIds')`, {
            headers: { 'Authorization': `Bearer ${token}`, 'Prefer': 'outlook.body-content-type="text"' }
        });
        const inboxMsgs = await inboxRes.json();
        const emails = inboxMsgs.value || [];

        const allLineageSources = [...livingDocuments, ...emails];
        let retrofittedCount = 0;

        for (const sourceMsg of allLineageSources) {
            const dependencyProp = sourceMsg.singleValueExtendedProperties && sourceMsg.singleValueExtendedProperties.find(prop => prop.id.includes('Name NexusDependencyIds'));
            
            if (dependencyProp && dependencyProp.value) {
                const depIds = dependencyProp.value.split(',');
                
                for (const depIdRaw of depIds) {
                    if (depIdRaw.startsWith('task_')) {
                        const rawTaskId = depIdRaw.substring(5);
                        
                        if (pendingTasksMap.has(rawTaskId)) {
                            const task = pendingTasksMap.get(rawTaskId);
                            
                            // Check if this task already has a linked resource
                            const taskDetailsRes = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists/${listId}/tasks/${rawTaskId}?$expand=linkedResources`, {
                                headers: { 'Authorization': `Bearer ${token}` }
                            });
                            
                            if (taskDetailsRes.ok) {
                                const taskDetails = await taskDetailsRes.json();
                                const hasLinkedResource = taskDetails.linkedResources && taskDetails.linkedResources.some(lr => lr.externalId === sourceMsg.conversationId);
                                
                                if (!hasLinkedResource) {
                                    console.log(`[Retrofit] Retrofitting Task "${task.title}" -> ConversationId: ${sourceMsg.conversationId}`);
                                    
                                    await GraphUtility.addLinkedResource(
                                        token,
                                        listId,
                                        task.id,
                                        'Outlook Mail Client',
                                        sourceMsg.subject || 'Conversation Link',
                                        sourceMsg.conversationId,
                                        `https://outlook.office365.com/owa/?itemid=${sourceMsg.conversationId}`
                                    );
                                    retrofittedCount++;
                                }
                            }
                        }
                    }
                }
            }
        }
        
        console.log(`[Retrofit] Complete. Retrofitted ${retrofittedCount} tasks using lineage tracing.`);
    } catch (e) {
        console.error(`[Retrofit] Fatal error:`, e);
    }
}

runRetrofit();
