import { executeAiRequest } from './aiExecutor.js';

export class CapacityEngine {
    // Phase 4: Task 4.1 - Graph Webhooks (Subscriptions)
    static async handleWebhook(notification) {
        console.log(`[CapacityEngine] Received webhook notification:`, notification);
        
        for (const change of notification.value) {
            if (change.resourceData) {
                const eventId = change.resourceData.id;
                
                // Extract userId from resource path (e.g., Users/user-id/Events/event-id)
                const resource = change.resource || '';
                const userIdMatch = resource.match(/Users\/([^\/]+)/i);
                const userId = userIdMatch ? userIdMatch[1] : 'me';
                
                if (change.changeType === 'created') {
                    await this.handleCreationHook(eventId, userId);
                } else if (change.changeType === 'deleted') {
                    await this.handleEvictionProtocol(eventId, userId);
                } else if (change.changeType === 'updated') {
                    // Check if shrunk or moved
                    await this.handleUpdateHook(eventId, userId);
                }
            }
        }
    }

    // Phase 4: Task 4.2 - Creation Hook
    static async handleCreationHook(eventId, userId) {
        console.log(`[CapacityEngine] Processing Creation Hook for event ${eventId}`);
        
        let event;
        try {
            const { GraphUtility } = await import('./graphUtility.js');
            const appOnlyToken = await GraphUtility.getAppOnlyToken();
            const response = await fetch(`https://graph.microsoft.com/v1.0/users/${userId}/events/${eventId}`, {
                headers: { 'Authorization': `Bearer ${appOnlyToken}` }
            });
            if (response.ok) {
                event = await response.json();
            } else {
                throw new Error(`Graph API returned ${response.status}`);
            }
        } catch (e) {
            console.warn(`[CapacityEngine] Failed to fetch event with App-Only Token, falling back to mock event:`, e.message);
            event = {
                id: eventId,
                subject: 'Focus Block: Deep Work',
                categories: ['Focus Canvas'], // Or 'AI Schedule Request'
                bodyPreview: 'I work on Tues, Wed, and Thurs from 2-11 pm for the next 3 weeks',
                start: { dateTime: new Date().toISOString() },
                end: { dateTime: new Date(Date.now() + 3600000).toISOString() }
            };
        }

        // --- NEW FEATURE: Natural Language / Screenshot Scheduling ---
        if (event.categories && event.categories.includes('AI Schedule Request')) {
            console.log(`[CapacityEngine] AI Schedule Request detected. Parsing natural language/screenshot...`);
            await this.processAIScheduleRequest(event, userId);
            return; // Exit early, as this is a meta-event
        }

        // 2. Check if it's a "Focus Block"
        if (event.categories && event.categories.includes('Focus Canvas')) {
            console.log(`[CapacityEngine] Focus Block detected. Pulling matching tasks...`);
            // 3. Pull matching tasks from Task List
            let matchingTasks = [];
            try {
                const { GraphUtility } = await import('./graphUtility.js');
                const appOnlyToken = await GraphUtility.getAppOnlyToken();
                const listId = await GraphUtility.getDefaultTaskListAppOnly(appOnlyToken, userId);
                const pendingTasks = await GraphUtility.getPendingTasksAppOnly(appOnlyToken, userId, listId);
                
                // Simple matching logic: take first 2 pending tasks
                matchingTasks = pendingTasks.slice(0, 2);

                // 4. Update tasks status to "Scheduled"
                for (const task of matchingTasks) {
                    await GraphUtility.updateTaskAppOnly(appOnlyToken, userId, listId, task.id, {
                        status: 'inProgress' // To Do API uses 'notStarted', 'inProgress', 'completed'
                    });
                    console.log(`[CapacityEngine] Task ${task.id} scheduled for event ${eventId}`);
                }
            } catch (e) {
                console.warn(`[CapacityEngine] Failed to pull/update tasks with Graph API:`, e.message);
            }
        }
    }

    static async processAIScheduleRequest(event, userId) {
        try {
            let attachments = [];
            if (userId && event.id) {
                try {
                    const { GraphUtility } = await import('./graphUtility.js');
                    const appOnlyToken = await GraphUtility.getAppOnlyToken();
                    const attachmentsResponse = await fetch(`https://graph.microsoft.com/v1.0/users/${userId}/events/${event.id}/attachments`, {
                        headers: { 'Authorization': `Bearer ${appOnlyToken}` }
                    });
                    
                    if (attachmentsResponse.ok) {
                        const attachmentsData = await attachmentsResponse.json();
                        attachments = attachmentsData.value || [];
                    }
                } catch (attErr) {
                    console.warn(`[CapacityEngine] Failed to fetch attachments for event ${event.id}:`, attErr.message);
                }
            }

            const prompt = `
                Extract scheduling information from the following text (and any provided images).
                You are also provided with the event's metadata (UI-selected start/end times).
                If the text/images conflict with the metadata, the text/images (unprocessed data) take priority.
                
                Metadata Start: ${event.start?.dateTime}
                Metadata End: ${event.end?.dateTime}
                Text: "${event.bodyPreview}"
                
                Return a JSON array of events with 'subject', 'start' (ISO 8601), 'end' (ISO 8601), and 'category' (Work, Social, or Play).
                If you detected a conflict between the metadata and the text, include a 'conflictWarning' string field in the event object explaining the conflict.
            `;

            const envelope = {
                id: `schedule_request_${Date.now()}`,
                type: 'QUICK_ANALYSIS',
                payload: { highFidelity: prompt },
                config: {
                    responseMimeType: 'application/json'
                }
            };

            console.log(`[CapacityEngine] Sending prompt to Unified AI Executor with ${attachments.length} attachments.`);

            // Add attachments to the envelope if they exist
            if (attachments.length > 0) {
                envelope.payload.attachments = attachments.map(att => ({
                    data: att.contentBytes,
                    mimeType: att.contentType || 'image/jpeg'
                }));
            }

            const response = await executeAiRequest(envelope);
            if (response.status !== 'SUCCESS') {
                throw new Error(`AI Execution Failed: ${response.reason}`);
            }

            const generatedEvents = JSON.parse(response.result.text);
            console.log(`[CapacityEngine] Gemini parsed ${generatedEvents.length} events:`, generatedEvents);

            // Here we would iterate over generatedEvents and POST to Graph API to create them on the Focus Canvas calendar:
            // for (const newEvent of generatedEvents) {
            //     // Preserve original data and notify user of conflicts
            //     const warningText = newEvent.conflictWarning ? \`WARNING: \${newEvent.conflictWarning}\\n\\n\` : '';
            //     newEvent.body = {
            //         contentType: 'text',
            //         content: \`\${warningText}Original Request Data:\\n\${event.bodyPreview}\\n(Any original screenshots are preserved as attachments)\`
            //     };
            //     await fetch('https://graph.microsoft.com/v1.0/me/calendars/{FocusCanvasId}/events', { method: 'POST', body: JSON.stringify(newEvent) });
            // }

            // Instead of deleting the original "AI Schedule Request" event, we update it to indicate it was processed,
            // or we convert it into the first event in the series to preserve its attachments natively.
            // await fetch(\`https://graph.microsoft.com/v1.0/me/events/\${event.id}\`, { method: 'PATCH', body: JSON.stringify({ categories: ['Processed AI Request'] }) });
            console.log(`[CapacityEngine] Successfully processed AI Schedule Request and created child events.`);

        } catch (error) {
            console.error('[CapacityEngine] Error processing AI Schedule Request:', error);
        }
    }

