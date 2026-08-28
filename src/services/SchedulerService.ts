
import { MsaGraphClient, SchedulingEngine, TransactionContext, toUtcDateString } from '../engine/core';
import { RoutingService } from './RoutingService';
import { AIFeatureMan } from './AIFeatureMan'; // Use Service
import { Type } from "@google/genai";
import { TaskItem, AllocationResult } from '../engine/types';
import { SLOT_DURATION_MINUTES, ENGINE_CONSTANTS } from '../engine/constants';

export class SchedulerService {
    private graphClient: MsaGraphClient;

    constructor(graphClient: MsaGraphClient) {
        this.graphClient = graphClient;
    }

    public async processQueue(onLog?: (msg: string) => void, options: { useAI: boolean } = { useAI: true }): Promise<AllocationResult[]> {
        const results: AllocationResult[] = [];
        
        onLog?.(`Scheduler Service Started... (Version: ${ENGINE_CONSTANTS.VERSION})`);
        onLog?.(`AI Mode: ${options.useAI ? 'ENABLED' : 'DISABLED'}`);

        const tasks = await RoutingService.getPendingTasks();

        if (tasks.length === 0) {
            onLog?.("Scheduler: Queue empty. No tasks to process.");
            return [];
        }

        onLog?.(`Scheduler: Found ${tasks.length} pending tasks in the bin.`);

        const ai = AIFeatureMan.getInstance();

        // Fetch overall or today's Focus Canvas events (assuming they repeat or we'd fetch a list per day if dynamic)
        const allFociEvents = await RoutingService.getFocusCanvasEvents();
        const parsedFoci = allFociEvents.map(f => {
            let startSlot = 0;
            let endSlot = 96;
            if (!f.isAllDay) {
                const startDate = new Date(f.start);
                const endDate = new Date(f.end);
                startSlot = (startDate.getHours() * 60 + startDate.getMinutes()) / 15;
                endSlot = (endDate.getHours() * 60 + endDate.getMinutes()) / 15;
            }
            return {
                startSlot: Math.floor(startSlot),
                endSlot: Math.ceil(endSlot),
                category: f.category || f.extendedProperties?.['Nexus.Focus.Category']
            };
        });

        // PHASE 1: DIMENSIONAL EXTRACTION
        const analyzedTasks: any[] = [];
        for (const task of tasks) {
            onLog?.(`Analyzing Task: "${task.subject}"...`);

            const taskCategories = task.categories || [];
            if (taskCategories.length === 0) {
                onLog?.(` > Task "${task.subject}" skipped: It has no assigned Categories (no Focus). Remaining idle.`);
                continue;
            }

            // --- Top-Level Node Scheduling ---
            let activeChecklistItem = null;
            if ((task as any).checklistItems && (task as any).checklistItems.length > 0) {
                const uncompletedItems = (task as any).checklistItems.filter((item: any) => item.isChecked !== true);
                if (uncompletedItems.length > 0) {
                    activeChecklistItem = uncompletedItems[0];
                } else {
                    onLog?.(` > All sub-tasks complete for "${task.subject}". Proceeding with parent closure schedule.`);
                }
            }

            if (activeChecklistItem) {
                if (activeChecklistItem.displayName && activeChecklistItem.displayName.includes('[DEPENDS_ON:')) {
                    onLog?.(` > Task "${task.subject}" sub-node suspended (Dependency Pointer Found: ${activeChecklistItem.displayName}).`);
                    continue;
                }
                onLog?.(` > Focusing on active sub-task: "${activeChecklistItem.displayName}"`);
                task.subject = `[Sub-Task] ${task.subject} - ${activeChecklistItem.displayName}`;
            }

            // PRE-FLIGHT FOCUS CHECK
            let hasMatchingFocus = false;
            for (const cat of taskCategories) {
                if (parsedFoci.some(f => f.category === cat)) {
                    hasMatchingFocus = true;
                    break;
                }
            }

            if (!hasMatchingFocus) {
                onLog?.(` > Pre-Flight Focus Check Failed: Task "${task.subject}" has no matching Focus Canvas blocks. Bypassing AI dispatch (Quota Dodging).`);
                
                // Native Due Date Fallback via RoutingService / Graph
                let isoDate = new Date().toISOString().split('T')[0];
                try {
                    const physicsRes = await fetch('/api/physics/due-date', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ durationMinutes: 60, priority: 'MEDIUM' }) // Default values if AI hasn't processed
                    });
                    if (physicsRes.ok) {
                        const physicsData = await physicsRes.json();
                        if (physicsData.isoDate) isoDate = physicsData.isoDate;
                    }
                } catch (e: any) {
                    onLog?.(` > PhysicsCore API error, using default fallback date: ${e.message || e}`);
                    console.error("[SchedulerService] PhysicsCore API Error:", e);
                }
                
