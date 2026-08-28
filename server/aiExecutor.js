import { logSFT } from "./sftLogger.js";
import { GoogleGenAI } from "@google/genai";
import * as Dispatcher from "./dispatcher.js";
import { matrixTracker } from "./matrixStateTracker.js";
import { CapacityEngine } from "./capacityEngine.js";
import {
  ERAG_INSTRUCTIONS,
  buildFallbackPrompt,
  getTriagePrompt,
  buildResurrectionPrompt,
  DEFAULT_AI_SYSTEM_PROMPT,
} from "./prompts.js";
import {
  resolveModelByCapability,
  getModelName,
  getEmbeddingModelName,
  MODEL_PHASES,
  triggerInventorySync,
  supportsThinkingLevel,
  getModelMetadata,
  markModelBackgroundIncompatible,
  markModelExhausted,
  markBucketExhausted,
  markBucketHardExhausted,
  isBucketExhausted,
  canStepDownLane,
  stepDownLane,
  stepDownTrailer,
  extractMatrixKeys,
  advanceKeyIndex,
  getCurrentKeyIndex,
  CoordinateResolver,
} from "./modelRegistry.js";
import { MicroAgentRouter } from "./microAgents.js";
import { extractDocumentSkeleton } from "./chunkingUtility.js";
export { extractDocumentSkeleton };
import fs from "fs";
import os from "os";
import path from "path";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const archiver = require("archiver");
import Papa from "papaparse";

const geminiClientCache = new Map();

/**
 * Cognitive Step-Down mapping for the Unified Matrix & Provisioning Strategy.
 * Downgrades both the coordinate routing tier and the model reasoning effort.
 */
export function getCognitiveStepDown(parentEnv) {
  // 1. Step Down Routing (CapabilityVector)
  let currentVector = parentEnv?.capabilityVector?.minReasoningLevel;
  if (!currentVector || currentVector === "LOW") currentVector = "FAST";

  let nextVector = "EFFICIENT";
  if (currentVector === "HIGH") nextVector = "FAST";
  else if (currentVector === "FAST") nextVector = "EFFICIENT";

  // 2. Step Down Execution Intent (reasoningRequirement)
  let currentIntent = parentEnv?.reasoningRequirement || "BALANCED";
  let nextIntent = "NONE";
  if (currentIntent === "DEEP") nextIntent = "BALANCED";
  else if (currentIntent === "BALANCED") nextIntent = "MINIMAL";
  else if (currentIntent === "MINIMAL") nextIntent = "NONE";

  const downgraded = {
    capabilityVector: {
      ...(parentEnv?.capabilityVector || {}),
      minReasoningLevel: nextVector,
    },
    reasoningRequirement: nextIntent,
  };

  console.log(
    `[aiExecutor] 📉 Cognitive Step-Down applied (Task: ${parentEnv?.id || parentEnv?.type || "anonymous"}): ` +
      `Routing [${currentVector} -> ${nextVector}], Reasoning Intent [${currentIntent} -> ${nextIntent}]`,
  );

  return downgraded;
}

/**
 * S3: ANALYZE_FAULT — Centralized FSM Error Classifier (Mealy Output Generator).
 *
 * Given an API error, determines the correct next FSM state and emits
 * the appropriate Mealy outputs (side effects on the Quota Ledger).
 *
 * HARDENING: The `coordinate` parameter may be null/undefined if the error
 * occurred during a network timeout. This safely extracts bucket info from the error string.
 *
 * @param {Error} error - The caught error from an API call
 * @param {object|null} coordinate - The matrix coordinate that was attempted.
 * @param {Set} exhaustedLedger - The current set of exhausted bucket keys
 * @param {object} envelope - The request envelope
 * @returns {{ nextState: string, output: string, error?: Error }}
 */
export function fsmAnalyzeFault(error, coordinate, exhaustedLedger, envelope) {
  const msg = (error.message || "").toUpperCase();
  const status = error.status || error.httpStatusCode || 0;

  // Extract HTTP status code
  let httpCode = status;
  if (!httpCode || httpCode === 0) {
    const codeMatch = msg.match(/\b(400|403|404|413|429|500|502|503)\b/);
    if (codeMatch) httpCode = parseInt(codeMatch[1]);
  }

  // Derive bucket key safely
  let bucketKey = null;
  if (coordinate && coordinate.trackId && coordinate.carFamily) {
    bucketKey = `${coordinate.trackId}::${coordinate.carFamily}`;
  } else {
    const bucketMatch = msg.match(/BUCKET[:\s]*([A-Z0-9_]+::[A-Z0-9_]+)/i);
    if (bucketMatch) bucketKey = bucketMatch[1];
  }

  const taskId = envelope?.id || "unknown";

  // 429 / 503: Transient Quota Exhaustion → S4_PIVOT
  if (
    httpCode === 429 ||
    httpCode === 503 ||
    msg.includes("RESOURCE_EXHAUSTED") ||
    msg.includes("TOO MANY REQUESTS") ||
    msg.includes("QUOTA") ||
    msg.includes("ERR_QUOTA_EXHAUSTED")
  ) {
    if (bucketKey) {
      exhaustedLedger.add(bucketKey);
      if (coordinate && coordinate.trackId && coordinate.carFamily) {
        markBucketExhausted(coordinate.trackId, coordinate.carFamily, 60000);
      }
    }
    if (coordinate && coordinate.id) {
      try {
        matrixTracker.markTransientExhaustion(coordinate.id);
      } catch (_) {}
    }
    console.log(
      `[FSM] ${taskId}: S3→S4_PIVOT (429/503 Transient). Output=BUCKET_COOLING_60s`,
    );
    return { nextState: "S4_PIVOT", output: "BUCKET_COOLING_60s" };
  }

  // 403: Hard Billing Limit → S4_PIVOT
  if (httpCode === 403) {
    if (bucketKey) {
      exhaustedLedger.add(bucketKey);
      if (coordinate && coordinate.trackId && coordinate.carFamily) {
        markBucketHardExhausted(coordinate.trackId, coordinate.carFamily);
      }
    }
    if (coordinate && coordinate.id) {
      try {
        matrixTracker.markHardExhaustion(coordinate.id);
      } catch (_) {}
    }
    console.log(
      `[FSM] ${taskId}: S3→S4_PIVOT (403 Hard Limit). Output=BUCKET_DEAD`,
    );
    return { nextState: "S4_PIVOT", output: "BUCKET_DEAD" };
  }

  // 404: Model Deprecated / Not Found → S4_PIVOT
  if (
    httpCode === 404 ||
    msg.includes("NOT_FOUND") ||
    msg.includes("MODEL NOT FOUND")
  ) {
    if (bucketKey) {
      exhaustedLedger.add(bucketKey);
      if (coordinate && coordinate.trackId && coordinate.carFamily) {
        markBucketHardExhausted(coordinate.trackId, coordinate.carFamily);
      }
    }
    if (coordinate && coordinate.id) {
      try {
        matrixTracker.markHardExhaustion(coordinate.id);
      } catch (_) {}
    }
    console.log(
      `[FSM] ${taskId}: S3→S4_PIVOT (404 Model Deprecated). Output=MODEL_DEPRECATED`,
    );
    return { nextState: "S4_PIVOT", output: "MODEL_DEPRECATED" };
  }

  // 400 / 413: Payload / Context Overflow → S5_PAYLOAD_DECOMPOSE
  if (
    httpCode === 400 ||
    httpCode === 413 ||
    msg.includes("ERR_PAYLOAD_SIZE") ||
    msg.includes("PAYLOAD TOO LARGE") ||
    msg.includes("CONTEXT") ||
    msg.includes("TOKEN LIMIT") ||
    msg.includes("REQUEST PAYLOAD SIZE EXCEEDS")
  ) {
    if (bucketKey) {
      exhaustedLedger.add(bucketKey);
      if (coordinate && coordinate.trackId && coordinate.carFamily) {
        markBucketHardExhausted(coordinate.trackId, coordinate.carFamily);
      }
    }
    if (coordinate && coordinate.id) {
      try {
        matrixTracker.markHardExhaustion(coordinate.id);
      } catch (_) {}
    }
    if (httpCode === 400 && msg.includes("API KEY")) {
      console.log(
        `[FSM] ${taskId}: S3→S4_PIVOT (400 Bad API Key). Output=BAD_KEY`,
      );
      return { nextState: "S4_PIVOT", output: "BAD_KEY" };
    }
    console.log(
      `[FSM] ${taskId}: S3→S5_PAYLOAD_DECOMPOSE (${httpCode} Context Overflow). Output=CONTEXT_OVERFLOW`,
    );
    return { nextState: "S5_PAYLOAD_DECOMPOSE", output: "CONTEXT_OVERFLOW" };
  }

  // Transient Network Errors → S4_PIVOT
  if (
    msg.includes("FETCH FAILED") ||
    msg.includes("TIMEOUT") ||
    msg.includes("ECONNRESET") ||
    msg.includes("SOCKET HANG UP") ||
    msg.includes("ABORTERROR") ||
    msg.includes("ECONNREFUSED") ||
    msg.includes("ABORTED") ||
    error.name === "TimeoutError" ||
    error.name === "AbortError"
  ) {
    if (bucketKey) exhaustedLedger.add(bucketKey);
    console.log(
      `[FSM] ${taskId}: S3→S4_PIVOT (Network error). Output=TRANSIENT_NETWORK`,
    );
    return { nextState: "S4_PIVOT", output: "TRANSIENT_NETWORK" };
  }

  // Background-incompatible model → S4_PIVOT
  if (
    msg.includes("IS NOT AVAILABLE") ||
    msg.includes("BACKGROUND_INCOMPATIBLE")
  ) {
    const modelName = coordinate
      ? coordinate.modelName || coordinate.carFamily
      : "unknown";
    markModelBackgroundIncompatible(modelName);
    if (bucketKey) exhaustedLedger.add(bucketKey);
    console.log(
      `[FSM] ${taskId}: S3→S4_PIVOT (Model background-incompatible). Output=BG_INCOMPATIBLE`,
    );
    return { nextState: "S4_PIVOT", output: "BG_INCOMPATIBLE" };
  }

  // Truly malformed / empty / unprocessable → S10_TERMINAL_FAIL
  if (
    !envelope ||
    !envelope.payload ||
    (typeof envelope.payload === "string" &&
      envelope.payload.trim().length === 0)
  ) {
    console.log(
      `[FSM] ${taskId}: S3→S10_TERMINAL_FAIL (Empty payload). Output=UNPROCESSABLE`,
    );
    return { nextState: "S10_TERMINAL_FAIL", output: "UNPROCESSABLE", error };
  }

  // Default: Unknown error → S4_PIVOT
  if (bucketKey) exhaustedLedger.add(bucketKey);
  console.log(
    `[FSM] ${taskId}: S3→S4_PIVOT (Unclassified error: ${httpCode}). Output=UNKNOWN_PIVOT`,
  );
  return { nextState: "S4_PIVOT", output: "UNKNOWN_PIVOT" };
}

function resolveResponseFormat(safeConfig) {
  if (safeConfig.responseSchema) {
    return {
      type: "text",
      mime_type: safeConfig.responseMimeType || "application/json",
      schema: safeConfig.responseSchema,
    };
  } else if (safeConfig.responseMimeType) {
    return {
      type: "text",
      mime_type: safeConfig.responseMimeType,
    };
  }
  return undefined;
}

export function normalizeInteractionsTools(tools) {
  return normalizeGenerateContentTools(tools);
}

export function normalizeGenerateContentTools(tools) {
  if (!tools || !Array.isArray(tools)) return tools;
  const functionDeclarations = [];
  for (const tool of tools) {
    if (!tool) continue;
    if (tool.functionDeclarations && Array.isArray(tool.functionDeclarations)) {
      functionDeclarations.push(...tool.functionDeclarations);
    } else if (tool.type === "function" && tool.function) {
      functionDeclarations.push({
        name: tool.function.name,
        description: tool.function.description,
        parameters: tool.function.parameters,
      });
    } else if (tool.type === "function" && tool.name) {
      functionDeclarations.push({
        name: tool.name,
        description: tool.description,
        parameters: tool.parameters,
      });
    } else if (tool.name && !tool.type) {
      functionDeclarations.push({
        name: tool.name,
        description: tool.description,
        parameters: tool.parameters,
      });
    } else {
      functionDeclarations.push(tool);
    }
  }
  if (functionDeclarations.length === 0) return undefined;
  return [{ functionDeclarations }];
}

function resolvePayload(payload, route) {
  if (payload === undefined || payload === null) {
    throw new Error("ERROR: Payload is missing.");
  }

  if (typeof payload === "string") {
    if (payload.trim() === "") {
      throw new Error("ERROR: Payload is empty.");
    }
    return payload;
  }

  if (typeof payload !== "object") {
    throw new Error(
      `ERROR: Payload is malformed. Expected an object or string, but received ${typeof payload}.`,
    );
  }

  const low = payload.lowLatency;
  const high = payload.highFidelity;

  if (!low && !high && !payload.contents) {
    throw new Error(
      "ERROR: Payload is malformed. The payload object must contain either 'lowLatency' or 'highFidelity' properties.",
    );
  }

  if (route === "B" || route === "D") {
    return low || high || "";
  } else {
    return high || low || "";
  }
}

/**
 * Robustly extracts JSON from a string that might contain markdown or conversational filler.
 * @param {string} text
 * @returns {string}
 */
export function extractJson(text) {
  if (!text) return "[]";

  // 1. Try to find a JSON code block
  const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (codeBlockMatch) {
    const candidate = codeBlockMatch[1].trim();
    try {
      JSON.parse(candidate);
      return candidate;
    } catch (e) {
      console.debug("[aiExecutor] JSON extraction parse fallback:", e.message);
    }
  }

  // 2. Try the greedy approach (first [ to last ])
  const startIdx = text.indexOf("[");
  const endIdx = text.lastIndexOf("]");
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    const candidate = text.substring(startIdx, endIdx + 1);
    try {
      JSON.parse(candidate);
      return candidate;
    } catch (e) {
      console.debug("[aiExecutor] JSON extraction parse fallback:", e.message);
    }
  }

  // 3. Try object approach (first { to last })
  const startBraceIdx = text.indexOf("{");
  const endBraceIdx = text.lastIndexOf("}");
  if (
    startBraceIdx !== -1 &&
    endBraceIdx !== -1 &&
    endBraceIdx > startBraceIdx
  ) {
    const candidate = text.substring(startBraceIdx, endBraceIdx + 1);
    try {
      JSON.parse(candidate);
      // If it's a single object, wrap it in an array to maintain consistency
      return `[${candidate}]`;
    } catch (e) {
      console.debug("[aiExecutor] JSON extraction parse fallback:", e.message);
    }
  }

  // 4. Try to fix truncated JSON (array or object)
  let candidateForFix = text.trim();

  // If the text contains a markdown block that wasn't closed, slice everything after the opening tick
  const codeBlockStart = candidateForFix.match(/```(?:json)?\s*/);
  if (codeBlockStart) {
    const startIdx = codeBlockStart.index + codeBlockStart[0].length;
    candidateForFix = candidateForFix.substring(startIdx).trim();
  }

  // Strip markdown formatting if present at the end (just in case)
  if (candidateForFix.endsWith("```")) {
    candidateForFix = candidateForFix
      .substring(0, candidateForFix.length - 3)
      .trim();
  }

  // Now find the starts of the JSON
  const firstBrace = candidateForFix.indexOf("{");
  const firstBracket = candidateForFix.indexOf("[");

  let isArray = false;
  let isObject = false;

  if (firstBracket !== -1 && (firstBrace === -1 || firstBracket < firstBrace)) {
    candidateForFix = candidateForFix.substring(firstBracket).trim();
    isArray = true;
  } else if (firstBrace !== -1) {
    candidateForFix = candidateForFix.substring(firstBrace).trim();
    isObject = true;
  }

  if (isArray) {
    const fixes = ["]", "}]", '"}]', '""}]', '}"]'];
    for (const fix of fixes) {
      try {
        const fixed = candidateForFix + fix;
        JSON.parse(fixed);

        console.warn(
          "[aiExecutor] Successfully recovered truncated JSON array by appending:",
          fix,
        );
        return fixed;
      } catch (e) {
        console.debug(
          "[aiExecutor] JSON extraction parse fallback:",
          e.message,
        );
      }
    }
  } else if (isObject) {
    const fixes = ["}", '"}', '""}'];
    for (const fix of fixes) {
      try {
        const fixed = candidateForFix + fix;
        JSON.parse(fixed);

        console.warn(
          "[aiExecutor] Successfully recovered truncated JSON object by appending:",
          fix,
        );
        return `[${fixed}]`; // Wrap in array as expected by downstream logic
      } catch (e) {
        console.debug(
          "[aiExecutor] JSON extraction parse fallback:",
          e.message,
        );
      }
    }
  }

  console.warn(
    "[aiExecutor] extractJson failed to parse AI response. Raw response was:",
    text.substring(0, 500) + (text.length > 500 ? "..." : ""),
  );
  return "[]";
}