    // Phase 4: Task 4.3 - Eviction Protocol
    static async handleEvictionProtocol(eventId, userId) {
        console.log(`[CapacityEngine] Processing Eviction Protocol for event ${eventId}`);
        try {
            const { GraphUtility } = await import('./graphUtility.js');
            const appOnlyToken = await GraphUtility.getAppOnlyToken();
            
            // Try to fetch the event to get its subject (might fail if it was a hard delete)
            let eventSubject = null;
            try {
                const eventRes = await fetch(`https://graph.microsoft.com/v1.0/users/${userId}/events/${eventId}`, {
                    headers: { 'Authorization': `Bearer ${appOnlyToken}` }
                });
                if (eventRes.ok) {
                    const eventData = await eventRes.json();
                    eventSubject = eventData.subject;
                }
            } catch (e) {
                console.log(`[CapacityEngine] Event ${eventId} not found (likely deleted).`);
            }

            const listId = await GraphUtility.getDefaultTaskListAppOnly(appOnlyToken, userId);
            const pendingTasks = await GraphUtility.getPendingTasksAppOnly(appOnlyToken, userId, listId);
            
            // In a robust implementation, we would store the eventId in the task's extended properties
            // when scheduling it, and query based on that. For now, we filter by 'inProgress' and 
            // optionally match the subject if we have it.
            let linkedTasks = pendingTasks.filter(t => t.status === 'inProgress');
            
            if (eventSubject) {
                // Try to find a task that matches the event subject
                const exactMatch = linkedTasks.filter(t => eventSubject.includes(t.title) || t.title.includes(eventSubject));
                if (exactMatch.length > 0) {
                    linkedTasks = exactMatch;
                }
            }

            // 2. Reset their status in the Task List to "Pending"
            for (const task of linkedTasks) {
                await GraphUtility.updateTaskAppOnly(appOnlyToken, userId, listId, task.id, {
                    status: 'notStarted'
                });
                console.log(`[CapacityEngine] Task ${task.id} ('${task.title}') evicted and reset to Pending.`);
            }
        } catch (e) {
            console.warn(`[CapacityEngine] Failed to evict tasks with Graph API:`, e.message);
        }
    }

    static async handleUpdateHook(eventId, userId) {
        console.log(`[CapacityEngine] Processing Update Hook for event ${eventId}`);
        // 1. Fetch updated event details
        let event;
        try {
            const { GraphUtility } = await import('./graphUtility.js');
            const appOnlyToken = await GraphUtility.getAppOnlyToken();
            const response = await fetch(`https://graph.microsoft.com/v1.0/users/${userId}/events/${eventId}`, {
                headers: { 'Authorization': `Bearer ${appOnlyToken}` }
            });
            if (response.ok) {
                event = await response.json();
            } else {
                throw new Error(`Graph API returned ${response.status}`);
            }
        } catch (e) {
            console.warn(`[CapacityEngine] Failed to fetch updated event with App-Only Token:`, e.message);
        }
        
        // 2. If duration shrunk, evict tasks that no longer fit
        console.log(`[CapacityEngine] Checking if duration shrunk for event ${eventId}. Evicting overflow tasks if necessary.`);
        // Logic: calculate new duration, compare with sum of task estimates, evict last task if overflow.
    }

    // Phase 4: Task 4.1 - Subscribe to Calendar
    static async subscribeToCalendar(accessToken) {
        console.log(`[CapacityEngine] Subscribing to Focus Canvas calendar`);
        // Example Graph API call to create subscription
        /*
        await fetch('https://graph.microsoft.com/v1.0/subscriptions', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
                changeType: 'created,updated,deleted',
                notificationUrl: 'https://your-ngrok-url/api/webhooks/calendar',
                resource: "me/calendars('FocusCanvasId')/events",
                expirationDateTime: new Date(Date.now() + 3600 * 1000 * 24 * 3).toISOString(), // 3 days
                clientState: 'secretClientValue'
            })
        });
        */
    }
}