                try {
                    const token = localStorage.getItem('nexus_microsoft_token') || localStorage.getItem('microsoft_token'); // RoutingService.STORAGE_KEY_PREFIX + 'microsoft_token'
                    if (token) {
                        await fetch('/api/tasks/update', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                accessToken: token,
                                taskId: task.id,
                                updatePayload: {
                                    dueDateTime: { dateTime: isoDate + 'T00:00:00', timeZone: 'UTC' }
                                }
                            })
                        });
                        onLog?.(` > Native Due Date Fallback: Pushed dueDate (${isoDate}) to Graph API for task "${task.subject}".`);
                    } else {
                        onLog?.(` > Native Due Date Fallback: Failed (No Auth Token)`);
                    }
                } catch (e: any) {
                    onLog?.(` > Native Due Date Fallback: Failed to push dueDate to Graph API. ${e.message}`);
                    console.error("[SchedulerService] Native Due Date Fallback Error:", e);
                }
                continue;
            }
            
            let props: { durationMinutes: number, priority: 'HIGH'|'MEDIUM'|'LOW', preferredTimeOfDay: 'MORNING'|'DAY'|'EVENING' };
            let nativeDuration = task.totalWork && task.totalWork > 0 ? task.totalWork : null;
            const aiEnabled = options.useAI === true;

            if (aiEnabled && !nativeDuration) {
                try {
                    const schedulerInstructions = await RoutingService.getSystemInstructions('SCHEDULER');
                    const contextEnhancedBody = `[SCHEDULING CONSTRAINTS]:\n${schedulerInstructions}\n\n[TASK CONTENT]:\n${task.body}`;
                    
                    onLog?.(` > Requesting Analysis (via Distributor Route B)...`);
                    const rawProps = await ai.callDistributor('QUICK_ANALYSIS', `Analyze Task: ${task.subject}. Context: ${contextEnhancedBody}`, {
                        type: Type.OBJECT,
                        properties: {
                            durationMinutes: { type: Type.NUMBER },
                            priority: { type: Type.STRING, enum: ['HIGH', 'MEDIUM', 'LOW'] },
                            preferredTimeOfDay: { type: Type.STRING, enum: ['MORNING', 'DAY', 'EVENING'] }
                        }
                    });
                    
                    onLog?.(` > Analysis Received.`);

                    props = {
                        durationMinutes: (typeof rawProps?.durationMinutes === 'number') ? rawProps.durationMinutes : 60,
                        priority: rawProps?.priority || 'MEDIUM',
                        preferredTimeOfDay: rawProps?.preferredTimeOfDay || 'MORNING'
                    };
                    onLog?.(` > Properties: ${props.priority} Voltage, ${props.durationMinutes}m Amperage.`);
                } catch (aiError: any) {
                    const msg = aiError.message || 'Error';
                    onLog?.(` > Dispatch Failed (${msg}). Switching to Manual Fallback...`);
                    console.error("[SchedulerService] AI Dispatch Error:", aiError);
                    props = { durationMinutes: 60, priority: 'MEDIUM', preferredTimeOfDay: 'MORNING' };
                }
            } else {
                 if (nativeDuration) {
                     onLog?.(` > Native 'TotalWork' Detected: ${nativeDuration}m.`);
                     props = { durationMinutes: nativeDuration, priority: 'MEDIUM', preferredTimeOfDay: 'MORNING' };
                 } else {
                     onLog?.(` > AI Disabled. Using Standard Physics.`);
                     props = { durationMinutes: 60, priority: 'MEDIUM', preferredTimeOfDay: 'MORNING' };
                 }
            }

            // --- PESSIMISTIC ESTIMATION (Guard Rail) ---
            // Add 20% buffer to estimated duration for context switching, rounded to the nearest 15m slot
            const safeDuration = Math.round((props.durationMinutes * 1.2) / 15) * 15;
            if (safeDuration > props.durationMinutes) {
                onLog?.(` > Guard Rail: Inflated duration ${props.durationMinutes}m -> ${safeDuration}m (Pessimistic Buffer)`);
            }

            if (safeDuration < 15) props.durationMinutes = 15;
            else props.durationMinutes = safeDuration;

            analyzedTasks.push({ task, props });
        }

        // PHASE 2: SORT BY VOLTAGE (Priority)
        onLog?.(`Sorting ${analyzedTasks.length} tasks by Voltage (Priority)...`);
        analyzedTasks.sort((a, b) => {
            const priorityLevels: Record<string, number> = { 'HIGH': 3, 'MEDIUM': 2, 'LOW': 1 };
            return (priorityLevels[b.props.priority] || 2) - (priorityLevels[a.props.priority] || 2);
        });

        // PHASE 3: ALLOCATION / SETTLING
        for (const { task, props } of analyzedTasks) {
            let lastError = "Unknown Error";
            try {
                // --- BREATHER PROTOCOL ---
                const taskSlots = Math.ceil(props.durationMinutes / SLOT_DURATION_MINUTES);
                const breatherSlots = 1; 
                const totalRequiredSlots = taskSlots + breatherSlots;
                
                let scheduledSuccessfully = false;
                
                // MULTI-DAY LOOKAHEAD LOOP
                for (let dayOffset = 0; dayOffset <= 14; dayOffset++) {
                    const targetDate = new Date();
                    targetDate.setDate(targetDate.getDate() + dayOffset);
                    const targetDateStr = toUtcDateString(targetDate);
                    
                    let allocatedSlot = -1;
                    let finalBus = null;
                    
                    try {
                        await this.graphClient.saveBusWithRetry(targetDateStr, (currentBus) => {
                            allocatedSlot = -1;
                            
                            // Apply Focus Masking
                            const taskBus = [...currentBus];
                            let hasValidFocusSlots = false;
                            
                            for (let i = 0; i < 96; i++) {
                                if (taskBus[i] === null) {
                                    let isInFocus = false;
                                    for (const focus of parsedFoci) {
                                        if (i >= focus.startSlot && i < focus.endSlot) {
                                            if (task.categories.includes(focus.category)) {
                                                isInFocus = true;
                                                break;
                                            }
                                        }
                                    }
                                    if (!isInFocus) {
                                        // MASK OUT
                                        taskBus[i] = 'OUTSIDE_FOCUS';
                                    } else {
                                        hasValidFocusSlots = true;
                                    }
                                }
                            }
                            
                            if (!hasValidFocusSlots) {
                                throw new Error('No Focus Canvas slots available on this day for task categories.');
                            }
                            
                            // DRIFT LOGIC ON MASKED BUS
                            let slot = SchedulingEngine.findStrategicSlot(taskBus, totalRequiredSlots, { softStart: props.preferredTimeOfDay === 'MORNING' ? 36 : props.preferredTimeOfDay === 'EVENING' ? 72 : 48 }, 0);
                            
                            // GRADUATION (Constraint Relaxation) ON MASKED BUS
                            if (slot === -1) slot = SchedulingEngine.findGap(taskBus, 0, totalRequiredSlots);
                            
                            if (slot === -1) throw new Error(`Calendar Guard: No contiguous ${totalRequiredSlots * SLOT_DURATION_MINUTES}m block available within Focus limits (Task + Breather).`);
                            
                            allocatedSlot = slot;
                            const safeSubject = task.subject.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 30);
                            const safeId = `Task_${task.id}_${safeSubject}`;
                            const ctx = new TransactionContext();
                            
                            const taskResult = SchedulingEngine.allocate(currentBus, { userId: safeId, startSlot: slot, endSlot: slot + taskSlots, dateContext: targetDateStr }, ctx);
                            let tempBus = taskResult.bus;

                            if ((slot + taskSlots) < tempBus.length) {
                                // @ts-ignore
                                tempBus[slot + taskSlots] = "[[BREATHER]]";
                            }

                            finalBus = tempBus;
                            return tempBus;
                        });

                        if (allocatedSlot !== -1 && finalBus) {
                            await RoutingService.markTaskScheduled(task.id, "00:00"); // Mock time
                            await RoutingService.commitCalendarSnapshot(targetDateStr, finalBus, task.subject);
                            results.push({
                                status: 'SUCCESS' as any,
                                bus: [] as any,
                                audit: { action: 'SCHEDULED', timestamp: Date.now(), userId: task.subject, affectedSlots: [], fingerprint: task.id }
                            });
                            onLog?.(` > Task "${task.subject}" Scheduled with Breather Protocol on ${targetDateStr}.`);
                            scheduledSuccessfully = true;
                            break; // Break the dayOffset loop since it's scheduled
                        }
                    } catch (dayError: any) {
                        // Let it iterate to the next day
                        lastError = dayError.message;
                    }
                }
                
                if (!scheduledSuccessfully) {
                    throw new Error(`Exhausted 14-day lookahead limit. Last error: ${lastError}`);
                }

            } catch (e: any) {
                lastError = e.message || "Unknown error";
                onLog?.(` > Task "${task.subject}" Failed: ${lastError}`);
                console.error(`[SchedulerService] Task "${task.subject}" Failed:`, e);
            }
        }
        return results;
    }
}