function convertSchemaForOpenAI(schema) {
  if (!schema) return schema;
  if (typeof schema !== "object") return schema;

  if (Array.isArray(schema)) {
    return schema.map(convertSchemaForOpenAI);
  }

  const newSchema = {};
  for (const [key, value] of Object.entries(schema)) {
    if (key === "type" && typeof value === "string") {
      newSchema[key] = value.toLowerCase();
    } else if (key === "properties") {
      const newProps = {};
      for (const [propName, propSchema] of Object.entries(value)) {
        newProps[propName] = convertSchemaForOpenAI(propSchema);
      }
      newSchema[key] = newProps;
    } else if (key === "items") {
      newSchema[key] = convertSchemaForOpenAI(value);
    } else if (key === "nullable") {
      // Handled below
    } else {
      // Arrays inside schemas might need conversion if they contain schemas (e.g. anyOf)
      if (Array.isArray(value)) {
        newSchema[key] = value.map((item) =>
          typeof item === "object" && item !== null
            ? convertSchemaForOpenAI(item)
            : item,
        );
      } else {
        newSchema[key] = value;
      }
    }
  }

  if (
    schema.nullable === true &&
    newSchema.type &&
    typeof newSchema.type === "string"
  ) {
    newSchema.type = [newSchema.type, "null"];
  }

  // OpenAI structured outputs usually require additionalProperties: false on objects
  if (newSchema.type === "object" && newSchema.properties) {
    if (newSchema.additionalProperties === undefined) {
      newSchema.additionalProperties = false;
    }
    if (newSchema.required === undefined) {
      newSchema.required = Object.keys(newSchema.properties);
    } else {
      const allProps = new Set([
        ...newSchema.required,
        ...Object.keys(newSchema.properties),
      ]);
      newSchema.required = Array.from(allProps);
    }
  }
  return newSchema;
}

