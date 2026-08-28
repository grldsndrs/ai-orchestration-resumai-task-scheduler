import dotenv from 'dotenv';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';
import fetch from 'node-fetch';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = process.env.ENV_PATH;
dotenv.config({ path: envPath });

import { GraphUtility } from '../server/graphUtility.js';

async function main() {
    console.log("Starting retroactive workflow timing script...");
    
    let accessToken = process.env.GRAPH_ACCESS_TOKEN;
    if (!accessToken && process.env.BOOTSTRAP_TOKEN) {
        accessToken = await GraphUtility.getGraphToken(process.env.BOOTSTRAP_TOKEN);
    }
    
    if (!accessToken) {
        console.error("No access token available. Please provide a GRAPH_ACCESS_TOKEN or BOOTSTRAP_TOKEN in your environment or .env file.");
        return;
    }

    let listId = null;
    const listsRes = await fetch('https://graph.microsoft.com/v1.0/me/todo/lists', {
        headers: { 'Authorization': `Bearer ${accessToken}` }
    });
    if (listsRes.ok) {
        const lists = await listsRes.json();
        const jasList = lists.value.find(l => l.displayName === 'JAS' || l.displayName === 'Tasks');
        if (jasList) {
            listId = jasList.id;
        } else if (lists.value.length > 0) {
            listId = lists.value[0].id;
        }
    }

    if (!listId) return;

    const tasks = await GraphUtility.getPendingTasks(accessToken, listId);
    
    // Sort tasks by creation date
    tasks.sort((a, b) => new Date(a.createdDateTime).getTime() - new Date(b.createdDateTime).getTime());
    
    let updatedCount = 0;
    
    // Start timing from the start of next hour
    let currentTime = new Date();
    currentTime.setMinutes(0, 0, 0);
    currentTime.setHours(currentTime.getHours() + 1);

    for (const task of tasks) {
        // Only update if it doesn't already have a start/due date
        if (task.startDateTime || task.dueDateTime) {
            continue;
        }

        const startIso = currentTime.toISOString().slice(0, 19);
        
        // 2 hour duration
        const endTime = new Date(currentTime.getTime() + 2 * 60 * 60 * 1000);
        const endIso = endTime.toISOString().slice(0, 19);

        const payload = {
            startDateTime: { dateTime: startIso, timeZone: "UTC" },
            dueDateTime: { dateTime: endIso, timeZone: "UTC" },
            reminderDateTime: { dateTime: endIso, timeZone: "UTC" },
            isReminderOn: true
        };

        const res = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists/${listId}/tasks/${task.id}`, {
            method: 'PATCH',
            headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            console.log(`Updated timing for: ${task.title}`);
            updatedCount++;
        } else {
            console.error(`Failed to update ${task.title}`);
        }

        // Advance start time for next task
        currentTime = endTime;
    }

    console.log(`Finished applying retrospective workflow timing. Updated: ${updatedCount}`);
}

main().catch(console.error);
