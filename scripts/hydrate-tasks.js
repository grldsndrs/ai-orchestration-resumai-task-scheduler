import dotenv from 'dotenv';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';
import fs from 'fs';
import fetch from 'node-fetch';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = process.env.ENV_PATH;
dotenv.config({ path: envPath });

import { GraphUtility } from '../server/graphUtility.js';

async function main() {
    console.log("Starting hydration script...");
    let accessToken = process.env.GRAPH_ACCESS_TOKEN;
    if (!accessToken && process.env.BOOTSTRAP_TOKEN) {
        accessToken = await GraphUtility.getGraphToken(process.env.BOOTSTRAP_TOKEN);
    }
    
    if (!accessToken) {
        console.error("No access token available. Please provide a GRAPH_ACCESS_TOKEN or BOOTSTRAP_TOKEN in your environment or .env file.");
        return;
    }

    console.log("Fetching ToDo lists...");
    let listId = null;
    const listsRes = await fetch('https://graph.microsoft.com/v1.0/me/todo/lists', {
        headers: { 'Authorization': `Bearer ${accessToken}` }
    });
    if (listsRes.ok) {
        const lists = await listsRes.json();
        const jasList = lists.value.find(l => l.displayName === 'JAS' || l.displayName === 'Tasks');
        if (jasList) {
            listId = jasList.id;
            console.log(`Found ToDo List: ${jasList.displayName} (${listId})`);
        } else if (lists.value.length > 0) {
            listId = lists.value[0].id;
            console.log(`Using ToDo List: ${lists.value[0].displayName} (${listId})`);
        }
    } else {
        console.error("Failed to fetch ToDo lists:", await listsRes.text());
        return;
    }

    if (!listId) {
        console.error("Could not determine ToDo list ID.");
        return;
    }

    console.log("Fetching tasks...");
    const tasks = await GraphUtility.getPendingTasks(accessToken, listId);
    console.log(`Found ${tasks.length} pending tasks.`);

    let hydratedCount = 0;
    let skipCount = 0;
    let failCount = 0;

    for (const task of tasks) {
        let currentConversationId = null;
        let lineageExt = task.extensions ? task.extensions.find(e => e.id === 'com.nexus.lineage' || e.extensionName === 'com.nexus.lineage') : null;
        
        if (lineageExt && lineageExt.conversationId) {
            skipCount++;
            continue;
        }

        console.log(`Checking task: ${task.title} (ID: ${task.id})`);
        try {
            const lrRes = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists/${listId}/tasks/${task.id}/linkedResources`, {
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            if (!lrRes.ok) {
                console.warn(`  - Failed to get linkedResources: ${lrRes.status}`);
                failCount++;
                continue;
            }
            const lrData = await lrRes.json();
            
            let foundConvId = null;
            if (lrData.value && lrData.value.length > 0) {
                for (const lr of lrData.value) {
                    if (lr.externalId) {
                        const msgRes = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${lr.externalId}?$select=conversationId`, {
                            headers: { 'Authorization': `Bearer ${accessToken}` }
                        });
                        if (msgRes.ok) {
                            const msgData = await msgRes.json();
                            if (msgData.conversationId) {
                                foundConvId = msgData.conversationId;
                                break;
                            }
                        }
                    }
                }
            }

            if (foundConvId) {
                // Update task extension
                let extPayload = {
                    "@odata.type": "microsoft.graph.openTypeExtension",
                    "extensionName": "com.nexus.lineage",
                    conversationId: foundConvId
                };
                if (lineageExt) {
                    extPayload = { ...lineageExt, ...extPayload };
                    // Update existing extension
                    const patchRes = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists/${listId}/tasks/${task.id}/extensions/com.nexus.lineage`, {
                        method: 'PATCH',
                        headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
                        body: JSON.stringify(extPayload)
                    });
                    if (patchRes.ok) {
                        console.log(`  + Hydrated conversationId: ${foundConvId}`);
                        hydratedCount++;
                    } else {
                        console.warn(`  - Failed to update extension: ${await patchRes.text()}`);
                        failCount++;
                    }
                } else {
                    // Create new extension
                    const postRes = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists/${listId}/tasks/${task.id}/extensions`, {
                        method: 'POST',
                        headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
                        body: JSON.stringify(extPayload)
                    });
                    if (postRes.ok) {
                        console.log(`  + Hydrated conversationId: ${foundConvId}`);
                        hydratedCount++;
                    } else {
                        console.warn(`  - Failed to create extension: ${await postRes.text()}`);
                        failCount++;
                    }
                }
            } else {
                console.log(`  - No linked messages with conversationId found.`);
                failCount++;
            }
        } catch (e) {
            console.error(`  - Error processing task:`, e.message);
            failCount++;
        }
    }

    console.log(`\nHydration complete. Hydrated: ${hydratedCount}, Skipped: ${skipCount}, Failed/No Context: ${failCount}`);
}

main().catch(console.error);
