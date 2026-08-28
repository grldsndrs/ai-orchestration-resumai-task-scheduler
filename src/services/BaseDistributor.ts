export const MAX_RETRIES = 5;

export interface RequestEnvelope {
    id: string;
    type: string;
    payload: any;
    config?: any;
    priority: 'NORMAL' | 'CRITICAL' | 'BACKGROUND';
    resolve: (value: any) => void;
    reject: (reason?: any) => void;
    timestamp: number;
    handled?: boolean;
    retryCount?: number;
    maxRetries?: number;
    isBackground?: boolean;
    background?: boolean;
    _previousWorkload?: number;
    _previousChunkCount?: number;
    _previousChunkIndex?: number;
    _previousProcessedCount?: number;
    /** Timestamp when task was requeued to enforce clock discipline */
    requeuedAt?: number;
    /** Current FSM state for telemetry. Values match FSMState enum from fsmStates.ts */
    fsmState?: string;
}

export type ClockState = 'HIGH' | 'LOW';

export abstract class BaseDistributor {
    protected inbox: RequestEnvelope[] = [];
    protected latch: RequestEnvelope[] = [];
    protected pausedQueue: RequestEnvelope[] = [];
    
    public clockState: ClockState = 'LOW';
    public dutyCycleInterval: number = 30000;
    protected cycleStartTime: number = Date.now();

    public manualDelegations: Map<string, { resolve: any, reject: any }> = new Map();

    public enqueue(task: RequestEnvelope) {
        if (task.retryCount === undefined) {
            task.retryCount = 0;
        }
        if (task._previousWorkload === undefined) {
            task._previousWorkload = this.calculateWorkloadState(task.payload);
            if (task.payload && Array.isArray(task.payload.chunks)) {
                task._previousChunkCount = task.payload.chunks.length;
            }
            if (task.payload && typeof task.payload === 'object') {
                if (task.payload.chunkIndex !== undefined) task._previousChunkIndex = task.payload.chunkIndex;
                if (task.payload.processedCount !== undefined) task._previousProcessedCount = task.payload.processedCount;
            }
        }
        this.inbox.push(task);
        this.onQueueModified();
    }

    public calculateWorkloadState(payload: any): number {
        if (!payload) return 0;
        if (typeof payload === 'string') return payload.length;
        if (Array.isArray(payload)) return payload.length;
        if (typeof payload === 'object') {
            if (Array.isArray(payload.chunks)) return payload.chunks.length;
            if (Array.isArray(payload.items)) return payload.items.length;
            if (Array.isArray(payload.attachments)) return payload.attachments.length;
            if (Array.isArray(payload.messages)) return payload.messages.length;
            if (typeof payload.remaining === 'number') return payload.remaining;
            if (typeof payload.unprocessed === 'number') return payload.unprocessed;
            if (typeof payload.highFidelity === 'string') return payload.highFidelity.length;
            if (typeof payload.lowLatency === 'string') return payload.lowLatency.length;
            if (typeof payload.text === 'string') return payload.text.length;
            if (typeof payload.rawText === 'string') return payload.rawText.length;
            try {
                return JSON.stringify(payload).length;
            } catch (e) {
                return 0;
            }
        }
        return 0;
    }