export async function _executeAiRequest(envelope, agentTools = null) {
  const isThinking = envelope.config?.thinkingConfig?.thinkingBudget > 0;
  envelope.isThinking = isThinking;

  console.log(
    `[aiExecutor] Incoming Request: ID=${envelope.id}, Type=${envelope.type}, Thinking=${isThinking}, EstimatedTokens=${envelope.estimatedTokens || 0}`,
  );

  // Diagnostics: Matrix state and Dispatcher quota snapshot before Dispatcher.dispatch is evaluated
  let availCount = 0,
    coolCount = 0,
    deadCount = 0;
  const coolingDetails = [];
  for (const [id, coord] of matrixTracker.coordinates.entries()) {
    const isCooling = coord.cooledDownAt > Date.now();
    if (coord.status === "DEAD") {
      deadCount++;
    } else if (isCooling) {
      coolCount++;
      const remainSec = Math.ceil((coord.cooledDownAt - Date.now()) / 1000);
      coolingDetails.push(`${id} (${remainSec}s)`);
    } else {
      availCount++;
    }
  }
  console.log(
    `[aiExecutor] 🌐 Matrix Coordinates: Avail=${availCount}, Cooling=${coolCount}, Dead=${deadCount} (Total=${matrixTracker.coordinates.size})${coolingDetails.length > 0 ? ` [Cooling: ${coolingDetails.join(", ")}]` : ""}`,
  );

  const quotas = Dispatcher.getQuotas();
  console.log(
    `[aiExecutor] 📊 Quota Counters Snapshot: RPM=${JSON.stringify(quotas.rpm || {})}, RPD=${JSON.stringify(quotas.rpd || {})}, TPM=${JSON.stringify(quotas.tpm || {})}`,
  );
  if (quotas.cooldownUntil) {
    const activeRouteCooldowns = Object.entries(quotas.cooldownUntil)
      .filter(([_, until]) => until > Date.now())
      .map(([r, until]) => `${r} (${Math.ceil((until - Date.now()) / 1000)}s)`);
    if (activeRouteCooldowns.length > 0) {
      console.log(
        `[aiExecutor] ⏳ Active Route Cooldowns: ${activeRouteCooldowns.join(", ")}`,
      );
    }
  }

  const decision = Dispatcher.dispatch(envelope);

  if (decision.action === "WAIT") {
    console.log(
      `[aiExecutor] Dispatcher requested WAIT for ID=${envelope.id}. Reason: ${decision.reason}`,
    );
    return { status: "WAIT", reason: decision.reason };
  }

  if (decision.action === "FAIL") {
    return {
      status: "EXHAUSTED_DELEGATE",
      reason: decision.reason || "DISPATCHER_FAIL",
      result: {
        instruction: "DELEGATE_TO_CLIENT",
        type: envelope.type,
        prompt: `[Dispatcher Failed] ${decision.reason}\n\n${typeof envelope.payload === "string" ? envelope.payload : JSON.stringify(envelope.payload)}`,
      },
    };
  }

  if (decision.action === "ROUTE") {
    const cube = decision.cube || {};
    cube.requiresBackground =
      envelope.payload &&
      envelope.payload.model &&
      envelope.payload.model.startsWith("agent:");
    const route = cube.id ? cube.id : decision.route;

    // Capture the initial potential before the loop for Lorentz force calculation
    const initialPotential = Dispatcher.getBasePotential(route);

    let finalPrompt = resolvePayload(envelope.payload, route);
    if (decision.cube && decision.cube.requiresDecomposition) {
      finalPrompt =
        `DECOMPOSITION REQUIRED: This task has been routed to a lower reasoning tier due to capacity constraints. Before producing any final answer, you MUST perform and show a complete, explicit step-by-step decomposition of the task. Follow these rules exactly:

1. **State the Goal** — One sentence that restates the user’s objective in precise terms.
2. **List Assumptions** — Up to five explicit assumptions you are making about missing context or constraints. Number them.
3. **Break the Task into Steps** — Produce a numbered list of **atomic** steps (minimum 4, no more than 12). Each step must be:
   - A single short sentence describing one discrete action or reasoning move.
   - Labeled with a short purpose tag in square brackets (e.g., [Clarify], [Research], [Compute], [Synthesize], [Verify], [Recommend]).
4. **For Each Step, Provide**:
   - **Inputs**: what facts, data, or intermediate results this step needs.
   - **Method**: the exact method or rule you will use (one sentence).
   - **Expected Output**: the concrete form of the result from this step (one short sentence or bullet).
5. **Run the Steps** — Execute each step in order. For each step show:
   - The step number and title.
   - The inputs used (explicitly quoted if from the user).
   - The reasoning or transformation performed (concise, factual, no hidden leaps).
   - The step output.
6. **Synthesis** — After all steps, combine the step outputs into a final answer. Show how each step output maps to parts of the final answer (one-to-one mapping).
7. **Confidence and Gaps** — Provide a short confidence score (0–100) and list any remaining uncertainties or follow-ups needed to raise confidence.
8. **Length and Style** —  must not introduce new reasoning that was not shown in the step outputs.

Rubric to evaluate decomposition quality
Completeness — All required sections present and numbered. (Pass/Fail)
Atomicity — Steps are single, discrete actions (no compound steps). (1–5)
Traceability — Every part of the final answer maps to a step output. (1–5)
Transparency — Methods and inputs are explicit; no hidden leaps. (1–5)
Actionability — Final answer includes concrete next actions or queries. (1–5)

` + finalPrompt;
    }

    // --- BACKEND TRIMMER (History & RAG) ---
    let initialTargetModel = "UNKNOWN";
    if (envelope.payload) {
      const currentPhase =
        Dispatcher.getSnapshot().activePhase || MODEL_PHASES.PREVIEW;
      initialTargetModel = resolveModelByCapability(cube, currentPhase, 0);
    }
    console.log(
      `[aiExecutor] Executing on Route ${route} [model: ${initialTargetModel}].`,
    );
    if (envelope.payload) {
      // 1. Resolve Target Model to retrieve dynamic JIT context limits
      const currentPhase =
        Dispatcher.getSnapshot().activePhase || MODEL_PHASES.PREVIEW;
      const targetModelName = resolveModelByCapability(cube, currentPhase, 0);
      const targetModelMeta = getModelMetadata(targetModelName);

      // Default to actual JIT limit, fallback to 128k if missing
      let maxTokensAllowed = targetModelMeta.inputTokenLimit || 128000;

      // Apply a conservative 5-10% buffer to avoid exact-limit HTTP 400 errors from strict upstream tokenizers
      maxTokensAllowed = Math.floor(maxTokensAllowed * 0.95);

      // Safety cap for extremely large routes to prevent 413/Network proxy errors on some tiers
      if (maxTokensAllowed > 200000) maxTokensAllowed = 200000;

      // a LOCAL route is bypass
      if (route.includes("LOCAL")) maxTokensAllowed = 1000000;

      let sysTokens = 0;
      if (envelope.config && envelope.config.systemInstruction) {
        sysTokens = Math.ceil(envelope.config.systemInstruction.length / 4);
      }
      let promptTokens = Math.ceil((finalPrompt || "").length / 4);
      let overhead = sysTokens + promptTokens + 1000; // 1k safety buffer

      // 1. CHAT HISTORY TRIMMER
      if (
        envelope.payload.contents &&
        Array.isArray(envelope.payload.contents)
      ) {
        let currentTokens = overhead;
        let keptHistory = [];

        // Always keep the very last message
        let lastMsg = envelope.payload.contents.pop();
        if (lastMsg) {
          let lastText =
            (lastMsg.parts ? lastMsg.parts[0]?.text : lastMsg.text) || "";
          currentTokens += Math.ceil(lastText.length / 4);
          keptHistory.unshift(lastMsg);
        }

        // Work backward to preserve newest history first
        let dropCount = 0;
        for (let i = envelope.payload.contents.length - 1; i >= 0; i--) {
          let msg = envelope.payload.contents[i];
          let text = (msg.parts ? msg.parts[0]?.text : msg.text) || "";
          let msgTokens = Math.ceil(text.length / 4);

          // We want to leave at least 1500 tokens for RAG context if possible
          if (currentTokens + msgTokens < maxTokensAllowed - 1500) {
            keptHistory.unshift(msg);
            currentTokens += msgTokens;
          } else {
            dropCount++;
          }
        }

        if (dropCount > 0) {
          console.warn(
            `[aiExecutor] Route ${route} [model: ${targetModelName}] Active. Chat history too large. Dropped ${dropCount} older messages to fit within limits.`,
          );
        }
        envelope.payload.contents = keptHistory;
      }

      // 2. RAG CONTEXT TRIMMER
      let baseString = finalPrompt || "";
      if (envelope.config && envelope.config.systemInstruction) {
        baseString += envelope.config.systemInstruction;
      }
      if (envelope.payload.contents) {
        for (let msg of envelope.payload.contents) {
          baseString += msg.parts ? msg.parts[0]?.text : msg.text || "";
        }
      }

      let baseTokens = Math.ceil(baseString.length / 4);
      let budgetTokens = maxTokensAllowed - baseTokens - 500;

      if (envelope.payload.ragContext) {
        let trimmedRag = "";
        if (budgetTokens > 0) {
          let maxRagChars = Math.floor(budgetTokens * 3.5);
          if (envelope.payload.ragContext.length > maxRagChars) {
            trimmedRag = envelope.payload.ragContext.substring(0, maxRagChars);
            console.log(
              `[aiExecutor] Route ${route} [model: ${targetModelName}] Active. Trimmed RAG Context down from ${envelope.payload.ragContext.length} to ${maxRagChars} chars.`,
            );
          } else {
            trimmedRag = envelope.payload.ragContext;
          }
        } else {
          console.warn(
            `[aiExecutor] Route ${route} [model: ${targetModelName}] Active. NO budget remaining for RAG (${baseTokens} base tokens used vs ${maxTokensAllowed} max).`,
          );
        }

        if (trimmedRag) {
          const ragInject = `\n\n[NEURAL MEMORY / RAG LAYER]:\n${trimmedRag}\n\nINSTRUCTION FOR RAG DATA:\nThe Memory Layer above contains a comprehensive set of retrieved knowledge. This is not a search engine where you just find an answer in the top ranking. You are piecing together a puzzle: all the pieces matter. You are creating a vista! Synthesize ALL the provided pieces together to form a complete picture of the user's background, capabilities, and data.`;
          if (!envelope.config) envelope.config = {};
          envelope.config.systemInstruction =
            (envelope.config.systemInstruction || DEFAULT_AI_SYSTEM_PROMPT) +
            ragInject;
        }
      }
    }
    // ---------------------------

    let rawRepoData = [];
    let rawAnswerData = [];
    let lastAttemptedModel = "UNKNOWN";

    try {
      if (agentTools && envelope.type === "RESURRECT_PROJECT") {
        let repoContext = "No repositories found.";
        let vsoContext = "No VSO repositories found.";
        let stackExchangeContext = "No StackExchange context found.";

        try {
          repoContext = await agentTools.scan_github({ count: 100 });
          const parsedContext = JSON.parse(repoContext);
          if (
            parsedContext.candidates &&
            Array.isArray(parsedContext.candidates)
          ) {
            rawRepoData = parsedContext.candidates.map((c) => c.full_name);
          }
        } catch (err) {
          console.warn(`[aiExecutor] GitHub scan warning: ${err.message}`, err);
        }

        try {
          vsoContext = await agentTools.scan_vso();
          const parsedVsoContext = JSON.parse(vsoContext);
          if (
            parsedVsoContext.candidates &&
            Array.isArray(parsedVsoContext.candidates)
          ) {
            const vsoRepoNames = parsedVsoContext.candidates.map(
              (c) => c.full_name,
            );
            rawRepoData = rawRepoData.concat(vsoRepoNames);
          }
        } catch (err) {
          console.warn(`[aiExecutor] VSO scan warning: ${err.message}`, err);
        }

        try {
          if (process.env.STACKEXCHANGE_USER_ID) {
            stackExchangeContext = await agentTools.scan_stackexchange({
              userId: process.env.STACKEXCHANGE_USER_ID,
            });
            const parsedSeContext = JSON.parse(stackExchangeContext);
            if (
              parsedSeContext.top_answers &&
              Array.isArray(parsedSeContext.top_answers)
            ) {
              rawAnswerData = parsedSeContext.top_answers.map((a) => a.link);
            }
          }
        } catch (err) {
          console.warn(
            `[aiExecutor] StackExchange scan warning: ${err.message}`,
            err,
          );
        }

        finalPrompt = buildResurrectionPrompt(
          repoContext,
          vsoContext,
          stackExchangeContext,
          ERAG_INSTRUCTIONS,
          finalPrompt,
        );
      }

      if (route.includes("LOCAL")) {
        Dispatcher.reportOutcome(route, true);

        if (envelope.type === "EMBEDDING") {
          console.warn(
            `[aiExecutor] All routes locked for EMBEDDING. Cannot delegate. Instructing client to wait.`,
          );
          return { status: "WAIT", reason: "ALL_ROUTES_LOCKED_EMBEDDING" };
        }

        let userFriendlyPrompt = finalPrompt;
        if (envelope.type === "TRIAGE") {
          userFriendlyPrompt = `SYSTEM INSTRUCTION:\n${getTriagePrompt(envelope.payload?.metadata || {})}\n\nRAW TEXT TO ANALYZE:\n${finalPrompt}`;
        } else if (envelope.config?.systemInstruction) {
          userFriendlyPrompt = `SYSTEM INSTRUCTION:\n${envelope.config.systemInstruction}\n\nUSER REQUEST:\n${finalPrompt}`;
        } else {
          userFriendlyPrompt = `USER REQUEST:\n${finalPrompt}`;
        }

        // Batching for a LOCAL route 10,000 word limit
        const words = userFriendlyPrompt.split(/\s+/);
        const MAX_WORDS = 8500; // safe buffer for tokens
        let finalPromptPayload = userFriendlyPrompt;

        if (words.length > MAX_WORDS) {
          let chunks = [];
          for (let i = 0; i < words.length; i += MAX_WORDS) {
            chunks.push(words.slice(i, i + MAX_WORDS).join(" "));
          }

          finalPromptPayload = chunks.map((chunk, idx) => {
            if (idx === chunks.length - 1) {
              return `[PART ${idx + 1} OF ${chunks.length}]\n\n${chunk}`;
            } else {
              return `[PART ${idx + 1} OF ${chunks.length}]\n\n${chunk}`;
            }
          });
        }

        return {
          status: "EXHAUSTED_DELEGATE",
          reason: "ALL_ROUTES_LOCKED",
          result: {
            instruction: "DELEGATE_TO_CLIENT",
            type: envelope.type,
            prompt: finalPromptPayload,
          },
        };
      }

      let output = null;

      if (globalThis.geminiKeyIndex === undefined)
        globalThis.geminiKeyIndex = 0;
      if (globalThis.foundryKeyIndex === undefined)
        globalThis.foundryKeyIndex = 0;

      const key1 = process.env.GEMINI_API_KEY
        ? process.env.GEMINI_API_KEY.trim()
        : null;
      const key2 = process.env.GEMINI_API_KEY_2
        ? process.env.GEMINI_API_KEY_2.trim()
        : null;
      const key3 = process.env.GEMINI_API_KEY_3
        ? process.env.GEMINI_API_KEY_3.trim()
        : null;
      const legacyKey = process.env.API_KEY ? process.env.API_KEY.trim() : null;
      const githubToken = process.env.GITHUB_TOKEN
        ? process.env.GITHUB_TOKEN.trim()
        : null;
      const foundryKey = process.env.MICROSOFT_FOUNDRY_KEY
        ? process.env.MICROSOFT_FOUNDRY_KEY.trim()
        : null;

      const isValidKey = (k) =>
        k &&
        k.length >= 10 &&
        !k.includes("MOCK") &&
        !k.includes("REPLACE") &&
        !k.includes("TODO") &&
        !k.includes("MY_GEMINI_API_KEY") &&
        !k.includes("YOUR_") &&
        !k.includes("MICROSOFT_FOUNDRY_KEY");

      const geminiKeyPool = [key1, key2, key3, legacyKey]
        .filter(isValidKey)
        .map((k) => ({ type: "gemini", key: k }));
      const foundryKeyPool = [foundryKey]
        .filter(isValidKey)
        .map((k) => ({ type: "foundry", key: k }));

      // Get current phase from dispatcher or default to PREVIEW
      const currentPhase =
        Dispatcher.getSnapshot().activePhase || MODEL_PHASES.PREVIEW;

      // Deterministic Traversal Hierarchy Execution Loop with Train/Car/Trailer matrix traversal
      let lastError = null;
      let isAzureCoordinate = false;
      let githubModelType = null;
      let iterationKey = null;
      let keyIndex = 0;
      let modelFallbackIndex = 0;
      let success = false;

      // Determine the initial lane and reasoning level from cube or envelope
      const initialReasoningLevel =
        envelope.capabilityVector?.minReasoningLevel ||
        envelope.capabilityVector?.lane ||
        (cube &&
        (cube.id === "DEEP_REASONING" ||
          cube.thinking ||
          (cube.id && cube.id.includes("HIGH")))
          ? "HIGH"
          : cube && cube.id && cube.id.includes("EFFICIENT")
            ? "EFFICIENT"
            : "FAST");

      // Clone the original capability vector so we don't permanently mutate the task if it gets requeued
      const currentCapability = JSON.parse(
        JSON.stringify(
          envelope.capabilityVector || {
            minReasoningLevel: initialReasoningLevel,
            lane: initialReasoningLevel,
          },
        ),
      );
      if (!currentCapability.lane) {
        currentCapability.lane =
          currentCapability.minReasoningLevel || initialReasoningLevel;
      }
      const exhaustedLedger = new Set();

      const traversalList = CoordinateResolver.getOrderedTraversal(
        currentCapability,
        exhaustedLedger,
      );

      for (const coordinate of traversalList) {
        const bucketKey = `${coordinate.trackId}::${coordinate.carFamily}`;

        if (
          exhaustedLedger.has(bucketKey) ||
          isBucketExhausted(coordinate.trackId, coordinate.carFamily)
        ) {
          continue;
        }

        console.log(
          `[Execution Loop] Attempting Lane=${coordinate.lane}, Car=${coordinate.carFamily}, Track=${coordinate.trackId}`,
        );

        const currentTier = cube ? cube.id : "STANDARD";
        iterationKey = coordinate.key;
        const isAzureModel = coordinate.provider === "Foundry";
        isAzureCoordinate = isAzureModel;

        const fallbackTier =
          coordinate.lane === "HIGH" || coordinate.modelClass === "HIGH"
            ? "CLOUD_REASONING_HIGH"
            : "CLOUD_STANDARD_LOW";
        let modelName =
          coordinate.modelName ||
          coordinate.carFamily ||
          getModelName(
            cube ? cube.id : fallbackTier,
            currentPhase,
            modelFallbackIndex,
            coordinate.provider,
          );

        // Dynamic Lorentz Decomposition: Calculate mu_R
        const currentRoute = cube && cube.id ? cube.id : fallbackTier;
        const currentPotential =
          Dispatcher.calculateDynamicPotential(currentRoute);
        const mu_R = Math.max(0, initialPotential - currentPotential);
        const saturation = initialPotential > 0 ? mu_R / initialPotential : 0;

        let quantum = 0;
        if (saturation >= 0.95) {
          quantum = 2; // Critical - force rotation / bypass thought
        } else if (saturation >= 0.75) {
          quantum = 1; // Stressed - engage deep thought
        }

        let requiresDeepThought =
          quantum === 1 ||
          (envelope &&
            envelope.metadata &&
            typeof envelope.metadata.startingDepth === "number");

        if (quantum === 2) {
          console.log(
            `[aiExecutor] Critical Saturation detected (Q=2, S=${(saturation * 100).toFixed(1)}%). Bypassing Deep Thought to trigger hard exhaustion and key rotation...`,
          );
        } else if (quantum === 1) {
          console.log(
            `[aiExecutor] Lorentz Force detected (Q=1, S=${(saturation * 100).toFixed(1)}%, μ_R=${mu_R.toFixed(2)}). Routing to Deep Thought Engine for instruction expansion...`,
          );
          // Bypass standard execution: To be routed to FractalHydrator or mechanical chunker in Phase 4
          // The chunking target size is calculated based on 80% safe capacity for the target model
          console.log(
            `[aiExecutor] Cognitive deficit detected for fallback model. Instant instructional expansion required.`,
          );
        } else if (requiresDeepThought) {
          console.log(
            `[aiExecutor] Explicit startingDepth (${envelope.metadata.startingDepth}) detected in metadata. Routing to Deep Thought Engine for instruction decomposition...`,
          );
        }

        lastAttemptedModel = modelName;

        const actualModelLog =
          envelope.type === "EMBEDDING" ? getEmbeddingModelName() : modelName;
        console.log(
          `[aiExecutor] ACTIVATING MODEL: ${actualModelLog.toUpperCase()} (Lane: ${coordinate.lane}, Car: ${coordinate.carFamily}, Track: ${coordinate.trackId}, Phase: ${currentPhase}, Tier: ${currentTier})`,
        );

        let ai = null;
        if (!isAzureCoordinate) {
          if (!geminiClientCache.has(coordinate.id)) {
            geminiClientCache.set(
              coordinate.id,
              new GoogleGenAI({
                apiKey: iterationKey,
                httpOptions: {
                  headers: {
                    "User-Agent": "aistudio-build",
                  },
                  fetch: async (url, init) => {
                    const response = await fetch(url, init);
                    try {
                      const reqRemaining = response.headers.get(
                        "x-ratelimit-remaining-requests",
                      );
                      const tokRemaining = response.headers.get(
                        "x-ratelimit-remaining-tokens",
                      );
                      if (reqRemaining !== null || tokRemaining !== null) {
                        console.log(
                          `[RateLimit] Remaining Requests=${reqRemaining}, Tokens=${tokRemaining}`,
                        );
                      }
                      if (response.status === 429) {
                        const retryAfterMs =
                          response.headers.get("retry-after-ms");
                        const retryAfter = response.headers.get("retry-after");
                        let delayStr = "";
                        if (retryAfterMs) {
                          delayStr = ` retry in ${(parseInt(retryAfterMs) / 1000).toFixed(2)}s`;
                        } else if (retryAfter) {
                          delayStr = ` retry in ${retryAfter}s`;
                        }
                        const msg = await response.text();
                        const error = new Error(
                          `ERR_QUOTA_EXHAUSTED: 429 Too Many Requests: ${msg}${delayStr}`,
                        );
                        error.status = 429;
                        error.retryAfterMs = retryAfterMs;
                        error.xRatelimitLimitRequests = response.headers.get(
                          "x-ratelimit-limit-requests",
                        );
                        error.xRatelimitRemainingRequests =
                          response.headers.get(
                            "x-ratelimit-remaining-requests",
                          );
                        error.xRatelimitResetRequests = response.headers.get(
                          "x-ratelimit-reset-requests",
                        );
                        error.xRatelimitRemainingTokens = response.headers.get(
                          "x-ratelimit-remaining-tokens",
                        );
                        throw error;
                      }
                      if (response.status === 400 || response.status === 413) {
                        const msg = await response.text();
                        const error = new Error(
                          `ERR_PAYLOAD_SIZE: HTTP ${response.status}: ${msg}`,
                        );
                        error.status = response.status;
                        throw error;
                      }
                    } catch (e) {
                      if (
                        e.status === 429 ||
                        e.status === 400 ||
                        e.status === 413 ||
                        (e.message &&
                          (e.message.startsWith("ERR_QUOTA_EXHAUSTED") ||
                            e.message.startsWith("ERR_PAYLOAD_SIZE")))
                      )
                        throw e;
                    }
                    return response;
                  },
                  timeout: 60000,
                },
              }),
            );
          }
          ai = geminiClientCache.get(coordinate.id);
        }

        const snapshot = Dispatcher.getSnapshot();
        let safeConfig = { ...envelope.config };

        if (
          snapshot.adaptiveDeterminismDirective &&
          typeof snapshot.adaptiveDeterminismDirective[route] === "string"
        ) {
          let determinismInstruction =
            snapshot.adaptiveDeterminismDirective[route];
          if (determinismInstruction) {
            safeConfig.systemInstruction =
              (safeConfig.systemInstruction || "") +
              "\n\n" +
              determinismInstruction;
          }
        }

        const currentCube = decision.cube || { thinking: false };
        if (currentCube.thinking) {
          let paramTranslations = [];
          if (safeConfig.temperature !== undefined) {
            const t = Number(safeConfig.temperature);
            if (t < 0.3)
              paramTranslations.push(
                "Focus strictly on concrete, highly probable outcomes and avoid divergent responses.",
              );
            else if (t > 0.7)
              paramTranslations.push(
                "Maximize creativity and provide diverse, exploratory responses.",
              );
            delete safeConfig.temperature;
          }
          if (safeConfig.topP !== undefined || safeConfig.top_p !== undefined) {
            const tp = Number(safeConfig.topP || safeConfig.top_p);
            if (tp < 0.5)
              paramTranslations.push(
                "Use strict nucleus sampling: restrict choices to the most highly probable tokens.",
              );
            delete safeConfig.topP;
            delete safeConfig.top_p;
          }
          if (safeConfig.topK !== undefined || safeConfig.top_k !== undefined) {
            delete safeConfig.topK;
            delete safeConfig.top_k;
          }
          if (paramTranslations.length > 0) {
            safeConfig.systemInstruction =
              (safeConfig.systemInstruction || "") +
              "\n\nCRITICAL CONSTRAINTS:\n" +
              paramTranslations.join(" ");
          }
        } else {
          // normal stripping just in case
          delete safeConfig.temperature;
          delete safeConfig.topP;
          delete safeConfig.top_p;
          delete safeConfig.topK;
          delete safeConfig.top_k;
        }

        if (!currentCube.thinking && safeConfig.thinkingConfig) {
          console.log(
            `[aiExecutor] Stripping thinkingConfig for non-reasoning cube ${currentCube.id}.`,
          );
          delete safeConfig.thinkingConfig;
        } else if (currentCube.thinking) {
          // ensure thinkingConfig is on for gemini
          safeConfig.thinkingConfig = { thinkingBudget: 4096 };
        }

        const capacityCheck = CapacityEngine.checkCapacity(
          actualModelLog,
          Dispatcher.getQuotas(),
        );
        if (!capacityCheck.available) {
          console.warn(
            `[aiExecutor] 🛑 Model-level safety check failed for ${actualModelLog}: ${capacityCheck.reason}`,
          );
          throw new Error(`ERR_RETRY_${route}`);
        }

        if (envelope.type === "EMBEDDING") {
          try {
            // Determine Task Type for Formatting from EmbeddingBrain.txt
            let embedContent = finalPrompt;
            let taskType =
              envelope.config?.taskType ||
              envelope.payload?.meta?.taskType ||
              envelope.payload?.taskType ||
              "RETRIEVAL_DOCUMENT";
            let outputDimensionality =
              envelope.config?.outputDimensionality ||
              envelope.payload?.outputDimensionality ||
              768; // Optimized for speed & storage. 768 has ~67.99 MTEB score versus 68.16 for 2048, saving substantial memory.

            // Apply EmbeddingBrain.txt strongly recommended prefixes for gemini-embedding-2-preview
            if (typeof finalPrompt === "string") {
              if (taskType === "RETRIEVAL_QUERY") {
                embedContent = `task: search result | query: ${finalPrompt}`;
              } else if (taskType === "RETRIEVAL_DOCUMENT") {
                // Asymmetric retrieval document structure
                const title =
                  envelope.config?.title || envelope.payload?.title || "none";
                embedContent = `title: ${title} | text: ${finalPrompt}`;
              } else if (taskType === "CLUSTERING") {
                embedContent = `task: clustering | query: ${finalPrompt}`;
              } else if (taskType === "CLASSIFICATION") {
                embedContent = `task: classification | query: ${finalPrompt}`;
              } else {
                // Default fallback to document structure
                embedContent = `title: none | text: ${finalPrompt}`;
              }
            }

            // Optional: Support Multimodal aggregation if the payload provides it (e.g., image + text)
            let finalContents = embedContent;
            if (
              envelope.payload &&
              envelope.payload.image &&
              envelope.payload.image.data
            ) {
              finalContents = [
                typeof embedContent === "string"
                  ? embedContent
                  : JSON.stringify(embedContent),
                {
                  inlineData: {
                    data: envelope.payload.image.data,
                    mimeType: envelope.payload.image.mimeType || "image/png",
                  },
                },
              ];
            }

            const result = await ai.models.embedContent({
              model: getEmbeddingModelName(),
              contents: finalContents,
              config: {
                outputDimensionality: outputDimensionality,
              },
            });
            output = result.embeddings[0].values;
            const accounts = extractMatrixKeys(process.env);
            advanceKeyIndex(accounts.length);
            success = true;
            break; // Success
          } catch (e) {
            lastError = e;
            const bucketKey = `${coordinate.trackId}::${coordinate.carFamily}`;
            exhaustedLedger.add(bucketKey);
            const isRateLimit =
              e?.status === 429 ||
              e?.message?.includes("429") ||
              e?.message?.includes("quota") ||
              e?.message?.includes("Quota exceeded");
            if (isRateLimit) {
              markBucketExhausted(coordinate.trackId, coordinate.carFamily, 60000);
            } else {
              markBucketHardExhausted(coordinate.trackId, coordinate.carFamily);
            }
            if (coordinate.id) {
              if (isRateLimit) matrixTracker.markTransientExhaustion(coordinate.id);
              else matrixTracker.markHardExhaustion(coordinate.id);
            }
            console.warn(
              `[Execution Loop] Failed on ${bucketKey} (${e.message}). Advancing to next coordinate.`,
            );
            continue; // Matrix traversal
          }
        } else if (requiresDeepThought && envelope.type !== "TRIAGE") {
          try {
            const { DeepThoughtEngine } =
              await import("./deepThoughtEngine.js");
            const { TrajectoryEvaluator } = await import("./workerService.js");

            const engine = new DeepThoughtEngine({ maxDepth: 1 });

            const stepDown = getCognitiveStepDown(envelope);

            const runLocalPrompt = async (
              sysPrompt,
              usrPrompt,
              options = {},
            ) => {
              const { backendDistributor } =
                await import("./backendDistributor.js");

              const isBypass = options.bypassStepDown === true;
              const capabilityVector = isBypass
                ? envelope?.capabilityVector || {}
                : options.capabilityVector || stepDown.capabilityVector;
              const reasoningRequirement = isBypass
                ? envelope?.reasoningRequirement || "DEEP"
                : options.reasoningRequirement || stepDown.reasoningRequirement;

              const env = {
                id: `deep_thought_subtask_${Date.now()}_${Math.random().toString(36).substring(7)}`,
                type: "QUICK_ANALYSIS",
                capabilityVector,
                reasoningRequirement,
                payload: { highFidelity: usrPrompt },
                config: {
                  systemInstruction: sysPrompt,
                  responseMimeType: "application/json",
                },
              };

              const childQueue = backendDistributor.createChildQueue();
              childQueue.start();
              let res;
              try {
                res = await childQueue.enqueue(env, agentTools);
              } finally {
                childQueue.stop();
              }

              if (res.status === "SUCCESS" && res.result) {
                return res.result.text || res.result;
              }

              throw new Error(
                `Subtask failed in Distributor: ${res.reason || "Unknown error"}`,
              );
            };

            let lastDecompositionPlan = { global_formatting_constraints: "" };

            const evaluateDocument = async (proposedDocument) => {
              const partialState = {
                subject: "Fractal Hydration Output",
                proposedBody: proposedDocument,
                parentContext:
                  "Evaluating synthesized output fidelity against raw source.",
                contextRule: "finalizer",
                formattingConstraints:
                  lastDecompositionPlan.global_formatting_constraints || "",
              };

              let evalBody = partialState.proposedBody;
              if (typeof evalBody === "object" && evalBody !== null) {
                // Extract the actual content, ignoring the reasoning artifacts
                evalBody =
                  evalBody.synthesized_output ||
                  evalBody.text ||
                  JSON.stringify(evalBody);
              }
              // Guarantee string to prevent downstream .substring() crashes
              evalBody =
                typeof evalBody === "string"
                  ? evalBody
                  : JSON.stringify(evalBody || "");

              const bpEvalState = { ...partialState, proposedBody: evalBody };
              const evaluation =
                await TrajectoryEvaluator.evaluate(bpEvalState);
              if (!evaluation.approved) {
                const reasonStr = evaluation.reason || "";
                if (
                  reasonStr.includes("Cannot read properties") ||
                  reasonStr.includes("TypeError")
                ) {
                  console.error(
                    "[aiExecutor] 🛑 CRITICAL: Trajectory Evaluator crashed.",
                    evaluation.reason,
                  );
                  return "POOR"; // Force a retry, do not default to FAIR
                }
                if (
                  reasonStr.includes("UNDER_REACH") ||
                  evaluation.failureType === "UNDER_REACH"
                )
                  return "POOR";
                if (evaluation.failureType === "OVER_REACH") return "FAIR";
                if (evaluation.status === "HUMAN_INTERVENTION_REQUIRED")
                  return "HUMAN_INTERVENTION_REQUIRED";
                return "POOR";
              }
              return "FAIR";
            };

            const decomposeTask = async (
              instruction,
              numSubtasks,
              contextData,
            ) => {
              const decomposerSystem =
                "You are a Deep Reasoner Task Decomposer. You output valid JSON with keys: reasoning_steps, assumptions, global_formatting_constraints, sub_instructions.";
              const artifactContent = extractDocumentSkeleton(
                typeof contextData === "string"
                  ? contextData
                  : JSON.stringify(contextData || ""),
              );
              const decomposerUser = `Original Task: ${instruction}\nCapability: {"min_reasoning":"${stepDown.capabilityVector.minReasoningLevel}","format":"JSON"}\n\nArtifact:\n${artifactContent}\n\nInstructions:\n- Identify distinct focus areas for the subtasks.\n- 🔍 CRITICAL: Scan the Original Task and Artifact for any embedded formatting rules, finalizer instructions, or output constraints (e.g., "AUTHORITATIVE REJECTION ADDENDUMS", "Output as HTML", "Strip markdown", "Format as a table"). Extract these verbatim into the 'global_formatting_constraints' string.\n- Output ONLY valid JSON.\n\nJSON Schema:\n{\n  "reasoning_steps": ["1...", "2..."],\n  "assumptions": ["..."],\n  "global_formatting_constraints": "...",\n  "sub_instructions": ["Focus on X...", "Focus on Y..."]\n}`;
              const resJson = await runLocalPrompt(
                decomposerSystem,
                decomposerUser,
              );
              const parsedStr = extractJson(resJson);
              let parsed = JSON.parse(parsedStr);
              parsed = Array.isArray(parsed) ? parsed[0] || {} : parsed || {};
              lastDecompositionPlan = parsed;
              return parsed.sub_instructions || [];
            };

            const executeSubtask = async (
              contextData,
              subInstruction,
              index,
              total,
            ) => {
              const sys =
                "You are a Deep Reasoner Subtask Executor. You output valid JSON with keys: reasoning_steps, alternatives_considered, execution_result.";
              const skeletonDoc = extractDocumentSkeleton(
                typeof contextData === "string"
                  ? contextData
                  : JSON.stringify(contextData),
              );
              const usr = `Original Task: ${subInstruction}\nCapability: {"min_reasoning":"${stepDown.capabilityVector.minReasoningLevel}","format":"JSON"}\n\nDocument Topology Map:\n${skeletonDoc}\n\nInstructions:\n- Produce 2-3 numbered reasoning steps detailing how you will execute this specific sub-instruction against the artifact.\n- Produce exactly 2 alternative hypotheses/approaches, and pick the best one with justification.\n- Output the execution result.\n- Output ONLY valid JSON.\n\nJSON Schema:\n{\n  "reasoning_steps": ["1...", "2..."],\n  "alternatives_considered": ["Approach A...", "Approach B..."],\n  "execution_result": "<OUTPUT_DATA>"\n}`;
              const resJson = await runLocalPrompt(sys, usr);
              const parsedStr = extractJson(resJson);
              let parsed = JSON.parse(parsedStr);
              parsed = Array.isArray(parsed) ? parsed[0] || {} : parsed || {};
              return parsed.execution_result;
            };

            const synthesizeResults = async (
              contextData,
              instruction,
              subtaskResults,
            ) => {
              const sys =
                "You are a Deep Reasoner Task Synthesizer. You output valid JSON with keys: reasoning_steps, synthesized_output.";
              const formattingRules =
                lastDecompositionPlan.global_formatting_constraints ||
                "None specified. Unify the text naturally.";
              const usr = `Original Task: ${instruction}\nEmbedded Formatting/Finalizer Rules: ${formattingRules}\n\nSubtask Results:\n${JSON.stringify(subtaskResults, null, 2)}\n\nInstructions:\n- Synthesize all subtask results into a single output.\n- 🛑 STRICT COMPLIANCE: You MUST apply the 'Embedded Formatting/Finalizer Rules' to your final 'synthesized_output'. This overrides all other formatting.\n- Output ONLY valid JSON.\n\nJSON Schema:\n{\n  "reasoning_steps": ["1...", "2..."],\n  "synthesized_output": "<FINAL_OUTPUT>"\n}`;
              // Explicitly pass bypassStepDown: true so synthesis retains the parent's full capability & reasoning requirements
              const resJson = await runLocalPrompt(sys, usr, {
                bypassStepDown: true,
              });
              const parsedStr = extractJson(resJson);
              let parsed = JSON.parse(parsedStr);
              parsed = Array.isArray(parsed) ? parsed[0] || {} : parsed || {};
              return parsed.synthesized_output;
            };

            const dtContext =
              typeof finalPrompt === "string"
                ? finalPrompt
                : JSON.stringify(finalPrompt);
            const dtInstruction =
              safeConfig.systemInstruction ||
              "Process the document and address the primary user intent.";

            const startingDepth =
              envelope &&
              envelope.metadata &&
              typeof envelope.metadata.startingDepth === "number"
                ? envelope.metadata.startingDepth
                : 0;

            console.log(
              `[aiExecutor] Initiating internal DeepThoughtEngine.execute() using LLM coordinate ${coordinate.id} (Starting Depth: ${startingDepth})`,
            );
            const finalSynthesizedText = await engine.execute(
              dtContext,
              dtInstruction,
              evaluateDocument,
              decomposeTask,
              executeSubtask,
              synthesizeResults,
              startingDepth,
            );

            let cleanOutputText =
              typeof finalSynthesizedText === "string"
                ? finalSynthesizedText
                : finalSynthesizedText &&
                    finalSynthesizedText.synthesized_output
                  ? finalSynthesizedText.synthesized_output
                  : JSON.stringify(finalSynthesizedText);

            // If cleanOutputText is a stringified JSON containing synthesized_output, unwrap it
            if (
              typeof cleanOutputText === "string" &&
              cleanOutputText.trim().startsWith("{")
            ) {
              try {
                const parsedClean = JSON.parse(cleanOutputText);
                if (parsedClean.synthesized_output) {
                  cleanOutputText = parsedClean.synthesized_output;
                }
              } catch (_) {}
            }

            output = { text: cleanOutputText };
            if (typeof output === "object" && output.synthesized_output) {
              output = { text: output.synthesized_output };
            }
            console.log(
              `[aiExecutor] DeepThoughtEngine execution completed successfully.`,
            );
            const accounts = extractMatrixKeys(process.env);
            advanceKeyIndex(accounts.length);
            success = true;
            break; // Break out of iteration loop on success
          } catch (e) {
            lastError = e;
            const bucketKey = `${coordinate.trackId}::${coordinate.carFamily}`;
            exhaustedLedger.add(bucketKey);
            const isRateLimit =
              e?.status === 429 ||
              e?.message?.includes("429") ||
              e?.message?.includes("quota") ||
              e?.message?.includes("Quota exceeded");
            if (isRateLimit) {
              markBucketExhausted(coordinate.trackId, coordinate.carFamily, 60000);
            } else {
              markBucketHardExhausted(coordinate.trackId, coordinate.carFamily);
            }
            if (coordinate.id) {
              if (isRateLimit) matrixTracker.markTransientExhaustion(coordinate.id);
              else matrixTracker.markHardExhaustion(coordinate.id);
            }
            console.warn(
              `[Execution Loop] Failed on ${bucketKey} (${e.message}). Advancing to next coordinate.`,
            );
            if (e.message && e.message.includes("ERR_RETRY_")) throw e;
            continue; // Matrix traversal
          }
        } else if (isAzureCoordinate) {
          if (globalThis.isRouteCActive) {
            console.warn(
              `[aiExecutor] Route C is already processing an active request. Skipping Azure API execution for this iteration to avoid concurrent quota limits.`,
            );
            lastError = new Error("CONCURRENCY_LIMIT");
            if (typeof coordinate !== "undefined" && coordinate) {
              const bucketKey = `${coordinate.trackId}::${coordinate.carFamily}`;
              exhaustedLedger.add(bucketKey);
            }
            stall_counter++;
            await new Promise((r) => setTimeout(r, 500));
            continue;
          }

          let actualModelName = modelName;
          try {
            globalThis.isRouteCActive = true;
            console.log(
              `[aiExecutor] Activating Azure Foundry Models API (Direct REST Integration)`,
            );

            if (isAzureModel && !iterationKey) {
              throw new Error(
                "Configuration Error: MICROSOFT_FOUNDRY_KEY missing on server.",
              );
            } else if (!isAzureModel && !iterationKey) {
              throw new Error(
                "Configuration Error: GITHUB_TOKEN missing on server.",
              );
            }

            let combinedPrompt = finalPrompt;
            if (envelope.type === "TRIAGE") {
              combinedPrompt = `${getTriagePrompt(envelope.payload?.metadata || {})}

RAW TEXT TO ANALYZE:
${finalPrompt}`;
            }

            let gptMessages = [];
            const sysContent =
              safeConfig?.systemInstruction || DEFAULT_AI_SYSTEM_PROMPT;
            gptMessages.push({ role: "system", content: sysContent });

            if (envelope.payload && Array.isArray(envelope.payload.contents)) {
              for (const msg of envelope.payload.contents) {
                const role = msg.role === "model" ? "assistant" : "user";
                let contentArray = [];
                let hasImages = false;

                if (msg.parts && Array.isArray(msg.parts)) {
                  for (const p of msg.parts) {
                    if (p.text) {
                      contentArray.push({ type: "text", text: p.text });
                    } else if (p.inlineData) {
                      hasImages = true;
                      contentArray.push({
                        type: "image_url",
                        image_url: {
                          url: `data:${p.inlineData.mimeType};base64,${p.inlineData.data}`,
                        },
                      });
                    }
                  }
                } else if (msg.text) {
                  contentArray.push({ type: "text", text: msg.text });
                }

                if (contentArray.length > 0) {
                  if (hasImages) {
                    gptMessages.push({ role, content: contentArray });
                  } else {
                    const textOnly = contentArray.map((c) => c.text).join("");
                    gptMessages.push({ role, content: textOnly });
                  }
                }
              }
            } else {
              gptMessages.push({ role: "user", content: combinedPrompt });
            }

            console.log(
              `[aiExecutor] Sending prompt to Foundry Models REST API...`,
            );

            const isGpt5Reasoning =
              currentCube.thinking && supportsThinkingLevel(actualModelName);
            const isClaude = actualModelName.startsWith("claude-");

            const requestBody = {
              model: actualModelName,
              messages: gptMessages,
              response_format: (() => {
                const rf =
                  safeConfig?.response_format ||
                  (safeConfig?.responseSchema
                    ? {
                        type: "json_schema",
                        json_schema: {
                          name: "response_schema",
                          strict: true,
                          schema: convertSchemaForOpenAI(
                            safeConfig.responseSchema,
                          ),
                        },
                      }
                    : safeConfig?.responseMimeType === "application/json" &&
                        envelope.type !== "TRIAGE"
                      ? { type: "json_object" }
                      : undefined);
                return rf;
              })(),
            };
            if (isGpt5Reasoning) {
              requestBody.reasoning_effort =
                currentCube.reasoningEffort || "medium";
              requestBody.max_completion_tokens =
                safeConfig?.maxOutputTokens ?? 4096;
              // 22. Parameter sanitization
              delete requestBody.temperature;
              delete requestBody.top_p;
              delete requestBody.presence_penalty;
              delete requestBody.frequency_penalty;
              delete requestBody.logprobs;
              delete requestBody.top_logprobs;
              delete requestBody.logit_bias;
              delete requestBody.max_tokens;
            } else {
              // Standard GPT/Grok
              // Parameter sanitization: ensure no legacy parameters are sent
              delete requestBody.temperature;
              requestBody.max_tokens = safeConfig?.maxOutputTokens ?? 4096;
            }

            let endpointUrl =
              "https://grldsndrs-5335-resource.services.ai.azure.com/openai/v1/chat/completions";
            const headers = {
              "Content-Type": "application/json",
              Authorization: `Bearer ${iterationKey}`,
            };

            let routingMap = {};
            try {
              if (fs.existsSync("model-routing-map.json")) {
                routingMap = JSON.parse(
                  fs.readFileSync("model-routing-map.json", "utf8"),
                );
              }
            } catch (e) {
              console.warn(
                "[aiExecutor] Could not read model-routing-map.json",
                e,
              );
            }

            if (routingMap[actualModelName]) {
              endpointUrl = routingMap[actualModelName].endpoint;
              headers["api-key"] = iterationKey;
              if (routingMap[actualModelName].format === "Anthropic") {
                headers["anthropic-version"] = "2023-06-01";
              }
            } else if (isAzureModel) {
              headers["api-key"] = iterationKey;
              if (isClaude) {
                endpointUrl =
                  "https://grldsndrs-5335-resource.services.ai.azure.com/anthropic/v1/messages";
                headers["anthropic-version"] = "2023-06-01";
              } else {
                endpointUrl =
                  "https://grldsndrs-5335-resource.services.ai.azure.com/openai/v1/chat/completions";
              }
            }

            console.log(
              `[aiExecutor] Dispatching to [Provider: ${isAzureModel ? "AzureFoundry" : "OpenAI"}, Model: ${actualModelName}]`,
            );
            if (isAzureModel) {
              console.log(
                `[aiExecutor] Foundry Request Details: Endpoint=${endpointUrl}, SystemPromptLength=${sysContent.length}, MessageCount=${gptMessages.length}, isReasoning=${isGpt5Reasoning}`,
              );
              if (gptMessages.length > 0) {
                const lastMsg = gptMessages[gptMessages.length - 1];
                const textContent = Array.isArray(lastMsg.content)
                  ? lastMsg.content.map((c) => c.text || "").join(" ")
                  : lastMsg.content;
                console.log(
                  `[aiExecutor] Foundry Last Message Snippet: ${textContent.substring(0, 100)}...`,
                );
              }
            }
            const response = await fetch(endpointUrl, {
              signal: AbortSignal.timeout(60000),
              method: "POST",
              headers: headers,
              body: JSON.stringify(requestBody),
            });

            if (!response.ok) {
              const errorText = await response.text();
              console.error(
                `[aiExecutor] Foundry API Error: HTTP ${response.status} - ${errorText}`,
              );
              if (response.status === 404) {
                console.warn(
                  `[aiExecutor] 🌐 Model not found (404) on ${actualModelName}. Triggering background inventory sync.`,
                );
                triggerInventorySync();
                if (typeof coordinate !== "undefined" && coordinate) {
                  const bucketKey = `${coordinate.trackId}::${coordinate.carFamily}`;
                  exhaustedLedger.add(bucketKey);
                }
                stall_counter++;
                continue;
              }
              if (response.status === 429) {
                console.warn(
                  `[aiExecutor] 🌐 Rate limit hit (429) on ${actualModelName}.`,
                );
                throw new Error(
                  `Foundry Error 429: Rate limit hit on ${actualModelName}`,
                );
              }
              if (
                response.status === 413 ||
                (response.status === 400 &&
                  errorText.includes("tokens_limit_reached"))
              ) {
                console.warn(
                  `[aiExecutor] Token limit exceeded dynamically on ${actualModelName}. Triggering Failover...`,
                );
                if (typeof coordinate !== "undefined" && coordinate) {
                  const bucketKey = `${coordinate.trackId}::${coordinate.carFamily}`;
                  exhaustedLedger.add(bucketKey);
                }
                stall_counter++;
                continue;
              }
              if (response.status === 401) {
                throw new Error(
                  `Azure Foundry API Error: 401 Unauthorized. Your MICROSOFT_FOUNDRY_KEY has likely expired. Details: ${errorText}`,
                );
              }
              throw new Error(`API Error: ${response.status} - ${errorText}`);
            }
            const data = await response.json();

            if (data.usage) {
              Dispatcher.recordTokenUsage(
                route,
                {
                  promptTokenCount: data.usage.prompt_tokens,
                  candidatesTokenCount: data.usage.completion_tokens,
                  totalTokenCount: data.usage.total_tokens,
                },
                envelope.estimatedTokens || 0,
                lastAttemptedModel,
              );
            }

            let fullText = "";
            if (data.choices && data.choices[0] && data.choices[0].message) {
              if (data.choices[0].finish_reason === "length" && data.usage) {
                const tpmLimit =
                  Dispatcher.getQuotas().constraints[route]?.tpm || 128000;
                const promptTokens = data.usage.prompt_tokens;
                const actualTokensLeft = Math.max(0, tpmLimit - promptTokens);
                const currentTarget = safeConfig?.maxOutputTokens ?? 4096;

                if (
                  safeConfig?.maxOutputTokens === actualTokensLeft ||
                  actualTokensLeft <= currentTarget
                ) {
                  console.warn(
                    `[aiExecutor] 🛑 Quota Manager: Token count is still over the updated limit. Batch processing required.`,
                  );
                  throw new Error(
                    `ERR_QUOTA_RECALC_${route}_${actualTokensLeft}`,
                  );
                } else {
                  console.warn(
                    `[aiExecutor] ⚠️ Quota Manager: Output truncated at ${currentTarget} tokens. Actual available: ${actualTokensLeft} out of ${tpmLimit}. Requeuing transaction...`,
                  );
                  throw new Error(
                    `ERR_QUOTA_RECALC_${route}_${actualTokensLeft}`,
                  );
                }
              }
              fullText = data.choices[0].message.content;
            } else {
              throw new Error(
                `Unexpected response format: ${JSON.stringify(data).substring(0, 200)}`,
              );
            }

            // Extraction is no longer needed since APIs natively return JSON
            // if (envelope.type === 'TRIAGE') {
            //     fullText = extractJson(fullText);
            // }

            output = { text: fullText };
            const accounts = extractMatrixKeys(process.env);
            advanceKeyIndex(accounts.length);
            success = true;
            break; // Success
          } catch (e) {
            stall_counter++;
            lastError = e;
            if (typeof coordinate !== "undefined" && coordinate) {
              const errStr = (e.message || "").toLowerCase();
              if (errStr.includes("limit: 0"))
                markModelExhausted(actualModelName);
              if (
                e.status === 429 ||
                errStr.includes("429") ||
                errStr.includes("too many requests") ||
                errStr.includes("resource_exhausted") ||
                errStr.includes("quota")
              ) {
                const bucketKey = `${coordinate.trackId}::${coordinate.carFamily}`;
                console.warn(
                  `[Matrix] 429 Quota Exhausted for Route C bucket: ${bucketKey}. Pivoting Track or Car.`,
                );
                exhaustedLedger.add(bucketKey);
                if (coordinate.trackId && coordinate.carFamily)
                  markBucketExhausted(
                    coordinate.trackId,
                    coordinate.carFamily,
                    60000,
                  );
                if (coordinate.id)
                  matrixTracker.markTransientExhaustion(coordinate.id);
              } else if (
                e.status === 400 ||
                e.status === 404 ||
                errStr.includes("400") ||
                errStr.includes("404")
              ) {
                const bucketKey = `${coordinate.trackId}::${coordinate.carFamily}`;
                console.warn(
                  `[Matrix] 400/404 Hard Error on Route C bucket: ${bucketKey}. Marking bucket hard exhausted.`,
                );
                exhaustedLedger.add(bucketKey);
                if (coordinate.trackId && coordinate.carFamily)
                  markBucketHardExhausted(
                    coordinate.trackId,
                    coordinate.carFamily,
                  );
                if (coordinate.id)
                  matrixTracker.markHardExhaustion(coordinate.id);
                if (
                  e.status === 400 ||
                  e.status === 413 ||
                  errStr.includes("payload too large") ||
                  errStr.includes("context") ||
                  errStr.includes("err_payload_size")
                ) {
                  stepDownTrailer(currentCapability);
                }
              } else if (
                e.status === 413 ||
                errStr.includes("payload too large") ||
                errStr.includes("context") ||
                errStr.includes("err_payload_size")
              ) {
                console.warn(
                  `[Matrix] Context Exceeded on Route C. Stepping down Trailer alias.`,
                );
                stepDownTrailer(currentCapability);
              } else if (e.status === 403 || errStr.includes("403")) {
                const bucketKey = `${coordinate.trackId}::${coordinate.carFamily}`;
                exhaustedLedger.add(bucketKey);
                if (coordinate.trackId && coordinate.carFamily)
                  markBucketHardExhausted(
                    coordinate.trackId,
                    coordinate.carFamily,
                  );
                if (coordinate.id)
                  matrixTracker.markHardExhaustion(coordinate.id);
              }
            }

            console.warn(
              `[aiExecutor] Route ${route} [model: ${actualModelName}] execution failed (Stall: ${stall_counter}/${MAX_STALLS}): ${e.message}`,
              e,
            );
            if (e.message && e.message.includes("ERR_RETRY_")) throw e;
          } finally {
            globalThis.isRouteCActive = false;
          }
          if (lastError) continue;
        } else {
          if (envelope.type === "TRIAGE") {
            const triagePrompt = getTriagePrompt(
              envelope.payload?.metadata || {},
            );
            safeConfig.systemInstruction = safeConfig.systemInstruction
              ? triagePrompt + safeConfig.systemInstruction
              : triagePrompt;
            safeConfig.responseMimeType = "application/json";
            safeConfig.responseSchema = {
              type: "OBJECT",
              properties: {
                results: {
                  type: "ARRAY",
                  items: {
                    type: "OBJECT",
                    properties: {
                      id: { type: "STRING" },
                      type: { type: "STRING" },
                      label: { type: "STRING" },
                      aliases: { type: "ARRAY", items: { type: "STRING" } },
                      description: { type: "STRING" },
                      usageContext: { type: "STRING" },
                      tags: { type: "ARRAY", items: { type: "STRING" } },
                      attributes: { type: "OBJECT" },
                      evidenceSnippet: { type: "STRING" },
                      persona: { type: "OBJECT" },
                    },
                    required: ["id", "type", "label", "description"],
                    additionalProperties: true,
                  },
                },
              },
              required: ["results"],
              additionalProperties: false,
            };
          }

          // Support full contents (history) or single prompt
          let contents = envelope.payload.contents || [
            { role: "user", parts: [{ text: finalPrompt }] },
          ];

          // SLIDING WINDOW PRUNING: Prevent token accumulation from long multi-turn conversations
          // Placed BEFORE normalization so the normalizer can correctly coalesce, alternate,
          // and trim trailing model turns on the remaining slice.
          const MAX_TURNS = 8;
          if (contents.length > MAX_TURNS) {
            contents = contents.slice(contents.length - MAX_TURNS);
          }

          // Normalize contents to ensure alternating roles and no trailing model turns
          let normalizedContents = [];
          for (const msg of contents) {
            let role = msg.role === "model" ? "model" : "user";
            let parts = msg.parts || (msg.text ? [{ text: msg.text }] : []);

            if (normalizedContents.length === 0) {
              if (role === "model") {
                // First role must be user
                normalizedContents.push({
                  role: "user",
                  parts: [{ text: "..." }],
                });
              }
              normalizedContents.push({ role, parts });
            } else {
              let lastMsg = normalizedContents[normalizedContents.length - 1];
              if (lastMsg.role === role) {
                // Coalesce adjacent identical roles
                lastMsg.parts = lastMsg.parts.concat(parts);
              } else {
                normalizedContents.push({ role, parts });
              }
            }
          }

          while (
            normalizedContents.length > 0 &&
            normalizedContents[normalizedContents.length - 1].role === "model"
          ) {
            normalizedContents.pop();
          }

          if (normalizedContents.length === 0) {
            normalizedContents.push({ role: "user", parts: [{ text: "..." }] });
          }

          contents = normalizedContents;

          // Support direct image input for Vision tasks
          if (
            envelope.payload.image &&
            envelope.payload.image.data &&
            envelope.payload.image.mimeType
          ) {
            contents[0].parts.push({
              inlineData: {
                data: envelope.payload.image.data,
                mimeType: envelope.payload.image.mimeType,
              },
            });
          }

          if (
            envelope.payload.attachments &&
            envelope.payload.attachments.length > 0
          ) {
            for (const att of envelope.payload.attachments) {
              if (
                (att.mimeType && att.mimeType.includes("csv")) ||
                (att.name && att.name.toLowerCase().endsWith(".csv"))
              ) {
                const tempFile = path.join(
                  os.tmpdir(),
                  `temp-${Date.now()}-${Math.random().toString(36).substring(7)}.csv`,
                );
                fs.writeFileSync(tempFile, Buffer.from(att.data, "base64"));

                const stream = fs.createReadStream(tempFile);
                const parsePromise = new Promise((resolve, reject) => {
                  let headers = [];
                  let rowCount = 0;
                  let sampleRows = [];
                  const csvStream = Papa.parse(Papa.NODE_STREAM_INPUT, {
                    header: true,
                    step: function (results) {
                      if (
                        rowCount === 0 &&
                        results.meta &&
                        results.meta.fields
                      ) {
                        headers = results.meta.fields;
                      }
                      rowCount++;
                      if (rowCount <= 50) sampleRows.push(results.data);
                    },
                    error: reject,
                  });

                  stream
                    .pipe(csvStream)
                    .on("end", () => {
                      resolve({ headers, rowCount, sampleRows });
                    })
                    .on("error", reject);
                });
                const stats = await parsePromise;
                fs.unlinkSync(tempFile);
                contents[0].parts.push({
                  text: `[CSV Attachment: ${att.name || "data.csv"}]\nRows: ${stats.rowCount}\nHeaders: ${stats.headers.join(",")}\nSample:\n${JSON.stringify(stats.sampleRows, null, 2)}`,
                });
              } else {
                if (ai && ai.files) {
                  const tempFile = path.join(
                    os.tmpdir(),
                    `temp-${Date.now()}-${Math.random().toString(36).substring(7)}.file`,
                  );
                  fs.writeFileSync(tempFile, Buffer.from(att.data, "base64"));
                  try {
                    const uploadResult = await ai.files.upload({
                      file: tempFile,
                      config: {
                        mimeType: att.mimeType || "text/plain",
                        displayName: att.name || "attachment",
                      },
                    });
                    contents[0].parts.push({
                      fileData: {
                        fileUri: uploadResult.uri,
                        mimeType:
                          uploadResult.mimeType || att.mimeType || "text/plain",
                      },
                    });
                  } catch (e) {
                    console.error(
                      `[aiExecutor] File API upload failed: ${e.message}`,
                    );
                    throw e;
                  } finally {
                    fs.unlinkSync(tempFile);
                  }
                } else {
                  contents[0].parts.push({
                    inlineData: {
                      data: att.data,
                      mimeType: att.mimeType || "text/plain",
                    },
                  });
                }
              }
            }
          }

          try {
            const timeoutMs = snapshot.adaptiveTimeouts?.[route] || 1600000;
            let timeoutHandle;
            const timeoutPromise = new Promise((_, reject) => {
              timeoutHandle = setTimeout(
                () =>
                  reject(
                    new Error(
                      `ConnectTimeoutError: Google Gemini API hung for >${timeoutMs / 1000}s on a large payload.`,
                    ),
                  ),
                timeoutMs,
              );
            });

            const isDeepResearch = modelName.includes("deep-research");
            const isAntigravity = modelName.includes("antigravity");

            let callPromise;
            let interactionsInput = [];
            let callPayload;
            if (isDeepResearch || isAntigravity) {
              // Advanced agentic workflows utilize client.interactions.create (agent parameter)
              for (const c of contents) {
                let isModel = c.role === "model";
                let contentParts = [];
                let processParts =
                  c.parts || (c.text ? [{ text: c.text }] : []);
                for (const p of processParts) {
                  if (p.thought) {
                    if (contentParts.length > 0) {
                      interactionsInput.push({
                        type: isModel ? "model_output" : "user_input",
                        content: contentParts,
                      });
                      contentParts = [];
                    }
                    interactionsInput.push(p.thought);
                  } else if (p.functionCall) {
                    if (contentParts.length > 0) {
                      interactionsInput.push({
                        type: isModel ? "model_output" : "user_input",
                        content: contentParts,
                      });
                      contentParts = [];
                    }
                    const callId =
                      p.functionCall.id ||
                      p.functionCall.call_id ||
                      (p.functionCall.name
                        ? `call_${p.functionCall.name}_${Date.now()}`
                        : `call_${Date.now()}`);
                    interactionsInput.push({
                      type: "function_call",
                      id: callId,
                      name: p.functionCall.name,
                      arguments:
                        p.functionCall.args || p.functionCall.arguments || {},
                    });
                  } else if (p.functionResponse) {
                    if (contentParts.length > 0) {
                      interactionsInput.push({
                        type: isModel ? "model_output" : "user_input",
                        content: contentParts,
                      });
                      contentParts = [];
                    }
                    let functionResultObj =
                      p.functionResponse.response ||
                      p.functionResponse.result ||
                      {};
                    let resultStr =
                      typeof functionResultObj === "string"
                        ? functionResultObj
                        : JSON.stringify(functionResultObj);
                    const resId =
                      p.functionResponse.id ||
                      p.functionResponse.call_id ||
                      (p.functionResponse.name
                        ? `call_${p.functionResponse.name}`
                        : `call_${Date.now()}`);
                    interactionsInput.push({
                      type: "function_result",
                      call_id: resId,
                      name: p.functionResponse.name,
                      result: [{ type: "text", text: resultStr }],
                    });
                  } else if (p.inlineData) {
                    let isImage =
                      p.inlineData.mimeType &&
                      p.inlineData.mimeType.startsWith("image/");
                    contentParts.push({
                      type: isImage ? "image" : "document",
                      data: p.inlineData.data,
                      mime_type: p.inlineData.mimeType,
                    });
                  } else if (p.text) {
                    contentParts.push({ type: "text", text: p.text });
                  } else {
                    contentParts.push({
                      type: "text",
                      text: JSON.stringify(p),
                    });
                  }
                }
                if (contentParts.length > 0) {
                  interactionsInput.push({
                    type: isModel ? "model_output" : "user_input",
                    content: contentParts,
                  });
                }
              }

              const threadId =
                envelope.metadata?.threadId ||
                envelope.metadata?.conversationId ||
                envelope.targetAgent ||
                envelope.config?.agent ||
                envelope.payload?.agent ||
                envelope.id ||
                "unknown";

              if (envelope.metadata?.previous_interaction_id) {
                const lastModelIdx = interactionsInput
                  .map((i) => i.type)
                  .lastIndexOf("model_output");
                if (lastModelIdx !== -1) {
                  interactionsInput = interactionsInput.slice(lastModelIdx + 1);
                }
              }

              callPayload = {
                agent: modelName,
                input: interactionsInput,
                environment: "remote",
                background: true,
                store: false,
              };

              if (envelope.metadata?.previous_interaction_id) {
                callPayload.previous_interaction_id =
                  envelope.metadata.previous_interaction_id;
              }
              if (envelope.metadata?.stateful) {
                delete callPayload.store;
              }

              if (
                safeConfig.maxOutputTokens !== undefined ||
                safeConfig.temperature !== undefined
              ) {
                callPayload.generation_config =
                  callPayload.generation_config || {};
                if (safeConfig.maxOutputTokens !== undefined) {
                  callPayload.generation_config.max_output_tokens =
                    safeConfig.maxOutputTokens;
                }
                if (safeConfig.temperature !== undefined) {
                  callPayload.generation_config.temperature =
                    safeConfig.temperature;
                }
              }

              if (safeConfig.systemInstruction) {
                if (
                  modelName.includes("deep-research") ||
                  modelName.includes("antigravity") ||
                  modelName.includes("veo")
                ) {
                  if (
                    interactionsInput &&
                    interactionsInput.length > 0 &&
                    interactionsInput[0].content
                  ) {
                    interactionsInput[0].content.unshift({
                      type: "text",
                      text: `[System Instruction: ${safeConfig.systemInstruction}]\n\n`,
                    });
                  }
                } else {
                  callPayload.system_instruction = safeConfig.systemInstruction;
                }
              }
              if (safeConfig.tools) {
                callPayload.tools = normalizeInteractionsTools(
                  safeConfig.tools,
                );
              }

              if (isDeepResearch) {
                console.log(
                  `[aiExecutor] 🤖 Initializing Interactions API (BACKGROUND) for agent agent: ${modelName}`,
                );
                const payloadSummary = {
                  modelOrAgent: callPayload.model || callPayload.agent,
                  inputMessageCount: Array.isArray(callPayload.input)
                    ? callPayload.input.length
                    : 1,
                  hasSystemInstruction: !!callPayload.system_instruction,
                  toolsConfigured: callPayload.tools
                    ? callPayload.tools.length
                    : 0,
                };
                console.log(
                  "[aiExecutor] callPayload (Summary) = ",
                  JSON.stringify(payloadSummary),
                );
                callPromise = ai.interactions
                  .create(callPayload)
                  .then(async (interaction) => {
                    let currentStatus = interaction.status;
                    let currentInteraction = interaction;
                    let pollCount = 0;
                    const maxPolls = 60; // 5 minutes max polling at 5s interval
                    while (
                      currentStatus !== "completed" &&
                      currentStatus !== "failed" &&
                      pollCount < maxPolls
                    ) {
                      if (currentStatus === "requires_action") {
                        let fnCalls = [];
                        if (currentInteraction.steps) {
                          for (const step of currentInteraction.steps) {
                            if (step.type === "function_call")
                              fnCalls.push(step);
                          }
                        }
                        if (fnCalls.length > 0 && agentTools) {
                          const functionResults = [];
                          for (const call of fnCalls) {
                            let resultStr;
                            if (agentTools[call.name]) {
                              try {
                                const res = await agentTools[call.name](
                                  call.arguments || call.args || {},
                                );
                                resultStr =
                                  typeof res === "string"
                                    ? res
                                    : JSON.stringify(res);
                              } catch (e) {
                                console.error(
                                  `[aiExecutor] Tool execution failed: ${call.name}`,
                                  e,
                                );
                                resultStr = JSON.stringify({
                                  error: e.message,
                                });
                              }
                            } else {
                              resultStr = JSON.stringify({
                                error: "Tool not found",
                              });
                            }
                            functionResults.push({
                              type: "function_result",
                              name: call.name,
                              call_id: call.id || call.call_id,
                              result: [{ type: "text", text: resultStr }],
                            });
                          }
                          let followUpPayload;
                          if (envelope.metadata?.stateful) {
                            followUpPayload = {
                              ...callPayload,
                              input: functionResults,
                              previous_interaction_id:
                                currentInteraction.id ||
                                (currentInteraction.response &&
                                  currentInteraction.response.id),
                            };
                          } else {
                            if (currentInteraction.steps) {
                              for (const step of currentInteraction.steps) {
                                interactionsInput.push(step);
                              }
                            }
                            for (const fr of functionResults) {
                              interactionsInput.push(fr);
                            }
                            followUpPayload = {
                              ...callPayload,
                              input: interactionsInput,
                            };
                            if (followUpPayload.previous_interaction_id)
                              delete followUpPayload.previous_interaction_id;
                          }
                          console.log(
                            `[aiExecutor] Dispatching to [Provider: Gemini, Model: ${modelName}]`,
                          );
                          currentInteraction =
                            await ai.interactions.create(followUpPayload);
                          currentStatus = currentInteraction.status;
                          continue;
                        } else {
                          break;
                        }
                      }

                      pollCount++;
                      console.log(
                        `[aiExecutor] 🔍 Polling interaction status for ${currentInteraction.id}... (Attempt: ${pollCount}/${maxPolls}, Status: ${currentStatus})`,
                      );
                      await new Promise((resolve) => setTimeout(resolve, 5000));
                      currentInteraction = await ai.interactions.get(
                        currentInteraction.name,
                      );
                      currentStatus = currentInteraction.status;
                    }

                    if (currentStatus === "failed") {
                      throw new Error(
                        `Agentic workflow failed: Interactions ID ${interaction.id} returned status 'failed'.`,
                      );
                    }
                    if (currentStatus !== "completed") {
                      throw new Error(
                        `Agentic workflow timeout: Interactions ID ${interaction.id} timed out before completing.`,
                      );
                    }

                    console.log(
                      `[aiExecutor] 🎉 Agentic Deep Research completed successfully. Extracting payload.`,
                    );
                    return currentInteraction;
                  });
              } else {
                console.log(
                  `[aiExecutor] 🌐 Initializing Interactions API (SYNCHRONOUS) for agent: ${modelName}`,
                );
                const payloadSummary = {
                  modelOrAgent: callPayload.model || callPayload.agent,
                  inputMessageCount: Array.isArray(callPayload.input)
                    ? callPayload.input.length
                    : 1,
                  hasSystemInstruction: !!callPayload.system_instruction,
                  toolsConfigured: callPayload.tools
                    ? callPayload.tools.length
                    : 0,
                };
                console.log(
                  "[aiExecutor] callPayload (Summary) = ",
                  JSON.stringify(payloadSummary),
                );
                console.log(
                  `[aiExecutor] Dispatching to [Provider: Gemini, Model: ${modelName}]`,
                );
                callPromise = ai.interactions.create(callPayload);
              }
            } else {
              console.log(
                `[aiExecutor] ⚙️ Initializing Standard Generation API for model: ${modelName}`,
              );

              const generateConfig = {};

              if (safeConfig.systemInstruction) {
                generateConfig.systemInstruction = safeConfig.systemInstruction;
              }

              if (safeConfig.tools) {
                generateConfig.tools = safeConfig.tools;
              }

              const rf = resolveResponseFormat(safeConfig);
              if (rf !== undefined) {
                generateConfig.responseModalities = ["TEXT"];
                generateConfig.responseSchema = rf.schema;
                generateConfig.responseMimeType =
                  rf.response_mime_type || "application/json";
              }

              if (safeConfig.maxOutputTokens !== undefined) {
                generateConfig.maxOutputTokens = safeConfig.maxOutputTokens;
              }
              if (safeConfig.temperature !== undefined) {
                generateConfig.temperature = safeConfig.temperature;
              }

              if (supportsThinkingLevel(modelName)) {
                if (
                  safeConfig.thinkingConfig &&
                  safeConfig.thinkingConfig.thinkingBudget > 0
                ) {
                  generateConfig.thinkingConfig = {
                    thinkingBudget: safeConfig.thinkingConfig.thinkingBudget,
                  };
                }
              }

              const payloadSummary = {
                model: modelName,
                inputMessageCount: Array.isArray(contents)
                  ? contents.length
                  : 1,
                hasSystemInstruction: !!generateConfig.systemInstruction,
                toolsConfigured: generateConfig.tools
                  ? generateConfig.tools.length
                  : 0,
              };

              console.log(
                "[aiExecutor] callPayload (Summary) = ",
                JSON.stringify(payloadSummary),
              );
              console.log(
                `[aiExecutor] Dispatching to [Provider: Gemini, Model: ${modelName}] via generateContent`,
              );

              // Execute standard SDK call
              callPromise = ai.models.generateContent({
                model: modelName,
                contents: contents,
                config: generateConfig,
              });
            }

            let response;
            try {
              response = await Promise.race([callPromise, timeoutPromise]);
            } finally {
              clearTimeout(timeoutHandle);
            }

            if (
              response &&
              (response.status === "requires_action" ||
                response.status === "in_progress" ||
                response.status === "IN_PROGRESS" ||
                response.status === "in-progress")
            ) {
              console.log(
                `[aiExecutor] ⏳ Interaction ${response.id} status is ${response.status}. Polling for completion...`,
              );
              let pollCount = 0;
              const maxPolls = 60; // Up to 5 mins polling
              while (
                response &&
                (response.status === "requires_action" ||
                  response.status === "in_progress" ||
                  response.status === "IN_PROGRESS" ||
                  response.status === "in-progress") &&
                pollCount < maxPolls
              ) {
                if (response.status === "requires_action") {
                  let fnCalls = [];
                  if (response.steps) {
                    for (const step of response.steps) {
                      if (step.type === "function_call") fnCalls.push(step);
                    }
                  }
                  if (fnCalls.length > 0 && agentTools) {
                    const functionResults = [];
                    for (const call of fnCalls) {
                      let resultStr;
                      if (agentTools[call.name]) {
                        try {
                          const res = await agentTools[call.name](
                            call.arguments || call.args || {},
                          );
                          resultStr =
                            typeof res === "string" ? res : JSON.stringify(res);
                        } catch (e) {
                          console.error(
                            `[aiExecutor] Tool execution failed: ${call.name}`,
                            e,
                          );
                          resultStr = JSON.stringify({ error: e.message });
                        }
                      } else {
                        resultStr = JSON.stringify({ error: "Tool not found" });
                      }
                      functionResults.push({
                        type: "function_result",
                        name: call.name,
                        call_id: call.id || call.call_id,
                        result: [{ type: "text", text: resultStr }],
                      });
                    }
                    let followUpPayload;
                    if (envelope.metadata?.stateful) {
                      followUpPayload = {
                        ...callPayload,
                        input: functionResults,
                        previous_interaction_id:
                          response.id ||
                          (response.response && response.response.id),
                      };
                    } else {
                      if (response.steps) {
                        for (const step of response.steps) {
                          interactionsInput.push(step);
                        }
                      }
                      for (const fr of functionResults) {
                        interactionsInput.push(fr);
                      }
                      followUpPayload = {
                        ...callPayload,
                        input: interactionsInput,
                      };
                      if (followUpPayload.previous_interaction_id)
                        delete followUpPayload.previous_interaction_id;
                    }
                    console.log(
                      `[aiExecutor] Dispatching to [Provider: Gemini, Model: ${modelName}]`,
                    );
                    response = await ai.interactions.create(followUpPayload);
                    continue;
                  } else {
                    break;
                  }
                }

                pollCount++;
                await new Promise((r) => setTimeout(r, 5000));
                try {
                  const polled = await ai.interactions.get(response.id);
                  if (polled) response = polled;
                } catch (pollErr) {
                  console.warn(
                    `[aiExecutor] Route ${route} [model: ${modelName}] Error polling interaction ${response.id}:`,
                    pollErr,
                  );
                }
              }
            }

            let responseText = "";
            const targetResp = response.response || response;
            if (targetResp.steps && targetResp.steps.length > 0) {
              const lastStep = targetResp.steps[targetResp.steps.length - 1];
              if (lastStep.content) {
                for (const c of lastStep.content) {
                  if (c.type === "text" && c.text) {
                    responseText += c.text;
                  }
                }
              }
            }
            if (!responseText) {
              if (typeof targetResp.text === "function") {
                responseText = targetResp.text() || "";
              } else if (typeof targetResp.text === "string") {
                responseText = targetResp.text;
              } else {
                responseText = targetResp.output_text || "";
              }
            }

            // Extraction is no longer needed since APIs natively return JSON
            // if (envelope.type === 'TRIAGE') {
            //     responseText = extractJson(responseText);
            // }
            const usage =
              response.usageMetadata ||
              (response.response && response.response.usageMetadata);

            let finishReason = "STOP";
            if (response.steps && response.steps.length > 0) {
              let lastStep = response.steps[response.steps.length - 1];
              finishReason =
                lastStep.finish_reason || lastStep.finishReason || "STOP";
            } else if (
              response.response &&
              response.response.steps &&
              response.response.steps.length > 0
            ) {
              let lastStep =
                response.response.steps[response.response.steps.length - 1];
              finishReason =
                lastStep.finish_reason || lastStep.finishReason || "STOP";
            } else if (response.finish_reason || response.finishReason) {
              finishReason = response.finish_reason || response.finishReason;
            }

            if (finishReason === "MAX_TOKENS" && usage) {
              // Fetch limits dynamically
              const modelConfig = getModelMetadata(modelName);

              const outputTokenLimit = modelConfig?.outputTokenLimit || 8192;

              // RECURSIVE LOAD SPLITTING

              console.warn(
                `[aiExecutor] ⚠️ Quota Manager: MAX_TOKENS hit. Output truncated. Initiating recursive generation...`,
              );

              let accumulatedText = responseText;

              // Determine if this is structured JSON generation (envelope type gives a hint or we check if text starts with '{' or '[')
              let isStructured =
                envelope.config &&
                envelope.config.responseMimeType === "application/json";
              if (
                !isStructured &&
                (accumulatedText.trim().startsWith("{") ||
                  accumulatedText.trim().startsWith("["))
              ) {
                isStructured = true;
              }

              if (isStructured) {
                console.warn(
                  `[aiExecutor] 🛑 Cannot safely auto-recurse structured JSON data yet. Falling back to QUOTA_RECALC.`,
                );
                throw new Error(
                  `ERR_QUOTA_RECALC_${route}_${outputTokenLimit}`,
                );
              } else {
                let currentText = accumulatedText;
                let iterCount = 0;

                while (finishReason === "MAX_TOKENS" && iterCount < 10) {
                  iterCount++;
                  const last500 = currentText.substring(
                    Math.max(0, currentText.length - 500),
                  );

                  const followUpContents =
                    "Continue generating the document exactly where you left off. The last text provided was: '" +
                    last500 +
                    "'";

                  console.log(
                    `[aiExecutor] 🔄 Recursive Load Splitting: Dispatching continuation request (Iteration ${iterCount})...`,
                  );
                  let followUpResponse;
                  try {
                    let followUpPayload;
                    if (envelope.metadata?.stateful) {
                      followUpPayload = {
                        model: modelName,
                        input: [
                          {
                            type: "user_input",
                            content: [{ type: "text", text: followUpContents }],
                          },
                        ],
                        store: true,
                      };
                      const prevIdForFollowUp =
                        response.id ||
                        (response.response && response.response.id);
                      if (prevIdForFollowUp) {
                        followUpPayload.previous_interaction_id =
                          prevIdForFollowUp;
                      }
                    } else {
                      let statelessInput = [...interactionsInput];
                      if (response.steps) {
                        for (const step of response.steps) {
                          statelessInput.push(step);
                        }
                      }
                      statelessInput.push({
                        type: "user_input",
                        content: [{ type: "text", text: followUpContents }],
                      });
                      followUpPayload = {
                        model: modelName,
                        input: statelessInput,
                        store: false,
                      };
                    }
                    if (safeConfig.systemInstruction) {
                      followUpPayload.system_instruction =
                        safeConfig.systemInstruction;
                    }
                    if (safeConfig.tools) {
                      followUpPayload.tools = normalizeInteractionsTools(
                        safeConfig.tools,
                      );
                    }
                    const rf2 = resolveResponseFormat(safeConfig);
                    if (rf2 !== undefined) {
                      followUpPayload.response_format = rf2;
                    }

                    if (
                      safeConfig.maxOutputTokens !== undefined ||
                      safeConfig.temperature !== undefined
                    ) {
                      followUpPayload.generation_config =
                        followUpPayload.generation_config || {};
                      if (safeConfig.maxOutputTokens !== undefined) {
                        followUpPayload.generation_config.max_output_tokens =
                          safeConfig.maxOutputTokens;
                      }
                      if (safeConfig.temperature !== undefined) {
                        followUpPayload.generation_config.temperature =
                          safeConfig.temperature;
                      }
                    }

                    // Model supports thinking parameters
                    if (supportsThinkingLevel(modelName)) {
                      if (
                        safeConfig.thinkingConfig &&
                        safeConfig.thinkingConfig.thinkingBudget > 0
                      ) {
                        let tLevel =
                          safeConfig.thinkingConfig.thinkingBudget > 10
                            ? "high"
                            : "medium";
                        if (
                          modelName.includes("flash") &&
                          currentTier === "PRO"
                        ) {
                          tLevel = "high";
                        }
                        followUpPayload.generation_config =
                          followUpPayload.generation_config || {};
                        followUpPayload.generation_config.thinking_level =
                          tLevel;
                      } else if (
                        modelName.includes("flash") &&
                        currentTier === "PRO"
                      ) {
                        followUpPayload.generation_config =
                          followUpPayload.generation_config || {};
                        followUpPayload.generation_config.thinking_level =
                          "high";
                      }
                    }
                    console.log(
                      `[aiExecutor] Dispatching to [Provider: Gemini, Model: ${modelName}]`,
                    );
                    followUpResponse =
                      await ai.interactions.create(followUpPayload);
                  } catch (followUpErr) {
                    console.error(
                      `[aiExecutor] Route ${route} [model: ${modelName}] Recursive generation failed: `,
                      followUpErr,
                    );
                    break;
                  }

                  let nextText =
                    followUpResponse.output_text ||
                    (followUpResponse.response &&
                      followUpResponse.response.output_text) ||
                    "";

                  if (nextText) {
                    accumulatedText += "\n" + nextText;
                    currentText = nextText;
                    response = followUpResponse;
                    responseText = accumulatedText;

                    finishReason = "STOP";
                    if (response.steps && response.steps.length > 0) {
                      let lastStep = response.steps[response.steps.length - 1];
                      finishReason =
                        lastStep.finish_reason ||
                        lastStep.finishReason ||
                        "STOP";
                    } else if (
                      response.finish_reason ||
                      response.finishReason
                    ) {
                      finishReason =
                        response.finish_reason || response.finishReason;
                    }
                  } else {
                    break;
                  }
                }

                console.log(
                  `[aiExecutor] 🎉 Recursive Load Splitting Complete! Total chunks: ${iterCount + 1}`,
                );
              }
            }

            let extractedFunctionCalls =
              (typeof response.functionCalls === "function"
                ? response.functionCalls()
                : response.functionCalls) ||
              (response.response &&
                (typeof response.response.functionCalls === "function"
                  ? response.response.functionCalls()
                  : response.response.functionCalls)) ||
              [];
            let extractedThoughts = [];
            if (response.steps) {
              for (const step of response.steps) {
                if (step.type === "function_call") {
                  extractedFunctionCalls.push({
                    id: step.id || step.call_id,
                    name: step.name,
                    args: step.arguments,
                  });
                } else if (step.type === "thought") {
                  extractedThoughts.push(step);
                }
              }
            }

            output = {
              text: responseText,
              usageMetadata: usage,
              status: "SUCCESS",
              interactionStatus: response.status || "completed",
              functionCalls:
                extractedFunctionCalls.length > 0
                  ? extractedFunctionCalls
                  : undefined,
              thoughts:
                extractedThoughts.length > 0 ? extractedThoughts : undefined,
            };

            const nextId =
              response.id || (response.response && response.response.id);
            if (nextId) {
              output.next_interaction_id = nextId;
            }
            const accounts = extractMatrixKeys(process.env);
            advanceKeyIndex(accounts.length);
            success = true;
            break; // Success
          } catch (primaryError) {
            console.error(
              `[aiExecutor] Route ${route} [model: ${modelName}] caught SDK error: ${primaryError.message || primaryError} Details: ${primaryError.statusDetails || primaryError.details || ""}`,
            );
            lastError = primaryError;

            const errorMessageStr = primaryError.message
              ? primaryError.message.toLowerCase()
              : "";
            const isBackgroundRejection =
              errorMessageStr.includes("background interactions") ||
              errorMessageStr.includes("background");
            if (isBackgroundRejection) {
              console.warn(
                `[aiExecutor] 🚫 Model ${modelName} explicitly rejected background interactions. Blacklisting for this session.`,
              );
              markModelBackgroundIncompatible(modelName);
            }

            const status = primaryError.status || 500;
            const errStr = (primaryError.message || "").toLowerCase();
            const isRateLimit =
              status === 429 ||
              errStr.includes("429") ||
              errStr.includes("resource_exhausted") ||
              errStr.includes("quota") ||
              errStr.includes("err_quota_exhausted") ||
              errStr.includes("too many requests") ||
              errStr.includes("quota exceeded");
            const isNotFound =
              status === 404 ||
              (primaryError.message && primaryError.message.includes("404"));

            const is400 =
              status === 400 ||
              status === 413 ||
              errStr.includes("413") ||
              errStr.includes("payload too large") ||
              errStr.includes("err_payload_size") ||
              errStr.includes("maximum context length") ||
              errStr.includes("content_length_exceeded") ||
              errStr.includes("context") ||
              ((status === 400 || errStr.includes("400 bad request")) &&
                !errStr.includes("api key") &&
                !errStr.includes("invalid argument"));

            const isInvalidKey =
              status === 403 ||
              (primaryError.message &&
                (primaryError.message.includes("API key") ||
                  primaryError.message.includes("PERMISSION_DENIED") ||
                  primaryError.message.includes("ERR_API_BLOCKED")));

            const bucketKey = `${coordinate.trackId}::${coordinate.carFamily}`;
            exhaustedLedger.add(bucketKey);

            if (isRateLimit) {
              markBucketExhausted(
                coordinate.trackId,
                coordinate.carFamily,
                60000,
              );
              if (coordinate.id) {
                matrixTracker.markTransientExhaustion(coordinate.id);
              }
            } else {
              markBucketHardExhausted(
                coordinate.trackId,
                coordinate.carFamily,
                isNotFound ? 3600000 : 3600000,
              );
              if (coordinate.id) {
                matrixTracker.markHardExhaustion(coordinate.id);
              }
            }

            if (isNotFound) {
              console.warn(
                `[aiExecutor] 🌐 Model not found (404) on ${modelName}. Triggering background inventory sync.`,
              );
              triggerInventorySync();
            }

            if (is400) {
              console.warn(
                `[Matrix] 400 Context Exceeded. Stepping down Trailer alias.`,
              );
              stepDownTrailer(currentCapability);

              if (
                envelope.payload &&
                envelope.payload.attachments &&
                envelope.payload.attachments.length > 0 &&
                status === 413
              ) {
                console.warn(
                  `[aiExecutor] Route ${route} [model: ${modelName}] 413 Payload Too Large caught. Creating HAPI Fallback ZIP...`,
                );

                const zipPath = path.join(
                  os.tmpdir(),
                  `oversized-payload-${Date.now()}.zip`,
                );
                const outputStream = fs.createWriteStream(zipPath);
                const archive = archiver("zip", { zlib: { level: 9 } });

                archive.pipe(outputStream);
                for (const [i, att] of envelope.payload.attachments.entries()) {
                  const buf = Buffer.from(att.data, "base64");
                  archive.append(buf, { name: att.name || `attachment_${i}` });
                }
                await archive.finalize();
              }
            }

            console.warn(
              `[Execution Loop] Failed on ${bucketKey} (${primaryError.message || primaryError}). Advancing to next coordinate.`,
            );

            // --- FSM S3: Centralized Error Classifier ---
            const safeCoord =
              typeof coordinate !== "undefined" && coordinate
                ? coordinate
                : null;
            const fault = fsmAnalyzeFault(
              primaryError,
              safeCoord,
              exhaustedLedger,
              envelope,
            );

            // Bubble up payload error directly to trigger binary chunking instead of model failover
            if (fault.nextState === "S5_PAYLOAD_DECOMPOSE") {
              console.warn(
                `[FSM] S5 requested. Bubbling up payload error to batch processor.`,
              );
              primaryError.message = `ERR_PAYLOAD_SIZE | ${primaryError.message}`;
              throw primaryError;
            }
            if (fault.nextState === "S10_TERMINAL_FAIL") {
              primaryError.message = `ERR_FATAL_UNPROCESSABLE | ${primaryError.message}`;
              throw primaryError;
            }

            continue;
          }
        }
      }

      if (!output || !success) {
        throw new Error(
          "429_QUOTA_EXHAUSTED_ALL_ROUTES: All viable Lanes, Cars, and Keys exhausted.",
        );
      }

      if (output && output.usageMetadata) {
        Dispatcher.recordTokenUsage(
          route,
          output.usageMetadata,
          envelope.estimatedTokens || 0,
          lastAttemptedModel,
        );
      } else if (output.response && output.response.usageMetadata) {
        Dispatcher.recordTokenUsage(
          route,
          output.response.usageMetadata,
          envelope.estimatedTokens || 0,
          lastAttemptedModel,
        );
      }

      Dispatcher.reportOutcome(route, true);

      if (route.includes("REASONING") && !route.includes("LOCAL")) {
        const sys =
          envelope.config?.systemInstruction || DEFAULT_AI_SYSTEM_PROMPT;
        const usr =
          typeof envelope.payload === "string"
            ? envelope.payload
            : JSON.stringify(envelope.payload);
        logSFT(sys, usr, output.text || "");
      }
      return { status: "SUCCESS", result: output };
    } catch (e) {
      if (
        e.message &&
        (e.message.includes("ERR_RETRY_") ||
          e.message.includes("ERR_QUOTA_RECALC_"))
      ) {
        throw e; // Bubble up to outer executeAiRequest iterative failover or quota recalculation
      }
      // Mandatory Verbosity: Explicitly identify the failing route and provide full exception context
      console.error(
        `[aiExecutor] ❌ Route ${route} [model: ${lastAttemptedModel}] FINAL EXECUTION FAILURE`,
      );
      if (route.includes("REASONING") && !route.includes("LOCAL")) {
        const sys =
          envelope.config?.systemInstruction || DEFAULT_AI_SYSTEM_PROMPT;
        const usr =
          typeof envelope.payload === "string"
            ? envelope.payload
            : JSON.stringify(envelope.payload);
        logSFT(sys, usr, "FAILED: " + (e.message || "Unknown error"));
      }

      console.error(
        `[aiExecutor] Full execution error trace: ${e.message || e}\n${e.stack || ""}`,
      );

      const status = e.status || 500;

      if (
        e.name === "TimeoutError" ||
        e.name === "AbortError" ||
        e.message.includes("timeout") ||
        e.message.includes("Timeout") ||
        e.message.includes("fetch failed") ||
        e.message.includes("socket hang up") ||
        e.message.includes("ECONNRESET") ||
        e.message.includes("aborted")
      ) {
        Dispatcher.reportOutcome(route, false);

        console.warn(
          `[aiExecutor] Transient network/timeout detected for route ${route} [model: ${lastAttemptedModel}]. Treating as model exhaustion (Tier Jump).`,
        );
        throw new Error(`ERR_RETRY_${route}`, { cause: e });
      }

      if (
        status === 429 ||
        status === 503 ||
        e.message.includes("429") ||
        e.message.includes("503") ||
        e.message.includes("RESOURCE_EXHAUSTED") ||
        e.message.includes("quota")
      ) {
        Dispatcher.reportOutcome(route, false, e);

        console.warn(
          `[aiExecutor] 🌐 Cross-Route Tier Jump: Route ${route} [model: ${lastAttemptedModel}] exhausted. Initiating recovery to secondary affinity tier...`,
        );
        throw new Error(`ERR_RETRY_${route}`, { cause: e });
      }
      const errStr = (e.message || "").toUpperCase();
      if (
        errStr.includes("ERR_ALL_COORDINATES_COOLING") ||
        errStr.includes("ERR_QUOTA_EXHAUSTED")
      ) {
        console.warn(
          `[aiExecutor] 🧊 Quota exhausted / all coordinates cooling. Bubbling up to Distributor queue for automatic retry.`,
        );
        throw e;
      }
      return {
        status: "EXHAUSTED_DELEGATE",
        reason: "NON_RETRYABLE_API_ERROR",
        result: {
          instruction: "DELEGATE_TO_CLIENT",
          type: envelope.type,
          prompt: `[API Error] Encountered non-retryable error on Route ${route} [model: ${lastAttemptedModel}]. Delegating to a LOCAL route.\n\nError: ${e.message}\n\n${typeof envelope.payload === "string" ? envelope.payload : JSON.stringify(envelope.payload)}`,
        },
      };
    }
  }

  return {
    status: "EXHAUSTED_DELEGATE",
    reason: "DISPATCH_FELL_THROUGH",
    result: {
      instruction: "DELEGATE_TO_CLIENT",
      type: envelope.type,
      prompt: `[API Error] Dispatch logic fell through. Delegating to a LOCAL route.\n\n${typeof envelope.payload === "string" ? envelope.payload : JSON.stringify(envelope.payload)}`,
    },
  };
}

