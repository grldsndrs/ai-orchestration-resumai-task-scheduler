import { DistributorStateService } from './distributorStateService.js';
import { executeAiRequest } from './aiExecutor.js';
import { BaseDistributor } from './baseDistributor.js';
import { DigitalCircuitClock } from './DigitalCircuitClock.js';

class BackendDistributor extends BaseDistributor {
    constructor(stateCallback = null, localState = null) {
        super();
        this.isProcessing = false;
        this.pollInterval = null;
        this.digitalClock = null;
        this.pausedQueue = [];
        this.manualDelegations = new Map();
        
        this.isRoot = !stateCallback;
        this.stateCallback = stateCallback;
        this.localState = localState;
    }

    getState() {
        return this.isRoot ? DistributorStateService.readState() : (this.localState || {});
    }

    updateState(newState) {
        this.localState = newState;
        if (this.isRoot) {
            DistributorStateService.writeState(newState);
        } else if (this.stateCallback) {
            this.stateCallback(newState); // Bubble up to parent
        }
    }

    createChildQueue() {
        return new BackendDistributor((bubbledState) => {
            this.updateState(bubbledState);
        }, JSON.parse(JSON.stringify(this.getState())));
    }


    start() {
        if (this.pollInterval) return;
        this.synchronizeClock();
        console.log('[BackendDistributor] Started subordinate polling.');
    }

    stop() {
        if (this.pollInterval) {
            clearInterval(this.pollInterval);
            this.pollInterval = null;
        }
        if (this.digitalClock) {
            this.digitalClock.stop();
            this.digitalClock = null;
        }
    }

    async enqueue(envelope, agentTools = null) {
        return new Promise((resolve, reject) => {
            super.enqueue({
                envelope,
                agentTools,
                resolve,
                reject,
                timestamp: Date.now()
            });
        });
    }

    synchronizeClock() {
        this.pollInterval = setInterval(async () => {
            if (this.isProcessing) return;
            try {
                const state = this.getState();
                const now = Date.now();
                
                if (state.masterEpoch) {
                    if (!this.digitalClock) {
                        const delta = now - state.masterEpoch;
                        const period = 30000;
                        const phaseOffset = period - (delta % period);
                        
                        this.digitalClock = new DigitalCircuitClock({
                            frequencyHz: 1 / 30,
                            dutyCycle: 0.5,
                            phaseOffset: phaseOffset,
                            onRisingEdge: (ptr, state) => {
                                console.log('[BackendDistributor] ↗️ [Phase 1: T_Rise] RISING EDGE (Clock Sync). Latching inbox...');
                                this.stepTRise();
                                this.stepTHigh();
                            },
                            onFallingEdge: async (ptr, state) => {
                                console.log('[BackendDistributor] ↘️ [Phase 3: T_Fall] FALLING EDGE (Clock Sync). Discharging latch to execution...');
                                this.isProcessing = true;
                                await this.stepTFall();
                                const s = this.getState();
                                this.updateState({...s, backendLastTick: Date.now()});
                                this.isProcessing = false;
                                this.stepTLow();
                            }
                        });
                        this.digitalClock.start();
                        console.log('[BackendDistributor] Subordinate clock initialized and synced to master.');
                    } else {
                        // Drift Correction
                        if (state.pointer !== undefined && Math.abs(this.digitalClock.pointer - state.pointer) > 1) {
                            console.log(`[BackendDistributor] Drift detected (Master: ${state.pointer}, Sub: ${this.digitalClock.pointer}). Recalibrating...`);
                            this.digitalClock.reset();
                            
                            const delta = now - state.masterEpoch;
                            const period = 30000;
                            const phaseOffset = period - (delta % period);
                            
                            this.digitalClock.phaseOffset = phaseOffset;
                            this.digitalClock.start();
                        }
                    }
                } else if (!state.masterEpoch && (now - (state.backendLastTick || 0) > this.dutyCycleInterval) || (now - this.cycleStartTime >= this.dutyCycleInterval)) {
                    // Autonomous fallback
                    this.isProcessing = true;
                    await this.evaluateCycle();
                    const currentState = this.getState();
                    currentState.backendLastTick = now;
                    this.updateState(currentState);
                    this.isProcessing = false;
                }
            } catch (e) {
                console.error('[BackendDistributor] Sync error:', e);
                this.isProcessing = false;
            }
        }, 2000);
    }