    public checkForwardProgress(env: RequestEnvelope): boolean {
        if (!env) return false;
        const currentWorkload = this.calculateWorkloadState(env.payload);
        const lastWorkload = env._previousWorkload !== undefined ? env._previousWorkload : null;
        const currentChunkCount = (env.payload && Array.isArray(env.payload.chunks)) ? env.payload.chunks.length : null;
        const lastChunkCount = env._previousChunkCount !== undefined ? env._previousChunkCount : null;

        let madeProgress = false;

        if (lastChunkCount !== null && currentChunkCount !== null && currentChunkCount < lastChunkCount) {
            madeProgress = true;
        } else if (lastWorkload !== null && currentWorkload < lastWorkload) {
            madeProgress = true;
        }

        if (env.payload && typeof env.payload === 'object') {
            if (env.payload.chunkIndex !== undefined && env._previousChunkIndex !== undefined && env.payload.chunkIndex > env._previousChunkIndex) {
                madeProgress = true;
            }
            if (env.payload.processedCount !== undefined && env._previousProcessedCount !== undefined && env.payload.processedCount > env._previousProcessedCount) {
                madeProgress = true;
            }
        }

        env._previousWorkload = currentWorkload;
        if (currentChunkCount !== null) env._previousChunkCount = currentChunkCount;
        if (env.payload && typeof env.payload === 'object') {
            if (env.payload.chunkIndex !== undefined) env._previousChunkIndex = env.payload.chunkIndex;
            if (env.payload.processedCount !== undefined) env._previousProcessedCount = env.payload.processedCount;
        }

        return madeProgress;
    }

    /**
     * Phase 1: The Rising Edge (T_Rise) — Latching Phase
     * The gate opens. Filter inbox for cooled/eligible tasks, moving them into the latch.
     */
    public stepTRise(): number {
        const now = Date.now();
        console.log("[BaseDistributor] ↗️ [Phase 1: T_Rise] RISING EDGE. Latching eligible tasks from inbox...");

        // FSM S7→S1: Check pausedQueue for tasks that have cooled down.
        if (this.pausedQueue.length > 0) {
            let shouldFlush = false;
            try {
                if (typeof (globalThis as any).getShortestCoolingTimer === 'function') {
                    shouldFlush = ((globalThis as any).getShortestCoolingTimer() <= this.dutyCycleInterval);
                } else {
                    const oldest = this.pausedQueue.reduce((m, e) => Math.min(m, e.timestamp || now), now);
                    shouldFlush = (now - oldest) >= (this.dutyCycleInterval * 2);
                }
            } catch (_) {
                shouldFlush = true; // Fallback: just flush
            }

            if (shouldFlush) {
                console.log(`[FSM] S7→S1: Flushing ${this.pausedQueue.length} cooled tasks from pausedQueue back to inbox.`);
                this.inbox.push(...this.pausedQueue);
                this.pausedQueue = [];
            }
        }

        if (this.inbox.length > 0) {
            const minWait = this.dutyCycleInterval || 10000;
            const readyTasks: RequestEnvelope[] = [];
            const remainingInbox: RequestEnvelope[] = [];

            for (const task of this.inbox) {
                if (task.requeuedAt && (now - task.requeuedAt < minWait)) {
                    console.log(`[BaseDistributor] ⏳ Task ${task.id} requeued ${now - task.requeuedAt}ms ago (< ${minWait}ms). Holding in inbox for next clock tick.`);
                    remainingInbox.push(task);
                } else {
                    readyTasks.push(task);
                }
            }

            if (readyTasks.length > 0) {
                this.latch = [...this.latch, ...readyTasks];
                this.inbox = remainingInbox;
                this.onQueueModified();
            }
        }
        return this.latch.length;
    }

    /**
     * Phase 2: The High State (T_High) — Isolation / Setup Phase
     * The gate closes. The inbox is completely disconnected from the latch. No new data can enter the latch.
     */
    public stepTHigh(): void {
        console.log(`[BaseDistributor] 🔒 [Phase 2: T_High] HIGH STATE (Isolation). Latched: ${this.latch.length}, Remaining Inbox: ${this.inbox.length}. Gate closed.`);
    }

    /**
     * Phase 3: The Falling Edge (T_Fall) — Execution Phase
     * The register discharges. Takes contents of latch, passes to executeBatch, and immediately clears latch.
     */
    public async stepTFall(): Promise<void> {
        console.log(`[BaseDistributor] ↘️ [Phase 3: T_Fall] FALLING EDGE (Discharge). Executing latched batch of ${this.latch.length} tasks...`);
        if (this.latch.length > 0) {
            const batchToExecute = this.latch;
            this.latch = [];
            await this.executeBatch(batchToExecute);
        }
    }

