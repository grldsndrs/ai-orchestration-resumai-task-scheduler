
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

        const dateStr = toUtcDateString(new Date());
        // Use AIFeatureMan to ensure robust JSON parsing
        const ai = AIFeatureMan.getInstance();

        for (const task of tasks) {
            let lastError = "Unknown Error";
            try {
                onLog?.(`Analyzing Task: "${task.subject}"...`);
                
                let props: { durationMinutes: number, priority: 'HIGH'|'MEDIUM'|'LOW', preferredTimeOfDay: 'MORNING'|'DAY'|'EVENING' };
                let nativeDuration = task.totalWork && task.totalWork > 0 ? task.totalWork : null;
                const aiEnabled = options.useAI === true;

                if (aiEnabled && !nativeDuration) {
                    try {
                        const schedulerInstructions = await RoutingService.getSystemInstructions('SCHEDULER');
                        const contextEnhancedBody = `[SCHEDULING CONSTRAINTS]:\n${schedulerInstructions}\n\n[TASK CONTENT]:\n${task.body}`;

                        // --- AI FEATURE MAN ROUTING ---
                        // Use QUICK_ANALYSIS (Flash) for simple task parsing
                        // AIFeatureMan handles the string -> object conversion
                        
                        onLog?.(` > Requesting Analysis (via Distributor Route B)...`);
                        
                        // NOTE: This call will BLOCK here if the Distributor Queue is full/waiting for appointment!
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
                // Add 20% buffer to estimated duration for context switching, rounded up to nearest 15m
                const safeDuration = Math.ceil((props.durationMinutes * 1.2) / 15) * 15;
                if (safeDuration > props.durationMinutes) {
                    onLog?.(` > Guard Rail: Inflated duration ${props.durationMinutes}m -> ${safeDuration}m (Pessimistic Buffer)`);
                }

                if (safeDuration < 15) props.durationMinutes = 15;
                else props.durationMinutes = safeDuration;

                // --- BREATHER PROTOCOL ---
                // We need 'durationSlots' for the task, PLUS 1 slot for the breather
                const taskSlots = Math.ceil(props.durationMinutes / SLOT_DURATION_MINUTES);
                const breatherSlots = 1; 
                const totalRequiredSlots = taskSlots + breatherSlots;
                
                // Allocation Logic...
                let allocatedSlot = -1;
                let finalBus = null;
                
                await this.graphClient.saveBusWithRetry(dateStr, (currentBus) => {
                    allocatedSlot = -1;
                    
                    // Strategy: Find a gap big enough for Task + Breather
                    let slot = SchedulingEngine.findStrategicSlot(currentBus, totalRequiredSlots, { softStart: props.preferredTimeOfDay === 'MORNING' ? 36 : props.preferredTimeOfDay === 'EVENING' ? 72 : 48 }, 0);
                    
                    // Fallback: Find ANY gap big enough
                    if (slot === -1) slot = SchedulingEngine.findGap(currentBus, 0, totalRequiredSlots);
                    
                    if (slot === -1) throw new Error(`Calendar Guard: No contiguous ${totalRequiredSlots * SLOT_DURATION_MINUTES}m block available (Task + Breather).`);
                    
                    allocatedSlot = slot;
                    const safeSubject = task.subject.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 30);
                    const safeId = `Task_${task.id}_${safeSubject}`;
                    const ctx = new TransactionContext();
                    
                    // 1. Allocate the TASK slots
                    const taskResult = SchedulingEngine.allocate(currentBus, { userId: safeId, startSlot: slot, endSlot: slot + taskSlots, dateContext: dateStr }, ctx);
                    let tempBus = taskResult.bus;

                    // 2. Allocate the BREATHER slot (if possible within bounds)
                    if ((slot + taskSlots) < tempBus.length) {
                        // We mark the breather slot as 'BREATHER' to block it from being used by other tasks immediately
                        // This effectively acts as a cooldown period
                        // @ts-ignore
                        tempBus[slot + taskSlots] = "[[BREATHER]]";
                    }

                    finalBus = tempBus;
                    return tempBus;
                });

                if (allocatedSlot !== -1 && finalBus) {
                    await RoutingService.markTaskScheduled(task.id, "00:00"); // Mock time
                    await RoutingService.commitCalendarSnapshot(dateStr, finalBus, task.subject);
                    results.push({
                        status: 'SUCCESS' as any,
                        bus: [] as any,
                        audit: { action: 'SCHEDULED', timestamp: Date.now(), userId: task.subject, affectedSlots: [], fingerprint: task.id }
                    });
                    onLog?.(` > Scheduled with Breather Protocol.`);
                }

            } catch (e: any) {
                lastError = e.message || "Unknown error";
                onLog?.(` > Failed: ${lastError}`);
            }
        }
        return results;
    }
}