    async executeBatch(batch) {
        if (!batch || batch.length === 0) return;
        console.log(`[BackendDistributor] 🚀 Executing batch of ${batch.length} items concurrently...`);

        await Promise.all(batch.map(async (task, idx) => {
            const taskId = task.envelope?.id || task.envelope?.type || task.id || `task_${idx}`;
            console.log(`[BackendDistributor] ⚡ Launching concurrent item ${idx + 1} of ${batch.length} (ID: ${taskId})`);

            try {
                const threadId = task.envelope.metadata?.threadId || task.envelope.metadata?.conversationId || task.envelope.targetAgent || task.envelope.config?.agent || task.envelope.payload?.agent || task.envelope.id || 'unknown';
                task.envelope.metadata = task.envelope.metadata || {};
                task.envelope.metadata.stateful = true;
                
                const currentState = this.getState();
                if (currentState.interactionState && currentState.interactionState[threadId]) {
                    task.envelope.metadata.previous_interaction_id = currentState.interactionState[threadId];
                }
                
                const result = await executeAiRequest(task.envelope, task.agentTools);
                
                if (result && result.status === "SUCCESS" && result.result?.next_interaction_id) {
                    if (threadId) {
                        const freshState = this.getState();
                        if (!freshState.interactionState) freshState.interactionState = {};
                        freshState.interactionState[threadId] = result.result.next_interaction_id;
                        this.updateState(freshState);
                        console.log(`[BackendDistributor] 💾 Persisted next_interaction_id for thread ${threadId}: ${result.result.next_interaction_id}`);
                    }
                }
                
                super.handleTaskResult(task, result, true);
            } catch (e) {
                const errStr = (e?.message || "").toUpperCase();

                // Handle Quota Exhaustion (Isolated task-level requeue)
                if (errStr.includes("429") || errStr.includes("QUOTA") || errStr.includes("ERR_ALL_COORDINATES_COOLING") || errStr.includes("ERR_QUOTA_EXHAUSTED")) {
                    console.warn(`[BackendDistributor] ⚠️ Quota exhausted for task ${taskId}. Re-queuing task for next cycle.`);
                    const batchEnv = task.envelope || task;
                    const progressMade = this.checkForwardProgress(batchEnv);
                    if (progressMade) {
                        console.log(`[BackendDistributor] 📈 Workload progress detected for task ${batchEnv.id}. Resetting retryCount to 0.`);
                        batchEnv.retryCount = 0;
                    } else {
                        batchEnv.retryCount = (batchEnv.retryCount || 0) + 1;
                    }

                    const maxRetries = batchEnv.config?.maxRetries || batchEnv.maxRetries || 5;
                    if (batchEnv.retryCount >= maxRetries && !progressMade) {
                        console.error(`[BackendDistributor] ❌ Task ${batchEnv.id} reached MAX_RETRIES (${maxRetries}) without workload reduction.`);
                        if (task.reject) task.reject(e);
                        task.handled = true;
                        this.onTaskRecovered(batchEnv.id);
                        return;
                    }

                    const now = Date.now();
                    batchEnv.requeuedAt = now;
                    if (task !== batchEnv) task.requeuedAt = now;
                    this.inbox.push(task);
                    this.onQueueModified();
                    this.onTaskDelegated(task, "Waiting for API quota to reset...");
                    return;
                }

                // Handle Terminal/Fatal Errors (Isolate and Resolve cleanly for Promise.all)
                console.error(`[BackendDistributor] ❌ Terminal error on task ${taskId}:`, e);
                if (!task.handled) {
                    if (task.reject) {
                        task.reject(e);
                    }
                    task.handled = true;
                }
            }
        }));
    }
}

export const backendDistributor = new BackendDistributor();
backendDistributor.start();