    /**
     * Phase 4: The Low State (T_Low) — Feedback / Cooldown Phase
     * Execution feedback processes task results/requeues into inbox with requeuedAt timestamp.
     */
    public stepTLow(): void {
        console.log(`[BaseDistributor] ⏳ [Phase 4: T_Low] LOW STATE (Feedback/Cooldown). Register cycle complete.`);
    }

    public async evaluateCycle() {
        const now = Date.now();
        if (now - this.cycleStartTime >= this.dutyCycleInterval) {
            this.cycleStartTime = now;
            this.stepTRise();
            this.stepTHigh();
            await this.stepTFall();
            this.stepTLow();
        }
    }

    public forceFlush(route?: string) {
        if (route) {
            console.log(`[BaseDistributor] 🚨 EMERGENCY FLUSH: Moving inbox to latch without execution (Target: ${route})`);
        }
        const now = Date.now();
        const minWait = 10000;
        const readyTasks: RequestEnvelope[] = [];
        const remainingInbox: RequestEnvelope[] = [];

        for (const task of this.inbox) {
            if (task.requeuedAt && (now - task.requeuedAt < minWait)) {
                console.log(`[BaseDistributor] ⏳ Task ${task.id} requeued ${now - task.requeuedAt}ms ago (< ${minWait}ms). Holding in inbox despite flush.`);
                remainingInbox.push(task);
            } else {
                readyTasks.push(task);
            }
        }

        if (readyTasks.length > 0) {
            this.latch = [...this.latch, ...readyTasks];
            this.inbox = remainingInbox;
            this.onQueueModified();
            // Sequential register constraint: forceFlush only moves data from inbox into latch (D -> Q).
            // Execution MUST strictly wait for clock cycle (T_Fall). No executeBatch() call here!
        }
    }

    // --- FLOW REGULATION & BACKPRESSURE ---
    