/**
 * Wrapper for _executeAiRequest that implements Multi-Pass Failover
 * and pre-calculates the Token Minute heuristic.
 */
export async function executeAiRequest(envelope, agentTools = null) {
  const MAX_ATTEMPTS = 6;
  let attempt = 0;
  let lastError = null;
  let encounteredQuotaError = false;

  // 1. Array wrapper for excluded routes
  envelope.excludeRoutes = envelope.excludeRoutes || [];

  console.log(
    `[executeAiRequest] 🚀 Initiating AI Request: ID=${envelope.id}, Type=${envelope.type}, InitialExcludedRoutes=[${envelope.excludeRoutes.join(", ")}]`,
  );

  // 2. Token Estimation Heuristic
  if (!envelope.estimatedTokens) {
    let payloadTextLength = 0;
    if (Array.isArray(envelope.payload)) {
      for (const p of envelope.payload) {
        payloadTextLength +=
          typeof p === "string" ? p.length : String(p?.text || "").length;
      }
    } else {
      // Exclude ragContext from the estimation since the Backend Trimmer dynamically limits it
      const payloadCopy = { ...envelope.payload };
      if (payloadCopy.ragContext) {
        delete payloadCopy.ragContext;
      }
      payloadTextLength =
        typeof payloadCopy === "string"
          ? payloadCopy.length
          : JSON.stringify(payloadCopy).length;
    }

    let paddingScalar = 0.5;
    try {
      if (payloadTextLength > 0 && envelope.type !== "QUOTA_ARCHITECT") {
        const snapshot = Dispatcher.getSnapshot();
        // Pull maximum padding from active snapshot, else default 1.25.
        const paddings = snapshot.adaptivePadding
          ? Object.values(snapshot.adaptivePadding).filter(
              (v) => typeof v === "number",
            )
          : [];
        paddingScalar = paddings.length > 0 ? Math.max(...paddings) : 1.25;
        console.log(
          `[aiExecutor] 🧠 Quota Manager assigned dynamic padding scalar: ${paddingScalar}`,
        );
      }
    } catch (err) {
      console.warn(
        "[aiExecutor] ⚠️ Quota Manager padding estimation failed, falling back to 0.5 default.",
        err,
      );
      paddingScalar = 0.5;
    }

    // Apply dynamic padding scalar generated by Quota Architect
    // payloadTextLength is characters, divide by roughly 3 to get baseline tokens (stricter safety ratio).
    const baseTokens = Math.ceil(payloadTextLength / 3.0);
    envelope.estimatedTokens = Math.ceil(baseTokens * paddingScalar);
    console.log(
      `[aiExecutor] 📏 Token Estimation: CharLength=${payloadTextLength}, BaseTokens=${baseTokens}, PaddingScalar=${paddingScalar}, EstimatedTokens=${envelope.estimatedTokens}`,
    );
  }

  if (envelope.type === "STRUCTURAL_GENERATION" || envelope.targetAgent) {
    // FSM Compliance: MicroAgentRouter bypass removed.
    // STRUCTURAL_GENERATION tasks now flow through the standard FSM (S1→S2→...) like all other requests.
    // MicroAgentRouter (server/microAgents.js) contains only stubs and is not invoked.
    console.log(
      `[aiExecutor] [FSM] STRUCTURAL_GENERATION / targetAgent=${envelope.targetAgent} detected. Routing through standard FSM pipeline (MicroAgentRouter bypass removed).`,
    );
    // Fall through to the standard while loop below
  }

  while (attempt < MAX_ATTEMPTS) {
    attempt++;
    try {
      // Create a deep clean clone of the envelope to prevent State Mutation between iterative failovers.
      // RAG Trim operations on Route C will not pollute the payload for Route A if it fails over.
      const cleanEnvelope = JSON.parse(JSON.stringify(envelope));
      const decision = await _executeAiRequest(cleanEnvelope, agentTools);
      return decision;
    } catch (e) {
      lastError = e;
      if (
        e.message?.includes("429") ||
        e.status === 429 ||
        String(e).includes("429") ||
        (e.cause &&
          (e.cause.status === 429 ||
            String(e.cause).includes("429") ||
            e.cause.message?.includes("429")))
      ) {
        encounteredQuotaError = true;
      }
      let msg = typeof e === "string" ? e : e.message || "";

      // Path A: Quota Exhaustion (429) caught in outer block
      if (
        msg.includes("ERR_QUOTA_EXHAUSTED") ||
        msg.includes("429") ||
        msg.includes("RESOURCE_EXHAUSTED")
      ) {
        console.warn(
          `[aiExecutor] ⏱️ Outer catch caught quota exhaustion (${msg}). Aborting rapid multi-pass retry to respect API rate limits.`,
        );
        throw new Error(
          "429_QUOTA_EXHAUSTED_ALL_ROUTES: Rapid retry prevented. Yielding to distributor backoff.",
        );
      }

      // Path B: Payload Limit (400/413) caught in outer block - route directly to recursive payload decomposition / batch splitter
      if (
        msg.includes("ERR_PAYLOAD_SIZE") ||
        msg.includes("413") ||
        msg.includes("Payload Too Large") ||
        (msg.includes("400") && !msg.includes("API key"))
      ) {
        console.warn(
          `[aiExecutor] 📦 Outer catch caught payload limit. Bypassing key-switching retry loop and routing directly to batch processing decomposition...`,
        );
        envelope.estimatedTokens = 999999; // Force batch processing
      }

      if (msg.includes("ERR_QUOTA_RECALC_")) {
        const parts = msg.split("_");
        const failedRoute = parts[3];
        const updatedTokens = parseInt(parts[4]);

        if (failedRoute) {
          if (!envelope.config) envelope.config = {};
          envelope.config.maxOutputTokens = updatedTokens;

          console.warn(
            `[aiExecutor] 🔄 Quota Recalculation: Retrying route ${failedRoute} directly with updated max_tokens=${updatedTokens}.`,
          );

          if (
            envelope.config.lastRouteHit === failedRoute &&
            envelope.config.lastTokensHit === updatedTokens
          ) {
            console.log(
              `[aiExecutor] 🪚 BATCH PROCESSING TRIGGERED: Exact route token limit hit again.`,
            );
            envelope.estimatedTokens = 999999;
            msg = `ERR_RETRY_${failedRoute}`; // Fall through to standard retry / batch processing
          } else {
            envelope.config.lastRouteHit = failedRoute;
            envelope.config.lastTokensHit = updatedTokens;
            continue;
          }
        }
      }

      // If the inner executor threw our specific ERR_RETRY signal
      if (msg.includes("ERR_RETRY_")) {
        const match = msg.match(/ERR_RETRY_([A-Z_]+)/);
        const failedRoute = match ? match[1] : null;

        if (failedRoute) {
          envelope.excludeRoutes.push(failedRoute);

          console.warn(
            `[aiExecutor] 🔄 Multi-pass Failover: Excluding route ${failedRoute} due to resource exhaustion.`,
          );
          console.log(
            `[aiExecutor] Retrying (Attempt ${attempt + 1}/${MAX_ATTEMPTS})...`,
          );

          // Recursive batch processing on retries for massive payloads or cognitive degradation for deep reasoning
          const isDeepReasoningTrafficJam =
            envelope.type === "DEEP_REASONING" && failedRoute;

          /**
           * Cognitive Step-Down mapping for the Unified Matrix & Provisioning Strategy.
           * Downgrades both the coordinate routing tier and the model reasoning effort.
           */
          function getCognitiveStepDown(parentEnv) {
            // 1. Step Down Routing (CapabilityVector)
            let currentVector = parentEnv.capabilityVector?.minReasoningLevel;
            if (!currentVector || currentVector === "LOW")
              currentVector = "FAST";

            let nextVector = "EFFICIENT";
            if (currentVector === "HIGH") nextVector = "FAST";
            else if (currentVector === "FAST") nextVector = "EFFICIENT";

            // 2. Step Down Execution Intent (reasoningRequirement)
            let currentIntent = parentEnv.reasoningRequirement || "BALANCED";
            let nextIntent = "NONE";
            if (currentIntent === "DEEP") nextIntent = "BALANCED";
            else if (currentIntent === "BALANCED") nextIntent = "MINIMAL";
            else if (currentIntent === "MINIMAL") nextIntent = "NONE";

            return {
              capabilityVector: {
                ...(parentEnv.capabilityVector || {}),
                minReasoningLevel: nextVector,
              },
              reasoningRequirement: nextIntent,
            };
          }

          if (isDeepReasoningTrafficJam && envelope.payload) {
            console.log(
              `[aiExecutor] 🧩 BATCH PROCESSING (DEEP_REASONING): Asynchronous decomposition via helper route D...`,
            );
            try {
              const stepDown = getCognitiveStepDown(envelope);
              const decompEnv = {
                type: "D", // Helper route for quick task decomposition
                capabilityVector: stepDown.capabilityVector,
                reasoningRequirement: stepDown.reasoningRequirement,
                payload: `Decompose the following deep reasoning payload into independent sub-tasks. Output ONLY a valid JSON array of objects with { id, payload }.\n\n${typeof envelope.payload === "string" ? envelope.payload : JSON.stringify(envelope.payload)}`,
              };

              const { backendDistributor } =
                await import("./backendDistributor.js");

              const decompChildQueue = backendDistributor.createChildQueue();
              decompChildQueue.start();
              let decompRes;
              try {
                decompRes = await decompChildQueue.enqueue(
                  decompEnv,
                  agentTools,
                );
              } finally {
                decompChildQueue.stop();
              }

              if (decompRes.status === "SUCCESS" && decompRes.result) {
                const decompText =
                  decompRes.result.text ||
                  (typeof decompRes.result === "string"
                    ? decompRes.result
                    : JSON.stringify(decompRes.result));
                let cleanJson = decompText
                  .replace(/```json/gi, "")
                  .replace(/```/g, "")
                  .trim();
                const startIdx = cleanJson.indexOf("[");
                const endIdx = cleanJson.lastIndexOf("]");
                if (startIdx >= 0 && endIdx >= startIdx) {
                  cleanJson = cleanJson.substring(startIdx, endIdx + 1);
                  const subTasks = JSON.parse(cleanJson);

                  if (Array.isArray(subTasks) && subTasks.length > 0) {
                    console.log(
                      `[aiExecutor] ⚡ DEEP_REASONING Decomposed into ${subTasks.length} sub-tasks`,
                    );
                    const results = [];
                    for (const st of subTasks) {
                      const subEnv = {
                        ...envelope,
                        type: "D", // Delegate sub-tasks to helper route
                        capabilityVector: stepDown.capabilityVector,
                        reasoningRequirement: stepDown.reasoningRequirement,
                        payload: st.payload,
                      };
                      delete subEnv.estimatedTokens;

                      const subChildQueue =
                        backendDistributor.createChildQueue();
                      subChildQueue.start();
                      let subRes;
                      try {
                        subRes = await subChildQueue.enqueue(
                          subEnv,
                          agentTools,
                        );
                      } finally {
                        subChildQueue.stop();
                      }
                      results.push(subRes);
                    }

                    const allSuccess = results.every(
                      (r) => r.status === "SUCCESS",
                    );

                    if (allSuccess) {
                      const assemblyEnv = {
                        id: `${envelope.id}-assembly`,
                        type: "D",
                        capabilityVector: envelope.capabilityVector,
                        reasoningRequirement: envelope.reasoningRequirement,
                        payload: `Assemble these sub-task results into a cohesive final response matching the original deep reasoning intent:\n\n${JSON.stringify(results.map((r) => r.result?.text || r.result))}`,
                      };
                      const assemblyChildQueue =
                        backendDistributor.createChildQueue();
                      assemblyChildQueue.start();
                      let assemblyRes;
                      try {
                        assemblyRes = await assemblyChildQueue.enqueue(
                          assemblyEnv,
                          agentTools,
                        );
                      } finally {
                        assemblyChildQueue.stop();
                      }
                      return assemblyRes;
                    }
                  }
                }
              }
            } catch (decompError) {
              console.error(
                `[aiExecutor] 🛑 Async decomposition failed, falling back to basic chunking:`,
                decompError,
              );
            }
          }

          const isPayloadLimitTriggered =
            msg.includes("ERR_PAYLOAD_SIZE") ||
            msg.includes("413") ||
            envelope.estimatedTokens >= 999999;

          if (
            (isPayloadLimitTriggered &&
              envelope.estimatedTokens > 15000 &&
              envelope.payload) ||
            isDeepReasoningTrafficJam
          ) {
            console.log(
              `[aiExecutor] 🪚 BATCH PROCESSING: Breaking down payload recursively... (Traffic Jam: ${isDeepReasoningTrafficJam})`,
            );
            try {
              const { backendDistributor } =
                await import("./backendDistributor.js");
              const runWithChildQueue = async (targetEnv) => {
                const childQueue = backendDistributor.createChildQueue();
                childQueue.start();
                try {
                  const res = await childQueue.enqueue(targetEnv);
                  // FSM Forward Progress: If a child fragment succeeds, update the parent task's state.
                  // This ensures if a later child crashes, the parent isn't killed by the distributor.
                  if (
                    res &&
                    (res.status === "SUCCESS" ||
                      res.status === "EXHAUSTED_DELEGATE")
                  ) {
                    console.log(
                      `[FSM] 📈 Child payload split succeeded. Forward progress logged on parent ${envelope.id}.`,
                    );
                    envelope.retryCount = 0;
                    envelope._previousWorkload = envelope._previousWorkload
                      ? envelope._previousWorkload - 1
                      : -1;
                  }
                  return res;
                } finally {
                  childQueue.stop();
                }
              };

              if (typeof envelope.payload === "string") {
                if (envelope.payload.length <= 1) throw new Error("Base case reached: Payload cannot be split further.");
                const mid = Math.floor(envelope.payload.length / 2);
                const env1 = {
                  ...envelope,
                  id: envelope.id
                    ? `${envelope.id}_1`
                    : `split_1_${Date.now()}`,
                  payload: envelope.payload.substring(0, mid),
                };
                const env2 = {
                  ...envelope,
                  id: envelope.id
                    ? `${envelope.id}_2`
                    : `split_2_${Date.now()}`,
                  payload: envelope.payload.substring(mid),
                };
                delete env1.estimatedTokens;
                delete env2.estimatedTokens;

                const res1 = await runWithChildQueue(env1);
                const res2 = await runWithChildQueue(env2);

                if (res1.status === "SUCCESS" && res2.status === "SUCCESS") {
                  if (
                    Array.isArray(res1.result) &&
                    Array.isArray(res2.result)
                  ) {
                    if (typeof res1.result[0] === "number") {
                      const avgResult = res1.result.map(
                        (val, idx) => (val + (res2.result[idx] || 0)) / 2.0,
                      );
                      let magnitude = Math.sqrt(
                        avgResult.reduce((sum, val) => sum + val * val, 0),
                      );
                      if (magnitude === 0) magnitude = 1;
                      const normalized = avgResult.map(
                        (val) => val / magnitude,
                      );
                      return { status: "SUCCESS", result: normalized };
                    }
                    return {
                      status: "SUCCESS",
                      result: res1.result.concat(res2.result),
                    };
                  }
                  const text1 =
                    res1.result?.text !== undefined
                      ? res1.result.text
                      : typeof res1.result === "string"
                        ? res1.result
                        : JSON.stringify(res1.result || "");
                  const text2 =
                    res2.result?.text !== undefined
                      ? res2.result.text
                      : typeof res2.result === "string"
                        ? res2.result
                        : JSON.stringify(res2.result || "");
                  return {
                    status: "SUCCESS",
                    result: {
                      text: (text1 || "") + "\n" + (text2 || ""),
                    },
                  };
                } else if (res1.status === "WAIT" || res2.status === "WAIT") {
                  return { status: "WAIT", reason: "BATCH_CHUNK_WAIT" };
                } else if (
                  res1.status === "EXHAUSTED_DELEGATE" ||
                  res2.status === "EXHAUSTED_DELEGATE"
                ) {
                  return res1.status === "EXHAUSTED_DELEGATE" ? res1 : res2;
                }
              } else if (
                Array.isArray(envelope.payload) &&
                envelope.payload.length > 1
              ) {
                const mid = Math.floor(envelope.payload.length / 2);
                const env1 = {
                  ...envelope,
                  id: envelope.id
                    ? `${envelope.id}_1`
                    : `split_1_${Date.now()}`,
                  payload: envelope.payload.slice(0, mid),
                };
                const env2 = {
                  ...envelope,
                  id: envelope.id
                    ? `${envelope.id}_2`
                    : `split_2_${Date.now()}`,
                  payload: envelope.payload.slice(mid),
                };
                delete env1.estimatedTokens;
                delete env2.estimatedTokens;

                const res1 = await runWithChildQueue(env1);
                const res2 = await runWithChildQueue(env2);

                if (res1.status === "SUCCESS" && res2.status === "SUCCESS") {
                  if (
                    Array.isArray(res1.result) &&
                    Array.isArray(res2.result)
                  ) {
                    if (typeof res1.result[0] === "number") {
                      const avgResult = res1.result.map(
                        (val, idx) => (val + (res2.result[idx] || 0)) / 2.0,
                      );
                      let magnitude = Math.sqrt(
                        avgResult.reduce((sum, val) => sum + val * val, 0),
                      );
                      if (magnitude === 0) magnitude = 1;
                      const normalized = avgResult.map(
                        (val) => val / magnitude,
                      );
                      return { status: "SUCCESS", result: normalized };
                    }
                    return {
                      status: "SUCCESS",
                      result: res1.result.concat(res2.result),
                    };
                  }
                  const text1 =
                    res1.result?.text !== undefined
                      ? res1.result.text
                      : typeof res1.result === "string"
                        ? res1.result
                        : JSON.stringify(res1.result || "");
                  const text2 =
                    res2.result?.text !== undefined
                      ? res2.result.text
                      : typeof res2.result === "string"
                        ? res2.result
                        : JSON.stringify(res2.result || "");
                  return {
                    status: "SUCCESS",
                    result: {
                      text: (text1 || "") + "\n" + (text2 || ""),
                    },
                  };
                } else if (res1.status === "WAIT" || res2.status === "WAIT") {
                  return { status: "WAIT", reason: "BATCH_CHUNK_WAIT" };
                } else if (
                  res1.status === "EXHAUSTED_DELEGATE" ||
                  res2.status === "EXHAUSTED_DELEGATE"
                ) {
                  return res1.status === "EXHAUSTED_DELEGATE" ? res1 : res2;
                }
              } else if (
                envelope.payload.lowLatency &&
                typeof envelope.payload.lowLatency === "string"
              ) {
                const str = envelope.payload.lowLatency;
                if (str.length <= 1) throw new Error("Base case reached: lowLatency payload cannot be split further.");
                const mid = Math.floor(str.length / 2);
                const env1 = {
                  ...envelope,
                  id: envelope.id
                    ? `${envelope.id}_1`
                    : `split_1_${Date.now()}`,
                  payload: {
                    ...envelope.payload,
                    lowLatency: str.substring(0, mid),
                  },
                };
                const env2 = {
                  ...envelope,
                  id: envelope.id
                    ? `${envelope.id}_2`
                    : `split_2_${Date.now()}`,
                  payload: {
                    ...envelope.payload,
                    lowLatency: str.substring(mid),
                  },
                };
                delete env1.estimatedTokens;
                delete env2.estimatedTokens;

                const res1 = await runWithChildQueue(env1);
                const res2 = await runWithChildQueue(env2);

                if (res1.status === "SUCCESS" && res2.status === "SUCCESS") {
                  if (
                    Array.isArray(res1.result) &&
                    Array.isArray(res2.result)
                  ) {
                    if (typeof res1.result[0] === "number") {
                      const avgResult = res1.result.map(
                        (val, idx) => (val + (res2.result[idx] || 0)) / 2.0,
                      );
                      let magnitude = Math.sqrt(
                        avgResult.reduce((sum, val) => sum + val * val, 0),
                      );
                      if (magnitude === 0) magnitude = 1;
                      const normalized = avgResult.map(
                        (val) => val / magnitude,
                      );
                      return { status: "SUCCESS", result: normalized };
                    }
                    return {
                      status: "SUCCESS",
                      result: res1.result.concat(res2.result),
                    };
                  }
                  const text1 =
                    res1.result?.text !== undefined
                      ? res1.result.text
                      : typeof res1.result === "string"
                        ? res1.result
                        : JSON.stringify(res1.result || "");
                  const text2 =
                    res2.result?.text !== undefined
                      ? res2.result.text
                      : typeof res2.result === "string"
                        ? res2.result
                        : JSON.stringify(res2.result || "");
                  return {
                    status: "SUCCESS",
                    result: {
                      text: (text1 || "") + "\n" + (text2 || ""),
                    },
                  };
                } else if (res1.status === "WAIT" || res2.status === "WAIT") {
                  return { status: "WAIT", reason: "BATCH_CHUNK_WAIT" };
                } else if (
                  res1.status === "EXHAUSTED_DELEGATE" ||
                  res2.status === "EXHAUSTED_DELEGATE"
                ) {
                  return res1.status === "EXHAUSTED_DELEGATE" ? res1 : res2;
                }
              } else if (
                envelope.payload.highFidelity &&
                typeof envelope.payload.highFidelity === "string"
              ) {
                const str = envelope.payload.highFidelity;
                if (str.length <= 1) throw new Error("Base case reached: highFidelity payload cannot be split further.");
                const mid = Math.floor(str.length / 2);
                const env1 = {
                  ...envelope,
                  id: envelope.id
                    ? `${envelope.id}_1`
                    : `split_1_${Date.now()}`,
                  payload: {
                    ...envelope.payload,
                    highFidelity: str.substring(0, mid),
                  },
                };
                const env2 = {
                  ...envelope,
                  id: envelope.id
                    ? `${envelope.id}_2`
                    : `split_2_${Date.now()}`,
                  payload: {
                    ...envelope.payload,
                    highFidelity: str.substring(mid),
                  },
                };
                delete env1.estimatedTokens;
                delete env2.estimatedTokens;

                const res1 = await runWithChildQueue(env1);
                const res2 = await runWithChildQueue(env2);

                if (res1.status === "SUCCESS" && res2.status === "SUCCESS") {
                  if (
                    Array.isArray(res1.result) &&
                    Array.isArray(res2.result)
                  ) {
                    if (typeof res1.result[0] === "number") {
                      const avgResult = res1.result.map(
                        (val, idx) => (val + (res2.result[idx] || 0)) / 2.0,
                      );
                      let magnitude = Math.sqrt(
                        avgResult.reduce((sum, val) => sum + val * val, 0),
                      );
                      if (magnitude === 0) magnitude = 1;
                      const normalized = avgResult.map(
                        (val) => val / magnitude,
                      );
                      return { status: "SUCCESS", result: normalized };
                    }
                    return {
                      status: "SUCCESS",
                      result: res1.result.concat(res2.result),
                    };
                  }
                  const text1 =
                    res1.result?.text !== undefined
                      ? res1.result.text
                      : typeof res1.result === "string"
                        ? res1.result
                        : JSON.stringify(res1.result || "");
                  const text2 =
                    res2.result?.text !== undefined
                      ? res2.result.text
                      : typeof res2.result === "string"
                        ? res2.result
                        : JSON.stringify(res2.result || "");
                  return {
                    status: "SUCCESS",
                    result: {
                      text: (text1 || "") + "\n" + (text2 || ""),
                    },
                  };
                } else if (res1.status === "WAIT" || res2.status === "WAIT") {
                  return { status: "WAIT", reason: "BATCH_CHUNK_WAIT" };
                } else if (
                  res1.status === "EXHAUSTED_DELEGATE" ||
                  res2.status === "EXHAUSTED_DELEGATE"
                ) {
                  return res1.status === "EXHAUSTED_DELEGATE" ? res1 : res2;
                }
              } else {
                console.warn(
                  `[aiExecutor] 🪚 Payload format not splittable. Proceeding normally.`,
                );
              }
            } catch (chunkErr) {
              console.warn(
                `[aiExecutor] 🪚 Batch processing chunk failed, continuing with full payload failover...`,
                chunkErr.message,
              );
            }
          }
        }

        if (attempt >= MAX_ATTEMPTS || envelope.excludeRoutes.length >= 6) {
          console.error(
            `[aiExecutor] 🛑 ALL ROUTES EXHAUSTED AFTER ${attempt} ATTEMPTS.`,
          );
          if (encounteredQuotaError) {
            if (lastError) {
              throw new Error(
                "429_QUOTA_EXHAUSTED_ALL_ROUTES: " + lastError.message,
                { cause: lastError },
              );
            }
            throw new Error(
              "429_QUOTA_EXHAUSTED_ALL_ROUTES: Task failed due to severe quota limits across all available models. Triggering upstream requeue.",
            );
          }
          if (envelope.type === "EMBEDDING") {
            return { status: "WAIT", reason: "ALL_ROUTES_EXHAUSTED_RETRY" };
          }

          const isNetworkError =
            lastError &&
            (lastError.message?.includes("fetch failed") ||
              lastError.message?.includes("network timeout") ||
              lastError.message?.includes("ECONNREFUSED") ||
              lastError.message?.includes("socket hang up") ||
              lastError.message?.includes("AbortError"));

          if (isNetworkError) {
            console.error(
              `[aiExecutor] All routes exhausted due to transient network errors. Rethrowing to allow DLQ queue resilience.`,
            );
            throw lastError;
          }

          let userFriendlyPrompt =
            envelope.payload?.lowLatency || envelope.payload || "No Content";
          if (typeof userFriendlyPrompt !== "string")
            userFriendlyPrompt = JSON.stringify(userFriendlyPrompt);

          return {
            status: "EXHAUSTED_DELEGATE",
            reason: "ALL_ROUTES_LOCKED",
            result: {
              instruction: "DELEGATE_TO_CLIENT",
              type: envelope.type,
              prompt: buildFallbackPrompt(userFriendlyPrompt),
            },
          };
        }

        // Continue loop to hit the internal dispatch again with the new excludeRoutes
        continue;
      }

      // Unhandled terminal error
      const errStr = (e.message || "").toUpperCase();
      if (
        errStr.includes("ERR_ALL_COORDINATES_COOLING") ||
        errStr.includes("ERR_QUOTA_EXHAUSTED")
      ) {
        console.warn(
          `[aiExecutor] 🧊 Quota exhausted. Bubbling up to Distributor queue for automatic retry.`,
        );
        throw e;
      }

      return {
        status: "EXHAUSTED_DELEGATE",
        reason: "NON_RETRYABLE_API_ERROR",
        result: {
          instruction: "DELEGATE_TO_CLIENT",
          type: envelope.type,
          prompt: `[API Error] ${e.message}\n\n${typeof envelope.payload === "string" ? envelope.payload : JSON.stringify(envelope.payload)}`,
        },
      };
    }
  }

  if (encounteredQuotaError) {
    if (lastError) {
      throw new Error("429_QUOTA_EXHAUSTED_ALL_ROUTES: " + lastError.message, {
        cause: lastError,
      });
    }
    throw new Error(
      "429_QUOTA_EXHAUSTED_ALL_ROUTES: Task failed due to severe quota limits across all available models. Triggering upstream requeue.",
    );
  }

  if (envelope.type === "EMBEDDING") {
    return { status: "WAIT", reason: "MAX_FAILOVER_ATTEMPTS_REACHED" };
  }

  let basePrompt =
    envelope.payload?.lowLatency || envelope.payload || "No Content";
  if (typeof basePrompt !== "string") basePrompt = JSON.stringify(basePrompt);

  return {
    status: "EXHAUSTED_DELEGATE",
    reason: "MAX_FAILOVER_ATTEMPTS_REACHED",
    result: {
      instruction: "DELEGATE_TO_CLIENT",
      type: envelope.type,
      prompt: buildFallbackPrompt(basePrompt),
    },
  };
}
