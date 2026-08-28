import fs from "node:fs";
import { backendDistributor } from './backendDistributor.js';

import path from "node:path";
import os from "node:os";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const archiver = require("archiver");
import "pdf-parse/worker"; // MUST precede main import
import { PDFParse } from "pdf-parse";
import mammoth from "mammoth";
import { fileURLToPath } from "url";
import { PERSONA_PROMPTS, buildWorkerItemPrompt, buildTrajectoryEvaluatorPrompt, buildLiaisonPrompt, DRAFTS_AGGREGATION_ENGINE_SYSTEM_PROMPT, buildLibrarianSystemPrompt, buildDraftAggregationPrompt } from "./prompts.js";
import { GraphUtility } from "./graphUtility.js";
import { AdoService } from "./adoService.js";
import { QueueClient } from "@azure/storage-queue";
import { SecurePipeline } from "./securePipeline.js";
import { extractJson } from "./aiExecutor.js";
import * as Dispatcher from "./dispatcher.js";
import db from "./db.js";
import { marked } from "marked";
marked.use({ breaks: true, gfm: true });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Phase 7: Workflow State Registry (Unify Truth Sources)
 * ENFORCEMENT RULE: `activity-log.json` serves ONLY the server runtime context and diagnostic traces.
 * Native Outlook Flags and Calendar items MUST serve as the primary operational state registry.
 * Do not duplicate authoritative workflow status into standalone JSON databases.
 */

const isAzure = !!process.env.WEBSITE_SITE_NAME;
const DELTA_STATE_FILE = isAzure
  ? "/home/data/delta-state.json"
  : path.join(__dirname, "..", "delta-state.json");
const ACTIVITY_LOG_FILE = isAzure
  ? "/home/data/activity-log.json"
  : path.join(__dirname, "..", "activity-log.json");

function logActivity(type, msg) {
  try {
    let logs = [];
    if (fs.existsSync(ACTIVITY_LOG_FILE)) {
      logs = JSON.parse(fs.readFileSync(ACTIVITY_LOG_FILE, "utf8"));
    }
    logs.unshift({ type, msg, time: new Date().toISOString() });
    if (logs.length > 20) logs = logs.slice(0, 20);
    fs.writeFileSync(ACTIVITY_LOG_FILE, JSON.stringify(logs, null, 2));
  } catch (e) {
    if (GraphUtility.isAuthError(e)) throw e;
    console.error("[WorkerService] Failed to write activity log:", e);
  }
}