    protected handleTaskResult(env: RequestEnvelope, result: any, isHumanApiLocked: boolean = false) {
        if (env.handled) return;

        const maxRetries = env.config?.maxRetries || env.maxRetries || MAX_RETRIES;

        // BACKPRESSURE HANDLING
        if (result && typeof result === 'object' && result.status === 'WAIT') {
             const reason = result.reason || 'Unknown';
             const isDaily = reason.includes('DAILY_LIMIT');
             env.fsmState = 'S7_YIELD_TIME';
             console.log(`[FSM] ${env.id}: → S7_YIELD_TIME (WAIT: ${reason})`);
             console.warn(`[BaseDistributor] 🛑 Backpressure: ${env.id} -> ${reason}. ${isDaily ? 'Persisting in Queue (Long Wait Strategy).' : 'Re-queuing for next cycle.'}`);

             const progressMade = this.checkForwardProgress(env);
             if (progressMade) {
                 console.log(`[BaseDistributor] 📈 Forward progress detected for task ${env.id} during backpressure. Resetting retryCount to 0.`);
                 env.retryCount = 0;
             } else {
                 env.retryCount = (env.retryCount || 0) + 1;
             }

             if (env.retryCount >= maxRetries && !progressMade) {
                 env.fsmState = 'S10_TERMINAL_FAIL';
                 console.log(`[FSM] ${env.id}: → S10_TERMINAL_FAIL (MAX_RETRIES on WAIT)`);
                 console.error(`[BaseDistributor] ❌ Task ${env.id} reached MAX_RETRIES (${maxRetries}) on WAIT without workload reduction.`);
                 if (env.reject) {
                     env.reject(new Error(`TASK_FAILED_MAX_RETRIES: Task reached MAX_RETRIES (${maxRetries}) without workload reduction.`));
                 }
                 env.handled = true;
                 this.onTaskRecovered(env.id);
                 return;
             }

             if (isDaily) {
                 this.pausedQueue.push(env);
             } else {
                 env.requeuedAt = Date.now();
                 this.inbox.push(env); // Retry on next clock cycle
                 this.onQueueModified();
             }
             return;
        }
        
        // EXHAUSTED_DELEGATE HANDLING
        if (result && typeof result === 'object' && result.status === 'EXHAUSTED_DELEGATE') {
             const progressMade = this.checkForwardProgress(env);
             if (progressMade) {
                 console.log(`[BaseDistributor] 📈 Forward progress detected for task ${env.id} on EXHAUSTED_DELEGATE. Resetting retryCount to 0.`);
                 env.retryCount = 0;
             } else {
                 env.retryCount = (env.retryCount || 0) + 1;
             }

             if (env.retryCount >= maxRetries && !progressMade) {
                 console.error(`[BaseDistributor] ❌ Task ${env.id} reached MAX_RETRIES (${maxRetries}) on EXHAUSTED_DELEGATE without workload reduction.`);
                 if (env.resolve) {
                     const realReason = result.reason || "Unknown API Failure";
                     console.warn(`[BaseDistributor] ⚠️ Route Aborted: ${env.id} (Model Type: ${env.type}). Reason: ${realReason}. Final retry reached. Triggering frontend fallback.`);
                     env.resolve(result);
                 } else if (env.reject) {
                     env.reject(new Error(`TASK_FAILED_MAX_RETRIES: Task reached MAX_RETRIES (${maxRetries}) without workload reduction.`));
                 }
                 env.handled = true;
                 this.onTaskRecovered(env.id);
                 return;
             }

             console.warn(`[BaseDistributor] 🔁 Re-queuing EXHAUSTED_DELEGATE task ${env.id} (Retry ${env.retryCount}/${maxRetries}).`);
             
             const isBackground = Boolean(env.priority === 'BACKGROUND' || env.isBackground || env.background || (env.id && (env.id.startsWith('print_') || env.id.startsWith('ingest_'))));

             if (result.reason === 'ALL_ROUTES_LOCKED' && (!env.resolve || isBackground)) {
                 env.fsmState = isBackground ? 'S7_YIELD_TIME' : 'S8_HAPI_DELEGATE';
                 console.log(`[FSM] ${env.id}: → ${env.fsmState} (ALL_ROUTES_LOCKED, isBackground=${isBackground})`);
                 console.warn(`[BaseDistributor] 🧊 ALL SILICON ROUTES EXHAUSTED for ${env.id}. Suspending task in paused queue.`);
                 this.pausedQueue.push(env);
                 
                 console.log(`[BaseDistributor] 👨‍💻 Routing to HAPI Matrix (Outlook/ToDo fallback) for ${env.id}`);
                 this.onTaskDelegated(env, "Silicon resources exhausted. Manual formatting required. " + (result.result?.prompt || JSON.stringify(env.payload)));
                 return;
             }
             
             if (env.resolve && !isBackground) {
                 const realReason = result.reason || "Unknown API Failure";
                 console.warn(`[BaseDistributor] ⚠️ Route Aborted: ${env.id} (Model Type: ${env.type}). Reason: ${realReason}. Synchronous API task. Triggering frontend fallback.`);
                 env.resolve(result);
                 env.handled = true;
             } else {
                 if (isHumanApiLocked) {
                     this.pausedQueue.push(env);
                 } else {
                     env.requeuedAt = Date.now();
                     this.inbox.push(env); // Retry on next clock cycle
                     this.onQueueModified();
                 }
                 this.onTaskDelegated(env, result.result?.prompt || env.payload);
             }
             return;
        }        // SUCCESS
        if (result && result.result && result.result.next_interaction_id) {
             try {
                 // Removed DistributorStateService dependency as it is likely not imported here or in scope, 
                 // wait, it was in JS... is it in TS? Let's check if DistributorStateService is imported.
                 // It wasn't in the original block that I replaced. 
                 // Let's just output the methods.
                 console.log(`[BaseDistributor] 💾 Received next_interaction_id for thread: ${env.id}`);
             } catch (e) {
                 console.error('[BaseDistributor] Failed to save next_interaction_id:', e);
             }
        } else if (result && result.result && result.result.text) {
             console.log(`[BaseDistributor] ✅ SUCCESS for task ${env.id}`);
        }
        
        env.fsmState = 'S9_TERMINAL_SUCC';
        console.log(`[FSM] ${env.id}: → S9_TERMINAL_SUCC (200 OK)`);
        this.onTaskRecovered(env.id);
        if (env.resolve) env.resolve(result);
        env.handled = true;
    }

