import { DistributorStateService } from "./distributorStateService.js";
import { getShortestCoolingTimer } from './modelRegistry.js';
globalThis.getShortestCoolingTimer = getShortestCoolingTimer;

export const MAX_RETRIES = 5;

export class BaseDistributor {
    constructor() {
        this.inbox = [];
        this.latch = [];
        this.pausedQueue = [];
        this.clockState = 'LOW';
        this.dutyCycleInterval = 30000;
        this.cycleStartTime = Date.now();
        this.manualDelegations = new Map();
    }

    enqueue(task) {
        const env = task.envelope || task;
        if (env) {
            if (env.retryCount === undefined) {
                env.retryCount = 0;
            }
            if (env._previousWorkload === undefined) {
                env._previousWorkload = this.calculateWorkloadState(env.payload);
                if (env.payload && Array.isArray(env.payload.chunks)) {
                    env._previousChunkCount = env.payload.chunks.length;
                }
                if (env.payload && typeof env.payload === 'object') {
                    if (env.payload.chunkIndex !== undefined) env._previousChunkIndex = env.payload.chunkIndex;
                    if (env.payload.processedCount !== undefined) env._previousProcessedCount = env.payload.processedCount;
                }
            }
        }
        this.inbox.push(task);
        this.onQueueModified();
    }

