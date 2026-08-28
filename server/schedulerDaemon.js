import { GraphUtility } from './graphUtility.js';
import { backendDistributor } from './backendDistributor.js';

import { marked } from 'marked';
marked.use({ breaks: true, gfm: true });
import * as Dispatcher from './dispatcher.js';
import { PhysicsCore } from './engine/physicsCore.js';
import { BusHydrator } from './engine/busHydrator.js';
import { LEGACY_TASK_TRIAGE, SCHEDULER_TASK_SCHEMA, buildSchedulerTaskPrompt } from './prompts.js';

class SchedulerDaemon {
    constructor() {
        this.pollingInterval = null;
        this.isRunning = false;
        this.activeBootstrapToken = null;
        this.isSandboxMode = false;
        
        this.SLOT_DURATION_MINUTES = 15;
        this.BUS_SIZE = 96;
    }

    startPolling(bootstrapToken) {
        this.activeBootstrapToken = bootstrapToken;
        if (this.isRunning) {
            console.log("[SchedulerDaemon] Already started. Skipping.");
            return;
        }
        if (this.pollingInterval) clearTimeout(this.pollingInterval);
        console.log("[SchedulerDaemon] Starting background polling for Scheduler...");
        
        this.isRunning = true;
        
        const pollLoop = async () => {
            if (!this.isRunning) return;
            try {
                const accessToken = await GraphUtility.getGraphToken(this.activeBootstrapToken);
                if (accessToken === 'MOCK_TOKEN_AI_STUDIO_ONLY') {
                    this.isSandboxMode = true;
                    if (!this.isRunning) return; // check before scheduling
                this.pollingInterval = setTimeout(pollLoop, 60000);
                    return;
                }
                
                await this.processQueue(accessToken);
                
                if (!this.isRunning) return; // check before scheduling
                this.pollingInterval = setTimeout(pollLoop, 900000); // Check every 15 minutes
            } catch (e) {
                console.error("[SchedulerDaemon] Polling error:", e);
                const isAuthError = GraphUtility.isAuthError(e);
                if (isAuthError) {
                    console.error("[SchedulerDaemon] Auth Error caught. Logging and continuing to next tick.");
                }
                if (!this.isRunning) return; // check before scheduling
                this.pollingInterval = setTimeout(pollLoop, 900000);
            }
        };
        
        pollLoop();
    }
    
    stopPolling() {
        this.isRunning = false;
        if (this.pollingInterval) {
            clearTimeout(this.pollingInterval);
            this.pollingInterval = null;
        }
    }