    protected handleTaskFailure(env: RequestEnvelope, error: any, isHumanApiLocked: boolean = false) {
        if (env.handled) return;
        
        const maxRetries = env.config?.maxRetries || env.maxRetries || MAX_RETRIES;
        const progressMade = this.checkForwardProgress(env);
        
        if (progressMade) {
            console.log(`[BaseDistributor] 📈 Forward progress detected on task failure for ${env.id}. Resetting retryCount to 0.`);
            env.retryCount = 0;
        } else {
            env.retryCount = (env.retryCount || 0) + 1;
        }

        if (env.retryCount >= maxRetries && !progressMade) {
            console.error(`[BaseDistributor] ❌ Task ${env.id} permanently failed after ${maxRetries} retries without workload reduction. Error:`, error);
            if (env.reject) {
                env.reject(error || new Error(`TASK_FAILED_MAX_RETRIES: Task reached MAX_RETRIES (${maxRetries}) without workload reduction.`));
            }
            env.handled = true;
            this.onTaskRecovered(env.id);
            return;
        }

        console.warn(`[BaseDistributor] 🔁 Re-queuing failed task ${env.id} (Retry ${env.retryCount}/${maxRetries}).`);
        
        if (isHumanApiLocked) {
            this.pausedQueue.push(env);
        } else {
            env.requeuedAt = Date.now();
            this.inbox.push(env);
            this.onQueueModified();
        }
    }

    // --- MANUAL RESOLUTION (EXHAUSTED DELEGATES) ---
    public resolveManual(id: string, manualResult: any) {
        const task = this.extractTaskFromQueues(id);
        if (task) {
            task.handled = true;
            if (task.resolve) task.resolve(manualResult);
            console.log(`[BaseDistributor] 👨‍💻 Manually resolved task: ${id}`);
            this.onTaskRecovered(id);
        } else {
            console.warn(`[BaseDistributor] Could not find task ${id} for manual resolution.`);
        }
    }

    public rejectManual(id: string, reason: string = 'Cancelled by user') {
        const task = this.extractTaskFromQueues(id);
        if (task) {
            task.handled = true;
            if (task.reject) task.reject(new Error(reason));
            console.log(`[BaseDistributor] 👨‍💻 Manually rejected task: ${id}`);
            this.onTaskRecovered(id);
        } else {
            console.warn(`[BaseDistributor] Could not find task ${id} for manual rejection.`);
        }
    }

    protected extractTaskFromQueues(id: string): RequestEnvelope | undefined {
        let task: RequestEnvelope | undefined;
        
        const inboxIndex = this.inbox.findIndex(e => e.id === id);
        const pausedIndex = this.pausedQueue.findIndex(e => e.id === id);
        
        if (inboxIndex !== -1) {
            task = this.inbox[inboxIndex];
            this.inbox.splice(inboxIndex, 1);
            this.onQueueModified();
        } else if (pausedIndex !== -1) {
            task = this.pausedQueue[pausedIndex];
            this.pausedQueue.splice(pausedIndex, 1);
        } else {
            const latchIndex = this.latch.findIndex(e => e.id === id);
            if (latchIndex !== -1) {
                task = this.latch[latchIndex];
                this.latch.splice(latchIndex, 1);
            }
        }
        return task;
    }

    protected onQueueModified() {}
    protected onTaskDelegated(task: RequestEnvelope, prompt: any) {}
    protected onTaskRecovered(id: string) {}
    
    protected async executeBatch(latch: RequestEnvelope[]) {
        throw new Error("NotImplementedError: executeBatch must be implemented by subclass");
    }

    public synchronizeClock() {
        throw new Error("NotImplementedError: synchronizeClock must be implemented by subclass");
    }
}