    calculateWorkloadState(payload) {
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

    checkForwardProgress(env) {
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

        // Record the current state as previous state for subsequent cycles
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
    stepTRise() {
        const now = Date.now();
        console.log("[BaseDistributor] ↗️ [Phase 1: T_Rise] RISING EDGE. Latching eligible tasks from inbox...");

        // FSM S7→S1: Check pausedQueue for tasks that have cooled down.
        if (this.pausedQueue.length > 0) {
            let shouldFlush = false;
            try {
                if (typeof globalThis.getShortestCoolingTimer === 'function') {
                    shouldFlush = (globalThis.getShortestCoolingTimer() <= this.dutyCycleInterval);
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
            const readyTasks = [];
            const remainingInbox = [];

            for (const task of this.inbox) {
                const env = task.envelope || task;
                const requeuedAt = env.requeuedAt || task.requeuedAt;
                if (requeuedAt && (now - requeuedAt < minWait)) {
                    console.log(`[BaseDistributor] ⏳ Task ${env.id || task.id} requeued ${now - requeuedAt}ms ago (< ${minWait}ms). Holding in inbox for next clock tick.`);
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
    stepTHigh() {
        console.log(`[BaseDistributor] 🔒 [Phase 2: T_High] HIGH STATE (Isolation). Latched: ${this.latch.length}, Remaining Inbox: ${this.inbox.length}. Gate closed.`);
    }

    /**
     * Phase 3: The Falling Edge (T_Fall) — Execution Phase
     * The register discharges. Takes contents of latch, passes to executeBatch, and immediately clears latch.
     */
    async stepTFall() {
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
    stepTLow() {
        console.log(`[BaseDistributor] ⏳ [Phase 4: T_Low] LOW STATE (Feedback/Cooldown). Register cycle complete.`);
    }

    async evaluateCycle() {
        const now = Date.now();
        if (now - this.cycleStartTime >= this.dutyCycleInterval) {
            this.cycleStartTime = now;
            this.stepTRise();
            this.stepTHigh();
            await this.stepTFall();
            this.stepTLow();
        }
    }

    async forceFlush(route) {
        if (route) {
            console.log(`[BaseDistributor] 🚨 EMERGENCY FLUSH: Moving inbox to latch without execution (Target: ${route})`);
        }
        const now = Date.now();
        const minWait = 10000;
        const readyTasks = [];
        const remainingInbox = [];

        for (const task of this.inbox) {
            const env = task.envelope || task;
            const requeuedAt = env.requeuedAt || task.requeuedAt;
            if (requeuedAt && (now - requeuedAt < minWait)) {
                console.log(`[BaseDistributor] ⏳ Task ${env.id || task.id} requeued ${now - requeuedAt}ms ago (< ${minWait}ms). Holding in inbox despite flush.`);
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
    
    handleTaskResult(task, result, isHumanApiLocked = false) {
        // Backend task.envelope or just task? In BackendDistributor enqueue wraps it in {envelope, resolve, ...}
        // Let's assume the subclass passes the wrapped task object that has the envelope property.
        const env = task.envelope || task;
        if (task.handled) return;

        const maxRetries = env.config?.maxRetries || env.maxRetries || MAX_RETRIES;

        // BACKPRESSURE HANDLING
        if (result && typeof result === 'object' && result.status === 'WAIT') {
             const reason = result.reason || 'Unknown';
             const isDaily = reason.includes('DAILY_LIMIT');
             console.warn(`[BaseDistributor] 🛑 Backpressure: ${env.id} -> ${reason}. ${isDaily ? 'Persisting in Queue (Long Wait Strategy).' : 'Re-queuing for next cycle.'}`);

             const progressMade = this.checkForwardProgress(env);
             if (progressMade) {
                 console.log(`[BaseDistributor] 📈 Forward progress detected for task ${env.id} during backpressure. Resetting retryCount to 0.`);
                 env.retryCount = 0;
             } else {
                 env.retryCount = (env.retryCount || 0) + 1;
             }

             if (env.retryCount >= maxRetries && !progressMade) {
                 console.error(`[BaseDistributor] ❌ Task ${env.id} reached MAX_RETRIES (${maxRetries}) on WAIT without workload reduction.`);
                 if (task.reject) {
                     task.reject(new Error(`TASK_FAILED_MAX_RETRIES: Task reached MAX_RETRIES (${maxRetries}) without workload reduction.`));
                 }
                 task.handled = true;
                 this.onTaskRecovered(env.id);
                 return;
             }

             if (isDaily) {
                 this.pausedQueue.push(task);
             } else {
                 const now = Date.now();
                 env.requeuedAt = now;
                 if (task !== env) task.requeuedAt = now;
                 this.inbox.push(task); // Retry on next clock cycle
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
                 if (task.resolve) {
                     const realReason = result.reason || "Unknown API Failure";
                     console.warn(`[BaseDistributor] ⚠️ Route Aborted: ${env.id} (Model Type: ${env.type}). Reason: ${realReason}. Final retry reached. Triggering frontend fallback.`);
                     task.resolve(result);
                 } else if (task.reject) {
                     task.reject(new Error(`TASK_FAILED_MAX_RETRIES: Task reached MAX_RETRIES (${maxRetries}) without workload reduction.`));
                 }
                 task.handled = true;
                 this.onTaskRecovered(env.id);
                 return;
             }

             console.warn(`[BaseDistributor] 🔁 Re-queuing EXHAUSTED_DELEGATE task ${env.id} (Retry ${env.retryCount}/${maxRetries}).`);
             
             const isBackground = Boolean(
                 env.priority === 'BACKGROUND' ||
                 task.isBackground ||
                 task.background ||
                 (task.envelope && (task.envelope.isBackground || task.envelope.background)) ||
                 env.isBackground ||
                 env.background ||
                 (env.id && (env.id.startsWith('print_') || env.id.startsWith('ingest_')))
             );

             if (result.reason === 'ALL_ROUTES_LOCKED' && (!task.resolve || isBackground)) {
                 console.warn(`[BaseDistributor] 🧊 ALL SILICON ROUTES EXHAUSTED for ${env.id}. Suspending task in paused queue.`);
                 this.pausedQueue.push(task);
                 
                 console.log(`[BaseDistributor] 👨‍💻 Routing to HAPI Matrix (Outlook/ToDo fallback) for ${env.id}`);
                 this.onTaskDelegated(task, "Silicon resources exhausted. Manual formatting required. " + (result.result?.prompt || JSON.stringify(env.payload)));
                 return;
             }
             
             if (task.resolve && !isBackground) {
                 const realReason = result.reason || "Unknown API Failure";
                 console.warn(`[BaseDistributor] ⚠️ Route Aborted: ${env.id} (Model Type: ${env.type}). Reason: ${realReason}. Synchronous API task. Triggering frontend fallback.`);
                 task.resolve(result);
                 task.handled = true;
             } else {
                 if (isHumanApiLocked) {
                     this.pausedQueue.push(task);
                 } else {
                     const now = Date.now();
                     env.requeuedAt = now;
                     if (task !== env) task.requeuedAt = now;
                     this.inbox.push(task); // Retry on next clock cycle
                     this.onQueueModified();
                 }
                 this.onTaskDelegated(task, result.result?.prompt || env.payload);
             }
             return;
        }
        // SUCCESS
        if (result && result.result && result.result.next_interaction_id) {
             try {
                 const state = DistributorStateService.readState();
                 state.interactionState = state.interactionState || {};
                 // Use the modelName/targetAgent as the A2A thread ID
                 const threadId = env.metadata?.threadId || env.metadata?.conversationId || env.targetAgent || env.config?.agent || env.payload?.agent || env.id || 'unknown';
                 state.interactionState[threadId] = result.result.next_interaction_id;
                 DistributorStateService.writeState(state);
                 console.log(`[BaseDistributor] 💾 Saved next_interaction_id for thread: ${threadId}`);
             } catch (e) {
                 console.error('[BaseDistributor] Failed to save next_interaction_id:', e);
             }
        } else if (result && result.result && result.result.text) {
             console.log(`[BaseDistributor] ✅ SUCCESS for task ${task.id}`);
        }

        this.onTaskRecovered(env.id);
        if (task.resolve) task.resolve(result);
        task.handled = true;
    }

    handleTaskFailure(task, error, isHumanApiLocked = false) {
        const env = task.envelope || task;
        if (task.handled) return;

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
            if (task.reject) {
                task.reject(error || new Error(`TASK_FAILED_MAX_RETRIES: Task reached MAX_RETRIES (${maxRetries}) without workload reduction.`));
            }
            task.handled = true;
            this.onTaskRecovered(env.id);
            return;
        }

        console.warn(`[BaseDistributor] 🔁 Re-queuing failed task ${env.id} (Retry ${env.retryCount}/${maxRetries}).`);
        const now = Date.now();
        env.requeuedAt = now;
        if (task !== env) task.requeuedAt = now;
        if (isHumanApiLocked) {
            this.pausedQueue.push(task);
        } else {
            this.inbox.push(task);
            this.onQueueModified();
        }
    }

    // --- MANUAL RESOLUTION (EXHAUSTED DELEGATES) ---

    resolveManual(id, manualResult) {
        if (this.manualDelegations.has(id)) {
            const handlers = this.manualDelegations.get(id);
            handlers.resolve(manualResult);
            this.manualDelegations.delete(id);
            console.log(`[BaseDistributor] 👨‍💻 Manually resolved external task: ${id}`);
            this.onTaskRecovered(id);
            return;
        }

        const task = this.extractTaskFromQueues(id);
        if (task) {
            task.handled = true;
            if (task.resolve) task.resolve(manualResult);
            console.log(`[BaseDistributor] 👨‍💻 Manually resolved task: ${id}`);
            const envId = (task.envelope && task.envelope.id) ? task.envelope.id : task.id;
            this.onTaskRecovered(envId);
        } else {
            console.warn(`[BaseDistributor] Could not find task ${id} for manual resolution.`);
        }
    }

    rejectManual(id, reason = 'Cancelled by user') {
        if (this.manualDelegations.has(id)) {
            const handlers = this.manualDelegations.get(id);
            handlers.reject(new Error(reason));
            this.manualDelegations.delete(id);
            console.log(`[BaseDistributor] 👨‍💻 Manually rejected external task: ${id}`);
            this.onTaskRecovered(id);
            return;
        }

        const task = this.extractTaskFromQueues(id);
        if (task) {
            task.handled = true;
            if (task.reject) task.reject(new Error(reason));
            console.log(`[BaseDistributor] 👨‍💻 Manually rejected task: ${id}`);
            const envId = (task.envelope && task.envelope.id) ? task.envelope.id : task.id;
            this.onTaskRecovered(envId);
        } else {
            console.warn(`[BaseDistributor] Could not find task ${id} for manual rejection.`);
        }
    }

    extractTaskFromQueues(id) {
        let task;
        
        const inboxIndex = this.inbox.findIndex(e => (e.envelope ? e.envelope.id : e.id) === id);
        const pausedIndex = this.pausedQueue.findIndex(e => (e.envelope ? e.envelope.id : e.id) === id);
        
        if (inboxIndex !== -1) {
            task = this.inbox[inboxIndex];
            this.inbox.splice(inboxIndex, 1);
            this.onQueueModified();
        } else if (pausedIndex !== -1) {
            task = this.pausedQueue[pausedIndex];
            this.pausedQueue.splice(pausedIndex, 1);
        } else {
            const latchIndex = this.latch.findIndex(e => (e.envelope ? e.envelope.id : e.id) === id);
            if (latchIndex !== -1) {
                task = this.latch[latchIndex];
                this.latch.splice(latchIndex, 1);
            }
        }
        return task;
    }

    onQueueModified() {}
    onTaskDelegated(task, prompt) {}
    onTaskRecovered(id) {}

    async executeBatch(latch) {
        throw new Error("NotImplementedError: executeBatch must be implemented by subclass");
    }

    synchronizeClock() {
        throw new Error("NotImplementedError: synchronizeClock must be implemented by subclass");
    }
}