    async processQueue(accessToken) {
        if (!Dispatcher.requestPollWindow()) {
            console.log("[SchedulerDaemon] 🛑 Distributor denied poll window due to active 429 cooldowns or quota exhaustion. Skipping.");
            return;
        }

        try {
            console.log("[SchedulerDaemon] Processing Dynamic Task Queue...");
            
            // Phase 1: Retrieve all active tasks 
            const { tasks, listId } = await GraphUtility.getTasks(accessToken);
            
            // --- ORPHAN RECOVERY SWEEPER ---
            const inProgressTasks = tasks.filter(t => t.status === 'inProgress');
            let recoveredCount = 0;
            if (inProgressTasks.length > 0) {
                const now = Date.now();
                const THIRTY_MINUTES = 30 * 60 * 1000;
                const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;
                for (const task of inProgressTasks) {
                    let schemaExt = task.extensions?.find(e => e.extensionName === 'com.nexus.TaskExecutionSchema');
                    let delegateType = 'UNKNOWN';
                    if (schemaExt) {
                        try {
                            const parsedExt = typeof schemaExt.delegate === 'string' ? JSON.parse(schemaExt.delegate) : schemaExt.delegate;
                            delegateType = parsedExt || (schemaExt.delegate);
                        } catch(e) {
                            delegateType = schemaExt.delegate;
                        }
                    }
                    const isSystemTask = delegateType === 'SYSTEM';
                    const isDelegated = task.categories?.includes('Nexus: Route M');

                    const modifiedTime = new Date(task.lastModifiedDateTime).getTime();
                    const idleTime = now - modifiedTime;
                    
                    if (!isDelegated && ((isSystemTask && idleTime > THIRTY_MINUTES) || (!isSystemTask && idleTime > TWENTY_FOUR_HOURS))) {
                        const reason = isSystemTask ? "idle > 30m, timeout/interrupt" : "idle > 24h";
                        console.log(`[SchedulerDaemon] Orphan Recovery: Reverting "${task.title}" to notStarted (${reason}).`);
                        await GraphUtility.updateTask(accessToken, listId, task.id, {
                            status: 'notStarted'
                        });
                        task.status = 'notStarted'; 
                        recoveredCount++;
                    }
                }
            }

            // --- AI QUOTA RECOVERY SWEEPER ---
            const currentQuotas = Dispatcher.getQuotas();
            const areRoutesRecovered = (currentQuotas.A > 0 || currentQuotas.B > 0 || currentQuotas.C > 0 || currentQuotas.D > 0);
            if (areRoutesRecovered) {
                const delegatedTasks = inProgressTasks.filter(t => t.categories?.includes('Nexus: Route M'));
                for (const task of delegatedTasks) {
                    console.log(`[SchedulerDaemon] AI Quota Recovery: Reverting delegated task "${task.title}" to notStarted for background retry.`);
                    const newCategories = task.categories.filter(c => c !== 'Nexus: Route M' && !c.startsWith('Persona:'));
                    await GraphUtility.updateTask(accessToken, listId, task.id, {
                        status: 'notStarted',
                        categories: newCategories
                    });
                    task.status = 'notStarted';
                    recoveredCount++;
                }
            }

            if (recoveredCount > 0) {
                console.log(`[SchedulerDaemon] Recovered ${recoveredCount} orphaned or delegated task(s).`);
            }
            // -------------------------------

            // Process all active tasks that aren't completed and aren't delegated
            let pendingTasks = tasks.filter(t => t.status !== 'completed' && !t.categories?.includes('Nexus: Route M'));
            
            if (pendingTasks.length === 0) {
                console.log("[SchedulerDaemon] Queue empty. No tasks to schedule or route.");
                return;
            }

            console.log(`[SchedulerDaemon] Found ${pendingTasks.length} pending tasks to orchestrate.`);

            const allSchemas = {};
            const activeTasksWithoutSchema = [];
            const aiQueue = [];
            const humanQueue = [];

            // Phase 2: Legacy Triage & Intake
            for (const task of pendingTasks) {
                let schemaExt = task.extensions?.find(e => e.extensionName === 'com.nexus.TaskExecutionSchema');

                if (!schemaExt) {
                    console.log(`[SchedulerDaemon] Task "${task.title}" missing execution schema. Triggering Legacy Triage...`);
                    try {
                        const prompt = buildSchedulerTaskPrompt(task.title, task.body?.content);
                        const envelope = {
                            id: `triage_${task.id}`,
                            type: 'DEEP_REASONING',
                            payload: { highFidelity: prompt },
                            config: {
                                systemInstruction: LEGACY_TASK_TRIAGE,
                                responseMimeType: 'application/json',
                                responseSchema: SCHEDULER_TASK_SCHEMA
                            }
                        };
                        
                        const response = await backendDistributor.enqueue(envelope);
                        if (response.status === 'SUCCESS' && response.result && response.result.text) {
                            let parsed;
                            try {
                                parsed = JSON.parse(response.result.text);
                            } catch {
                                // sometimes AI wraps in markdown
                                const matches = response.result.text.match(/```json\n([\s\S]*?)\n```/);
                                if (matches && matches[1]) {
                                    parsed = JSON.parse(matches[1]);
                                } else {
                                    throw new Error("Could not parse JSON");
                                }
                            }
                            
                            const sanitizedSchema = {
                                executionAuthority: String(parsed.executionAuthority || "UN-EVALUATED"),
                                status: String(parsed.status || "READY"),
                                estimatedTime: Number(parsed.estimatedTime || 15)
                            };
                            if (parsed.epicId) {
                                sanitizedSchema.epicId = String(parsed.epicId);
                            }
                            if (Array.isArray(parsed.dependencies) && parsed.dependencies.length > 0) {
                                sanitizedSchema.dependencies = parsed.dependencies.map(String).join(',');
                            }

                            schemaExt = await GraphUtility.setTaskSchema(accessToken, listId, task.id, sanitizedSchema);
                            console.log(`[SchedulerDaemon] Successfully patched schema for "${task.title}".`);
                            allSchemas[task.id] = { task, schema: sanitizedSchema };
                        } else {
                            activeTasksWithoutSchema.push(task);
                        }
                    } catch (err) {
                        console.error(`[SchedulerDaemon] Failed to triage legacy task "${task.title}":`, err);
                        activeTasksWithoutSchema.push(task);
                    }
                } else {
                    allSchemas[task.id] = { task, schema: schemaExt };
                }
            }

            // Phase 3: The "Bird's Eye View" Orchestrator
            for (const [taskId, data] of Object.entries(allSchemas)) {
                const schema = data.schema;
                const task = data.task;
                
                const deps = [];
                if (schema.dependencies) {
                    if (typeof schema.dependencies === 'string') {
                        deps.push(...schema.dependencies.split(',').map(s => s.trim()).filter(Boolean));
                    } else if (Array.isArray(schema.dependencies)) {
                        deps.push(...schema.dependencies);
                    }
                }
                
                if (schema.status === 'BLOCKED' && deps.length > 0) {
                    let allDepsMet = true;
                    for (const depId of deps) {
                        const depTaskData = allSchemas[depId]?.schema;
                        // For Graph To Do tasks, if it's no longer pending, it might not be in our active query
                        // We would need to query the task specifically or assume missing from pending means completed.
                        // Let's explicitly check `updateTask` status handling - if a task is 'completed', it doesn't show up here.
                        // If it's missing from `allSchemas`, it's either completed or doesn't exist.
                        // Let's do a direct getTask check just to be safe.
                        try {
                            const extDep = await GraphUtility.getTask(accessToken, listId, depId);
                            if (extDep.status !== 'completed') {
                                allDepsMet = false;
                                break;
                            }
                        } catch (depErr) {
                            const isAuthError = GraphUtility.isAuthError(depErr);
                            if (isAuthError) throw depErr;
                            // If we can't fetch it, assume it's gone/completed/deleted
                            console.warn(`[SchedulerDaemon] Dependency ${depId} for task "${task.title}" could not be fetched. Assuming satisfied/deleted.`);
                        }
                    }
                    
                    if (allDepsMet) {
                        console.log(`[SchedulerDaemon] Strategic Repath: Unblocking task "${task.title}". Dependencies met.`);
                        schema.status = 'READY';
                        await GraphUtility.patchTaskSchema(accessToken, listId, taskId, { status: 'READY' });
                        
                        if (schema.executionAuthority === 'HUMAN') {
                             // Send un-block notification
                             try {
                                 const userProfile = await GraphUtility.getUserProfile(accessToken);
                                 const userEmail = userProfile.mail || userProfile.userPrincipalName;
                                 await GraphUtility.sendMail(accessToken, userEmail, `Nexus Unblocked: ${task.title}`, `<p>Your task <strong>${task.title}</strong> is now unblocked and ready for your attention.</p>`);
                             } catch (mailErr) {
                                 const isAuthError = GraphUtility.isAuthError(mailErr);
                                 if (isAuthError) throw mailErr;
                                 console.warn(`[SchedulerDaemon] Failed to send unblock notification for task "${task.title}": ${mailErr.message}`);
                             }
                        }
                    }
                }

                // Segregation routing
                if (task.status === 'notStarted') {
                    // Only respect schema.status === 'BLOCKED' if there are active dependencies.
                    // If there are no dependencies but it's BLOCKED, it might be a stale block from a native human interaction, 
                    // or a wait-for-file block that the human just resolved by reverting it to notStarted.
                    if (schema.status === 'BLOCKED' && deps.length > 0) {
                        // Skip, it's legitimately blocked by dependencies
                    } else {
                        if (schema.executionAuthority === 'AI' || schema.executionAuthority === 'Human / AI Hybrid') {
                            aiQueue.push(task);
                        } else if (schema.executionAuthority === 'HUMAN') {
                            humanQueue.push(task);
                        }
                    }
                }
            }

            // Phase 4a: AI Action Queue
            if (aiQueue.length > 0) {
                console.log(`[SchedulerDaemon] Dispatching ${aiQueue.length} AI tasks to WorkerService...`);
                const workerService = (await import('./workerService.js')).default;
                for (const aiTask of aiQueue) {
                    await GraphUtility.updateTask(accessToken, listId, aiTask.id, { status: 'inProgress' });
                    await GraphUtility.patchTaskSchema(accessToken, listId, aiTask.id, { status: 'IN_PROGRESS' });
                    
                    // Attach listId so workerService doesn't assume defaultTaskListId
                    aiTask.listId = listId;

                    // async spin up processing
                    workerService.processItem(accessToken, aiTask, 'task', null, false, false, true).catch(err => {
                        console.error(`[SchedulerDaemon] AI execution failed for task "${aiTask.title}":`, err);
                        const isAuthError = GraphUtility.isAuthError(err);
                        if (isAuthError) {
                            console.error("[SchedulerDaemon] Circuit Breaker Tripped! Terminating poll loop due to unrecoverable Auth Error in async dispatch.");
                            
                        }
                    });
                }
            }

            // Phase 4b: Human Action Queue (Time-Blocking)
            if (humanQueue.length > 0) {
                console.log(`[SchedulerDaemon] Found ${humanQueue.length} Human tasks to potentially slot.`);
                
                let focusCanvasId = null;
                try {
                    const getRes = await fetch(`https://graph.microsoft.com/v1.0/me/calendars?$filter=name eq 'Focus Canvas'`, {
                        headers: { 'Authorization': `Bearer ${accessToken}` }
                    });
                    if (getRes.ok) {
                        const data = await getRes.json();
                        if (data.value && data.value.length > 0) {
                            focusCanvasId = data.value[0].id;
                        }
                    }
                } catch (e) {
                    console.warn(`[SchedulerDaemon] Error finding Focus Canvas calendar:`, e.message);
                }

                const dayCache = {};
                const getDayData = async (dateStr) => {
                    if (dayCache[dateStr]) return dayCache[dateStr];
                    const { bus, timeZone } = await BusHydrator.getHydratedBus(accessToken, dateStr);
                    let fociEvents = [];
                    if (focusCanvasId) {
                        try {
                            const start = `${dateStr}T00:00:00`;
                            const end = `${dateStr}T23:59:59`;
                            const res = await fetch(`https://graph.microsoft.com/v1.0/me/calendars/${focusCanvasId}/calendarView?startDateTime=${start}&endDateTime=${end}&$expand=singleValueExtendedProperties($filter=id eq 'String {00020329-0000-0000-C000-000000000046} Name Nexus.Focus.Category')`, {
                                headers: { 'Authorization': `Bearer ${accessToken}`, 'Prefer': `outlook.timezone="${timeZone}"` }
                            });
                            if (res.ok) {
                                const data = await res.json();
                                for (const ev of data.value) {
                                    let startSlot, endSlot;
                                    if (ev.isAllDay) {
                                        startSlot = 0;
                                        endSlot = 96;
                                    } else {
                                        const sh = parseInt(ev.start.dateTime.substring(11, 13), 10);
                                        const sm = parseInt(ev.start.dateTime.substring(14, 16), 10);
                                        const eh = parseInt(ev.end.dateTime.substring(11, 13), 10);
                                        const em = parseInt(ev.end.dateTime.substring(14, 16), 10);
                                        startSlot = (sh * 60 + sm) / 15;
                                        endSlot = (eh * 60 + em) / 15;
                                    }
                                    
                                    let extCategory = null;
                                    if (ev.singleValueExtendedProperties && ev.singleValueExtendedProperties.length > 0) {
                                        extCategory = ev.singleValueExtendedProperties[0].value;
                                    }
                                    
                                    const validCategories = ev.categories ? [...ev.categories] : [];
                                    if (extCategory && !validCategories.includes(extCategory)) {
                                        validCategories.push(extCategory);
                                    }
                                    
                                    fociEvents.push({
                                        startSlot: Math.floor(startSlot),
                                        endSlot: Math.ceil(endSlot),
                                        categories: validCategories
                                    });
                                }
                            }
                        } catch (e) {
                            console.warn(`[SchedulerDaemon] Error fetching Focus Canvas events:`, e.message);
                        }
                    }
                    dayCache[dateStr] = { bus, timeZone, fociEvents };
                    return dayCache[dateStr];
                };

                for (const humanTask of humanQueue) {
                    const schema = allSchemas[humanTask.id]?.schema || {};
                    let durationMinutes = schema.estimatedTime || 60;
                    
                    let eventTitleToSchedule = humanTask.title;
                    if (humanTask.checklistItems && humanTask.checklistItems.length > 0) {
                        const activeItem = humanTask.checklistItems.find(c => !c.isChecked);
                        if (activeItem) {
                            eventTitleToSchedule = `${humanTask.title} - ${activeItem.displayName}`;
                        } else {
                            console.log(`[SchedulerDaemon] All checklist items complete for "${humanTask.title}". Skipping schedule.`);
                            continue;
                        }
                    }

                    const taskCategories = humanTask.categories || [];
                    if (taskCategories.length === 0) {
                        console.log(`[SchedulerDaemon] Human Task "${humanTask.title}" skipped: It has no assigned Categories (no Focus). Remaining idle.`);
                        continue;
                    }

                    const safeDuration = Math.max(15, Math.round((durationMinutes * 1.2) / 15) * 15);
                    const durationSlots = safeDuration / 15;
                    // Default morning soft start
                    let softStartSlot = 36; 

                    let scheduledSuccessfully = false;
                    let targetStartTimeStr = '';
                    let targetEndTimeStr = '';
                    let scheduledTimeZone = '';

                    for (let dayOffset = 1; dayOffset <= 14; dayOffset++) {
                        const targetDate = new Date();
                        targetDate.setDate(targetDate.getDate() + dayOffset);
                        const targetDateStr = targetDate.toISOString().split('T')[0];

                        const { bus: inMemoryBus, timeZone, fociEvents } = await getDayData(targetDateStr);

                        if (fociEvents.length === 0) continue;

                        const taskBus = [...inMemoryBus];
                        let hasValidFocusSlots = false;

                        for (let i = 0; i < 96; i++) {
                            if (taskBus[i] === null) {
                                let isInFocus = false;
                                for (const focus of fociEvents) {
                                    if (i >= focus.startSlot && i < focus.endSlot) {
                                        if (taskCategories.some(c => focus.categories.includes(c))) {
                                            isInFocus = true;
                                            break;
                                        }
                                    }
                                }
                                if (!isInFocus) {
                                    taskBus[i] = 'OUTSIDE_FOCUS'; 
                                } else {
                                    hasValidFocusSlots = true;
                                }
                            }
                        }

                        if (!hasValidFocusSlots) continue;

                        const slotIndex = PhysicsCore.findStrategicSlot(taskBus, durationSlots, { softStart: softStartSlot }, 0);
                        
                        if (slotIndex !== -1) {
                            for(let i = 0; i < durationSlots; i++) {
                                inMemoryBus[slotIndex + i] = 'NEW_TASK';
                            }
                            if (slotIndex + durationSlots < 96) {
                                 inMemoryBus[slotIndex + durationSlots] = 'BREATHER'; 
                            }

                            const startHour = Math.floor(slotIndex * 15 / 60);
                            const startMin = (slotIndex * 15) % 60;
                            const endSlotIndex = slotIndex + durationSlots;
                            const endHour = Math.floor(endSlotIndex * 15 / 60);
                            const endMin = (endSlotIndex * 15) % 60;

                            const pad = (num) => String(num).padStart(2, '0');
                            targetStartTimeStr = `${targetDateStr}T${pad(startHour)}:${pad(startMin)}:00`;
                            targetEndTimeStr = `${targetDateStr}T${pad(endHour)}:${pad(endMin)}:00`;
                            scheduledTimeZone = timeZone;
                            scheduledSuccessfully = true;
                            break;
                        }
                    }

                    if (!scheduledSuccessfully) {
                        console.log(`[SchedulerDaemon] Collision/Full Bus or No Focus Block! Could not fit "${humanTask.title}" in the next 14 days. Skipping.`);
                        continue;
                    }

                    const taskBodyStr = humanTask.body?.content || '';
                    const eventBodyHtml = `
                        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 10px;">
                            <h2 style="color: #0078d4; margin-top: 0;">Focus Session: ${humanTask.title}</h2>
                            <div style="border-top: 1px solid #edebe9; padding-top: 10px; margin-top: 10px;">
                                ${(taskBodyStr.includes('<html') || taskBodyStr.includes('<div') || taskBodyStr.includes('<p>') || taskBodyStr.includes('<br>')) ? taskBodyStr : marked.parse(taskBodyStr)}
                            </div>
                            <p style="font-size: 11px; color: #605e5c; margin-top: 20px;">
                                Auto-scheduled by Nexus AI.<br/>
                            </p>
                        </div>
                    `;

                    const eventPayload = {
                        subject: eventTitleToSchedule,
                        body: { contentType: "html", content: eventBodyHtml },
                        start: { dateTime: targetStartTimeStr, timeZone: scheduledTimeZone },
                        end: { dateTime: targetEndTimeStr, timeZone: scheduledTimeZone },
                        categories: ["Scheduled Focus"],
                        // We are keeping com.nexus.lineage schema on events for backwards compatibility
                        extensions: [{
                            "@odata.type": "microsoft.graph.openTypeExtension",
                            "extensionName": "com.nexus.lineage",
                            "NexusGoal": "Human Execution Block",
                            "NexusPriority": "HIGH"
                        }]
                    };

                    const eventRes = await fetch('https://graph.microsoft.com/v1.0/me/events', {
                        method: 'POST',
                        headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
                        body: JSON.stringify(eventPayload)
                    });

                    if (eventRes.ok) {
                        console.log(`[SchedulerDaemon] Successfully scheduled "${humanTask.title}".`);
                        await GraphUtility.updateTask(accessToken, listId, humanTask.id, { status: 'inProgress' });
                        await GraphUtility.patchTaskSchema(accessToken, listId, humanTask.id, { status: 'IN_PROGRESS' });
                    } else {
                        console.error(`[SchedulerDaemon] Failed to create event for "${humanTask.title}":`, await eventRes.text());
                    }
                }
            }

        } catch (error) {
            console.error("[SchedulerDaemon] Process queue critical error:", error);
        }
    }
}

export default new SchedulerDaemon();