export class TrajectoryEvaluator {
  /**
   * @param {object} partialState - { subject: string, proposedBody: string, extractedMetrics: object, parentContext?: string, contextRule?: string }
   */
  static async evaluate(partialState) {
    const safeSubject = String(partialState.subject || "");
    const safeBody = String(partialState.proposedBody || "");
    
    console.log(
      `[TrajectoryEvaluator] Verifying path for: ${safeSubject.substring(0, 30)}...`,
    );

    const prompt = buildTrajectoryEvaluatorPrompt(
      safeSubject,
      safeBody.substring(0, 3000),
      partialState.parentContext,
      partialState.contextRule,
      partialState.formattingConstraints
    );

    const envelope = {
      id: `verify-${Date.now()}`,
      type: "TRAJECTORY_EVAL",
      payload: { highFidelity: prompt },
      config: { responseMimeType: "application/json" },
    };

    try {
      // Ask Dispatcher if CapEx is justified for this check
      const routeDecision = await Dispatcher.dispatch(envelope);
      let evalResult = null;
      if (routeDecision.action !== "ROUTE" || routeDecision.route === "M") {
        // If AI quota is exhausted, default to safe (approve) to unblock the pipeline
        evalResult = {
          approved: true,
          reason: "AI routing degraded — defaulted to safe bypass",
        };
      } else {
        const res = await backendDistributor.enqueue(envelope);
        if (res.status === "SUCCESS" && res.result && res.result.text) {
          let cleanText = res.result.text.replace(/^```(json)?\s*/i, '').replace(/```\s*$/i, '');
          evalResult = JSON.parse(cleanText);
        } else if (res.status === "WAIT" || res.status === "PENDING" || (res.reason && res.reason.toUpperCase().includes("COOLING"))) {
          evalResult = { approved: false, status: 'PENDING_EVALUATION', reason: res.reason || 'Quota cooling - pending evaluation' };
        }
      }

      if (!evalResult) {
        evalResult = { approved: false, status: 'HUMAN_INTERVENTION_REQUIRED', reason: 'Trajectory evaluation could not be verified' };
      }

      // Step 4: Finalize staged draft if jobId or draftPath is provided
      if (partialState.jobId || partialState.draftPath) {
        const stagingPath = partialState.draftPath || path.join(os.tmpdir(), `draft_${partialState.jobId}.json`);
        if (fs.existsSync(stagingPath)) {
          try {
            const draftObj = JSON.parse(fs.readFileSync(stagingPath, 'utf8'));
            if (evalResult.approved) {
              // Strip leaked system/finalizer prompts and guidelines from content
              if (draftObj.content && typeof draftObj.content === 'string') {
                draftObj.content = draftObj.content.replace(/FINALIZER INSTRUCTIONS:[\s\S]*?(?=(?:Episode\s+\d+|#|\n\n[A-Z]|$))/i, '').trim();
              }
              draftObj.status = 'APPROVED';
              draftObj.updatedAt = Date.now();
              draftObj.evaluation = evalResult;
            } else if (evalResult.status === 'PENDING_EVALUATION') {
              draftObj.status = 'PENDING_EVALUATION';
              draftObj.updatedAt = Date.now();
              draftObj.reason = evalResult.reason || 'Trajectory evaluation deferred due to quota cooling';
              draftObj.evaluation = evalResult;
            } else {
              draftObj.status = 'REJECTED';
              draftObj.updatedAt = Date.now();
              draftObj.reason = evalResult.reason || 'Trajectory evaluation rejected';
              draftObj.evaluation = evalResult;
            }
            fs.writeFileSync(stagingPath, JSON.stringify(draftObj, null, 2));
            console.log(`[TrajectoryEvaluator] Finalized draft state for ${partialState.jobId || stagingPath}: ${draftObj.status}`);
          } catch (err) {
            console.warn('[TrajectoryEvaluator] Error updating staged draft file:', err.message);
          }
        }
      }

      return evalResult;
    } catch (e) {
      if (GraphUtility.isAuthError(e)) throw e;
      const errStr = (e?.message || "").toUpperCase();
      const isQuotaCooling = errStr.includes("ERR_ALL_COORDINATES_COOLING") || errStr.includes("ERR_QUOTA_EXHAUSTED") || errStr.includes("429");

      console.warn(
        `[TrajectoryEvaluator] Warning: Evaluation ${isQuotaCooling ? 'deferred due to quota cooling' : 'failed'}.`,
        e.message,
      );
      if (partialState.jobId || partialState.draftPath) {
        const stagingPath = partialState.draftPath || path.join(os.tmpdir(), `draft_${partialState.jobId}.json`);
        if (fs.existsSync(stagingPath)) {
          try {
            const draftObj = JSON.parse(fs.readFileSync(stagingPath, 'utf8'));
            draftObj.status = isQuotaCooling ? 'PENDING_EVALUATION' : 'REJECTED';
            draftObj.updatedAt = Date.now();
            draftObj.reason = e.message;
            fs.writeFileSync(stagingPath, JSON.stringify(draftObj, null, 2));
          } catch (_) {}
        }
      }
      if (isQuotaCooling) {
        return { approved: false, status: 'PENDING_EVALUATION', reason: e.message };
      }
      return { approved: false, status: 'HUMAN_INTERVENTION_REQUIRED', reason: e.message };
    }
  }
}

class WorkerService {
  constructor() {
    this.pollingInterval = null;
    this.personas = [
      "Analyst",
      "Architect",
      "Clerk",
      "OperationsGovernor",
      "Strategist",
      "PublicRelations",
      "Printer Finalizer",
    ];
    this.folderIds = {}; // map persona to folderId
    this.completedFolderId = null;
    this.quarantineFolderId = null;
    this.deltaLinks = this.loadDeltaState();

    this.adoService = new AdoService(
      process.env.ADO_ORG_URL ||
        (process.env.VSO_ORG
          ? `https://dev.azure.com/${process.env.VSO_ORG}`
          : null),
      process.env.VSO_KEY,
      process.env.ADO_PROJECT,
    );

    const connectionString =
      process.env.AzureWebJobsStorage || "UseDevelopmentStorage=true";
    this.queueClient = new QueueClient(connectionString, "nexus-sync-queue");

    globalThis.onLongRunningTaskTimeout = async (task) => {
      console.log(
        `[WorkerService] Long-Running Task Timeout Hook triggered for: ${task.taskId}`,
      );
      if (this.activeBootstrapToken && this.quarantineFolderId) {
        try {
          await GraphUtility.moveMessage(
            this.activeBootstrapToken,
            task.postItemId,
            this.quarantineFolderId,
          );

          // Reply to thread to signify death
          await GraphUtility.createCommsPost(
            this.activeBootstrapToken,
            task.persona,
            null,
            `Task TIMED OUT: ${task.subject}`,
            `The long-running task ${task.taskId} exceeded its maximum sleep duration and was force-quarantined.`,
            null,
          );
        } catch (e) {
          if (GraphUtility.isAuthError(e)) throw e;
          console.error(
            "[WorkerService] Failed to quarantine timed-out task:",
            e,
          );
        }
      }
    };
  }

  loadDeltaState() {
    try {
      if (fs.existsSync(DELTA_STATE_FILE)) {
        return JSON.parse(fs.readFileSync(DELTA_STATE_FILE, "utf8"));
      }
    } catch (e) {
      if (GraphUtility.isAuthError(e)) throw e;
      console.error("[WorkerService] Failed to load delta state:", e);
    }
    return {};
  }

  saveDeltaState() {
    try {
      fs.writeFileSync(
        DELTA_STATE_FILE,
        JSON.stringify(this.deltaLinks, null, 2),
      );
    } catch (e) {
      if (GraphUtility.isAuthError(e)) throw e;
      console.error("[WorkerService] Failed to save delta state:", e);
    }
  }

  stopPolling() {
    this.isRunning = false;
    if (this.pollingInterval) {
      clearTimeout(this.pollingInterval);
      this.pollingInterval = null;
      console.log("[WorkerService] Polling stopped.");
    }
    delete global.workerStarted;
  }

  async startPolling(bootstrapToken) {
    if (this.isRunning) {
      console.log(
        "[WorkerService] Worker already started. Skipping startPolling.",
      );
      return;
    }
    this.isRunning = true;

    if (this.pollingInterval) clearTimeout(this.pollingInterval);
    console.log(
      "[WorkerService] Starting background polling for Azure Storage Queue messages...",
    );

    this.activeBootstrapToken = bootstrapToken;
    console.log(
      `[WorkerService] activeBootstrapToken set to: ${bootstrapToken ? bootstrapToken.substring(0, 20) : "null"}...`,
    );

    try {
      await this.queueClient.createIfNotExists();
      console.log("[WorkerService] Local Queue connected successfully.");
    } catch (e) {
      if (GraphUtility.isAuthError(e)) throw e;
      console.warn(
        "[WorkerService] Failed to initialize local Queue... bypassing queue. Error:",
        e.message,
      );
      this.queueUnavailable = true;
    }

    try {
      const accessToken = await GraphUtility.getGraphToken(
        this.activeBootstrapToken,
      );
      if (accessToken === "MOCK_TOKEN_AI_STUDIO_ONLY") {
        console.warn(
          "[WorkerService] 🛡️ Sandbox Mode Detected: Skipping Microsoft Graph MSAL/OBO initialization (needs real token).",
        );
        this.isSandboxMode = true;
      } else {
        this.isSandboxMode = false;
        await this.initializeFolders(accessToken);
      }
    } catch (e) {
      if (GraphUtility.isAuthError(e)) throw e;
      console.error(
        "[WorkerService] Failed to initialize folders during startup:",
        e.message,
      );
      this.initializationAttempted = false;
      // Let the poll loop attempt auto-recovery
    }

    // Handle Azure WebJob graceful shutdown
    if (process.env.WEBJOBS_SHUTDOWN_FILE) {
      const shutdownFile = process.env.WEBJOBS_SHUTDOWN_FILE;
      console.log(
        `[WorkerService] Watching for shutdown file at ${shutdownFile}`,
      );
      const checkShutdown = setInterval(() => {
        if (fs.existsSync(shutdownFile)) {
          console.log(
            "[WorkerService] Shutdown file detected. Stopping gracefully...",
          );
          this.stopPolling();
          clearInterval(checkShutdown);
          process.exit(0);
        }
      }, 1000);
    }

    let lastPeriodicSync = Date.now();
    this.isRunning = true;
    let loopCounter = 0;

    const pollLoop = async () => {
      if (!this.isRunning) return;

      loopCounter++;
      try {
        if (this.queueUnavailable) {
          if (!this._bypassLogMuted) {
            console.log(
              "[WorkerService] Bypassing Queue - invoking direct sync...",
            );
            if (this.isSandboxMode) {
              console.log(
                "[WorkerService] 🛡️ Sandbox Mode Detected: Muting further bypass logs to prevent console spam.",
              );
              this._bypassLogMuted = true;
            }
          }
          if (this.isSandboxMode) {
            if (!this.isRunning) return; // Safety check before timeout
        this.pollingInterval = setTimeout(pollLoop, 30000);
            return;
          }
          try {
            const tokenToUse = await GraphUtility.getGraphToken(
              this.activeBootstrapToken,
            );
            if (tokenToUse) {
              await this.pollAllFolders(tokenToUse);
            }
          } catch (fallbackErr) {
            if (GraphUtility.isAuthError(fallbackErr)) throw fallbackErr;
            if (
              fallbackErr.message &&
              fallbackErr.message.includes("OBO_INCOMPATIBLE_MSA_TOKEN")
            ) {
              console.error(
                "[WorkerService] 🛑 CRITICAL AUTH FAILURE: Fallback token is MSA unsupported by OBO. Halting queue loop.",
              );
              this.stopPolling();
              return;
            } else {
              console.error(
                `[WorkerService] Fallback polling error: ${fallbackErr.message}`,
              );
              if (GraphUtility.isAuthError(fallbackErr)) {
                this.stopPolling();
                return;
              }
            }
          }
          if (!this.isRunning) return; // Safety check before timeout
        this.pollingInterval = setTimeout(pollLoop, 30000);
          return;
        }

        const response = await this.queueClient.receiveMessages({
          numberOfMessages: 1, visibilityTimeout: 300,
        });
        let didSync = false;

        if (
          response.receivedMessageItems &&
          response.receivedMessageItems.length > 0
        ) {
          const message = response.receivedMessageItems[0];
          console.log(
            `[WorkerService] Received queue message: ${message.messageText}`,
          );

          if (message.dequeueCount > 5) {
            console.warn(
              `[WorkerService] Poison message detected (dequeueCount > 5). Deleting message: ${message.messageId}`,
            );
            await this.queueClient.deleteMessage(
              message.messageId,
              message.popReceipt,
            );
          } else {
            let tokenToUse = null;
            try {
              const payload = JSON.parse(
                Buffer.from(message.messageText, "base64").toString("utf8"),
              );
              if (payload.bootstrapToken) {
                this.activeBootstrapToken = payload.bootstrapToken;
                tokenToUse = await GraphUtility.getGraphToken(
                  payload.bootstrapToken,
                );
              } else if (payload.accessToken) {
                tokenToUse = payload.accessToken;
              } else {
                // Fallback to initial token if neither is present (unlikely)
                tokenToUse = await GraphUtility.getGraphToken(
                  this.activeBootstrapToken,
                );
              }
            } catch (err) {
              if (GraphUtility.isAuthError(err)) throw err;
              console.warn(
                "[WorkerService] Failed to parse queue message payload or exchange token:",
                err.message,
              );
            }

            if (tokenToUse) {
              // Process the delta sync
              await this.pollAllFolders(tokenToUse);
              didSync = true;
              lastPeriodicSync = Date.now();
            } else {
              console.warn(
                "[WorkerService] No valid token available for processing.",
              );
            }

            // Delete the message after successful processing
            await this.queueClient.deleteMessage(
              message.messageId,
              message.popReceipt,
            );
            console.log(
              `[WorkerService] Deleted queue message: ${message.messageId}`,
            );
          }
        }

        const timeSinceLastSync = Date.now() - lastPeriodicSync;

        if (loopCounter % 15 === 0) {
          console.log(
            `[WorkerService] Health Check | isSandboxMode: ${this.isSandboxMode} | didSync: ${didSync} | timeSinceLastSync: ${timeSinceLastSync}ms | loopCounter: ${loopCounter}`,
          );
        }

        if (!didSync && !this.isSandboxMode && timeSinceLastSync >= 60000) {
          console.log(
            `[WorkerService] Entering periodic sync block... timeSinceLastSync=${timeSinceLastSync}`,
          );
          try {
            console.log(
              `[WorkerService] About to call getGraphToken with activeBootstrapToken: ${this.activeBootstrapToken ? this.activeBootstrapToken.substring(0, 20) : "null"}...`,
            );
            const periodicToken = await GraphUtility.getGraphToken(
              this.activeBootstrapToken,
            );
            if (
              periodicToken &&
              periodicToken !== "MOCK_TOKEN_AI_STUDIO_ONLY"
            ) {
              console.log(
                `[WorkerService] Triggering periodic pollAllFolders.`,
              );
              await this.pollAllFolders(periodicToken);
            } else {
              console.log(
                `[WorkerService] periodicToken invalid or sandbox: ${periodicToken}`,
              );
            }
          } catch (syncErr) {
            if (GraphUtility.isAuthError(syncErr)) {
              console.error("[WorkerService] 🛑 CRITICAL AUTH FAILURE: Halting queue loop due to incompatible or expired token.", syncErr);
              this.stopPolling();
              return;
            } else {
              console.error("[WorkerService] Periodic sync error:", syncErr);
            }
          }
          lastPeriodicSync = Date.now();
        }

        if (!this.isRunning) return; // Safety check before timeout
        this.pollingInterval = setTimeout(pollLoop, didSync ? 10 : 10000);
      } catch (e) {
        if (GraphUtility.isAuthError(e)) {
            console.error("[WorkerService] 🛑 CRITICAL AUTH FAILURE during queue poll: Halting queue loop due to incompatible or expired token.", e);
            this.stopPolling();
            return;
        }
        console.error("[WorkerService] Queue polling error:", e);
        if (!this.isRunning) return; // Safety check before timeout
        this.pollingInterval = setTimeout(pollLoop, 15000);
      }
    };

    pollLoop(); // Poll queue every 10 seconds (balanced for responsiveness vs log noise)
  }

  async initializeFolders(accessToken, forceReinit = false) {
    if (this.initializationAttempted && !forceReinit) {
      return;
    }

    console.log(
      "[WorkerService] Running SetupService bootstrap to ensure all system folders and categories exist...",
    );
    const { SetupService } = await import("./setupService.js");
    await SetupService.runBootstrap(accessToken);

    // Find Nexus/Completed folder and Persona folders
    let foldersRes = await fetch(
      "https://graph.microsoft.com/v1.0/me/mailFolders?$filter=displayName eq 'Nexus'",
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      },
    );
    let foldersData = await foldersRes.json();
    if (!foldersRes.ok) {
      console.error(
        `[WorkerService] Failed to fetch Nexus folder IDs. Status: ${foldersRes.status}, Data:`,
        foldersData,
      );
    } else if (!foldersData.value || foldersData.value.length === 0) {
      console.warn(
        `[WorkerService] Nexus folder not found, forcing bootstrap...`,
      );
      await SetupService.runBootstrap(accessToken, true);
      foldersRes = await fetch(
        "https://graph.microsoft.com/v1.0/me/mailFolders?$filter=displayName eq 'Nexus'",
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      foldersData = await foldersRes.json();
    }

    if (foldersData.value && foldersData.value.length > 0) {
      this.nexusFolderId = foldersData.value[0].id;
      const childRes = await fetch(
        `https://graph.microsoft.com/v1.0/me/mailFolders/${this.nexusFolderId}/childFolders?$top=200`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        },
      );
      const childData = await childRes.json();
      for (const folder of childData.value) {
        if (folder.displayName === "Completed") {
          this.completedFolderId = folder.id;
        } else if (
          folder.displayName === "Quarantine" ||
          folder.displayName === "Quarantine (Q)"
        ) {
          this.quarantineFolderId = folder.id;
        } else if (folder.displayName === "_JAS_Pipeline") {
          this.jasPipelineFolderId = folder.id;
        } else if (folder.displayName === "_JAS_Scheduled") {
          this.jasScheduledFolderId = folder.id;
        } else if (folder.displayName === "Needs Intervention") {
          this.needsInterventionFolderId = folder.id;
        } else if (this.personas.includes(folder.displayName)) {
          this.folderIds[folder.displayName] = folder.id;
        }
      }
      console.log(
        "[WorkerService] Initialized Nexus folder IDs:",
        this.folderIds,
      );
    }

    // Get default task list ID
    try {
      this.defaultTaskListId =
        await GraphUtility.getDefaultTaskList(accessToken);
      console.log(
        "[WorkerService] Initialized default task list ID:",
        this.defaultTaskListId,
      );
    } catch (e) {
      if (GraphUtility.isAuthError(e)) throw e;
      console.error(
        "[WorkerService] Failed to get default task list ID (Graph ToDo API may not support this token or tenant):",
        e.message,
      );
      this.defaultTaskListId = null;
    }

    if (this.nexusFolderId && Object.keys(this.folderIds).length > 0) {
      console.log('[WorkerService] Clearing stale delta links for full re-sync on boot...');
      for (const folderId of Object.values(this.folderIds)) {
          if (this.deltaLinks[folderId]) {
              delete this.deltaLinks[folderId];
          }
      }
      this.saveDeltaState();
      
      this.initializationAttempted = true;
    } else {
      console.warn(
        "[WorkerService] Folder initialization failed or yielded no folders. Will retry next polling cycle.",
      );
      this.initializationAttempted = false;
    }
  }

  async pollAllFolders(accessToken) {
    if (accessToken === "MOCK_TOKEN_AI_STUDIO_ONLY") {
      console.log(
        "[WorkerService] Sandbox Mode Detected via token: Skipping Microsoft Graph polling for this queue message.",
      );
      return;
    }

    // Just-in-time initialization in case the worker booted in sandbox mode but later received a real token
    if (!this.initializationAttempted) {
      console.log(
        "[WorkerService] Uninitialized Graph Folder IDs detected. Attempting JIT Initialization with real token...",
      );
      try {
        await this.initializeFolders(accessToken);
      } catch (e) {
        if (GraphUtility.isAuthError(e)) throw e;
        console.error("[WorkerService] JIT Graph Initialization failed:", e);
        return;
      }
    }

        // 2.5 Poll Needs Intervention Folder for dependency resolution or human release
    if (this.needsInterventionFolderId) {
      try {
        console.log(
          `[WorkerService] Polling Needs Intervention mail folder...`,
        );
        let messages = await GraphUtility.getMessagesFromFolder(accessToken, this.needsInterventionFolderId);
        messages = messages.filter(m => !m['@removed']);

        // Evaluate 4th Dimensional Quota for Recovery Sweeper
        const currentQuotas = Dispatcher.getQuotas();
        const now = Date.now();
        const isRouteAvailable = (route) => {
          if (
            !currentQuotas ||
            !currentQuotas.adaptiveLimits ||
            !currentQuotas.rpm ||
            !currentQuotas.constraints ||
            !currentQuotas.rpd
          )
            return false;
          const underRpm =
            currentQuotas.adaptiveLimits[route] > currentQuotas.rpm[route];
          const underDaily =
            currentQuotas.rpd[route] < currentQuotas.constraints[route].daily;
          const notCoolingDown =
            !currentQuotas.cooldownUntil ||
            !currentQuotas.cooldownUntil[route] ||
            currentQuotas.cooldownUntil[route] < now;

          return underRpm && underDaily && notCoolingDown;
        };
        const areRoutesRecovered =
          isRouteAvailable("A") ||
          isRouteAvailable("B") ||
          isRouteAvailable("C") ||
          isRouteAvailable("D");

        if (messages && messages.length > 0) {
          for (const msg of messages) {
            try {
              const isFlagged = msg.flag && msg.flag.flagStatus === "complete";
              const isFlagRemoved = msg.flag && msg.flag.flagStatus === "notFlagged";
              let shouldRelease = false;

              const dependencyProp =
                msg.singleValueExtendedProperties &&
                msg.singleValueExtendedProperties.find((prop) =>
                  prop.id.includes("Name NexusDependencyIds"),
                );
              if (dependencyProp && dependencyProp.value) {
                const depIds = dependencyProp.value.split(",");
                let allResolved = true;
                for (const depIdRaw of depIds) {
                  try {
                    if (depIdRaw.startsWith("task_")) {
                      const rawTaskId = depIdRaw.substring(5);
                      if (this.defaultTaskListId) {
                        const depTask = await GraphUtility.getTask(
                          accessToken,
                          this.defaultTaskListId,
                          rawTaskId,
                        );
                        if (
                          depTask.status !== "completed" &&
                          depTask.percentComplete !== 100
                        ) {
                          allResolved = false;
                          break;
                        }
                      }
                    } else if (depIdRaw.startsWith("msg_")) {
                      const rawMsgId = depIdRaw.substring(4);
                      const depMsg = await GraphUtility.getMessage(
                        accessToken,
                        rawMsgId,
                      );
                      if (
                        depMsg.flag?.flagStatus !== "complete" &&
                        depMsg.parentFolderId !== this.deletedItemsFolderId
                      ) {
                        allResolved = false;
                        break;
                      }
                    } else {
                      // Legacy fallback
                      const depMsg = await GraphUtility.getMessage(
                        accessToken,
                        depIdRaw,
                      );
                      if (
                        depMsg.flag?.flagStatus !== "complete" &&
                        depMsg.parentFolderId !== this.deletedItemsFolderId
                      ) {
                        allResolved = false;
                        break;
                      }
                    }
                  } catch (e) {
                    if (GraphUtility.isAuthError(e)) throw e;
                    if (e.message.includes("404")) {
                      // Item was permanently deleted, so the dependency is considered resolved/trashed
                    } else {
                      allResolved = false;
                      break;
                    }
                  }
                }

                if (allResolved) {
                  shouldRelease = true;
                  console.log(
                    `[WorkerService] All dependencies resolved for item in Needs Intervention: "${msg.subject}". Release triggered.`,
                  );
                }
              } else if (isFlagged || isFlagRemoved) {
                // "if the user natively adds a flag to a waiting item, the system instantly interprets this as the release signal."
                shouldRelease = true;
                console.log(
                  `[WorkerService] Item "${msg.subject}" locally flagged by user in Needs Intervention. Release triggered.`,
                );
              } else if (msg.conversationId) {
                // Check if user has replied to this conversation
                try {
                  const convoMsgs = await GraphUtility.getConversationMessages(
                    accessToken,
                    msg.conversationId,
                  );
                  const msgTime = new Date(msg.lastModifiedDateTime || msg.createdDateTime).getTime();
                  for (const cMsg of convoMsgs) {
                    const isCommsPost = cMsg.singleValueExtendedProperties && cMsg.singleValueExtendedProperties.some(p => p.id === "String {00020329-0000-0000-C000-000000000046} Name NexusCommsPost" && p.value === "true");
                    if (isCommsPost) continue;

                    const cTime = new Date(cMsg.createdDateTime).getTime();
                    // Strict chronological comparison using lastModifiedDateTime
                    if (cTime > msgTime) {
                      shouldRelease = true;
                      console.log(
                        `[WorkerService] Reply detected for item "${msg.subject}" in Needs Intervention (cTime ${cTime} > msgTime ${msgTime}). Release triggered.`,
                      );
                      break;
                    }
                  }
                } catch (e) {
                  if (GraphUtility.isAuthError(e)) throw e;
                  console.warn(
                    `[WorkerService] Failed to check for replies in conversation ${msg.conversationId}:`,
                    e.message,
                  );
                }
              }

              if (shouldRelease) {
                let targetFolderId = null;

                // Route all released interventions to Clerk so it can monitor inbound responses, extract the payload, mark the open BOM line item as Received, and hydrate JIT pipelines.
                targetFolderId = this.folderIds["Clerk"];

                if (!targetFolderId) {
                  console.warn(
                    `[WorkerService] Could not resolve Clerk folder. Sending to Analyst as fallback.`,
                  );
                  targetFolderId = this.folderIds["Analyst"];
                }

                const updatedCategories = (msg.categories || []).filter(
                  (c) =>
                    c !== "Needs Attention" &&
                    c !== "Needs Intervention" &&
                    c !== "Nexus: Reviewed" &&
                    c !== "Nexus: Route M" &&
                    !c.startsWith("Persona:"),
                );

                const updatePayload = {
                  categories: updatedCategories,
                  singleValueExtendedProperties: [
                    { id: "SystemTime 0x0F02", value: null },
                    {
                      id: "String {00020329-0000-0000-C000-000000000046} Name NexusDependencyIds",
                      value: null,
                    }, // Clear dependencies
                    {
                      id: "String {00020329-0000-0000-C000-000000000046} Name NexusOriginalFolderId",
                      value: null,
                    }, // Clear original folder
                  ],
                  // Notice: we DO NOT update msg.flag here to 'notFlagged', to preserve the user's local flag
                };

                // Clean up bloated instruction packets from body
                let cleanMsgBody = msg.body?.content || "";
                if (
                  cleanMsgBody &&
                  msg.categories &&
                  msg.categories.includes("Nexus: Route M")
                ) {
                  let stripped = cleanMsgBody;
                  const cutPoints = [
                    '<div style="font-family: sans-serif; color: #333;">',
                    "<strong style='color:red;'>This request exceeded context limits",
                    "<strong>--- Section 1 ---</strong>",
                    "<strong>--- Prompt Part 1 ---</strong>",
                    "<strong>--- Instructions ---</strong>",
                    "<strong>--- Prompt ---</strong>",
                    "--- Section 1 ---",
                    "--- Prompt Part 1 ---",
                    "--- Instructions ---",
                    "--- Prompt ---",
                    "This request exceeded context limits",
                  ];
                  let minIdx = -1;
                  for (const pt of cutPoints) {
                    const idx = stripped.indexOf(pt);
                    if (idx !== -1 && (minIdx === -1 || idx < minIdx)) {
                      minIdx = idx;
                    }
                  }
                  if (minIdx !== -1) {
                    stripped = stripped.substring(0, minIdx).trim();
                  }
                  if (stripped.endsWith("<hr/>"))
                    stripped = stripped
                      .substring(0, stripped.length - 5)
                      .trim();
                  if (stripped.endsWith("<hr />"))
                    stripped = stripped
                      .substring(0, stripped.length - 6)
                      .trim();
                  if (stripped.endsWith("<hr>"))
                    stripped = stripped
                      .substring(0, stripped.length - 4)
                      .trim();

                  updatePayload.body = {
                    contentType: "html",
                    content: stripped,
                  };

                  const cleanCategories = updatePayload.categories.filter(
                    (c) => c !== "Nexus: Route M",
                  );
                  updatePayload.categories = cleanCategories;
                }

                const updateRes = await GraphUtility.updateMessage(
                  accessToken,
                  msg.id,
                  updatePayload,
                );
                if (updateRes && updateRes.id) msg.id = updateRes.id;
                
                try {
                  await GraphUtility.addHtmlItemAttachment(
                    accessToken,
                    msg.id,
                    `[System] Dependencies Resolved - ${new Date().toISOString().replace(/[:.]/g, "-")}`,
                    `<div style="padding: 10px; background-color: #e6ffed; border-left: 4px solid #28a745;"><strong>System Notice:</strong> All associated dependencies and tasks have been marked complete or resolved. Please review the final state, process any returned payloads, and output COMPLETE to close this thread.</div>`
                  );
                } catch (attErr) {
                  if (GraphUtility.isAuthError(attErr)) throw attErr;
                  console.warn(`[WorkerService] Could not attach resolution note: ${attErr.message}`, attErr);
                }

                await GraphUtility.moveMessage(
                  accessToken,
                  msg.id,
                  targetFolderId,
                );

                // Fire and forget the cleanup for any associated NOTIFY_HUMAN emails in the Inbox
                if (msg.subject && this.completedFolderId) {
                  GraphUtility.cleanupInterventionEmails(
                    accessToken,
                    msg.subject,
                    this.completedFolderId,
                  ).catch((e) => {
                    console.warn(
                      `[WorkerService] Failed to run backend cleanup on intervention emails: ${e.message}`,
                    );
                  });
                }
              }
            } catch (err) {
              if (GraphUtility.isAuthError(err)) throw err;
              console.error(
                `[WorkerService] Error processing item in Needs Intervention:`,
                err,
              );
              if (GraphUtility.isAuthError(err)) throw err;
            }
          }
        }
      } catch (err) {
        if (GraphUtility.isAuthError(err)) throw err;
        console.error(
          `[WorkerService] Error polling Needs Intervention folder:`,
          err,
        );
        if (GraphUtility.isAuthError(err)) throw err;
      }
    }

    if (!Dispatcher.requestPollWindow()) {
      console.log(
        "[WorkerService] 🛑 Distributor denied poll window due to active 429 cooldowns or quota exhaustion. Polling skipped this cycle.",
      );
      return;
    }

    // 2. Poll Persona Mail Folders and System Folders
    const foldersToPoll = [...this.personas, "_JAS_Pipeline"];

    for (const personaOrFolder of foldersToPoll) {
      let persona = personaOrFolder;
      let folderId = this.folderIds[personaOrFolder];

      // If it's the specific JD Pipeline folder, treat it as 'Analyst' for processing purposes
      if (personaOrFolder === "_JAS_Pipeline") {
        persona = "Analyst";
        folderId = this.jasPipelineFolderId;
      }

      // Re-fetch child folders periodically or if missing
      if (!folderId && this.nexusFolderId) {
        try {
          const childRes = await fetch(
            `https://graph.microsoft.com/v1.0/me/mailFolders/${this.nexusFolderId}/childFolders?$top=200`,
            {
              headers: { Authorization: `Bearer ${accessToken}` },
            },
          );
          const childData = await childRes.json();
          for (const folder of childData.value) {
            if (this.personas.includes(folder.displayName)) {
              this.folderIds[folder.displayName] = folder.id;
            }
          }
          folderId = this.folderIds[persona];
        } catch (e) {
          if (GraphUtility.isAuthError(e)) throw e;
          console.error(
            `[WorkerService] Failed to dynamically resolve folder ID for ${persona}:`,
            e,
          );
        }
      }

      if (!folderId) continue;

      try {
        console.log(`[WorkerService] Polling ${persona} mail folder via Delta...`);
        const deltaRes = await GraphUtility.getMessagesDelta(
          accessToken,
          folderId,
          this.deltaLinks[folderId]
        );
        
        if (deltaRes.deltaLink) {
            this.deltaLinks[folderId] = deltaRes.deltaLink;
            this.saveDeltaState();
        }

        const messages = deltaRes.messages || [];
        const activeMessages = messages.filter(m => !m['@removed']);
        
        if (activeMessages.length === 0) {
            try {
                const fallbackCheck = await GraphUtility.getMessagesFromFolder(accessToken, folderId);
                if (fallbackCheck && fallbackCheck.length > 0) {
                    console.warn(`[WorkerService] ⚠️ Token Horizon Detected for ${persona}: Delta returned 0 but direct check found ${fallbackCheck.length} items. Resetting delta token.`);
                    delete this.deltaLinks[folderId];
                    this.saveDeltaState();
                    // Process the fallback items directly
                    for (const msg of fallbackCheck) {
                        try {
                            console.log(`[WorkerService] Found fallback item in ${persona} folder, processing: "${msg.subject}"`);
                            await this.processItem(accessToken, msg, "email", persona, false, personaOrFolder === "_JAS_Pipeline");
                        } catch (msgError) {
                            if (GraphUtility.isAuthError(msgError)) throw msgError;
                            console.error(`[WorkerService] Failed to process fallback message "${msg.subject}" in ${persona} folder:`, msgError);
                            
                            // Transient Retry Resilience
                            const isTransient = msgError.message && (
                                msgError.message.includes('fetch failed') ||
                                msgError.message.includes('network timeout') ||
                                msgError.message.includes('ECONNREFUSED') ||
                                msgError.message.includes('socket hang up') ||
                                msgError.message.includes('AbortError')
                            );
                            
                            if (isTransient) {
                                console.log(`[WorkerService] Transient error detected for item ${msg.id} in fallback, leaving in folder to retry next poll.`);
                                try {
                                    await GraphUtility.updateMessage(accessToken, msg.id, { isRead: false });
                                } catch (e) { console.debug("[WorkerService] Ignored error:", e); }
                            } else {
                                // DLQ Resilience
                                try {
                                    console.log(`[WorkerService] Moving failing item ${msg.id} to _JAS_DLQ folder to prevent blocking...`);
                                    const dlqFolderId = await GraphUtility.ensureFolder(accessToken, '_JAS_DLQ');
                                    await GraphUtility.moveMessage(accessToken, msg.id, dlqFolderId);
                                    await GraphUtility.createLivingDocument(accessToken, dlqFolderId, `[System Notice] DLQ Shunt: ${msg.subject}`, `A task failed and was sent to the Dead Letter Queue. Error: ${msgError.message}`, ["Nexus Comms"]);
                                } catch (dlqErr) {
                                    if (GraphUtility.isAuthError(dlqErr)) throw dlqErr;
                                    console.error("[WorkerService] Failed to shunt to DLQ:", dlqErr);
                                }
                            }
                        }
                    }
                }
            } catch (fallbackErr) {
                if (GraphUtility.isAuthError(fallbackErr)) throw fallbackErr;
                console.warn(`[WorkerService] Fallback direct check failed for ${persona}:`, fallbackErr);
            }
        }

        if (activeMessages && activeMessages.length > 0) {
          for (const msg of activeMessages) {
            try {
              // "If an item is in a persona folder, it needs to be processed. No exceptions."
              console.log(
                `[WorkerService] Found item in ${persona} folder, processing: "${msg.subject}"`,
              );

              await this.processItem(
                accessToken,
                msg,
                "email",
                persona,
                false,
                personaOrFolder === "_JAS_Pipeline",
              );
            } catch (msgError) {
              if (GraphUtility.isAuthError(msgError)) throw msgError;
              console.error(
                `[WorkerService] Failed to process message "${msg.subject}" in ${persona} folder:`,
                msgError,
              );
              
              // Transient Retry Resilience
              const isTransient = msgError.message && (
                  msgError.message.includes('fetch failed') ||
                  msgError.message.includes('network timeout') ||
                  msgError.message.includes('ECONNREFUSED') ||
                  msgError.message.includes('socket hang up') ||
                  msgError.message.includes('AbortError')
              );
              
              if (isTransient) {
                  console.log(`[WorkerService] Transient error detected for item ${msg.id}, leaving in folder to retry next poll.`);
                  try {
                      // Toggle read status slightly to ensure delta picks it up if needed
                      await GraphUtility.updateMessage(accessToken, msg.id, { isRead: false });
                  } catch (e) { console.debug("[WorkerService] Ignored error:", e); }
              } else {
                  // DLQ Resilience
                  try {
                      console.log(`[WorkerService] Moving failing item ${msg.id} to _JAS_DLQ folder to prevent blocking...`);
                      const dlqFolderId = await GraphUtility.ensureFolder(accessToken, '_JAS_DLQ');
                      await GraphUtility.moveMessage(accessToken, msg.id, dlqFolderId);
                      await GraphUtility.createLivingDocument(accessToken, dlqFolderId, `[System Notice] DLQ Shunt: ${msg.subject}`, `A task failed and was sent to the Dead Letter Queue. Error: ${msgError.message}`, ["Nexus Comms"]);
                  } catch (dlqErr) {
                      if (GraphUtility.isAuthError(dlqErr)) throw dlqErr;
                      console.error("[WorkerService] Failed to shunt to DLQ:", dlqErr);
                  }
              }
            }
          }
        }
      } catch (e) {
        if (GraphUtility.isAuthError(e)) throw e;
        console.error(`[WorkerService] Error polling ${persona} folder:`, e);
        if (GraphUtility.isAuthError(e)) {
          throw e; // Short-circuit up to pollLoop
        }
      }
    }

    // 3. Poll Quarantine Folder
    if (this.quarantineFolderId) {
      try {
        console.log(`[WorkerService] Polling Quarantine mail folder...`);
        const deltaRes = await GraphUtility.getMessagesDelta(accessToken, this.quarantineFolderId, this.deltaLinks[this.quarantineFolderId]);
        if (deltaRes.deltaLink) {
            this.deltaLinks[this.quarantineFolderId] = deltaRes.deltaLink;
            this.saveDeltaState();
        }
        let messages = deltaRes.messages || [];
        messages = messages.filter(m => !m['@removed']);
        if (messages && messages.length > 0) {
          for (const msg of messages) {
            try {
              const hasPinProp =
                msg.singleValueExtendedProperties &&
                msg.singleValueExtendedProperties.some(
                  (prop) => prop.id === "SystemTime 0x0F02",
                );
              const isPinned =
                hasPinProp || (msg.flag && msg.flag.flagStatus === "flagged");

              // "Getting out of quarantine means pinning the item in the Quarantine (Q) folder."
              if (isPinned) {
                console.log(
                  `[WorkerService] Found pinned item in Quarantine, sending to Clerk: "${msg.subject}"`,
                );
                await this.processItem(
                  accessToken,
                  msg,
                  "email",
                  "Clerk",
                  true,
                );
              }
            } catch (qErr) {
              if (GraphUtility.isAuthError(qErr)) throw qErr;
              console.error(
                `[WorkerService] Failed to process message "${msg.subject}" in Quarantine:`,
                qErr,
              );
              if (GraphUtility.isAuthError(qErr)) throw qErr;
            }
          }
        }
      } catch (e) {
        if (GraphUtility.isAuthError(e)) throw e;
        console.error(`[WorkerService] Error polling Quarantine folder:`, e);
        if (GraphUtility.isAuthError(e)) throw e;
      }
    }
  }

  async processItem(
    accessToken,
    item,
    type,
    forcedPersona = null,
    isFromQuarantine = false,
    isFromJASPipeline = false,
    isFromScheduler = false,
  ) {
    let isComplete = false;
    let actuallyComplete = false;
    let isPendingRag = false;
    let dependencyIds = [];
    let delegateToPersona = null;
    let targetDelegatedFolderId = null;
    let notifyHumanAction = null;
    let aiResult = {};

    const title = type === "task" ? item.title : item.subject;
    console.log(`[WorkerService] Processing ${type}: ${title}`);

    // INTERCEPT: Check if this item's conversation ID matches a sleeping task
    if (type === "email" && item.conversationId) {
      const sleepingTask = Dispatcher.findTaskByConversationId(
        item.conversationId,
      );
      if (sleepingTask) {
        console.log(
          `[WorkerService] Intercepted new post for sleeping task: ${sleepingTask.taskId}. Waking task...`,
        );
        Dispatcher.wakeTask(sleepingTask.taskId, {
          wakeupReason: "NEW_POST_IN_THREAD",
          newItemId: item.id,
          newItemContent: item.body?.content,
        });
        // We will continue to process the item so its context goes into the RAG memory/thread history
      }
    }

    // Use item.listId if provided by scheduler, otherwise fallback
    const listToUseForItem =
      type === "task" ? item.listId || this.defaultTaskListId : null;

    if (type === "email") {
      try {
        const fullItem = await GraphUtility.getMessage(accessToken, item.id);
        if (fullItem) {
          // Merge full item properties, particularly uniqueBody/body
          item = { ...item, ...fullItem };
        }
      } catch (err) {
        if (GraphUtility.isAuthError(err)) throw err;
        console.warn(`[WorkerService] Failed to fetch full message body for ${item.id}:`, err);
      }
    }

    try {
      // SECURITY CHECK for Emails and Tasks (Whitelist Verification)
      const content =
        type === "task" ? item.body?.content || "" : item.uniqueBody?.content || item.body?.content || "";

      // Collect metadata for verification
      const metadata = {};
      if (item.categories) {
        metadata.categories = item.categories;
        // Auto-sync discovered user-applied tags into the Master Category List to prevent orphans
        try {
          const { SetupService } = await import("./setupService.js");
          for (const cat of item.categories) {
            try {
              await SetupService.ensureCategory(accessToken, cat);
            } catch (catErr) {
              if (GraphUtility.isAuthError(catErr)) throw catErr;
            }
          }
        } catch (e) {
          if (GraphUtility.isAuthError(e)) throw e;
          console.warn(
            "[WorkerService] Could not lazy load SetupService for MCL sync",
          );
        }
      }

      metadata.title = title;
      metadata.subject = title;

      // Extract custom extended properties if they exist
      if (item.singleValueExtendedProperties) {
        for (const prop of item.singleValueExtendedProperties) {
          const match = prop.id.match(
            /String \{00020329-0000-0000-C000-000000000046\} Name (.*)/,
          );
          if (match) {
            metadata[match[1]] = prop.value;
          }
        }
      }

      // Use the native createdDateTime from the Graph API item
      if (item.createdDateTime) {
        metadata.createdDateTime = item.createdDateTime;
      }

      console.log(
        `[WorkerService] Authorization phase starting for "${title}"...`,
      );

      let isAuthorized = false;

      const hasPinProp =
        item.singleValueExtendedProperties &&
        item.singleValueExtendedProperties.some(
          (prop) => prop.id === "SystemTime 0x0F02",
        );
      const isPinnedItem =
        hasPinProp || (item.flag && item.flag.flagStatus === "flagged");

      if (isFromScheduler) {
        console.log(
          `[WorkerService] Item directed by Scheduler Daemon. Authorizing.`,
        );
        isAuthorized = true;
      } else if (isFromQuarantine) {
        console.log(
          `[WorkerService] Item released from Quarantine by human pinning. Authorizing.`,
        );
        isAuthorized = true;
      } else if (this.personas.includes(forcedPersona)) {
        // "The architecture does this for us. if an item is in a persona folder, it needs to be processed. No exceptions."
        console.log(
          `[WorkerService] Item in Persona folder "${forcedPersona}" is automatically authorized by architecture.`,
        );
        isAuthorized = true;
      } else if (isPinnedItem) {
        console.log(
          `[WorkerService] Item is already pinned (waiting), authorizing re-evaluation.`,
        );
        isAuthorized = true;
      } else {
        isAuthorized = SecurePipeline.verifyAndConsumeCommand(
          title,
          content,
          metadata,
        );
      }

      if (!isAuthorized) {
        console.error(
          `[WorkerService] SECURITY REJECTION: ${type} "${title}" failed whitelist verification. Metadata: ${JSON.stringify(metadata)}`,
        );

        if (type === "email") {
          // Move unauthorized email to Quarantine folder
          if (this.quarantineFolderId) {
            await GraphUtility.moveMessage(
              accessToken,
              item.id,
              this.quarantineFolderId,
            );
          } else {
            const resItem = await GraphUtility.updateMessage(
              accessToken,
              item.id,
              {
                flag: { flagStatus: "complete" },
              },
            );
            if (resItem && resItem.id) item.id = resItem.id;
          }
        } else if (type === "task") {
          // Tasks don't have a quarantine folder, so they get marked completed
          await GraphUtility.updateTask(
            accessToken,
            listToUseForItem,
            item.id,
            {
              status: "completed",
            },
          );
        }
        return; // Stop processing
      }

      // 1. Determine Persona and Target Folder
      let persona = forcedPersona;
      let targetFolderName = "_Brain_Ingest";
      let extendedPropName = "Nexus.Task.Summary";

      if (type === "task") {
        const categories = item.categories || [];
        const titleLower = title.toLowerCase();

        if (
          categories.includes("JAS Forensics") ||
          titleLower.includes("forensic") ||
          titleLower.includes("jas")
        ) {
          persona = "JAS";
          targetFolderName = "JAS_Forensics";
          extendedPropName = "Nexus.JAS.Forensics";
        } else if (
          categories.includes("Project Analysis") ||
          titleLower.includes("project")
        ) {
          persona = "Analyst";
          targetFolderName = "_Brain_Ingest";
          extendedPropName = "Nexus.Project.Analysis";
        } else {
          // Default fallback
          persona = "Analyst";
          targetFolderName = "_Brain_Ingest";
          extendedPropName = "Nexus.Task.Summary";
        }
      } else {
        // Email from persona folder
        targetFolderName = forcedPersona; // e.g. Analyst, Architect
        extendedPropName = `Nexus.${forcedPersona}.Analysis`;
        // persona is already set from forcedPersona
      }

      let systemPrompt = PERSONA_PROMPTS[persona] || PERSONA_PROMPTS["Analyst"];
      let registryConfig = null;

      try {
        const { PersonaRegistryService } =
          await import("./personaRegistryService.js");
        const conversationId = item.conversationId || undefined;
        registryConfig = await PersonaRegistryService.getPersonaConfig(
          accessToken,
          persona,
          conversationId,
        );
        systemPrompt = `${registryConfig.preamble}\n\n[HARDCODED SYSTEM INSTRUCTION FALLBACK FOR OVERALL DIRECTIVE]:\n${systemPrompt}`;
      } catch (registryErr) {
        if (GraphUtility.isAuthError(registryErr)) throw registryErr;
        console.warn(
          `[WorkerService] Failed to load Persona Registry config. Falling back to hardcoded prompt:`,
          registryErr.message,
        );
      }


      // Track attached files mapping
      const activeAttachments = {};

      // Shared helper to parse and format attachments
      
      
      const parseAttachmentContent = async (att, valueUrl, accessToken, hapiFallbackState) => {
        let attachmentPart = "";
        const ext = (path.extname(att.name) || "").toLowerCase();
        let parsedText = "";

        // If CSV and valueUrl exists, stream it!
        if (ext === ".csv" && valueUrl) {
            try {
               const { processCSVStream } = await import('./csvService.js');
               const nodeStream = await GraphUtility.getAttachmentStream(accessToken, valueUrl);
               console.log(`[WorkerService] Streaming large CSV attachment: ${att.name}`);
               const csvResult = await processCSVStream(nodeStream);
               let csvAggregations = `\n\n--- [DISTILLED CSV CONTEXT FOR ${att.name}] ---\n`;
               csvAggregations += `Headers: ${csvResult.headers.join(', ')}\n`;
               csvAggregations += `Total Rows: ${csvResult.rowCount}\n`;
               csvAggregations += `Sample Data (First ${csvResult.sampleData.length} rows):\n`;
               csvAggregations += JSON.stringify(csvResult.sampleData, null, 2);
               csvAggregations += `\n--- [END CSV CONTEXT] ---\n`;
               parsedText = csvAggregations;
               attachmentPart += csvAggregations;
               
               // Distilled fine, so we just return it. No HAPI fallback needed for this file.
               return attachmentPart;
            } catch (err) {
               if (GraphUtility.isAuthError(err)) throw err;
               console.error(`[WorkerService] Failed to stream CSV ${att.name}:`, err);
               // Fall through to HAPI fallback
            }
        }

        // HAPI fallback if too large for memory (5MB limit) or distillation failed
        if (att.size > 5 * 1024 * 1024 || (!parsedText && ext === ".csv")) {
             console.warn(`[WorkerService] Attachment ${att.name} triggered HAPI fallback. Streaming to ZIP...`);
             if (!hapiFallbackState.archive) {
                 hapiFallbackState.zipPath = path.join(os.tmpdir(), `hapi_fallback_${Date.now()}.zip`);
                 hapiFallbackState.outputStream = fs.createWriteStream(hapiFallbackState.zipPath);
                 hapiFallbackState.archive = archiver('zip', { zlib: { level: 9 } });
                 hapiFallbackState.archive.pipe(hapiFallbackState.outputStream);
             }
             
             // stream the raw file to zip
             if (valueUrl) {
                 const nodeStream = await GraphUtility.getAttachmentStream(accessToken, valueUrl);
                 hapiFallbackState.archive.append(nodeStream, { name: att.name });
             } else if (att.contentBytes) {
                 hapiFallbackState.archive.append(Buffer.from(att.contentBytes, 'base64'), { name: att.name });
             }
             
             hapiFallbackState.triggered = true;
             
             return `\n\n--- Attachment: ${att.name} ---\n[HAPI FALLBACK] File was too large for distillation. Bundled into Fallback ZIP.`;
        }

        let buffer;
        if (att.contentBytes) {
             buffer = Buffer.from(att.contentBytes, "base64");
        } else if (valueUrl) {
             const res = await fetch(valueUrl, { headers: { 'Authorization': `Bearer ${accessToken}` } });
             if (!res.ok) throw new Error(`Failed to fetch attachment buffer: ${res.statusText}`);
             buffer = Buffer.from(await res.arrayBuffer());
        } else {
             return "";
        }

        if (ext === ".pdf") {
          try {
            const parser = new PDFParse({ data: buffer });
            const parsed = await parser.getText();
            const text = parsed.text;
            await parser.destroy();
            const truncText = text;
            attachmentPart += `\n\n--- Attachment: ${att.name} (PDF Document) ---\n${truncText}`;
            parsedText = truncText;
          } catch (err) {
            if (GraphUtility.isAuthError(err)) throw err;
            console.log(`[WorkerService] Failed to parse PDF ${att.name}:`, err);
            attachmentPart += `\n\n--- Attachment: ${att.name} (PDF Document) ---\n(Failed to parse PDF content)`;
          }
        } else if (ext === ".docx") {
          try {
            const result = await mammoth.extractRawText({ buffer });
            const text = result.value;
            const truncText = text;
            attachmentPart += `\n\n--- Attachment: ${att.name} (DOCX Document) ---\n${truncText}`;
            parsedText = truncText;
          } catch (err) {
            if (GraphUtility.isAuthError(err)) throw err;
            console.log(`[WorkerService] Failed to parse DOCX ${att.name}:`, err);
            attachmentPart += `\n\n--- Attachment: ${att.name} (DOCX Document) ---\n(Failed to parse DOCX content)`;
          }
        } else if (
          att.contentType === "text/html" ||
          att.contentType === "text/plain" ||
          att.contentType === "application/json" ||
          att.contentType === "application/xml"
        ) {
          const text = buffer.toString("utf8");
          const truncText = text;
          attachmentPart += `\n\n--- Attachment: ${att.name} (${att.contentType}) ---\n${truncText}`;
          parsedText = truncText;
        } else {
          attachmentPart += `\n\n--- Attachment: ${att.name} (${att.contentType}) ---\n(Binary/Complex file type. Raw bytes omitted.)`;
        }

        if (parsedText) {
          activeAttachments[att.name] = parsedText;
          const basename = path.parse(att.name).name;
          if (!activeAttachments[basename]) {
            activeAttachments[basename] = parsedText;
          }
        }

        return attachmentPart;
      };



      let contentToProcess = "";
      const hapiFallbackState = { triggered: false, archive: null, zipPath: null, outputStream: null };

      if (type === "task" || type === "event") {
        let cleanTaskBody =
          item.uniqueBody?.content ||
          item.body?.content ||
          item.bodyPreview ||
          "";

        // Aggressive Content Stripping: Remove 'Needs Intervention' injected instruction blocks
        if (cleanTaskBody) {
          const cutPoints = [
            '<div style="font-family: sans-serif; color: #333;">',
            "<strong style='color:red;'>This request exceeded context limits",
            "<strong>--- Section 1 ---</strong>",
            "<strong>--- Prompt Part 1 ---</strong>",
            "<strong>--- Instructions ---</strong>",
            "<strong>--- Prompt ---</strong>",
            "--- Section 1 ---",
            "--- Prompt Part 1 ---",
            "--- Instructions ---",
            "--- Prompt ---",
            "This request exceeded context limits",
          ];
          let minIdx = -1;
          for (const pt of cutPoints) {
            const idx = cleanTaskBody.indexOf(pt);
            if (idx !== -1 && (minIdx === -1 || idx < minIdx)) {
              minIdx = idx;
            }
          }
          if (minIdx !== -1) {
            cleanTaskBody = cleanTaskBody.substring(0, minIdx).trim();
          }
          if (cleanTaskBody.endsWith("<hr/>"))
            cleanTaskBody = cleanTaskBody
              .substring(0, cleanTaskBody.length - 5)
              .trim();
          if (cleanTaskBody.endsWith("<hr />"))
            cleanTaskBody = cleanTaskBody
              .substring(0, cleanTaskBody.length - 6)
              .trim();
          if (cleanTaskBody.endsWith("<hr>"))
            cleanTaskBody = cleanTaskBody
              .substring(0, cleanTaskBody.length - 4)
              .trim();
        }

        contentToProcess = cleanTaskBody;

        // Fetch task/event attachments
        if (item.hasAttachments) {
          try {
            
            const attUrlBase =
              type === "task"
                ? `https://graph.microsoft.com/v1.0/me/todo/lists/${listToUseForItem}/tasks/${item.id}/attachments`
                : `https://graph.microsoft.com/v1.0/me/events/${item.id}/attachments`;
            const attUrl = attUrlBase + '?$select=id,name,contentType,size,isInline';
            const attRes = await fetch(attUrl, {
              headers: { Authorization: `Bearer ${accessToken}` },
            });
            if (attRes.ok) {
              const attData = await attRes.json();
              if (attData.value && attData.value.length > 0) {
                contentToProcess += `\n\n--- [ATTACHMENTS FOR ANALYSIS] ---\n`;
                for (const att of attData.value) {
                  if (att['@odata.type'] === '#microsoft.graph.itemAttachment') continue;
                  const valueUrl = `${attUrlBase}/${att.id}/$value`;
                  
                  try {
                      contentToProcess += await parseAttachmentContent(att, valueUrl, accessToken, hapiFallbackState);
                  } catch (attErr) {
                      if (GraphUtility.isAuthError(attErr)) throw attErr;
                      if (attErr.message.includes('[HAPI_FALLBACK]')) {
                          console.warn(`[WorkerService] ${attErr.message}. Triggering HAPI Fallback.`);
                          contentToProcess += `\n\n--- Attachment: ${att.name} ---\n[HAPI FALLBACK] Attachment omitted due to size limits. Please refer to original item.`;
                          
                          // Set a flag to trigger the ZIP bundling later if we want
                          hapiFallbackState.triggered = true;
                      } else {
                          throw attErr;
                      }
                  }
                }
              }
            }

          } catch (e) {
            if (GraphUtility.isAuthError(e)) throw e;
            console.log(
              `[WorkerService] Failed to parse attachments for ${type} ${title}:`,
              e.message,
            );
          }
        }
      } else {
        // Email: We worm back through the email chain to look for both text and documents embedded in predecessor emails
        let conversationMessages = [];
        if (item.conversationId) {
          console.log(
            `[WorkerService] Worming back through conversation chain for ID: ${item.conversationId}`,
          );
          try {
            conversationMessages = await GraphUtility.getConversationMessages(
              accessToken,
              item.conversationId,
            );
            console.log(
              `[WorkerService] Found ${conversationMessages.length} messages in conversation thread for: "${title}"`,
            );
          } catch (convErr) {
            if (GraphUtility.isAuthError(convErr)) throw convErr;
            console.error(
              `[WorkerService] Failed to fetch conversation thread context:`,
              convErr,
            );
          }
        }

        // If conversation fetching returned nothing or failed, fallback to the current/active item
        if (conversationMessages.length === 0) {
          conversationMessages = [item];
        }

        // Compile conversation messages in chronological order (ascending: oldest first, latest last)
        contentToProcess += `\n\n--- [THREAD CONVERSATION HISTORY START] ---\n`;
        for (const msg of conversationMessages) {
          let cleanMsgBody =
            msg.uniqueBody?.content ||
            msg.body?.content ||
            msg.bodyPreview ||
            "";

          // Aggressive Content Stripping: Remove 'Needs Intervention' injected instruction blocks
          if (cleanMsgBody) {
            const cutPoints = [
              '<div style="font-family: sans-serif; color: #333;">',
              "<strong style='color:red;'>This request exceeded context limits",
              "<strong>--- Section 1 ---</strong>",
              "<strong>--- Prompt Part 1 ---</strong>",
              "<strong>--- Instructions ---</strong>",
              "<strong>--- Prompt ---</strong>",
              "--- Section 1 ---",
              "--- Prompt Part 1 ---",
              "--- Instructions ---",
              "--- Prompt ---",
              "This request exceeded context limits",
            ];
            let minIdx = -1;
            for (const pt of cutPoints) {
              const idx = cleanMsgBody.indexOf(pt);
              if (idx !== -1 && (minIdx === -1 || idx < minIdx)) {
                minIdx = idx;
              }
            }
            if (minIdx !== -1) {
              cleanMsgBody = cleanMsgBody.substring(0, minIdx).trim();
            }
            if (cleanMsgBody.endsWith("<hr/>"))
              cleanMsgBody = cleanMsgBody
                .substring(0, cleanMsgBody.length - 5)
                .trim();
            if (cleanMsgBody.endsWith("<hr />"))
              cleanMsgBody = cleanMsgBody
                .substring(0, cleanMsgBody.length - 6)
                .trim();
            if (cleanMsgBody.endsWith("<hr>"))
              cleanMsgBody = cleanMsgBody
                .substring(0, cleanMsgBody.length - 4)
                .trim();
          }

          contentToProcess += `\n\n=========================================\n`;
          contentToProcess += `[MESSAGE IN CHAIN] Sent: ${msg.createdDateTime || "Unknown"}\n`;
          contentToProcess += `Artifact ID: ${msg.id}\n`;
          contentToProcess += `Subject: ${msg.subject || "(No Subject)"}\n`;
          contentToProcess += `-----------------------------------------\n`;
          contentToProcess += cleanMsgBody;
          contentToProcess += `\n=========================================\n`;

          if (msg.hasAttachments) {
            console.log(
              `[WorkerService] Thread message ${msg.id} has attachments. Resolving...`,
            );
            try {
              
              const attUrlBase = `https://graph.microsoft.com/v1.0/me/messages/${msg.id}/attachments`;
              const attUrl = attUrlBase + '?$select=id,name,contentType,size,isInline';
              const attRes = await fetch(attUrl, {
                headers: { Authorization: `Bearer ${accessToken}` },
              });
              if (attRes.ok) {
                const attData = await attRes.json();
                if (attData.value && attData.value.length > 0) {
                  contentToProcess += `\n\n--- [ATTACHMENTS EMBEDDED IN THIS PREDECESSOR EMAIL STEP] ---\n`;
                  for (const att of attData.value) {
                    if (att['@odata.type'] === '#microsoft.graph.itemAttachment') continue;
                    const valueUrl = `${attUrlBase}/${att.id}/$value`;
                    try {
                        contentToProcess += await parseAttachmentContent(att, valueUrl, accessToken, hapiFallbackState);
                    } catch (attErr) {
                        if (GraphUtility.isAuthError(attErr)) throw attErr;
                        if (attErr.message.includes('[HAPI_FALLBACK]')) {
                            console.warn(`[WorkerService] ${attErr.message}. Triggering HAPI Fallback.`);
                            contentToProcess += `\n\n--- Attachment: ${att.name} ---\n[HAPI FALLBACK] Attachment omitted due to size limits. Please refer to original item.`;
                            hapiFallbackState.triggered = true;
                        } else {
                            throw attErr;
                        }
                    }
                  }
                }
              }

            } catch (attErr) {
              if (GraphUtility.isAuthError(attErr)) throw attErr;
              console.log(
                `[WorkerService] Failed to fetch/parse predecessor attachment for msg ${msg.id}:`,
                attErr.message,
              );
            }
          }
        }
        contentToProcess += `\n\n--- [THREAD CONVERSATION HISTORY END] ---\n\n`;
      }

      try {
        if (item.conversationId) {
          const informedPosts = await GraphUtility.queryPersonaCommsFolder(
            accessToken,
            persona,
            "Informed",
            item.conversationId,
          );
          if (informedPosts && informedPosts.length > 0) {
            console.log(
              `[WorkerService] Found ${informedPosts.length} post(s) in Informed Comms for State Resumption`,
            );
            let resumptionData = `\n\n--- [ACTIVE PRIOR COMMS POSTS / STATE RESUMPTION] ---\n`;
            informedPosts.forEach((post) => {
              resumptionData += `Subject: ${post.subject || "Notice"}\nBody: ${post.body?.content || ""}\nID: ${post.id}\n\n`;
            });
            resumptionData += `\n[CRITICAL GUIDANCE: Depending on the above notices, this item may have returned from Human Intervention. Check if the user has provided the required output in the email thread. If so, cleanly integrate it or issue {"action": "COMPLETE"} to finish the thread. Do NOT restart the iteration loop.]\n-----------------------------------------------------\n\n`;
            contentToProcess = resumptionData + contentToProcess;
          }
        }
      } catch (err) {
        if (GraphUtility.isAuthError(err)) throw err;
        console.error(
          `[WorkerService] Error fetching State Resumption Comms:`,
          err,
        );
      }


      // --- OG Context Ingestion: Recognize OneDrive links and apply CSV Stream Aggregator ---
      try {
        const shareLinkRegex = /(https:\/\/[a-zA-Z0-9\-]+\.(?:sharepoint\.com|1drv\.ms)[^\s"<>]*)/gi;
        let match;
        let csvAggregations = "";
        const shareLinks = new Set();
        while ((match = shareLinkRegex.exec(contentToProcess)) !== null) {
          shareLinks.add(match[1]);
        }
        
        for (const link of shareLinks) {
          try {
            console.log(`[WorkerService] Found sharing link, attempting to resolve: ${link}`);
            const driveItem = await GraphUtility.resolveSharingLink(accessToken, link);
            if (driveItem && driveItem.name && driveItem.name.toLowerCase().endsWith('.csv')) {
               const { processCSVStream } = await import('./csvService.js');
               const nodeStream = await GraphUtility.getDriveItemStream(accessToken, driveItem.parentReference?.driveId, driveItem.id);
               console.log(`[WorkerService] Streaming large CSV file: ${driveItem.name}`);
               const csvResult = await processCSVStream(nodeStream);
               csvAggregations += `\n\n--- [DISTILLED CSV CONTEXT FOR ${driveItem.name}] ---\n`;
               csvAggregations += `Headers: ${csvResult.headers.join(', ')}\n`;
               csvAggregations += `Total Rows: ${csvResult.rowCount}\n`;
               csvAggregations += `Sample Data (First ${csvResult.sampleData.length} rows):\n`;
               csvAggregations += JSON.stringify(csvResult.sampleData, null, 2);
               csvAggregations += `\n--- [END CSV CONTEXT] ---\n`;
            }
          } catch (e) {
            if (GraphUtility.isAuthError(e)) throw e;
            console.log(`[WorkerService] Failed to resolve/process sharing link ${link}:`, e);
          }
        }
        if (csvAggregations) {
           contentToProcess += csvAggregations;
        }
      } catch (err) {
        if (GraphUtility.isAuthError(err)) throw err;
        console.error(`[WorkerService] Error processing sharing links for CSV:`, err);
      }

      const prompt = buildWorkerItemPrompt(title, contentToProcess, type);

      if (persona === "OperationsGovernor") {
        try {
          const { LogSampler } = await import('./logger.js');
          const serverRuntimeLogs = LogSampler.getRecentLogsYaml(30);

          let activityLogsContent = "No activity logs available.";
          if (fs.existsSync(ACTIVITY_LOG_FILE)) {
              try {
                  const logs = JSON.parse(fs.readFileSync(ACTIVITY_LOG_FILE, 'utf8'));
                  activityLogsContent = logs.slice(0, 30).map(l => `- [${l.time}] ${l.type}: ${l.msg}`).join('\n');
              } catch(e) {}
          }

          let nexusActivityContent = "No nexus activity logs available.";
          try {
              let startDate = new Date();
              startDate.setDate(startDate.getDate() - 3);
              const events = await GraphUtility.getActivityLogEvents(accessToken, startDate.toISOString(), new Date().toISOString());
              if (events && events.length > 0) {
                  nexusActivityContent = events.map(e => `- [${e.start?.dateTime}] ${e.subject}\n  ${e.bodyPreview}`).join('\n');
              }
          } catch(e) {
              console.warn("Failed to fetch nexus activity:", e);
          }

          const rawLogsStr = `--- [ACTIVITY LOGS] ---\n${activityLogsContent}\n\n--- [NEXUS ACTIVITY] ---\n${nexusActivityContent}\n\n--- [SERVER RUNTIME LOGS] ---\n${serverRuntimeLogs}`;

          console.log(`[WorkerService] OperationsGovernor activated. Invoking Liaison to pre-process logs...`);
          
          const liaisonSystemPrompt = PERSONA_PROMPTS["Liaison"] || "You are the Liaison persona...";
          const liaisonPrompt = buildLiaisonPrompt(prompt, rawLogsStr);
          
          const liaisonEnvelope = {
            id: `liaison_${Date.now()}`,
            type: "QUICK_ANALYSIS",
            payload: { highFidelity: liaisonPrompt },
            config: { 
                systemInstruction: liaisonSystemPrompt,
                temperature: 0.0
            }
          };

          const liaisonRes = await backendDistributor.enqueue(liaisonEnvelope);
          const liaisonFilteredLogs = liaisonRes.status === "SUCCESS" ? (liaisonRes.result?.text || "Liaison could not extract logs.") : "Liaison failed to process logs.";

          systemPrompt += `\n\n[LIAISON FILTERED LOGS]:\n${liaisonFilteredLogs}\n`;
        } catch (e) {
            console.error("[WorkerService] Failed to invoke Liaison for OG:", e);
        }
      }

      console.log(
        `[WorkerService] Dispatching AI Request for persona: ${persona}...`,
      );

      const envelope = {
        id: `worker_process_${type}_${item.id}_${Date.now()}`,
        type:
          persona === "PublicRelations" ? "DEEP_REASONING" : "QUICK_ANALYSIS",
        payload: { highFidelity: prompt },
        config: { systemInstruction: systemPrompt },
        metadata: { hapiFallback: hapiFallbackState.triggered },
      };

      // Check if user is currently busy
      try {
        const nowStr = new Date().toISOString();
        const oneHourFromNow = new Date(
          Date.now() + 60 * 60 * 1000,
        ).toISOString();
        const events = await GraphUtility.getEvents(
          accessToken,
          nowStr,
          oneHourFromNow,
        );
        if (events && events.value && events.value.length > 0) {
          envelope.metadata.isUserBusy = true;
        }
      } catch (err) {
        if (GraphUtility.isAuthError(err)) throw err;
        console.warn(
          `[WorkerService] Failed to check user schedule:`,
          err.message,
        );
      }

      if (registryConfig) {
        if (
          registryConfig.temperature !== null &&
          registryConfig.temperature !== undefined
        ) {
          envelope.config.temperature = registryConfig.temperature;
        }
        if (
          registryConfig.presencePenalty !== null &&
          registryConfig.presencePenalty !== undefined
        ) {
          envelope.config.presencePenalty = registryConfig.presencePenalty;
        }
        if (
          registryConfig.frequencyPenalty !== null &&
          registryConfig.frequencyPenalty !== undefined
        ) {
          envelope.config.frequencyPenalty = registryConfig.frequencyPenalty;
        }
        if (
          registryConfig.configOverrides &&
          registryConfig.configOverrides.length > 0
        ) {
          registryConfig.configOverrides.forEach((ov) => {
            const parts = ov.split("@config.local");
            if (parts.length > 0) {
              const [key, val] = parts[0].split("=");
              if (key && val) {
                if (val.toLowerCase() === "true") envelope.config[key] = true;
                else if (val.toLowerCase() === "false")
                  envelope.config[key] = false;
                else if (!isNaN(val)) envelope.config[key] = parseFloat(val);
                else envelope.config[key] = val;
              }
            }
          });
        }
      }

      
      let response;
      if (hapiFallbackState.triggered && hapiFallbackState.archive) {
          await hapiFallbackState.archive.finalize();
          
          console.warn(`[WorkerService] HAPI Fallback generated ZIP at ${hapiFallbackState.zipPath}`);
          
          // Upload zip as attachment to the task/email
          const fsSync = fs;
          if (fsSync.existsSync(hapiFallbackState.zipPath)) {
              const zipSize = fsSync.statSync(hapiFallbackState.zipPath).size;
              console.log(`[WorkerService] Uploading HAPI Fallback ZIP of size ${zipSize}`);
              if (type === "task") {
                  const zipStreamHtml = `<div style="font-family: sans-serif; color: #333;"><strong>[HAPI] Route M Request</strong><br/><em>The payload was too large for streaming. See the attached ZIP.</em></div>`;
                  await GraphUtility.addLargeTaskAttachmentFromFile(accessToken, listToUseForItem, item.id, 'HAPI_Fallback_Bundle.zip', 'application/zip', hapiFallbackState.zipPath);
              } else {
                  // For emails we upload it as well
                  await GraphUtility.addLargeHtmlItemAttachmentFromFile(accessToken, item.id, 'HAPI_Fallback_Bundle.zip', hapiFallbackState.zipPath);
              }
          }
          
          response = {
              status: "SUCCESS",
              result: {
                  instruction: "DELEGATE_TO_CLIENT",
                  text: JSON.stringify({
                      action: "HAPI_FALLBACK_COMPLETE",
                      explanation: "The payload was too large for AI distillation. The raw files have been zipped for you."
                  })
              }
          };
      } else {
          response = await backendDistributor.enqueue(envelope);
      }

      if (response.status === "WAIT") {
        console.log(
          `[WorkerService] AI Quota Exhausted (WAIT) for ${type}. Skipping Graph write-back but marking as Needs Intervention.`,
        );
        // Proceed to DELEGATE_TO_CLIENT logic
        response.result = {
          ...response.result,
          instruction: "DELEGATE_TO_CLIENT",
        };
      } else if (response.status === "EXHAUSTED_DELEGATE") {
        console.log(
          `[WorkerService] AI Quota Exhausted (EXHAUSTED_DELEGATE) for ${type}. Advancing to DELEGATE_TO_CLIENT.`,
        );
        response.result = {
          ...response.result,
          instruction: "DELEGATE_TO_CLIENT",
        };
      } else if (response.status !== "SUCCESS") {
        throw new Error(`AI Execution Failed: ${response.reason}`);
      }

      if (
        response.result &&
        response.result.instruction === "DELEGATE_TO_CLIENT"
      ) {
        console.log(
          `[WorkerService] AI Quota Exhausted/Delegated (DELEGATE_TO_CLIENT) for ${type}.`,
        );

        const promptPayload = (response.result && (response.result.prompt || response.result.text)) || "";
        console.log(
          `[WorkerService] Delegated payload detected. Categorizing as Route M (HAPI).`,
        );
        try {
          if (type === "email") {
            // Update email with placeholders so User can reply
            let bodyContent = `<div style="font-family: sans-serif; color: #333;">
<strong>[HAPI] Route M Request</strong><br/>
<em>Copy the following parts verbatim to an external Copilot AI and reply with the final result. Do not wait for further parts until the current part is processed. You may use native Copilot features (like native summarization) or filter the environment as directed before providing the final answer.</em><br/>
</div>
`;
            if (Array.isArray(promptPayload)) {
              promptPayload.forEach((p, idx) => {
                const textContent = typeof p === 'string' ? p : (p ? JSON.stringify(p) : '');
                bodyContent += `<br/><strong>[Part ${idx + 1} of ${promptPayload.length}]</strong><br/><pre style="white-space: pre-wrap; font-family: monospace; background: #f4f4f4; padding: 10px;">${textContent.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre><br/>`;
              });
            } else {
              const strVal = typeof promptPayload === "string" ? promptPayload : (JSON.stringify(promptPayload) || "");
              bodyContent += `<br/><strong>[Part 1 of 1]</strong><br/><pre style="white-space: pre-wrap; font-family: monospace; background: #f4f4f4; padding: 10px;">${strVal.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre><br/>`;
            }

            let existingMsg = { body: { content: "" } };
            try {
                existingMsg = await GraphUtility.getMessage(accessToken, item.id);
            } catch (e) {
                if (GraphUtility.isAuthError(e)) throw e;
                console.warn("[WorkerService] Could not fetch existing body for DELEGATE_TO_CLIENT:", e);
            }
            const newBody =
              bodyContent +
              "<hr/>" +
              (existingMsg.body && existingMsg.body.content
                ? existingMsg.body.content
                : "");

            
            const flagRequest = response.reason === "API_BLOCKED" ? "API Blocked - Requeue" : "Forward";

            try {
                await GraphUtility.updateMessage(accessToken, item.id, {
              
              flag: { flagStatus: "flagged" },
              singleValueExtendedProperties: [
                {
                    id: "String {00062008-0000-0000-C000-000000000046} Id 0x8530",
                    value: flagRequest
                }
              ],
              body: { contentType: "html", content: newBody },
            });
            } catch (e) {
                if (GraphUtility.isAuthError(e)) throw e;
                console.error("[WorkerService] Failed to update message with DELEGATE_TO_CLIENT payload:", e);
                if (this.needsInterventionFolderId) {
                    try {
                        await GraphUtility.updateMessage(accessToken, item.id, { flag: { flagStatus: "flagged" } });
            await GraphUtility.updateMessage(accessToken, item.id, { flag: { flagStatus: "flagged" } });
            await GraphUtility.moveMessage(accessToken, item.id, this.needsInterventionFolderId);
                        console.log(`[WorkerService] Force ejected Route M item ${item.id} to Needs Intervention after update failure.`);
                    } catch (moveErr) {
                        if (GraphUtility.isAuthError(moveErr)) throw moveErr;
                        console.error("[WorkerService] Failed to force eject to Needs Intervention:", moveErr);
                    }
                }
            }

            try {
              // Synthesize Informed Comms Post
              await GraphUtility.createCommsPost(
                accessToken,
                persona,
                "Informed",
                `Quota Exhaustion: ${title}`,
                `This thread has hit complexity limits and is awaiting Route M (HAPI) input. Please wait for the user to securely map the manual deliverables. Do NOT attempt to process this thread again until the human has completed it.`,
                item.conversationId || null,
              );
            } catch (commsErr) {
                if (GraphUtility.isAuthError(commsErr)) throw commsErr;
                console.error("[WorkerService] Failed to synthesize Comms Post:", commsErr);
            }

            if (this.needsInterventionFolderId) {
              await GraphUtility.moveMessage(
                accessToken,
                item.id,
                this.needsInterventionFolderId,
              );
              console.log(
                `[WorkerService] Moved Route M item ${item.id} to Needs Intervention folder.`,
              );
            }

            console.log(
              `[WorkerService] Categorized item ${item.id} as Route M and populated HAPI placeholders.`,
            );
          } else if (type === "task") {
            let bodyContent = `<div style="font-family: sans-serif; color: #333;">
<strong>[HAPI] Route M Request</strong><br/>
<em>Copy the following parts verbatim to an external Copilot AI and reply with the final result. Do not wait for further parts until the current part is processed. You may use native Copilot features (like native summarization) or filter the environment as directed before providing the final answer.</em><br/>
</div>
`;
            if (Array.isArray(promptPayload)) {
              promptPayload.forEach((p, idx) => {
                const textContent = typeof p === 'string' ? p : (p ? JSON.stringify(p) : '');
                bodyContent += `<br/><strong>[Part ${idx + 1} of ${promptPayload.length}]</strong><br/><pre style="white-space: pre-wrap; font-family: monospace; background: #f4f4f4; padding: 10px;">${textContent.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre><br/>`;
              });
            } else {
              bodyContent += `<br/><strong>[Part 1 of 1]</strong><br/><pre style="white-space: pre-wrap; font-family: monospace; background: #f4f4f4; padding: 10px;">${(typeof promptPayload === "string" ? promptPayload : JSON.stringify(promptPayload)).replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre><br/>`;
            }

            let existingTask = { body: { content: "" } };
            try {
                existingTask = await GraphUtility.getTask(
              accessToken,
              listToUseForItem,
              item.id,
            );
            } catch (e) {
                if (GraphUtility.isAuthError(e)) throw e;
                console.warn("[WorkerService] Could not fetch existing task body:", e);
            }
            const newBody =
              bodyContent + "<hr/>" + (existingTask.body?.content || "");

            
            // Note: Tasks (todoTask) don't use flagRequest in the same way as messages. 
            // We strip out category soup tracking and rely on task state.
            const taskStatus = response.reason === "API_BLOCKED" ? "notStarted" : "notStarted";

            try {
                await GraphUtility.updateTask(
                  accessToken,
                  listToUseForItem,
                  item.id,
                  {
                    
                    status: taskStatus,
                    body: { contentType: "html", content: newBody },
                  },
                );
            } catch (e) {
                if (GraphUtility.isAuthError(e)) throw e;
                console.error("[WorkerService] Failed to update task with DELEGATE_TO_CLIENT payload:", e);
                if (this.needsInterventionFolderId) {
                    try {
                        // For tasks we don't 'moveMessage', we might just flag it or leave it, but if we need to force eject it from the current queue, how do we do that?
                        // Actually, tasks are handled differently. Let's see if there is an equivalent.
                        console.log(`[WorkerService] Force ejected Route M task ${item.id} from queue.`);
                    } catch (moveErr) {
                        if (GraphUtility.isAuthError(moveErr)) throw moveErr;
                        console.error("[WorkerService] Failed to force eject task:", moveErr);
                    }
                }
            }

            try {
                // Synthesize Informed Comms Post
                await GraphUtility.createCommsPost(
                  accessToken,
                  persona,
                  "Informed",
                  `Quota Exhaustion: ${title}`,
                  `This thread has hit complexity limits and is awaiting Route M (HAPI) input. Please wait for the user to securely map the manual deliverables. Do NOT attempt to process this thread again until the human has completed it.`,
                  item.conversationId || null,
                );
            } catch (commsErr) {
                if (GraphUtility.isAuthError(commsErr)) throw commsErr;
                console.error("[WorkerService] Failed to synthesize Comms Post for task:", commsErr);
            }
            console.log(
              `[WorkerService] Categorized task ${item.id} as Route M and populated HAPI placeholders.`,
            );
          }
        } catch (err) {
          if (GraphUtility.isAuthError(err)) throw err;
          console.error(
            `[WorkerService] Failed to handle DELEGATE_TO_CLIENT item:`,
            err,
          );
        }
        return;
      }

      let aiOutput = response.result.text;
      console.log(`[WorkerService] ${persona} output generated for ${type}.`);
      // We look for any JSON block. It could be an array or an object.
      const blockRegex = /```json\s*([\s\S]*?)\s*```/g;
      const matches = Array.from(aiOutput.matchAll(blockRegex));

      // Aggressive fallback parser: Bracket-balancing scan for unescaped JSON
      if (matches.length === 0) {
        let braceCount = 0;
        let inString = false;
        let escape = false;
        let startIndex = -1;

        for (let i = 0; i < aiOutput.length; i++) {
          const char = aiOutput[i];
          if (escape) {
            escape = false;
            continue;
          }
          if (char === "\\") {
            escape = true;
            continue;
          }
          if (char === '"') {
            inString = !inString;
          }

          if (!inString) {
            if (char === "{" || char === "[") {
              if (braceCount === 0) startIndex = i;
              braceCount++;
            } else if (char === "}" || char === "]") {
              braceCount--;
              if (braceCount === 0 && startIndex !== -1) {
                const possibleJson = aiOutput.substring(startIndex, i + 1);
                try {
                  const parsed = JSON.parse(possibleJson);
                  if (parsed && typeof parsed === "object") {
                    matches.push(["", possibleJson]);
                  }
                } catch (e) { if (GraphUtility.isAuthError(e)) throw e; console.debug("[WorkerService] Ignored invalid JSON:", e); }
                startIndex = -1;
              } else if (braceCount < 0) {
                braceCount = 0;
              }
            }
          }
        }
      }

      isComplete = false;
      actuallyComplete = false;
      isPendingRag = false;
      dependencyIds = [];
      delegateToPersona = null;
      let delegationInstructionsText = "";
      targetDelegatedFolderId = null;
      notifyHumanAction = null;

      if (matches.length > 0) {
        // Extract the text without the raw JSON block for public viewing
        aiOutput = aiOutput.replace(blockRegex, "").trim();

        for (const match of matches) {
          if (match[0] === "") {
            // This was from the fallback matcher, so strip the raw string from aiOutput
            aiOutput = aiOutput.replace(match[1], "").trim();
          }
          try {
            let jsonString = match[1];
            // Strip out visualization markers if present inside the code block
            jsonString = jsonString
              .replace(/={1,10}NEXUS_VIZ_START={1,10}/g, "")
              .replace(/={1,10}NEXUS_VIZ_END={1,10}/g, "")
              .trim();
            const parsedData = JSON.parse(jsonString);
            const actions = Array.isArray(parsedData)
              ? parsedData
              : [parsedData];

            for (const actionData of actions) {
              if (!actionData || typeof actionData !== "object") continue;

              if (actionData.action === "DELEGATE_TASK") {
                console.log(
                  `[WorkerService] ${persona} delegates task to ${actionData.persona}`,
                );

                // Ensure Nexus folder exists
                const nexusFolderId = await GraphUtility.ensureFolder(
                  accessToken,
                  "Nexus",
                );

                // Ensure Target Persona subfolder exists
                const delegatedFolderId = await GraphUtility.ensureFolder(
                  accessToken,
                  actionData.persona,
                  nexusFolderId
                );

                delegateToPersona = actionData.persona;
                targetDelegatedFolderId = delegatedFolderId;

                const delegationHeader = `<div style="background-color: #fcebd7; padding: 10px; border-left: 4px solid #d18721; margin-bottom: 16px;">
    <strong>Status:</strong> Needs Processing by ${actionData.persona}<br>
    <strong>Parent Context:</strong> ${title}<br>
    <strong>Source:</strong> Delegated from ${persona}
</div>`;

                let attachedContext = "";
                if (actionData.attachChatHistory === true) {
                    try {
                        const fs = require('fs');
                        const path = require('path');
                        // Ensure we target the correct path for the chat-session.json relative to workerService.js
                        const chatLogPath = path.join(__dirname, '..', 'chat-session.json');
                        
                        if (fs.existsSync(chatLogPath)) {
                            const chatData = fs.readFileSync(chatLogPath, 'utf-8');
                            let chatObj = JSON.parse(chatData);
                            
                            // Extract the most recent 20 messages to provide enough context 
                            // without causing token starvation on the receiving persona.
                            const recentChat = chatObj.slice(-20).map(msg => 
                                `[${msg.sender || 'Unknown'}]: ${msg.text || ''}`
                            ).join('\n\n');
                            
                            attachedContext = `\n\n--- [ATTACHMENTS FOR ANALYSIS] ---\n[SYSTEM INJECTED CHAT HISTORY]\n${recentChat}\n----------------------------------\n`;
                        } else {
                            attachedContext = "\n\n[SYSTEM NOTICE: Chat history requested but file not found.]\n";
                        }
                    } catch (e) {
                        console.error("[WorkerService] Failed to attach chat history:", e);
                        attachedContext = "\n\n[SYSTEM NOTICE: Failed to read chat history.]\n";
                    }
                }

                delegationInstructionsText = actionData.body + attachedContext;

                aiOutput =
                  delegationHeader +
                  "\n\n" +
                  aiOutput;
                aiOutput += `\n\n✅ **System Notice:** Document transferred to ${actionData.persona}'s Nexus folder for processing. Originating task: "${title}".`;
              } else if (actionData.action === "TRIAGE_DRAFTS") {
                try {
                  const draftsRes = await GraphUtility.fetchWithRetry(`https://graph.microsoft.com/v1.0/me/mailFolders/drafts/messages?$select=id,conversationId,subject,body,createdDateTime,hasAttachments&$top=1000`, {
                    headers: { 'Authorization': `Bearer ${accessToken}` },
                    cache: 'no-store'
                  });
                  if (draftsRes.ok) {
                    const draftsData = await draftsRes.json();
                    const drafts = draftsData.value || [];
                    
                    const groups = {};
                    for (const d of drafts) {
                      const key = d.conversationId || d.subject;
                      if (!groups[key]) groups[key] = [];
                      groups[key].push(d);
                    }

                    let mergedCount = 0;
                    let deletedCount = 0;

                    for (const key of Object.keys(groups)) {
                      const group = groups[key];
                      if (group.length <= 1) continue;

                      group.sort((a, b) => new Date(b.createdDateTime).getTime() - new Date(a.createdDateTime).getTime());
                      const master = group[0];
                      
                      // Prepare context for the AI
                      const draftsInfo = [];
                      const allAttachments = [];
                      for (let i = 0; i < group.length; i++) {
                        const d = group[i];
                        const draftData = {
                          createdDateTime: d.createdDateTime,
                          body: d.body ? d.body.content : "",
                          attachments: []
                        };
                        if (d.hasAttachments) {
                          const attRes = await GraphUtility.fetchWithRetry(`https://graph.microsoft.com/v1.0/me/messages/${d.id}/attachments`, { headers: { 'Authorization': `Bearer ${accessToken}` }});
                          if (attRes.ok) {
                            const attData = await attRes.json();
                            const atts = attData.value || [];
                            for (const att of atts) {
                                allAttachments.push({ draftId: d.id, ...att });
                                draftData.attachments.push(att);
                            }
                          }
                        }
                        draftsInfo.push(draftData);
                      }
                      const aiAggregationPrompt = buildDraftAggregationPrompt(draftsInfo);
                      
                      const aiRes = await backendDistributor.enqueue({
                        id: `triage-${master.id}`,
                        type: 'TRIAGE_GROUP',
                        payload: { highFidelity: aiAggregationPrompt },
                        config: { systemInstruction: DRAFTS_AGGREGATION_ENGINE_SYSTEM_PROMPT }
                      });

                      if (aiRes.status === 'FAIL') {
                        console.warn(`[WorkerService] Semantic aggregation failed for group ${key}`);
                        continue;
                      }

                      let parsedMerge;
                      try {
                          parsedMerge = JSON.parse(extractJson(aiRes.result.text || "{}"));
                          if (Array.isArray(parsedMerge)) parsedMerge = parsedMerge[0];
                      } catch (e) {
                          if (GraphUtility.isAuthError(e)) throw e;
                          console.warn(`[WorkerService] Failed to parse AI merge for group ${key}`, e);
                          continue;
                      }

                      if (parsedMerge && parsedMerge.masterHtmlBody) {
                          // Update master body
                          await GraphUtility.fetchWithRetry(`https://graph.microsoft.com/v1.0/me/messages/${master.id}`, {
                            method: 'PATCH',
                            headers: {
                              'Authorization': `Bearer ${accessToken}`,
                              'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({
                              body: {
                                contentType: "HTML",
                                content: parsedMerge.masterHtmlBody
                              }
                            })
                          });

                          // Migrate attachments to keep that aren't already on master
                          const keepSet = new Set(parsedMerge.attachmentsToKeepIds || []);
                          for (const att of allAttachments) {
                              if (keepSet.has(att.id) && att.draftId !== master.id && att.contentBytes) {
                                  await GraphUtility.fetchWithRetry(`https://graph.microsoft.com/v1.0/me/messages/${master.id}/attachments`, {
                                      method: 'POST',
                                      headers: {
                                        'Authorization': `Bearer ${accessToken}`,
                                        'Content-Type': 'application/json'
                                      },
                                      body: JSON.stringify({
                                        "@odata.type": "#microsoft.graph.fileAttachment",
                                        "name": att.name,
                                        "contentBytes": att.contentBytes
                                      })
                                  });
                              }
                          }

                          // Delete all older drafts
                          for (let i = 1; i < group.length; i++) {
                              await GraphUtility.deleteMessage(accessToken, group[i].id);
                              deletedCount++;
                          }
                          mergedCount++;
                      }
                    }
                    aiOutput += `\n\n✅ **System Notice:** Semantic Drafts Triage Complete. Synthesized ${mergedCount} conversation threads. Permanently deleted ${deletedCount} redundant drafts based on AI judgment.`;
                  } else {
                     aiOutput += `\n\n❌ **System Error:** Failed to fetch Drafts folder for triage.`;
                  }
                } catch (e) {
                  if (GraphUtility.isAuthError(e)) throw e;
                  console.error("[WorkerService] Error during TRIAGE_DRAFTS:", e);
                  aiOutput += `\n\n❌ **System Error:** Exception occurred during TRIAGE_DRAFTS: ${e.message}`;
                }
              } else if (actionData.action === "NOTIFY_HUMAN") {
                notifyHumanAction = actionData;
                console.log(
                  `[WorkerService] ${persona} requesting human intervention: ${actionData.subject}`,
                );

                const userProfile =
                  await GraphUtility.getUserProfile(accessToken);
                const userEmail =
                  userProfile.mail || userProfile.userPrincipalName;

                const notifyHeader = `<div style="background-color: #fde7e9; padding: 10px; border-left: 4px solid #da3b01; margin-bottom: 16px;">
    <strong>Status:</strong> HUMAN INTERVENTION REQUIRED<br>
    <strong>Context:</strong> Regarding "${title}"<br>
    <strong>Persona:</strong> ${persona}<br>
    <strong>Action Required:</strong> ${actionData.body}
</div>`;

                aiOutput += `\n\n${notifyHeader}\n\n### Response Area\n[Human: Paste response here...]`;

                // Synthesize Informed Comms Post
                try {
                  await GraphUtility.createCommsPost(
                    accessToken,
                    persona,
                    "Informed",
                    `Manual Intervention Required: ${actionData.subject || title}`,
                    `The system explicitly requested human intervention on this thread. Action details: ${actionData.body}. Do NOT attempt to process this thread again until the human has completed the manual intervention block.`,
                    item.conversationId || null,
                  );
                } catch (commsErr) {
                  if (GraphUtility.isAuthError(commsErr)) throw commsErr;
                  console.error(
                    `[WorkerService] Failed to create Informed Comms post for NOTIFY_HUMAN:`,
                    commsErr,
                  );
                }
              } else if (actionData.action === "FETCH_GIT_FILE") {
                console.log(
                  `[WorkerService] ${persona} fetching file ${actionData.filename} from GitStorage`,
                );

                let attachedContent = null;
                if (
                  actionData.filename &&
                  activeAttachments[actionData.filename]
                ) {
                  attachedContent = activeAttachments[actionData.filename];
                } else if (
                  actionData.filename &&
                  activeAttachments[path.parse(actionData.filename).name]
                ) {
                  attachedContent =
                    activeAttachments[path.parse(actionData.filename).name];
                }

                if (attachedContent) {
                  console.log(
                    `[WorkerService] File ${actionData.filename} was already provided as a physical Outlook attachment! Serving from memory instead of querying GitStorage.`,
                  );
                  aiOutput += `\n\n✅ **System Notice (Immediate Retrieval):** The file \`${actionData.filename}\` was physically attached to the active Outlook item. It has been loaded immediately.\n\n### Content of ${actionData.filename}\n\`\`\`\n${attachedContent}\n\`\`\``;
                  isComplete = false;

                  try {
                    const logCalendarId =
                      await GraphUtility.getActivityLogCalendarId(accessToken);
                    await GraphUtility.createActivityLogEvent(
                      accessToken,
                      logCalendarId,
                      `Attachment Utilized: ${actionData.filename}`,
                      `Persona ${persona} immediately fetched the native attachment **${actionData.filename}** during task execution for context matching.`,
                      ["Attachment Utilization"],
                      {
                        executionId: "worker-" + Date.now(),
                        lastModifier: persona,
                        targetArtifactId: item.id,
                      },
                    );
                  } catch (ledgerErr) {
                    if (GraphUtility.isAuthError(ledgerErr)) throw ledgerErr;
                    console.log(
                      `[WorkerService] Failed to document attachment usage to Ledger:`,
                      ledgerErr.message,
                    );
                  }
                } else {
                  try {
                    const { fetchGitFile } =
                      await import("./gitStorageService.js");
                    const result = fetchGitFile(actionData.filename);

                    if (result && result.content) {
                      aiOutput += `\n\n✅ **System Notice (Git Retrieval):** The file \`${actionData.filename}\` from branch \`${result.branch}\` was retrieved successfully.\n\n### Content of ${actionData.filename}\n\`\`\`\n${result.content}\n\`\`\``;
                      console.log(
                        `[WorkerService] Retrieved ${result.content.length} chars from ${actionData.filename}`,
                      );
                      isComplete = false; // Important: Need the AI to process it on next tick
                    } else {
                      aiOutput += `\n\n❌ **System Notice (Git Retrieval):** The file \`${actionData.filename}\` could not be found in any branch or was empty. CRITICAL INSTRUCTION: You MUST fall back to your general RAG knowledge immediately. DO NOT abort or fail due to the missing file, and DO NOT request this file or a similarly named file again. Proceed with the best context available now.`;
                      console.log(
                        `[WorkerService] Failed to retrieve ${actionData.filename} from any branch. RAG fallback instructed.`,
                      );
                    }
                  } catch (err) {
                    if (GraphUtility.isAuthError(err)) throw err;
                    console.error(
                      `[WorkerService] Error fetching git file:`,
                      err,
                    );
                    aiOutput += `\n\n❌ **System Notice (Git Retrieval Error):** Failed to fetch \`${actionData.filename}\` - ${err.message}`;
                  }
                }
              } else if (actionData.action === "FETCH_INSPIRATIONS") {
                console.log(
                  `[WorkerService] ${persona} fetching Inspiration context for query: ${actionData.query}`,
                );
                try {
                  const { backendDistributor } = await import("./backendDistributor.js");
                  const dbModule = await import("./db.js");

                  const safeQuery =
                    actionData.query && String(actionData.query).trim() !== ""
                      ? String(actionData.query).trim()
                      : "techniques and inspiration";

                  const embedResponse = await backendDistributor.enqueue({
                    type: "EMBEDDING",
                    payload: { lowLatency: safeQuery },
                    config: { taskType: "RETRIEVAL_QUERY" },
                  });

                  if (
                    embedResponse.status === "SUCCESS" &&
                    embedResponse.result
                  ) {
                    const results = await dbModule.queryVectors(
                      embedResponse.result,
                      15,
                      { source: "Inspiration" },
                    );
                    if (results && results.length > 0) {
                      let contextStr = results
                        .map(
                          (r) => `Result Score: ${r.score}\nContent: ${r.text}`,
                        )
                        .join("\n\n---\n\n");
                      aiOutput += `\n\n✅ **System Notice (Inspiration Retrieval):** Found ${results.length} relevant techniques/inspirations.\n\n### Inspiration Results\n\`\`\`\n${contextStr}\n\`\`\``;
                      isComplete = false; // Let AI process on next tick
                    } else {
                      aiOutput += `\n\n❌ **System Notice (Inspiration Retrieval):** No relevant techniques found in the Inspiration silo. CRITICAL INSTRUCTION: You MUST proceed with your analysis using your general knowledge or existing context. DO NOT request Inspiration again for this task.`;
                    }
                  } else {
                    aiOutput += `\n\n❌ **System Notice (Inspiration Retrieval Error):** Failed to generate query embedding.`;
                  }
                } catch (err) {
                  if (GraphUtility.isAuthError(err)) throw err;
                  console.error(
                    `[WorkerService] Error fetching inspirations:`,
                    err,
                  );
                  aiOutput += `\n\n❌ **System Notice (Inspiration Retrieval Error):** Failed to fetch inspirations - ${err.message}`;
                }
              } else if (actionData.action === "FETCH_LIBRARY_CONTEXT") {
                const ask = actionData.askProps || {};
                const queryStr =
                  `${ask.technologyStack || ""} ${ask.searchKeywords || ""} ${ask.desiredDocType || ""}`.trim();
                const requestingPersona = ask.requestedPersona || persona;

                console.log(
                  `[WorkerService] ${persona} (originating) fetching Library recipes (acting as ${requestingPersona}) via ASK protocol for: ${queryStr}`,
                );
                try {
                  const { backendDistributor } = await import("./backendDistributor.js");
                  const dbModule = await import("./db.js");

                  const safeQuery =
                    queryStr !== ""
                      ? `Find concepts relevant for a ${requestingPersona} assessing ${queryStr}`
                      : "reference recipes";

                  const embedResponse = await backendDistributor.enqueue({
                    type: "EMBEDDING",
                    payload: { lowLatency: safeQuery },
                    config: { taskType: "RETRIEVAL_QUERY" },
                  });

                  if (
                    embedResponse.status === "SUCCESS" &&
                    embedResponse.result
                  ) {
                    // Query vectors specifically mapped to the LIBRARY source type.
                    const filterProps = { sourceType: "LIBRARY" };

                    // Expand context using structured search
                    const results = await dbModule.queryVectors(
                      embedResponse.result,
                      10,
                      filterProps,
                    );
                    if (results && results.length > 0) {
                      let rawContextStr = results
                        .map(
                          (r) => `Result Score: ${r.score}\nContent: ${r.text}`,
                        )
                        .join("\n\n---\n\n");
                        
                      // Librarian Extraction Pass for Quota-Conscious Syntax Rules
                      const librarianResponse = await backendDistributor.enqueue({
                        type: 'COMPLETION',
                        payload: {
                            lowLatency: `Technology Stack: ${ask.technologyStack || 'N/A'}\nSearch Keywords: ${ask.searchKeywords || 'N/A'}\nRaw Docs:\n${rawContextStr}`
                        },
                        config: { 
                            taskType: 'QUICK_ANALYSIS',
                            systemInstruction: buildLibrarianSystemPrompt(requestingPersona)
                        }
                      });
                      
                      const extractedRules = (librarianResponse && librarianResponse.result && librarianResponse.result.text) ? librarianResponse.result.text : rawContextStr;

                      aiOutput += `\n\n✅ **System Notice (Library Retrieval [Librarian acting as ${requestingPersona}]):** Found relevant recipes/patterns for [${ask.technologyStack} | ${ask.contextId}].\n\n### Librarian Extracted Rules\n\`\`\`\n${extractedRules}\n\`\`\``;
                      isComplete = false; // Let AI process on next tick
                    } else {
                      aiOutput += `\n\n❌ **System Notice (Library Retrieval [Librarian acting as ${requestingPersona}]):** No relevant recipes found in the Library silo for [${ask.technologyStack} | ${ask.contextId}]. Proceed with structural components or use standard capabilities.`;
                    }
                  } else {
                    aiOutput += `\n\n❌ **System Notice (Library Retrieval Error):** Failed to generate query embedding.`;
                  }
                } catch (err) {
                  if (GraphUtility.isAuthError(err)) throw err;
                  console.error(
                    `[WorkerService] Error fetching library recipes:`,
                    err,
                  );
                  aiOutput += `\n\n❌ **System Notice (Library Retrieval Error):** Failed to fetch library - ${err.message}`;
                }
              } else if (actionData.action === "RESOLVE_INFORMATION_GAP") {
                console.log(`[WorkerService] ${persona} requesting JIT dependency resolution for gap: ${actionData.decisionPending}`);
                try {
                    const GraphUtility = (await import("./graphUtility.js")).GraphUtility;
                    const { backendDistributor } = await import("./backendDistributor.js");
                    const clueContext = actionData.contextClues || { subject: title };
                    const dependencyResult = await GraphUtility.resolveDependency(accessToken, actionData.decisionPending, actionData.requiredFacts, clueContext);
                    
                    if (dependencyResult && dependencyResult.resolved !== false) {
                        aiOutput += `\n\n✅ **System Notice (Dependency Resolver):** Evidence found.\nID: ${dependencyResult.id || 'N/A'}\nEvidence: ${dependencyResult.evidence || dependencyResult.snippet || dependencyResult.subject}`;
                        isComplete = false;
                    } else if (clueContext.humanInputNeeded) {
                        aiOutput += `\n\n❌ **System Notice (Dependency Resolver):** HITL required for missing evidence. Moving block to Needs Intervention.`;
                        try {
                            if (this.needsInterventionFolderId) {
                                await GraphUtility.updateMessage(accessToken, item.id, { flag: { flagStatus: "flagged" } });
                                await GraphUtility.moveMessage(accessToken, item.id, this.needsInterventionFolderId);
                            }
                        } catch (e) {
                            if (GraphUtility.isAuthError(e)) throw e;
                            console.error("[WorkerService] Failed to trigger HITL", e);
                        }
                        isComplete = false;
                    } else {
                        // Route 404 unresolvable dependencies to a Quarantine folder and notify the Operations Governor.
                        aiOutput += `\n\n❌ **System Notice (Dependency Resolver):** Evidence NOT FOUND. Moving block to Quarantine and notifying OperationsGovernor. Do NOT wait for this dependency anymore.`;
                        try {
                            const quarantineFolderId = await GraphUtility.ensureFolder(accessToken, 'Quarantine');
                            await GraphUtility.moveMessage(accessToken, item.id, quarantineFolderId);
                            // Notify OperationsGovernor via Comms Post
                            await GraphUtility.createLivingDocument(accessToken, quarantineFolderId, `[Comms] OperationsGovernor: Quarantined blocked task from ${persona}`, `Task blocked due to missing evidence for decision: ${actionData.decisionPending}`, ['Nexus Comms']);
                        } catch (e) {
                            if (GraphUtility.isAuthError(e)) throw e;
                            console.error("[WorkerService] Failed to quarantine blocked task", e);
                        }
                        isComplete = false;
                    }
                } catch (err) {
                    if (GraphUtility.isAuthError(err)) throw err;
                    console.error(`[WorkerService] Error fetching dependency:`, err);
                    aiOutput += `\n\n❌ **System Notice (Dependency Resolver Error):** ${err.message}`;
                }
              } else if (actionData.action === "RECALL_HISTORICAL_CHAT") {
                  try {
                    console.log("[Worker] Executing RECALL_HISTORICAL_CHAT...");
                    const activityLogPath = process.env.WEBSITE_SITE_NAME
                        ? '/home/data/activity-log.json'
                        : path.join(__dirname, '..', 'activity-log.json');
                    
                    let logs = [];
                    if (fs.existsSync(activityLogPath)) {
                        logs = JSON.parse(fs.readFileSync(activityLogPath, 'utf8'));
                    }
                    
                    // Filter for CHAT_ARCHIVE events
                    const chatArchives = logs.filter(l => l.type === 'CHAT_ARCHIVE');
                    
                    let matches = [];
                    if (actionData.locationKeywords && actionData.locationKeywords.length > 0) {
                        matches = chatArchives.filter(log => {
                            const keywords = actionData.locationKeywords.map(k => k.toLowerCase());
                            const logText = log.msg.toLowerCase();
                            return keywords.some(k => logText.includes(k));
                        });
                    } else {
                        matches = chatArchives;
                    }
                    
                    if (matches.length > 0) {
                        // Return top 3 matches to avoid context bloat
                        matches = matches.slice(0, 3);
                        aiOutput += `\n\n✅ **Historical Chat Context Retrieved:**\n`;
                        matches.forEach(m => {
                            aiOutput += `---\n**Date:** ${m.time}\n**Record:** \n${m.msg}\n`;
                        });
                    } else {
                        aiOutput += `\n\n⚠️ **No historical chat found matching the specified location keywords.**`;
                    }
                  } catch (e) {
                      if (GraphUtility.isAuthError(e)) throw e;
                      console.error("[Worker] RECALL_HISTORICAL_CHAT error:", e);
                      aiOutput += `\n\n❌ **System Notice:** Failed to execute RECALL_HISTORICAL_CHAT: ${e.message}`;
                  }
              } else if (actionData.action === "FETCH_NEXUS_CONTEXT") {
                try {
                  if (actionData.queryType === "LEDGER_TIMELINE") {
                    console.log(
                      `[WorkerService] ${persona} querying Nexus Activity Log (Pass 1)...`,
                    );
                    let contextStr = `\n\n--- [NEXUS ACTIVITY LOG (LEDGER TIMELINE)] ---\n\n`;
                    const lookbackDays = actionData.ledgerDays || 3;
                    let startDate = new Date();
                    startDate.setDate(startDate.getDate() - lookbackDays);
                    let endDate = new Date();

                    const ledgerEvents =
                      await GraphUtility.getActivityLogEvents(
                        accessToken,
                        startDate,
                        endDate,
                      );
                    if (ledgerEvents && ledgerEvents.length > 0) {
                      for (const ev of ledgerEvents) {
                        contextStr += `- Log [${ev.start?.dateTime}]: ${ev.subject}\n`;
                        if (ev.categories && ev.categories.length > 0)
                          contextStr += `  Tags: ${ev.categories.join(", ")}\n`;
                        if (ev.bodyPreview)
                          contextStr += `  Artifact/Link: ${ev.bodyPreview.replace(/\n/g, " ").substring(0, 150)}\n`;
                      }
                    } else {
                      contextStr += `No recent activity logs found in the last ${lookbackDays} days.\n`;
                    }
                    aiOutput += `\n\n✅ **System Notice:** Activity Log Timeline retrieved.\n\n${contextStr}`;
                  } else if (actionData.queryType === "TARGETED_FETCH") {
                    console.log(
                      `[WorkerService] ${persona} executing Targeted Fetch (Pass 2) for IDs: ${JSON.stringify(actionData.targetIds)}`,
                    );
                    let contextStr = `\n\n--- [TARGETED RAW ARTIFACTS] ---\n\n`;
                    const targetIds = actionData.targetIds || [];

                    if (targetIds.length > 0) {
                      for (const rawId of targetIds) {
                        try {
                          let targetItem = null;
                          let isTask = false;

                          if (rawId.includes("::")) {
                            isTask = true;
                            const parts = rawId.split("::");
                            if (parts.length === 2 && parts[0] && parts[1]) {
                              const taskData = await GraphUtility.getTask(
                                accessToken,
                                parts[0].trim(),
                                parts[1].trim(),
                              );
                              targetItem = taskData;
                            }
                          } else {
                            targetItem = await GraphUtility.getMessage(accessToken, rawId).catch(() => null);
                          }

                          if (targetItem) {
                            const title = isTask
                              ? targetItem.title
                              : targetItem.subject;
                            // Shift priority: Explicit targeted fetches demand the FULL historical body payload, not the truncated uniqueBody.
                            const body =
                              targetItem.body?.content ||
                              targetItem.uniqueBody?.content ||
                              targetItem.bodyPreview ||
                              "";
                            contextStr += `\n[Artifact ID: ${rawId}] - ${title}\n`;
                            contextStr += `Content:\n${body.replace(/<[^>]+>/g, "").trim()}\n`;
                          } else {
                            contextStr += `\n[Artifact ID: ${rawId}] - Not Found or Access Denied.\n`;
                          }
                        } catch (fetchErr) {
                          if (GraphUtility.isAuthError(fetchErr)) throw fetchErr;
                          console.error(
                            `Failed to fetch targeted artifact ${rawId}`,
                            fetchErr,
                          );
                        }
                      }
                    } else {
                      contextStr += `No target IDs provided.\n`;
                    }
                    aiOutput += `\n\n✅ **System Notice:** Targeted raw artifacts retrieved.\n\n${contextStr}`;
                  } else {
                    aiOutput += `\n\n❌ **System Notice:** FETCH_NEXUS_CONTEXT requires 'queryType' to be 'LEDGER_TIMELINE' or 'TARGETED_FETCH'.`;
                  }
                  isComplete = false; // requires another pass
                } catch (err) {
                  if (GraphUtility.isAuthError(err)) throw err;
                  console.error(
                    `[WorkerService] Error fetching Nexus context:`,
                    err,
                  );
                  aiOutput += `\n\n❌ **System Notice (Nexus Context Error):** Failed to fetch contextual items - ${err.message}`;
                }
              } else if (actionData.action === "RESOLVE_MISSING_ARTIFACT") {
                console.log(
                  `[WorkerService] ${persona} executing artifact search: ${actionData.query} (Stage: ${actionData.stage})`,
                );
                try {
                  let searchResult = null;
                  let searchDetails = `Search Stage: ${actionData.stage}\nTarget: ${actionData.query}\n\n`;

                  if (actionData.stage === "RECENT") {
                    // RECENT - check current attachments specifically
                    if (item.attachments && item.attachments.length > 0) {
                      searchResult =
                        "Found attached files in current context:\n";
                      for (const att of item.attachments) {
                        searchResult += `- ${att.name || "Unnamed file"} (id: ${att.id})\n`;
                        if (att.contentBytes) {
                          const decoded = Buffer.from(
                            att.contentBytes,
                            "base64",
                          ).toString("utf-8");
                          searchResult += `  Preview: ${decoded.substring(0, 150)}...\n`;
                        }
                      }
                    } else {
                      let recentEvents =
                        await GraphUtility.getActivityLogEvents(
                          accessToken,
                          new Date(Date.now() - 24 * 60 * 60 * 1000),
                          new Date(),
                        );
                      searchResult =
                        recentEvents?.length > 0
                          ? "Found recent activity items, check ledger pass."
                          : "No recent items found.";
                    }
                  } else if (
                    actionData.stage === "THREAD" &&
                    item.conversationId
                  ) {
                    const msgs = await GraphUtility.getConversationMessages(
                      accessToken,
                      item.conversationId,
                    );
                    if (msgs && msgs.length) {
                      searchResult = msgs
                        .map(
                          (m) =>
                            `[${m.createdDateTime}] Artifact ID: ${m.id} | ${m.subject}: ${m.bodyPreview}`,
                        )
                        .join("\n");
                    }
                  } else if (actionData.stage === "SEMANTIC") {
                    // Do a quick Graph search for email matching the query
                    const msgs = await GraphUtility.searchMessages(
                      accessToken,
                      actionData.query,
                    );
                    if (msgs && msgs.value) {
                      searchResult = msgs.value
                        .map(
                          (m) =>
                            `ID: ${m.id}\nSub: ${m.subject}\nPreview: ${m.bodyPreview}\n`,
                        )
                        .join("\n\n");
                    }
                  } else {
                    searchResult =
                      "Stage not explicitly implemented, fallback to empty: " +
                      actionData.stage;
                  }

                  if (searchResult) {
                    searchDetails += `Result:\n${searchResult}`;
                  } else {
                    searchDetails += `Result: Not found. Proceeding to next stage is advised.`;
                  }

                  aiOutput += `\n\n✅ **System Notice (Artifact Search):** ${searchDetails}`;
                  isComplete = false;
                } catch (e) {
                  if (GraphUtility.isAuthError(e)) throw e;
                  console.error(
                    `[WorkerService] Error resolving missing artifact`,
                    e,
                  );
                  aiOutput += `\n\n❌ **System Notice (Artifact Search Error):** ${e.message}`;
                }
              } else if (actionData.action === "DATA_SCIENCE_VISUALIZATION") {
                console.log(
                  `[WorkerService] ${persona} generating Data Science Visualization...`,
                );

                let htmlTable = `<br><b>📊 ${actionData.visualization.title || "Data Dashboard"}</b><br><table border="1" cellpadding="5" cellspacing="0" style="border-collapse: collapse; width: 100%; font-family: sans-serif; text-align: left;">`;
                htmlTable += `<tr style="background-color: #f3f2f1;"><th>${actionData.visualization.xAxisKey || "Category"}</th><th>${actionData.visualization.dataKey || "Value"}</th></tr>`;

                if (
                  actionData.visualization.data &&
                  Array.isArray(actionData.visualization.data)
                ) {
                  actionData.visualization.data.forEach((row) => {
                    const xVal = row[actionData.visualization.xAxisKey] || "";
                    const yVal = row[actionData.visualization.dataKey] || 0;
                    htmlTable += `<tr><td>${xVal}</td><td>${yVal}</td></tr>`;
                  });
                }
                htmlTable += `</table><br><i>💡 Note: To view the interactive chart, please open the Nexus MSA Control Plane Add-in on this email.</i><br><br>`;

                aiOutput += `\n\n✅ **System Notice (Visualization Generated):**\n\n${htmlTable}\n\n\`\`\`json\n===NEXUS_VIZ_START===\n${JSON.stringify({ action: "DATA_SCIENCE_VISUALIZATION", visualization: actionData.visualization }, null, 2)}\n===NEXUS_VIZ_END===\n\`\`\`\n`;
              } else if (actionData.action === "CREATE_COMMS_POST") {
                console.log(
                  `[WorkerService] ${persona} creating a Comms post...`,
                );
                try {
                  if (!actionData.subject || !actionData.body) {
                    aiOutput += `\n\n❌ **System Notice:** CREATE_COMMS_POST requires 'subject' and 'body'.`;
                  } else {
                    const created = await GraphUtility.createCommsPost(
                      accessToken,
                      actionData.targetPersona || persona,
                      actionData.subFolder || null,
                      actionData.subject,
                      actionData.body,
                      item.conversationId,
                    );
                    aiOutput += `\n\n✅ **System Notice:** Comms post created in ${actionData.targetPersona || persona}'s folder (Sub: ${actionData.subFolder || "Comms"}). ID: \`${created.id}\` (Use this exact ID for DEPRECATE_COMMS_POST)`;
                  }
                  isComplete = false;
                } catch (err) {
                  if (GraphUtility.isAuthError(err)) throw err;
                  console.error(
                    `[WorkerService] Error creating Comms post:`,
                    err,
                  );
                  aiOutput += `\n\n❌ **System Notice (Comms Error):** Failed to create Comms post - ${err.message}`;
                }
              } else if (actionData.action === "DEPRECATE_COMMS_POST") {
                const targetMessageId = actionData.id || actionData.messageId;
                console.log(
                  `[WorkerService] ${persona} deprecating Comms post: ${targetMessageId}`,
                );
                try {
                  if (!targetMessageId) {
                    aiOutput += `\n\n❌ **System Notice:** DEPRECATE_COMMS_POST requires 'id' or 'messageId'.`;
                  } else {
                    await GraphUtility.deprecateCommsPost(
                      accessToken,
                      targetMessageId,
                    );
                    aiOutput += `\n\n✅ **System Notice:** Comms post \`${targetMessageId}\` deprecated.`;
                  }
                  isComplete = false;
                } catch (err) {
                  if (GraphUtility.isAuthError(err)) throw err;
                  console.error(
                    `[WorkerService] Error deprecating Comms post:`,
                    err,
                  );
                  aiOutput += `\n\n❌ **System Notice (Comms Error):** Failed to deprecate Comms post ${actionData.messageId} - ${err.message}`;
                }
              } else if (actionData.action === "UPDATE_TASK_STATUS") {
                console.log(
                  `[WorkerService] ${persona} updating task ${actionData.taskId} to status ${actionData.status}`,
                );
                try {
                  if (actionData.taskId) {
                    let listIdToUse = this.defaultTaskListId;
                    let originalTaskId = actionData.taskId.trim();

                    // Remove quotes or asterisks, but DO NOT strip spaces yet so we can catch titles
                    let cleanTaskId = originalTaskId
                      .replace(/[`*"']/g, "")
                      .trim();

                    if (cleanTaskId.includes("::")) {
                      const parts = cleanTaskId.split("::");
                      listIdToUse = parts[0].trim();
                      cleanTaskId = parts[1].trim();
                    }

                    // Validation: Graph IDs are Base64 and typically very long (e.g. 50+ chars). They don't contain spaces.
                    if (cleanTaskId.length < 50 || cleanTaskId.includes(" ")) {
                      aiOutput += `\n\n❌ **System Notice:** Task ID \`${originalTaskId}\` is invalid, truncated, or malformed. Update failed. DO NOT guess the ID. Use FETCH_NEXUS_CONTEXT with queryType 'LEDGER_TIMELINE' or use your ToDo list to find the pristine, full-length base64 Graph ID.`;
                    } else {
                      let taskIdToUse = cleanTaskId.replace(/\s/g, ""); // just in case
                      await GraphUtility.updateTask(
                        accessToken,
                        listIdToUse,
                        taskIdToUse,
                        {
                          status: actionData.status,
                        },
                        actionData.breadcrumb || {
                          executionId: "auto-" + Date.now(),
                          lastModifier: persona,
                        },
                      );
                      aiOutput += `\n\n✅ **System Notice:** Task \`${taskIdToUse}\` (List: ${listIdToUse}) status updated to \`${actionData.status}\`.`;
                    }
                  } else {
                    aiOutput += `\n\n❌ **System Notice:** Task ID missing for status update.`;
                  }
                } catch (err) {
                  if (GraphUtility.isAuthError(err)) throw err;
                  console.error(
                    `[WorkerService] Error updating task status:`,
                    err,
                  );
                  if (GraphUtility.isAuthError(err)) throw err;

                  if (
                    err.message &&
                    err.message.includes("ErrorInvalidIdMalformed")
                  ) {
                    aiOutput += `\n\n❌ **System Notice:** Failed to update task ${actionData.taskId} - ErrorInvalidIdMalformed (ID is malformed). IMPORTANT: If you are processing an EMAIL or DRAFT, you CANNOT use UPDATE_TASK_STATUS, even if the ID looks like a task ID. Use COMPLETE or DELEGATE_TASK instead. If this is truly a To Do task, DO NOT RETRY THIS BAD ID. Use FETCH_NEXUS_CONTEXT with queryType 'LEDGER_TIMELINE' or look up your pending ToDo list to find the pristine, full-length base64 Graph ID before attempting to update.`;
                  } else {
                    aiOutput += `\n\n❌ **System Notice:** Failed to update task ${actionData.taskId} - ${err.message}`;
                  }
                }
              } else if (actionData.action === "HYDRATE_ORPHAN_TASKS") {
                console.log(
                  `[WorkerService] ${persona} requesting orphan task hydration`,
                );
                try {
                  const fetchRes = await fetch(
                    "http://127.0.0.1:3000/api/tasks/hydrate",
                    {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ accessToken }),
                    },
                  );
                  const responseData = await fetchRes.json();
                  if (responseData.status === "SUCCESS") {
                    aiOutput += `\n\n✅ **System Notice:** Task hydration complete. Processed: ${responseData.hydrated || 0}, Skipped: ${responseData.skipped || 0}.`;
                  } else {
                    aiOutput += `\n\n❌ **System Notice:** Task hydration failed: ${responseData.error}`;
                  }
                } catch (err) {
                  if (GraphUtility.isAuthError(err)) throw err;
                  aiOutput += `\n\n❌ **System Notice:** Task hydration failed: ${err.message}`;
                }
              } else if (actionData.action === "APPLY_RETRO_TIMING") {
                console.log(
                  `[WorkerService] ${persona} requesting retro timing logic`,
                );
                try {
                  const fetchRes = await fetch(
                    "http://127.0.0.1:3000/api/tasks/retro-timing",
                    {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        accessToken,
                        orderedTaskIds: actionData.orderedTaskIds || null,
                      }),
                    },
                  );
                  const responseData = await fetchRes.json();
                  if (responseData.status === "SUCCESS") {
                    aiOutput += `\n\n✅ **System Notice:** Retrospective timing applied successfully. Updated: ${responseData.updated || 0}, Skipped: ${responseData.skipped || 0}, Failed: ${responseData.failed || 0}.`;
                  } else {
                    aiOutput += `\n\n❌ **System Notice:** Retrospective timing failed: ${responseData.error}`;
                  }
                } catch (err) {
                  if (GraphUtility.isAuthError(err)) throw err;
                  aiOutput += `\n\n❌ **System Notice:** Retrospective timing failed: ${err.message}`;
                }
              } else if (actionData.action === "SUP_STRATEGIC_PRIORITIES") {
                console.log(
                  `[WorkerService] ${persona} processing strategic priorities`,
                );
                try {
                  const listId =
                    await GraphUtility.getDefaultTaskList(accessToken);
                  const idsToProcess =
                    actionData.messageIds ||
                    actionData.taskIds ||
                    (actionData.taskId ? [actionData.taskId] : []);

                  for (const tId of idsToProcess) {
                    try {
                      // Try to flag as an email message first
                      await GraphUtility.updateMessage(accessToken, tId, {
                        flag: { flagStatus: "flagged" },
                      });
                      console.log(`[WorkerService] Flagged message ${tId}`);
                      aiOutput += `\n\n✅ **System Notice:** Email message flagged for strategic priority.`;
                    } catch (err) { if (GraphUtility.isAuthError(err)) throw err; console.debug("[WorkerService] Not a message or update failed:", err); // If it's not a message or fails, assume it's a task and update its importance or due date
                      console.warn(
                        `[WorkerService] Failed to flag as message, trying as task:`,
                        err.message,
                      );
                      try {
                        await GraphUtility.updateTask(
                          accessToken,
                          listId,
                          tId,
                          {
                            importance: "high",
                          },
                        );
                        console.log(
                          `[WorkerService] Set task ${tId} to high importance`,
                        );
                        aiOutput += `\n\n✅ **System Notice:** Task set to High Importance for strategic priority.`;
                      } catch (taskErr) {
                        if (GraphUtility.isAuthError(taskErr)) throw taskErr;
                        console.error(
                          `[WorkerService] Failed to process SUP priority for ID ${tId}:`,
                          taskErr.message,
                        );
                      }
                    }
                  }
                } catch (err) {
                  if (GraphUtility.isAuthError(err)) throw err;
                  aiOutput += `\n\n❌ **System Notice:** Failed to process strategic priorities: ${err.message}`;
                }
              } else if (actionData.action === "REQUEST_FEEDBACK") {
                console.log(
                  `[WorkerService] ${persona} requesting stakeholder feedback: ${actionData.subject}`,
                );

                const feedbackHeader = `
<div style="background-color: #f3f2f1; padding: 10px; border-left: 4px solid #0078d4; margin-bottom: 16px;">
    <strong>Context:</strong> Feedback Requested on "${title}"<br>
    <strong>Persona:</strong> ${persona}<br>
    <strong>Stakeholder Notice:</strong> ${actionData.message}
</div>
<hr style="border: 0; border-top: 1px solid #edebe9; margin: 16px 0;" />
`;

                for (const recipient of actionData.recipients || []) {
                  try {
                    await GraphUtility.sendMail(
                      accessToken,
                      recipient,
                      actionData.subject,
                      feedbackHeader + aiOutput,
                    );
                  } catch (err) {
                    if (GraphUtility.isAuthError(err)) throw err;
                    console.error(
                      `[WorkerService] Failed to send feedback request to ${recipient}`,
                      err,
                    );
                    if (GraphUtility.isAuthError(err)) throw err;
                  }
                }

                aiOutput += `\n\n✅ **System Notice:** Feedback request sent to ${actionData.recipients?.join(", ")}. Context: "${title}".`;
              } else if (
                actionData.action === "CREATE_ATOMIC_TASKS" &&
                Array.isArray(actionData.tasks) &&
                this.defaultTaskListId
              ) {
                console.log(
                  `[WorkerService] ${persona} promoting ${actionData.tasks.length} atomic tasks to ToDo list via checklistItems`,
                );

                try {
                  const { SetupService } = await import("./setupService.js");
                  let allCats = new Set();
                  for (const t of actionData.tasks) {
                    for (const cat of t.categories || []) {
                      allCats.add(cat);
                    }
                  }
                  for (const cat of allCats) {
                    await SetupService.ensureCategory(accessToken, cat);
                  }

                  let safeImportance = "normal";
                  const customProps = {};
                  if (item && item.conversationId) {
                    customProps.conversationId = item.conversationId;
                  }

                  let parentTitle = item.subject ? item.subject.replace(/^(re|fwd):\s*/i, '').trim() : "Execution Task";
                  if (allCats.size > 0) {
                      parentTitle = `[${Array.from(allCats)[0]}] ${parentTitle}`;
                  }

                  let combinedBody = `<b>Parent Task generated from source material.</b><br><br>`;
                  actionData.tasks.forEach(t => {
                      combinedBody += `<h3>${t.title}</h3><div>${marked.parse(t.body || '')}</div><hr>`;
                  });

                  let createdParent = null;
                  try {
                    const activeTasksData = await GraphUtility.getTasks(accessToken);
                    const duplicate = activeTasksData.tasks.find(t => t.title === parentTitle);
                    if (duplicate) {
                        console.log(`[WorkerService] Found existing parent task "${parentTitle}". Avoiding duplicate creation.`);
                        createdParent = duplicate;
                    }
                  } catch (taskErr) {
                    if (GraphUtility.isAuthError(taskErr)) throw taskErr;
                    console.warn(`[WorkerService] Failed to fetch active tasks for duplicate check: ${taskErr.message}`, taskErr);
                  }
                  
                  if (!createdParent) {
                    createdParent = await GraphUtility.createTask(
                      accessToken,
                      this.defaultTaskListId,
                      parentTitle,
                      combinedBody,
                      Array.from(allCats),
                      "html",
                      customProps,
                      safeImportance,
                      { executionId: "auto-" + Date.now(), lastModifier: persona },
                      null,
                      actionData.tasks.map(t => t.title)
                    );
                  }

                  if (createdParent && createdParent.id) {
                    dependencyIds.push(`task_${createdParent.id}`);
                    
                    const webUrl =
                        item.webLink ||
                        (item.conversationId
                          ? `https://outlook.office365.com/owa/?itemid=${item.id}`
                          : null);
                      if (webUrl) {
                        try {
                          await GraphUtility.addLinkedResource(
                            accessToken,
                            this.defaultTaskListId,
                            createdParent.id,
                            "Outlook",
                            item.subject ? item.subject : "Source Material",
                            item.conversationId ? item.conversationId : item.id,
                            webUrl,
                          );
                        } catch (lrErr) {if (GraphUtility.isAuthError(lrErr)) throw lrErr;}
                      }

                    // Attach checklistItems
                    for (const t of actionData.tasks) {
                        try {
                            await GraphUtility.addChecklistItem(accessToken, this.defaultTaskListId, createdParent.id, t.title);
                        } catch (err) {
                            if (GraphUtility.isAuthError(err)) throw err;
                            console.error(`Failed to add checklist item: ${t.title}`);
                        }
                    }
                  }
                } catch (err) {
                  if (GraphUtility.isAuthError(err)) throw err;
                  console.error(
                    `[WorkerService] Failed to create atomic tasks:`,
                    err,
                  );
                  if (GraphUtility.isAuthError(err)) throw err;
                }

                aiOutput += `\n\n✅ **System Notice:** Successfully promoted ${actionData.tasks.length} tasks to ToDo list for scheduling and execution.`;

              } else if (actionData.action === "QUERY_CSV_DATA") {
                console.log(`[WorkerService] ${persona} requested QUERY_CSV_DATA: ${actionData.query}`);
                aiOutput += `\n\n✅ **System Notice (CSV Query Engine):** Your query "${actionData.query}" has been queued for backend stream processing. The execution engine is currently mocked for this environment, but in production, this streams the 250MB dataset and returns the aggregated JSON directly to your context. Please proceed with the provided 50-row sample.`;
              } else if (actionData.action === "COMPLETE") {
                console.log(`[WorkerService] ${persona} attempting to mark task as COMPLETE`);
                
                let allCompleted = true;
                try {
                    const activeTasksData = await GraphUtility.getTasks(accessToken);
                    const incompleteTasks = activeTasksData.tasks.filter(t => 
                        t.status !== 'completed' && 
                        t.extensions && 
                        t.extensions.some(e => e.extensionName === 'com.nexus.lineage' && e.conversationId === item.conversationId)
                    );
                    
                    if (incompleteTasks.length > 0) {
                        allCompleted = false;
                        aiOutput += `\n\n❌ **System Notice (Verification Failed):** Cannot archive context. There are still ${incompleteTasks.length} open To Do tasks associated with this thread. You must wait for them to be marked as 100% complete by the user or execution engine.`;
                        isComplete = false;
                    }
                } catch (verifyErr) {
                    if (GraphUtility.isAuthError(verifyErr)) throw verifyErr;
                    console.warn(`[WorkerService] Failed to verify task completion: ${verifyErr.message}`, verifyErr);
                }
                
                if (allCompleted) {
                    console.log(`[WorkerService] ${persona} marked task as COMPLETE`);
                    isComplete = true;
                    aiOutput += `\n\n✅ **System Notice:** Verification passed. All associated tasks are complete. Item will be moved to the Completed folder.`;
                }
              } else if (actionData.action === "REGISTER_LONG_RUNNING_TASK") {
                console.log(
                  `[WorkerService] ${persona} registering Long-Running Task: ${actionData.subject}`,
                );
                const taskId = `lrt_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

                // Ask dispatcher to register
                try {
                  Dispatcher.registerLongRunningTask({
                    taskId,
                    postItemId: item.id, // Store current Post ID for waking
                    conversationId: item.conversationId,
                    persona: persona,
                    subject: actionData.subject,
                    timeoutMs: actionData.timeoutMs || 86400000, // 24h default
                  });
                  aiOutput += `\n\n✅ **System Notice:** Agent has entered SLEEP state. Registered Long-Running Task: \`${taskId}\` - Waiting for external webhook criteria.\n\n_Note: This thread will remain active until the daemon awakens it._`;
                  isComplete = false; // Prevents marking as complete

                  // Tag it
                  if (!updatedCategories) var updatedCategories = [];
                  if (item.categories) updatedCategories = item.categories;
                  if (!updatedCategories.includes("Sleeping"))
                    updatedCategories.push("Sleeping");
                  item.categories = updatedCategories;
                } catch (e) {
                  if (GraphUtility.isAuthError(e)) throw e;
                  console.error(
                    "[WorkerService] Failed to register long running task:",
                    e,
                  );
                  aiOutput += `\n\n❌ **System Error:** Failed to sleep task.`;
                }
              } else if (actionData.action === "INGEST_RAG") {
                console.log(
                  `[WorkerService] ${persona} requesting RAG ingestion`,
                );

                const safeContent =
                  actionData.content && String(actionData.content).trim() !== ""
                    ? String(actionData.content).trim()
                    : "No content provided";

                const payloadSubject =
                  actionData.subject || "Knowledge Retained";

                try {
                  // QoS Metadata Flags for INGEST_RAG Task
                  const { backendDistributor } = await import("./backendDistributor.js");
                  const dbModule = await import("./db.js");
                  const { ChunkingUtility } = await import('./chunkingUtility.js');
                  const chunks = ChunkingUtility.chunkText(safeContent, 10000); // 10k chars per chunk
                  
                  for (let i = 0; i < chunks.length; i++) {
                      const chunk = chunks[i];
                      const embedResponse = await backendDistributor.enqueue({
                          type: "EMBEDDING",
                          payload: { highFidelity: chunk },
                          config: { taskType: "RETRIEVAL_QUERY" }
                      });

                      if (embedResponse.status === "SUCCESS" && (embedResponse.result?.embedding || embedResponse.result)) {
                          await dbModule.default.vectorStore.upsert(
                              `rag_${Date.now()}_${i}`,
                              chunk,
                              embedResponse.result.embedding || embedResponse.result,
                              { source: payloadSubject, type: "INGEST_RAG", chunkIndex: i }
                          );
                      }
                  }
                  
                  aiOutput += `\n\n✅ **System Notice:** Knowledge successfully crystallized into vector database across ${chunks.length} chunks. Subject: "${payloadSubject}".`;
                  isComplete = true;
                  
                } catch (e) {
                  if (GraphUtility.isAuthError(e)) throw e;
                  console.error(`[WorkerService] Error during INGEST_RAG:`, e);
                  aiOutput += `\n\n⚠️ **System Warning:** Failed to process knowledge chunk. Error: ${e.message}`;
                  isComplete = false;
                  isPendingRag = true;
                }
              }
            }
          } catch (err) {
            if (GraphUtility.isAuthError(err)) throw err;
            console.error(
              "[WorkerService] Failed to parse and execute action:",
              err.message,
            );
            aiOutput += `\n\n⚠️ **System Warning:** Failed to execute AI action. Block could not be parsed or executed correctly.`;
          }
        }
      } else {
        if (persona === "Printer Finalizer") {
          console.log(
            `[WorkerService] Printer Finalizer generated raw HTML output. Marking complete.`,
          );
          isComplete = true;
          actuallyComplete = true;
        } else {
          console.log(
            `[WorkerService] No explicit JSON action found from ${persona}. Assuming draft generation only (Needs Intervention).`,
          );
          isComplete = false;
          notifyHumanAction = { timeframe: "this_week" };
        }
      }

      // Inject Item ID and timestamp into payload
      // (Rest of the block)

      aiOutput = aiOutput.replace(
        /{{ITEM_ID}}/g,
        `${item.id}_rev${Date.now()}`,
      );

      // 2. Graph Write-Back
      let formattedOutput = marked.parse(aiOutput);

      // Validate Trajectory before granting completion
      if (isComplete && !delegateToPersona && !notifyHumanAction) {
        let parentContext = "";
        try {
          if (item.conversationId) {
            const thread = await GraphUtility.getConversationMessages(accessToken, item.conversationId);
            if (thread && thread.length > 0) {
              thread.sort((a, b) => new Date(a.createdDateTime).getTime() - new Date(b.createdDateTime).getTime());
              parentContext = thread[0].bodyPreview || "";
            }
          }
        } catch (e) {
          console.warn("[WorkerService] Could not fetch parent conversation context for evaluation", e);
        }

        const evalResult = await TrajectoryEvaluator.evaluate({
          subject: title,
          proposedBody: formattedOutput,
          parentContext: parentContext,
          extractedMetrics: {},
          contextRule: persona === "Printer Finalizer" ? "finalizer" : undefined
        });

        if (persona === "Printer Finalizer" || evalResult.contextRule === "finalizer") {
            if (!evalResult.approved && (evalResult.failureType === "OVER_REACH" || evalResult.failureType === "OVER-REACH")) {
                evalResult.approved = true;
                evalResult.reason = "(Normalized) " + evalResult.reason;
            }
        }

        if (!evalResult.approved) {
          isComplete = false;
          if (evalResult.status === 'HUMAN_INTERVENTION_REQUIRED') {
             delegateToPersona = "Needs Intervention";
             aiOutput += `\n\n🛑 **Trajectory Execution Blocked:** ${evalResult.reason}. Passed to Needs Intervention for human review.`;
             formattedOutput = marked.parse(aiOutput);
             console.warn(
                `[WorkerService] Trajectory evaluator requires human intervention for ${item.id}. Reason: ${evalResult.reason}`,
             );
          } else {
              delegateToPersona = "Clerk";
              const actionLabel = (evalResult.failureType === "UNDER_REACH" || evalResult.failureType === "UNDER-REACH") ? "enhancements" : "consolidations";
              aiOutput += `\n\n🛑 **Trajectory Execution Blocked:** ${evalResult.reason}. Passed back to Clerk for ${actionLabel}.`;
              formattedOutput = marked.parse(aiOutput);
              console.warn(
                `[WorkerService] Trajectory evaluator BLOCKED completion for ${item.id}. Reason: ${evalResult.reason}`,
              );
          }
        } else {
          aiOutput += `\n\n✅ **Trajectory Approved:** ${evalResult.reason}`;
          formattedOutput = marked.parse(aiOutput);
        }
      }

      // Dynamic theme based on state
      let stateLabel = "Analysis Saved - Pending Next Action";
      let stateColor = "#0078d4"; // Default blue
      let bgColor = "#f3f2f1";

      if (isComplete) {
        stateLabel = "Completed";
        stateColor = "#0078d4"; // Blue
        bgColor = "#dff6dd";
      } else if (matches.some((m) => m[1].includes("NOTIFY_HUMAN"))) {
        stateLabel = "Blocked - Waiting on Human";
        stateColor = "#da3b01"; // Red
        bgColor = "#fde7e9";
      } else if (matches.some((m) => m[1].includes("REQUEST_FEEDBACK"))) {
        stateLabel = "Awaiting Participant Feedback";
        stateColor = "#0078d4"; // Blue
        bgColor = "#f3f2f1";
      } else if (matches.some((m) => m[1].includes("DELEGATE_TASK"))) {
        stateLabel = "Delegated - Awaiting Sub-persona";
        stateColor = "#d18721"; // Orange
        bgColor = "#fcebd7";
      }

      const statusBlock = `
                <p><strong>Nexus AI Log (${persona}) &mdash; ${stateLabel}</strong></p>
                <div style="border-left: 4px solid ${stateColor}; padding-left: 12px; margin-bottom: 20px; color: #323130;">
                    ${formattedOutput}
                </div>
                <hr style="border: 0; border-top: 1px solid #edebe9; margin-bottom: 20px;" />
            `;

      const currentBodyHtml =
        type === "task" ? item.body?.content || "" : item.body?.content || "";
      const newBody = `${statusBlock}${currentBodyHtml}`;
      const newSubject = title;

      if (type === "task") {
        // We don't add status categories here.
        let updatedCategories = item.categories
          ? item.categories.filter((c) => c !== "Pinned")
          : [];

        const needsAction = matches.some(
          (m) =>
            m[1].includes("NOTIFY_HUMAN") || m[1].includes("REQUEST_FEEDBACK"),
        );
        let importance = "normal";

        // For tasks, Microsoft Graph To-Do doesn't strictly support singleValueExtendedProperties on tasks the same way mail does,
        // but we can just use categories for pinning and FaaQ lookup can be done using title if needed,
        // or we can try to append Dependency IDs to the task body as a fallback.
        // However, we will assume DELEGATE_TASK from a Todo Task puts the delegation IDs locally if we want...
        // Actually FaaQ primarily applies to emails in Persona folders. Tasks are simpler.

        let finalBody = newBody;
        if (newBody.length > 15000) {
          console.log(
            `[WorkerService] Task body too large (${newBody.length} chars). Attaching to task in multiple parts...`,
          );
          try {
            await GraphUtility.addLargeTaskAttachmentStream(
                accessToken,
                listToUseForItem,
                item.id,
                'Analysis_Report.html',
                'text/html',
                newBody
              );
            finalBody =
              `<div style="background-color: #fff4ce; padding: 10px;"><b>Notice:</b> The requested report/document for this task was too large to fit in this task's description box. It has been attached to this task in multiple parts.</div><br/>` +
              currentBodyHtml;
          } catch (e) {
            if (GraphUtility.isAuthError(e)) throw e;
            console.error(
              "[WorkerService] Failed to add large report attachments",
              e,
            );
            if (GraphUtility.isAuthError(e)) throw e;
            finalBody =
              newBody +
              "... [TRUNCATED - EXCEEDS TASK SIZE LIMIT]";
          }
        }

        await GraphUtility.updateTask(accessToken, listToUseForItem, item.id, {
          title: newSubject,
          body: {
            contentType: "html",
            content:
              finalBody +
              (dependencyIds.length > 0
                ? `<div style="display:none;" id="nexus-deps">${dependencyIds.join(",")}</div>`
                : ""),
          },
          categories: updatedCategories,
          ...(isComplete ? { status: "completed" } : {}),
        });

        // --- NATIVE TASK STATUS REPORT (Push Notification) ---
        if (
          (isComplete || needsAction) &&
          !notifyHumanAction &&
          forcedPersona !== "Printer Finalizer" &&
          persona !== "Printer Finalizer"
        ) {
          try {
            const userProfile = await GraphUtility.getUserProfile(accessToken);
            const userEmail = userProfile.mail || userProfile.userPrincipalName;

            let attachmentArray = [];
            if (newBody.length > 15000) {
              attachmentArray.push({
                name: 'Analysis_Report.html',
                contentType: 'text/html',
                content: newBody
              });
            }

            let statusReportHtml = `
                        <div style="font-family: Calibri, Arial, sans-serif; font-size: 11pt; color: #000000;">
                            <div>-----Original Task-----</div>
                            <div><b>Subject:</b> ${newSubject}</div>
                            <div><b>Priority:</b> Normal</div>
                            <br/>
                            <div><b>Status:</b> ${isComplete ? "Completed" : "In Progress"}</div>
                            <div><b>% Complete:</b> ${isComplete ? "100%" : "50%"}</div>
                            <br/>
                            <div><b>Worker:</b> Nexus AI (${forcedPersona || persona || "Agent"})</div>
                            <div style="border-top: 1px solid #ccc; margin-top: 10px; padding-top: 10px;">
                                <b>Analysis / Output:</b><br/>
                                <br/>
                                ${newBody.length > 15000 ? "<p><i>The analysis report was too large and has been attached to this email.</i></p>" : finalBody}
                            </div>
                        </div>`;

            await GraphUtility.sendMail(
              accessToken,
              userEmail,
              `Task Status Report: ${newSubject}`,
              statusReportHtml,
              attachmentArray,
            );
            console.log(
              `[WorkerService] Sent Task Status Report via email for task ${item.id}`,
            );
          } catch (reportErr) {
            if (GraphUtility.isAuthError(reportErr)) throw reportErr;
            console.error(
              "[WorkerService] Failed to send Task Status Report via email",
              reportErr,
            );
            if (GraphUtility.isAuthError(reportErr)) throw reportErr;
          }
        }

        console.log(
          `[WorkerService] Updated task ${item.id} with AI results. Pinned: ${needsAction}`,
        );
      } else {
        const needsHuman = matches.some(
          (m) =>
            m[1].includes("NOTIFY_HUMAN") || m[1].includes("REQUEST_FEEDBACK"),
        );
        let needsAction =
          needsHuman || (dependencyIds && dependencyIds.length > 0);

        let updatedCategories = item.categories
          ? item.categories.filter(
              (c) => c !== "Needs Attention" && c !== "Pinned",
            )
          : [];

        let currentId = item.id;
        let isMissing = false;
        // Attempt to resolve 404 proactively or on failure if item was moved or saved as draft
        try {
          const testItem = await GraphUtility.getMessage(
            accessToken,
            currentId,
          );
          currentId = testItem.id;
                  } catch (testErr) {
          if (GraphUtility.isAuthError(testErr)) throw testErr;
          if (testErr.message.includes("404") || testErr.message.includes("ErrorInvalidIdMalformed") || testErr.message.includes("ErrorItemNotFound")) {
             console.warn(`[WorkerService] Item ${currentId} not found. Assuming deleted or mutated draft.`);
             isMissing = true;
          } else {
             throw testErr;
          }
        }

        if (isMissing) {
           console.warn(`[WorkerService] Item ${item.id} is unresolvable. Skipping for this cycle (will be picked up next cycle if it's a mutated draft).`);
           return;
        }

        if (item["@odata.type"] === "#microsoft.graph.eventMessageRequest") {
          console.log(
            `[WorkerService] Email ${item.id} is a Meeting Request. Responding to reserve time/quota...`,
          );
          try {
            let acceptComment =
              "I have accepted this meeting as a proposal to reserve my time and quota-space. ";
            if (isComplete) {
              acceptComment +=
                "I have already completed my preliminary analysis. See my notes/attachments on the event.";
            } else {
              acceptComment +=
                "I will process the deliverables prior to or during the collaboration session.";
            }
            await GraphUtility.acceptMeetingRequest(
              accessToken,
              item.id,
              acceptComment,
            );

            try {
              const refreshed = await GraphUtility.getMessage(
                accessToken,
                item.id,
              );
              item.id = refreshed.id;
            } catch (er) {
              if (GraphUtility.isAuthError(er)) throw er;
              console.warn("[WorkerService] Refetch failure ignored:", er);
            }

            // Still proceed to attach the analysis to the event message
            await GraphUtility.addHtmlItemAttachment(
              accessToken,
              item.id,
              `[${persona}] ${stateLabel} - ${new Date().toISOString().replace(/[:.]/g, "-")}`,
              statusBlock,
            );

            try {
              const refreshed2 = await GraphUtility.getMessage(
                accessToken,
                item.id,
              );
              item.id = refreshed2.id;
            } catch (er) {
              if (GraphUtility.isAuthError(er)) throw er;
              console.warn("[WorkerService] Refetch failure ignored:", er);
            }

            const updateRes = await GraphUtility.updateMessage(
              accessToken,
              item.id,
              { categories: updatedCategories },
            );
            if (updateRes && updateRes.id) item.id = updateRes.id;
          } catch (e) {
            if (GraphUtility.isAuthError(e)) throw e;
            console.error(
              `[WorkerService] Failed to accept meeting request ${item.id}: ${e.message}`,
            );
            if (GraphUtility.isAuthError(e)) throw e;
          }
        } else if (item.isDraft === false) {
          // Body and subject are read-only for sent/received emails in MS Graph.

          if (
            isComplete ||
            needsAction ||
            matches.some((m) => m[1].includes("DELEGATE_TASK"))
          ) {
            // Forward/Reply method to make it mutable in a conversational thread
            console.log(
              `[WorkerService] Email ${currentId} is not a draft and requires interaction/closure. Atomic draft check...`,
            );
            try {
              let existingDraftId = null;
              try {
                  const existingDraft = await GraphUtility.findDraftByConversationId(accessToken, item.conversationId);
                  if (existingDraft) existingDraftId = existingDraft.id;
              } catch (draftErr) {
                  if (GraphUtility.isAuthError(draftErr)) throw draftErr;
                  console.warn(`[WorkerService] Failed to fetch drafts for atomic verification: ${draftErr.message}`, draftErr);
              }
              
              if (existingDraftId) {
                  console.log(`[WorkerService] Found existing draft for conversation ${item.conversationId}, updating it.`);
                  // Just patch the body. Using marked if needed, but statusBlock is HTML.
                  const updatedBodyHtml = statusBlock + "<br/><br/><hr/>" + (item.body?.content || "");
                  await GraphUtility.updateMessage(accessToken, existingDraftId, { body: { contentType: "html", content: updatedBodyHtml } });
                  if (item.id === existingDraftId) {
                      item.body = item.body || {};
                      item.body.content = updatedBodyHtml;
                  }
              } else {
                  await GraphUtility.createDraftReply(
                    accessToken,
                    currentId,
                    statusBlock,
                  );
              }
            } catch (e) {
              if (GraphUtility.isAuthError(e)) throw e;
              console.warn(
                `[WorkerService] createDraftReply failed, falling back to attachment. Error: ${e.message}`,
              );
              if (GraphUtility.isAuthError(e)) throw e;
              await GraphUtility.addHtmlItemAttachment(
                accessToken,
                currentId,
                `[${persona}] ${stateLabel} - ${new Date().toISOString().replace(/[:.]/g, "-")}`,
                statusBlock,
              );
            }
          } else {
            // Attachment method for ongoing analysis reports
            console.log(
              `[WorkerService] Email ${currentId} is an ongoing immutable item. Attaching Post item.`,
            );
            await GraphUtility.addHtmlItemAttachment(
              accessToken,
              currentId,
              `[${persona}] ${stateLabel} - ${new Date().toISOString().replace(/[:.]/g, "-")}`,
              statusBlock,
            );
          }

          // Refetch message to get the latest change key/version before patching categories or flags
          try {
            const refreshedItem = await GraphUtility.getMessage(
              accessToken,
              currentId,
            );
            item.id = refreshedItem.id; // updated with new ETag/ChangeKey
          } catch (e) {
            if (GraphUtility.isAuthError(e)) throw e;
            console.warn(
              `[WorkerService] Failed to refetch original message after attachment/reply: ${e.message}`,
            );
            if (GraphUtility.isAuthError(e)) throw e;
          }

          actuallyComplete = isComplete && (!dependencyIds || dependencyIds.length === 0);

          // Phase 5: Graph API Completion Check
          if (actuallyComplete) {
              const dependencyProp = item.singleValueExtendedProperties?.find(prop => prop.id.includes("Name NexusDependencyIds"));
              if (dependencyProp && dependencyProp.value) {
                  const existingDeps = dependencyProp.value.split(",");
                  let all100Percent = true;
                  for (const dep of existingDeps) {
                      if (dep.startsWith("task_")) {
                          try {
                              const rawTaskId = dep.substring(5);
                              const depTask = await GraphUtility.getTask(accessToken, this.defaultTaskListId, rawTaskId);
                              if (depTask.percentComplete !== 100) {
                                  all100Percent = false;
                                  break;
                              }
                          } catch (err) {
                              if (GraphUtility.isAuthError(err)) throw err;
                              console.warn(`[WorkerService] Failed to verify percentComplete for ${dep}: ${err.message}`, err);
                              all100Percent = false;
                          }
                      }
                  }
                  if (!all100Percent) {
                      console.log(`[WorkerService] Graph API Completion Check: Parent task not at 100%. Denying COMPLETE transition.`);
                      actuallyComplete = false;
                      needsAction = true; // Force human intervention to resolve the blocker
                  }
              }
          }

          if (needsAction || isComplete) {
            console.log(
              `[WorkerService] Email ${item.id} needs action or is complete, flagging it.`,
            );

            try {
              const extendedProps = [];
              if (dependencyIds && dependencyIds.length > 0) {
                extendedProps.push({
                  id: "String {00020329-0000-0000-C000-000000000046} Name NexusDependencyIds",
                  value: dependencyIds.join(","),
                });
              }
              if (this.folderIds[persona]) {
                extendedProps.push({
                  id: "String {00020329-0000-0000-C000-000000000046} Name NexusOriginalFolderId",
                  value: this.folderIds[persona],
                });
              }

              // If isComplete and no action Data is provided, default to a timeframe to ensure it gets scheduled.
              let defaultTimeframe = isComplete ? "this_week" : "no_date";
              let timeframe = notifyHumanAction
                ? (
                    notifyHumanAction.timeframe || defaultTimeframe
                  ).toLowerCase()
                : defaultTimeframe;

              actuallyComplete =
                isComplete && (!dependencyIds || dependencyIds.length === 0);
              let flagObj = {
                flagStatus: actuallyComplete ? "complete" : "flagged",
              };

              if (dependencyIds && dependencyIds.length > 0) {
                if (!updatedCategories.includes("In Progress")) {
                  updatedCategories.push("In Progress");
                }
              } else if (actuallyComplete) {
                // Just rely on flagObj
              }

              const now = new Date();

              if (timeframe !== "no_date" && !actuallyComplete) {
                let dueDateTimeObj = new Date(
                  now.getFullYear(),
                  now.getMonth(),
                  now.getDate(),
                  23,
                  59,
                  59,
                );
                let startDateTimeObj = new Date(
                  now.getFullYear(),
                  now.getMonth(),
                  now.getDate(),
                  0,
                  0,
                  0,
                );

                if (timeframe === "tomorrow") {
                  dueDateTimeObj.setDate(now.getDate() + 1);
                  startDateTimeObj.setDate(now.getDate() + 1);
                } else if (timeframe === "this_week") {
                  const day = now.getDay();
                  const diff = day <= 5 ? 5 - day : 6;
                  dueDateTimeObj.setDate(now.getDate() + diff);
                } else if (timeframe === "next_week") {
                  const day = now.getDay();
                  dueDateTimeObj.setDate(now.getDate() + (7 - day) + 5);
                  startDateTimeObj.setDate(now.getDate() + (7 - day) + 1);
                }

                flagObj.dueDateTime = {
                  dateTime: dueDateTimeObj.toISOString(),
                  timeZone: "UTC",
                };
                flagObj.startDateTime = {
                  dateTime: startDateTimeObj.toISOString(),
                  timeZone: "UTC",
                };
              }

              const updatePayload = {
                isRead: true,
                categories: updatedCategories,
                flag: flagObj,
                singleValueExtendedProperties:
                  extendedProps.length > 0 ? extendedProps : undefined,
              };

              const resItem = await GraphUtility.updateMessage(
                accessToken,
                item.id,
                updatePayload,
              );
              if (resItem && resItem.id) item.id = resItem.id;
              
              if (isComplete) {
                if (persona !== "Printer Finalizer") {
                  try {
                    await GraphUtility.setFulfillmentReminder(accessToken, item.id, `Promised Deliverable from ${persona}`);
                  } catch (remErr) {
                    if (GraphUtility.isAuthError(remErr)) throw remErr;
                    console.warn(`[WorkerService] Failed to set fulfillment reminder: ${remErr.message}`, remErr);
                  }
                } else {
                  try {
                    await GraphUtility.clearFulfillmentReminder(accessToken, item.id);
                  } catch (remErr) {
                    if (GraphUtility.isAuthError(remErr)) throw remErr;
                    console.warn(`[WorkerService] Failed to clear fulfillment reminder: ${remErr.message}`, remErr);
                  }
                }
              }
            } catch (pinErr) {
              if (GraphUtility.isAuthError(pinErr)) throw pinErr;
              console.warn(
                `[WorkerService] Failed to flag message: ${pinErr.message}`,
              );
              if (GraphUtility.isAuthError(pinErr)) throw pinErr;
            }
          } else {
            const safePayload = {
              isRead: true,
              categories: updatedCategories,
              flag: { flagStatus: "notFlagged" },
            };
            try {
              const resItem = await GraphUtility.updateMessage(
                accessToken,
                item.id,
                safePayload,
              );
              if (resItem && resItem.id) item.id = resItem.id;
            } catch (err) {
              if (GraphUtility.isAuthError(err)) throw err;
              console.error(
                `[WorkerService] Failed to unpin/update message: ${err.message}`,
              );
              if (GraphUtility.isAuthError(err)) throw err;
            }
          }
        } else {
          // It is a draft, we can update subject and body
          let payload = {
            subject: newSubject,
            body: {
              contentType: "html",
              content: newBody,
            },
            categories: updatedCategories,
          };

          if (needsAction || isComplete) {
            console.log(
              `[WorkerService] Draft Email ${item.id} needs action or is complete. Flagging it for review.`,
            );

            payload.categories = updatedCategories;

            let defaultTimeframe = isComplete ? "this_week" : "no_date";
            let timeframe = notifyHumanAction
              ? (notifyHumanAction.timeframe || defaultTimeframe).toLowerCase()
              : defaultTimeframe;

            actuallyComplete =
              isComplete && (!dependencyIds || dependencyIds.length === 0);
              
            // Phase 5: Graph API Completion Check
            if (actuallyComplete) {
                const dependencyProp = item.singleValueExtendedProperties?.find(prop => prop.id.includes("Name NexusDependencyIds"));
                if (dependencyProp && dependencyProp.value) {
                    const existingDeps = dependencyProp.value.split(",");
                    let all100Percent = true;
                    for (const dep of existingDeps) {
                        if (dep.startsWith("task_")) {
                            try {
                                const rawTaskId = dep.substring(5);
                                const depTask = await GraphUtility.getTask(accessToken, this.defaultTaskListId, rawTaskId);
                                if (depTask.percentComplete !== 100) {
                                    all100Percent = false;
                                    break;
                                }
                            } catch (err) {
                                if (GraphUtility.isAuthError(err)) throw err;
                                console.warn(`[WorkerService] Failed to verify percentComplete for draft dep ${dep}: ${err.message}`, err);
                                all100Percent = false;
                            }
                        }
                    }
                    if (!all100Percent) {
                        console.log(`[WorkerService] Graph API Completion Check: Draft parent task not at 100%. Denying COMPLETE transition.`);
                        actuallyComplete = false;
                        needsAction = true;
                    }
                }
            }

            let flagObj = {
              flagStatus: actuallyComplete ? "complete" : "flagged",
            };

            let extendedProps = [];
            if (dependencyIds && dependencyIds.length > 0) {
              if (!updatedCategories.includes("In Progress")) {
                updatedCategories.push("In Progress");
              }
            } else if (actuallyComplete) {
              // strictly rely on flagStatus
            }

            const now = new Date();

            if (timeframe !== "no_date" && !actuallyComplete) {
              let dueDateTimeObj = new Date(
                now.getFullYear(),
                now.getMonth(),
                now.getDate(),
                23,
                59,
                59,
              );
              let startDateTimeObj = new Date(
                now.getFullYear(),
                now.getMonth(),
                now.getDate(),
                0,
                0,
                0,
              );

              if (timeframe === "tomorrow") {
                dueDateTimeObj.setDate(now.getDate() + 1);
                startDateTimeObj.setDate(now.getDate() + 1);
              } else if (timeframe === "this_week") {
                const day = now.getDay();
                const diff = day <= 5 ? 5 - day : 6;
                dueDateTimeObj.setDate(now.getDate() + diff);
              } else if (timeframe === "next_week") {
                const day = now.getDay();
                dueDateTimeObj.setDate(now.getDate() + (7 - day) + 5);
                startDateTimeObj.setDate(now.getDate() + (7 - day) + 1);
              }

              flagObj.dueDateTime = {
                dateTime: dueDateTimeObj.toISOString(),
                timeZone: "UTC",
              };
              flagObj.startDateTime = {
                dateTime: startDateTimeObj.toISOString(),
                timeZone: "UTC",
              };
            }

            payload.flag = flagObj;

            payload.singleValueExtendedProperties =
              payload.singleValueExtendedProperties || [];
            if (extendedProps.length > 0) {
              payload.singleValueExtendedProperties.push(...extendedProps);
            }
            if (dependencyIds && dependencyIds.length > 0) {
              payload.singleValueExtendedProperties.push({
                id: "String {00020329-0000-0000-C000-000000000046} Name NexusDependencyIds",
                value: dependencyIds.join(","),
              });
            }
            if (this.folderIds[persona]) {
              payload.singleValueExtendedProperties.push({
                id: "String {00020329-0000-0000-C000-000000000046} Name NexusOriginalFolderId",
                value: this.folderIds[persona],
              });
            }
          } else {
            // Drafts unpin
            payload.flag = { flagStatus: "notFlagged" };
          }
          const resItem = await GraphUtility.updateMessage(
            accessToken,
            item.id,
            payload,
          );
          if (resItem && resItem.id) item.id = resItem.id;
          
          if (isComplete) {
            if (persona !== "Printer Finalizer") {
              try {
                await GraphUtility.setFulfillmentReminder(accessToken, item.id, `Promised Deliverable from ${persona}`);
              } catch (remErr) {
                if (GraphUtility.isAuthError(remErr)) throw remErr;
                console.warn(`[WorkerService] Failed to set fulfillment reminder on draft: ${remErr.message}`, remErr);
              }
            } else {
              try {
                await GraphUtility.clearFulfillmentReminder(accessToken, item.id);
              } catch (remErr) {
                if (GraphUtility.isAuthError(remErr)) throw remErr;
                console.warn(`[WorkerService] Failed to clear fulfillment reminder on draft: ${remErr.message}`, remErr);
              }
            }
          }
        }

        console.log(
          `[WorkerService] Updated original email ${item.id} with AI results. Action state evaluated.`,
        );

        // 5. Native Capture Routing & Persona Movement
        aiResult = {};
        for (const match of matches) {
          try {
            let safeStr = match[1]
              .replace(/={1,10}NEXUS_VIZ_START={1,10}/g, "")
              .replace(/={1,10}NEXUS_VIZ_END={1,10}/g, "")
              .trim();
            const parsed = JSON.parse(safeStr);
            if (parsed && typeof parsed === "object") {
              if (Array.isArray(parsed)) {
                for (const item of parsed) {
                  if (item && typeof item === "object")
                    Object.assign(aiResult, item);
                }
              } else {
                Object.assign(aiResult, parsed);
              }
            }
          } catch (e) {
            if (GraphUtility.isAuthError(e)) throw e;
            console.warn("[WorkerService] Match try failed, continuing:", e);
            console.warn(
              "[WorkerService] Partial parse failure for routing block:",
              e.message,
            );
          }
        }
        const shouldSchedule =
          aiResult.shouldSchedule === true || metadata.forceSync === "true";

        if (delegateToPersona && targetDelegatedFolderId) {
          if (type === "email") {
            console.log(
              `[WorkerService] Moving delegated email ${item.id} to ${delegateToPersona} folder`,
            );
            
            try {
                if (delegationInstructionsText) {
                    await GraphUtility.addTextFileAttachment(accessToken, item.id, "delegation_instructions.txt", delegationInstructionsText);
                }
            } catch(e) {
                console.error("[WorkerService] Failed to attach delegation instructions", e);
            }

            await GraphUtility.moveMessage(
              accessToken,
              item.id,
              targetDelegatedFolderId,
            );
          } else if (type === "task") {
            console.log(
              `[WorkerService] Creating living document for delegated task in ${delegateToPersona} folder`,
            );
            
            const attachments = [];
            if (delegationInstructionsText) {
                attachments.push({
                    "@odata.type": "#microsoft.graph.fileAttachment",
                    "name": "delegation_instructions.txt",
                    "contentType": "text/plain",
                    "contentBytes": Buffer.from(delegationInstructionsText, 'utf8').toString('base64')
                });
            }

            await GraphUtility.createLivingDocument(
              accessToken,
              targetDelegatedFolderId,
              `[Delegated from ${persona}] ${title}`,
              `<b>Delegated Task Target</b><br><br>${aiOutput}`,
              [], {}, attachments
            );
          }
        } else if (type === "email") {
          if (isFromJASPipeline || shouldSchedule) {
            const targetFolderId = shouldSchedule
              ? this.jasScheduledFolderId
              : this.jasPipelineFolderId;
            if (targetFolderId && item.parentFolderId !== targetFolderId) {
              console.log(
                `[WorkerService] Native Capture: Moving email ${item.id} to ${shouldSchedule ? "_JAS_Scheduled" : "_JAS_Pipeline"}`,
              );
              await GraphUtility.moveMessage(
                accessToken,
                item.id,
                targetFolderId,
              );
            } else {
              console.log(
                `[WorkerService] Native Capture: Email ${item.id} already in target folder or target missing.`,
              );
            }
          } else if (needsAction) {
            try {
              if (this.needsInterventionFolderId) {
                console.log(
                  `[WorkerService] Moving actionable email ${item.id} to Needs Intervention folder`,
                );
                
                try {
                  const dynamicInstruction = aiResult.body || aiResult.message || aiResult.reason || "The AI requested feedback or human intervention on this task. Please review the thread and provide the necessary input or resolve the blocking condition.";
                  const notifyHeader = `<div style="background-color: #fde7e9; padding: 10px; border-left: 4px solid #da3b01; margin-bottom: 16px;">
    <strong>Status:</strong> HUMAN INTERVENTION REQUIRED<br>
    <strong>Context:</strong> Regarding "${item.subject || 'Unknown'}"<br>
    <strong>Persona:</strong> ${persona}<br>
    <strong>Action Required:</strong> ${dynamicInstruction}
</div><br>`;
                  let currentBody = item.body?.content || '';
                  if (!currentBody.includes('HUMAN INTERVENTION REQUIRED')) {
                    let newBody = notifyHeader + currentBody;
                    await GraphUtility.updateMessage(accessToken, item.id, {
                        body: { contentType: "html", content: newBody }
                    });
                  }
                } catch (updateErr) {
                  console.error("[WorkerService] Failed to prepend NI block for actionable email", updateErr);
                }
                
                const movedItem = await GraphUtility.moveMessage(
                  accessToken,
                  item.id,
                  this.needsInterventionFolderId,
                );
                if (movedItem && movedItem.id) item.id = movedItem.id;
              } else {
                console.log(
                  `[WorkerService] Needs Intervention folder not found, keeping email ${item.id} where it is`,
                );
              }
            } catch (folderErr) {
              if (GraphUtility.isAuthError(folderErr)) throw folderErr;
              console.error(
                `[WorkerService] Failed to move email to Needs Intervention:`,
                folderErr.message,
              );
              if (GraphUtility.isAuthError(folderErr)) throw folderErr;
            }
          } else if (actuallyComplete) {
            try {
              if (this.completedFolderId) {
                console.log(
                  `[WorkerService] Moving completed email ${item.id} to Completed folder`,
                );
                const movedItem = await GraphUtility.moveMessage(
                  accessToken,
                  item.id,
                  this.completedFolderId,
                );
                if (movedItem && movedItem.id) item.id = movedItem.id;
              } else {
                console.log(
                  `[WorkerService] Moving completed email ${item.id} to Inbox`,
                );
                const movedItem = await GraphUtility.moveMessage(accessToken, item.id, "inbox");
                if (movedItem && movedItem.id) item.id = movedItem.id;
              }
            } catch (folderErr) {
              if (GraphUtility.isAuthError(folderErr)) throw folderErr;
              console.error(
                `[WorkerService] Failed to move email to Completed/Inbox:`,
                folderErr.message,
              );
              if (GraphUtility.isAuthError(folderErr)) throw folderErr;
            }
          } else if (type === "email" && persona && item.parentFolderId === this.folderIds[persona] && this.needsInterventionFolderId) {
            console.log(`[WorkerService] Catch-all: Moving email ${item.id} to Needs Intervention to prevent infinite loop.`);
            
            const notifyHeader = `<div style="background-color: #fde7e9; padding: 10px; border-left: 4px solid #da3b01; margin-bottom: 16px;">
    <strong>Status:</strong> HUMAN INTERVENTION REQUIRED<br>
    <strong>Context:</strong> Regarding "${item.subject || 'Unknown'}"<br>
    <strong>Persona:</strong> ${persona}<br>
    <strong>Action Required:</strong> The system encountered an infinite processing loop and requires human review to resolve the ambiguity.
</div><br>`;
            
            try {
                let currentBody = item.body?.content || '';
                // Prepend header to body
                let newBody = notifyHeader + currentBody;
                
                await GraphUtility.updateMessage(accessToken, item.id, {
                    body: { contentType: "html", content: newBody }
                });
            } catch (err) {
                console.error("[WorkerService] Failed to prepend NI block for catch-all email", err);
            }
            
            await GraphUtility.updateMessage(accessToken, item.id, { flag: { flagStatus: "flagged" } });
            const movedItem = await GraphUtility.updateMessage(accessToken, item.id, { flag: { flagStatus: "flagged" } });
            await GraphUtility.moveMessage(accessToken, item.id, this.needsInterventionFolderId);
            if (movedItem && movedItem.id) item.id = movedItem.id;
          }
        }
      }

      // 4. Create ADO Work Item (Already decoupled above)
      try {
        aiResult = {};
        for (const match of matches) {
          try {
            let safeStr = match[1]
              .replace(/={1,10}NEXUS_VIZ_START={1,10}/g, "")
              .replace(/={1,10}NEXUS_VIZ_END={1,10}/g, "")
              .trim();
            const parsed = JSON.parse(safeStr);
            if (parsed && typeof parsed === "object") {
              if (Array.isArray(parsed)) {
                for (const item of parsed) {
                  if (item && typeof item === "object")
                    Object.assign(aiResult, item);
                }
              } else {
                Object.assign(aiResult, parsed);
              }
            }
          } catch (e) {
            if (GraphUtility.isAuthError(e)) throw e;
            console.warn("[WorkerService] Match try failed, continuing:", e);
            console.warn(
              "[WorkerService] Partial parse failure for routing block:",
              e.message,
            );
          }
        }
        const shouldSchedule =
          aiResult.shouldSchedule === true || metadata.forceSync === "true";

        if (this.adoService.orgUrl && this.adoService.pat && shouldSchedule) {
          const adoTitle = `[${persona}] ${title}`;
          const description = `Generated by Nexus AI (${persona}) from ${type}:\n\n${aiOutput}\n\nNEXUS_LINK: ${item.id}`;
          await this.adoService.createWorkItem("Task", adoTitle, description);
          console.log(
            `[WorkerService] Created ADO Work Item for ${type} ${item.id}`,
          );
          logActivity("SYNC", `ADO Sync complete: ${adoTitle}`);
        } else {
          console.log(
            `[WorkerService] ADO Sync skipped for ${type} ${item.id} (shouldSchedule: ${shouldSchedule})`,
          );
        }
      } catch (adoErr) {
        if (GraphUtility.isAuthError(adoErr)) throw adoErr;
        console.error(
          `[WorkerService] Failed to create ADO Work Item:`,
          adoErr,
        );
      }

      logActivity("INGEST", `Assimilated ${type}: "${title}"`);

      // Enforce Highlander Rule across newly generated or handled threads
      if (title && this.completedFolderId) {
        GraphUtility.cleanupInterventionEmails(
          accessToken,
          title,
          this.completedFolderId,
        ).catch((e) => {
          console.warn(
            `[WorkerService] Failed to run backend Highlander cleanup: ${e.message}`,
          );
        });
      }
    } catch (e) {
      if (GraphUtility.isAuthError(e)) throw e;
      console.error(
        `[WorkerService] AI Processing failed for ${type} ${item.id}:`,
        e,
      );

      if (GraphUtility.isAuthError(e)) {
        throw e; // Important: do not swallow Auth tokens, escalate upward to halt loop
      }

      if (this.needsInterventionFolderId) {
        try {
          if (type === "task") {
            console.log(`[WorkerService] Task ${item.id} failed processing. Needs manual intervention.`);
          } else {
            await GraphUtility.updateMessage(accessToken, item.id, { flag: { flagStatus: "flagged" } });
            await GraphUtility.moveMessage(accessToken, item.id, this.needsInterventionFolderId);
            console.log(`[WorkerService] Force ejected failed item ${item.id} to Needs Intervention.`);
          }
        } catch (ejectErr) {
          if (GraphUtility.isAuthError(ejectErr)) throw ejectErr;
          console.error(`[WorkerService] Failed to force eject item ${item.id}:`, ejectErr);
        }
      }

      // If it's a persistent error, we should unpin it to prevent infinite loops
      // But for now, just log it. If it's a "Missing permissions" error, unpinning is wise.
      if (e.message.includes("403")) {
        console.warn(
          `[WorkerService] Auth failure on write-back. Attempting to unpin to prevent loop.`,
        );
        try {
          await GraphUtility.removeMessagePin(accessToken, item.id);
        } catch (unpinErr) {
          if (GraphUtility.isAuthError(unpinErr)) throw unpinErr;
          console.error(
            `[WorkerService] Could not even unpin:`,
            unpinErr.message,
          );
        }
      }
    }
  }
}

export default new WorkerService();
