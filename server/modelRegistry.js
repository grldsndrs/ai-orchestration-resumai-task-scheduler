import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "url";
import { exec, execSync } from "node:child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const INVENTORY_FILE = path.join(__dirname, "modelInventory.json");
const DYNAMIC_CAPABILITIES_FILE = path.join(
  __dirname,
  "dynamicCapabilities.json",
);

// Action verbs and action tokens for lightweight filtering (verbs/actions ONLY, NO nouns/model names)
const ACTION_VERB_PATTERNS = [
  "generate",
  "bidi",
  "embed",
  "translate",
  "stream",
  "predict",
  "edit",
  "reason",
  "think",
  "count",
  "cache",
  "batch",
  "summarize",
  "search",
  "answer",
  "transcribe",
  "synthesize",
  "compose",
  "clip",
  "process",
  "chat",
  "code",
];

/**
 * Extracts action verbs and supported operational actions from a model's profile.
 * Focuses on verbs/action words, filtering out nouns, brand names, and stop words.
 */
export function extractModelActionVerbs(apiModel = {}, name = "") {
  const actions = new Set();
  const directActions =
    apiModel.supportedActions ||
    apiModel.supportedGenerationMethods ||
    apiModel.methods ||
    [];
  for (const act of directActions) {
    if (typeof act === "string" && act.trim()) {
      actions.add(act.trim());
      const parts = act
        .replace(/([A-Z])/g, " $1")
        .toLowerCase()
        .split(/[\s_-]+/);
      for (const part of parts) {
        if (ACTION_VERB_PATTERNS.includes(part)) actions.add(part);
      }
    }
  }
  const textCorpus =
    `${apiModel.displayName || ""} ${apiModel.description || ""} ${name}`.toLowerCase();
  const words = textCorpus.split(/[^a-z0-9]+/);
  for (const word of words) {
    if (ACTION_VERB_PATTERNS.includes(word)) actions.add(word);
  }
  if (apiModel.thinking === true) {
    actions.add("thinking");
    actions.add("reason");
  }
  return Array.from(actions);
}

let inMemoryDynamicCapabilities = null;

function loadDynamicCapabilities() {
  if (inMemoryDynamicCapabilities) return inMemoryDynamicCapabilities;
  try {
    if (fs.existsSync(DYNAMIC_CAPABILITIES_FILE)) {
      inMemoryDynamicCapabilities = JSON.parse(
        fs.readFileSync(DYNAMIC_CAPABILITIES_FILE, "utf8"),
      );
      return inMemoryDynamicCapabilities;
    }
  } catch (e) {}
  return null;
}

// Pre-load dynamic capabilities into memory on startup
try {
  loadDynamicCapabilities();
} catch (e) {}

export const MODEL_PHASES = {
  PREVIEW: "preview",
  LATEST: "latest",
  STABLE: "stable",
};

const runtimeBackgroundBlacklist = new Set();
const runtimeExhaustedModels = new Set();

// Latch to prevent concurrent background inventory syncs during a 404 cascade
let isBackgroundSyncActive = false;

// Quota Bucket Exhaustion Ledger: tracks 429/403 errors at the Bucket boundary (${trackId}::${carFamily})
const exhaustedBuckets = new Map(); // `${trackId}::${carFamily}` -> expiry timestamp (0 = hard/permanent)

export function markBucketExhausted(trackId, carFamily, ttlMs = 60000) {
  if (!trackId || !carFamily) return;
  const bucketKey = `${trackId}::${carFamily}`;
  const expiry = ttlMs > 0 ? Date.now() + ttlMs : 0;
  exhaustedBuckets.set(bucketKey, expiry);
  console.log(
    `[Matrix/Registry] ⏱️ Marked bucket ${bucketKey} as EXHAUSTED (${ttlMs > 0 ? `cooling for ${ttlMs / 1000}s` : "DEAD/HARD"}).`,
  );
}

export function markBucketHardExhausted(trackId, carFamily) {
  markBucketExhausted(trackId, carFamily, 0);
}

export function isBucketExhausted(trackId, carFamily) {
  if (!trackId || !carFamily) return false;
  const bucketKey = `${trackId}::${carFamily}`;
  if (!exhaustedBuckets.has(bucketKey)) return false;
  const expiry = exhaustedBuckets.get(bucketKey);
  if (expiry === 0) return true;
  if (Date.now() < expiry) return true;
  exhaustedBuckets.delete(bucketKey);
  console.log(
    `[Matrix/Registry] 🔄 Bucket ${bucketKey} cooldown expired, returned to pool.`,
  );
  return false;
}

export function getExhaustedBuckets() {
  const active = [];
  const now = Date.now();
  for (const [key, expiry] of exhaustedBuckets.entries()) {
    if (expiry === 0 || now < expiry) {
      active.push(key);
    } else {
      exhaustedBuckets.delete(key);
    }
  }
  return active;
}

export function clearExhaustedBuckets() {
  exhaustedBuckets.clear();
}

/**
 * Returns shortest remaining cooling time (in ms) across all temporarily
 * exhausted buckets. Used by S7_YIELD_TIME to calculate sleep duration.
 */
export function getShortestCoolingTimer() {
  const now = Date.now();
  let shortest = Infinity;
  for (const [key, expiry] of exhaustedBuckets.entries()) {
    if (expiry === 0) continue; // DEAD buckets don't cool
    if (now >= expiry) {
      exhaustedBuckets.delete(key);
      console.log(`[Matrix/Registry] 🔄 Bucket ${key} cooldown expired.`);
      continue;
    }
    const remaining = expiry - now;
    if (remaining < shortest) shortest = remaining;
  }
  return shortest === Infinity ? 0 : shortest;
}

export function markModelExhausted(modelName) {
  if (modelName) {
    const lowerName = modelName.toLowerCase();

    // Only trigger the background sync if this is a newly discovered dead model
    if (!runtimeExhaustedModels.has(lowerName)) {
      runtimeExhaustedModels.add(lowerName);
      console.log(
        `[Matrix/Registry] 💀 Marked model ${modelName} as DEAD/EXHAUSTED for this runtime.`,
      );

      // Event-Driven Background Sync (Fire and Forget)
      if (!isBackgroundSyncActive) {
        isBackgroundSyncActive = true;
        console.log(
          `[Matrix/Registry] 🔄 404 Detected. Spawning async inventory re-sync.`,
        );

        Promise.resolve().then(async () => {
          try {
            // Attempt to call the internal initialization/sync function.
            if (typeof loadInventory === "function") {
              await loadInventory();
            }
            console.log(
              `[Matrix/Registry] ✅ Background inventory re-sync complete.`,
            );
          } catch (e) {
            console.error(`[Matrix/Registry] ❌ Background sync failed:`, e);
          } finally {
            isBackgroundSyncActive = false;
          }
        });
      }
    }
  }
}

export function markModelBackgroundIncompatible(modelName) {
  if (modelName) {
    runtimeBackgroundBlacklist.add(modelName.toLowerCase());
  }
}

export function canStepDownLane(capabilityVector) {
  const current = (
    capabilityVector?.minReasoningLevel ||
    capabilityVector?.lane ||
    "FAST"
  ).toUpperCase();
  return current === "HIGH" || current === "FAST";
}

export function stepDownLane(capabilityVector) {
  if (!capabilityVector) return;
  const current = (
    capabilityVector.minReasoningLevel ||
    capabilityVector.lane ||
    "FAST"
  ).toUpperCase();
  if (current === "HIGH") {
    capabilityVector.minReasoningLevel = "FAST";
    capabilityVector.lane = "FAST";
  } else if (current === "FAST") {
    capabilityVector.minReasoningLevel = "EFFICIENT";
    capabilityVector.lane = "EFFICIENT";
  }
  console.log(
    `[Matrix/Registry] ⬇️ Stepped down LANE to ${capabilityVector.minReasoningLevel}`,
  );
}

export function stepDownTrailer(capabilityVector) {
  if (!capabilityVector) return;
  if (
    capabilityVector.trailerAlias === "thinking-high" ||
    capabilityVector.thinkingLevel === "HIGH"
  ) {
    capabilityVector.trailerAlias = "thinking-low";
    capabilityVector.thinkingLevel = "LOW";
  } else if (
    capabilityVector.trailerAlias === "thinking-low" ||
    capabilityVector.thinkingLevel === "LOW"
  ) {
    capabilityVector.trailerAlias = "preview";
    capabilityVector.thinkingLevel = "none";
  } else {
    capabilityVector.trailerAlias = "latest";
    capabilityVector.thinkingLevel = "none";
  }
  console.log(
    `[Matrix/Registry] ⬇️ Stepped down TRAILER to ${capabilityVector.trailerAlias}`,
  );
}

/**
 * In-Memory Model Catalog (Data Table Architecture)
 * Decouples raw inventory processing from request-time coordinate resolution.
 */
export const ModelCatalog = {
  state: {
    HIGH: [],
    FAST: [],
    EFFICIENT: [],
  },

  initialize() {
    try {
      const inventory = loadInventory();
      if (
        !inventory ||
        !Array.isArray(inventory.all) ||
        inventory.all.length === 0
      ) {
        console.warn(
          "[ModelCatalog] ⚠️ No models in inventory during initialization.",
        );
        return;
      }

      const dynCloud = loadDynamicCapabilities() || {};
      const actionCloud = dynCloud.actionCloud || {};

      // Score every model using the actionCloud capability weights
      const scoredModels = inventory.all.map((m) => {
        const modelCaps = new Set(
          (m.capabilities || m.supportedActions || m.methods || []).map((c) =>
            String(c).toLowerCase(),
          ),
        );
        if (m.supportsThinkingLevel || m.thinking === true) {
          modelCaps.add("thinking");
          modelCaps.add("reason");
        }

        let score = 0;
        for (const [actionKey, meta] of Object.entries(actionCloud)) {
          const df = meta.documentFrequency;
          if (modelCaps.has(actionKey)) {
            if (actionKey === "generatecontent" || actionKey === "generate") {
              score += 20000000;
            } else if (actionKey === "thinking" || actionKey === "reason") {
              score += 15000000;
            } else if (df <= 0.2) {
              score -= (1 - df) * 5000000;
            } else {
              score += df * 1000000;
            }
          }
        }

        // Models lacking core capabilities like generatecontent (e.g. experimental streaming models)
        // must mathematically score below standard models
        const hasGenerateContent =
          modelCaps.has("generatecontent") || modelCaps.has("generate");
        if (!hasGenerateContent) {
          score -= 50000000;
        }

        // Thinking capability boost
        if (
          m.supportsThinkingLevel ||
          modelCaps.has("thinking") ||
          modelCaps.has("reason")
        ) {
          score += 10000000;
        }

        // Token capacity contribution
        score +=
          (m.inputTokenLimit || 0) / 1000 + (m.outputTokenLimit || 0) / 1000;

        return {
          model: m,
          score,
          provider: getModelProvider(m.name),
        };
      });

      // Sort entire scored inventory descending by score
      scoredModels.sort((a, b) => b.score - a.score);

      const sortedGoogle = scoredModels
        .filter((item) => item.provider === "Google")
        .map((item) => item.model);
      const sortedFoundry = scoredModels
        .filter(
          (item) => item.provider === "Foundry" || item.provider === "Azure",
        )
        .map((item) => item.model);

      // Distribute Google models into semantic lanes based on token limits & capability flags
      let googleHigh = sortedGoogle.filter(
        (m) =>
          Boolean(
            m.supportsThinkingLevel ||
            (m.capabilities &&
              (m.capabilities.includes("thinking") ||
                m.capabilities.includes("reason"))),
          ) ||
          (m.inputTokenLimit && m.inputTokenLimit >= 2000000),
      );
      let googleFast = sortedGoogle.filter(
        (m) =>
          !googleHigh.includes(m) &&
          m.inputTokenLimit &&
          m.inputTokenLimit >= 1000000,
      );
      let googleEfficient = sortedGoogle.filter(
        (m) => !googleHigh.includes(m) && !googleFast.includes(m),
      );

      // Proportional division fallback if thresholds are empty
      if (
        googleHigh.length === 0 &&
        googleFast.length === 0 &&
        googleEfficient.length === 0 &&
        sortedGoogle.length > 0
      ) {
        const third = Math.ceil(sortedGoogle.length / 3);
        googleHigh = sortedGoogle.slice(0, third);
        googleFast = sortedGoogle.slice(third, third * 2);
        googleEfficient = sortedGoogle.slice(third * 2);
      }

      // Ensure no lane is empty by borrowing from adjacent lanes
      if (googleHigh.length === 0)
        googleHigh =
          googleFast.length > 0
            ? googleFast
            : googleEfficient.length > 0
              ? googleEfficient
              : [{ name: "gemini-1.5-pro", inputTokenLimit: 2000000 }];
      if (googleFast.length === 0) googleFast = googleHigh;
      if (googleEfficient.length === 0) googleEfficient = googleFast;

      // Distribute Foundry models into semantic lanes
      let foundryHigh = sortedFoundry.filter(
        (m) =>
          Boolean(
            m.supportsThinkingLevel ||
            (m.capabilities &&
              (m.capabilities.includes("thinking") ||
                m.capabilities.includes("reason"))),
          ) ||
          (m.inputTokenLimit &&
            m.inputTokenLimit >= 128000 &&
            !m.name.toLowerCase().includes("mini")),
      );
      let foundryFast = sortedFoundry.filter(
        (m) =>
          !foundryHigh.includes(m) &&
          m.inputTokenLimit &&
          m.inputTokenLimit >= 128000,
      );
      let foundryEfficient = sortedFoundry.filter(
        (m) => !foundryHigh.includes(m) && !foundryFast.includes(m),
      );

      if (
        foundryHigh.length === 0 &&
        foundryFast.length === 0 &&
        foundryEfficient.length === 0 &&
        sortedFoundry.length > 0
      ) {
        const third = Math.ceil(sortedFoundry.length / 3);
        foundryHigh = sortedFoundry.slice(0, third);
        foundryFast = sortedFoundry.slice(third, third * 2);
        foundryEfficient = sortedFoundry.slice(third * 2);
      }

      // Persist materialized views in state
      this.state.HIGH = [...googleHigh, ...foundryHigh];
      this.state.FAST = [...googleFast, ...foundryFast];
      this.state.EFFICIENT = [...googleEfficient, ...foundryEfficient];

      console.log(
        `[ModelCatalog] 📚 Initialized materialized views: HIGH=${this.state.HIGH.length}, FAST=${this.state.FAST.length}, EFFICIENT=${this.state.EFFICIENT.length}`,
      );
    } catch (e) {
      console.error("[ModelCatalog] ❌ Failed to initialize catalog:", e);
    }
  },

  query(criteria = {}) {
    const lane = criteria.lane || "FAST";
    const provider = criteria.provider || null;
    const precomputed = this.state[lane] || this.state.FAST || [];
    if (!provider) return precomputed;
    return precomputed.filter((m) => {
      const mProv = getModelProvider(m.name);
      if (provider === "Foundry") {
        return mProv === "Foundry" || mProv === "Azure";
      }
      return mProv === provider;
    });
  },
};

export function extractMatrixKeys(env = process.env) {
  const isValidKey = (k) =>
    k &&
    k.length >= 10 &&
    !k.includes("MOCK") &&
    !k.includes("REPLACE") &&
    !k.includes("TODO") &&
    !k.includes("MY_GEMINI_API_KEY") &&
    !k.includes("YOUR_") &&
    !k.includes("MICROSOFT_FOUNDRY_KEY");

  const googleAccounts = [];
  const nexusKeyPattern = /^GEMINI_KEY_([A-Z0-9]+_nexus[0-9]+)_/i;

  Object.keys(env).forEach((envKey) => {
    const match = envKey.match(nexusKeyPattern);
    if (match) {
      const keyVal = env[envKey];
      if (isValidKey(keyVal)) {
        googleAccounts.push({
          key: keyVal,
          trackId: match[1], // e.g. A4_nexus0
        });
      }
    }
  });

  // Fallback for standard or single-key environments if dynamic regex keys are not present
  if (googleAccounts.length === 0) {
    const fallbackKeys = [
      env.GEMINI_API_KEY,
      env.GEMINI_API_KEY_2,
      env.GEMINI_API_KEY_3,
      env.API_KEY,
    ].filter(isValidKey);

    fallbackKeys.forEach((key, idx) => {
      googleAccounts.push({
        key,
        trackId: `Google_Key_${idx}`,
      });
    });
  }

  return googleAccounts;
}

let currentKeyIndex = 0;

export function advanceKeyIndex(totalKeys) {
  if (totalKeys > 0) {
    currentKeyIndex = (currentKeyIndex + 1) % totalKeys;
  }
}

export function getCurrentKeyIndex() {
  return currentKeyIndex;
}

/**
 * CoordinateResolver implementing the Train/Car/Trailer paradigm.
 * Returns a MatrixCoordinate matching:
 * interface MatrixCoordinate {
 *   lane: 'HIGH' | 'FAST' | 'EFFICIENT';
 *   trackId: string;
 *   carFamily: string;
 *   trailerAlias: string;
 *   provider: 'Google' | 'Foundry';
 * }
 */
export class CoordinateResolver {
  static globalRoundRobinCounter = 0;

  /**
   * Returns an ordered iterator/list of coordinates matching the strict hierarchy:
   * Lane (Requested -> Fallbacks) -> Car (in Lane) -> All Keys (starting at current pointer)
   */
  static getOrderedTraversal(
    capabilityVector = {},
    exhaustedLedger = new Set(),
  ) {
    // Ensure catalog is populated
    if (
      ModelCatalog.state.HIGH.length === 0 &&
      ModelCatalog.state.FAST.length === 0 &&
      ModelCatalog.state.EFFICIENT.length === 0
    ) {
      ModelCatalog.initialize();
    }

    const googleAccounts = extractMatrixKeys(process.env);
    const totalKeys = googleAccounts.length;
    if (totalKeys === 0) return [];

    const requestedReasoning =
      capabilityVector?.minReasoningLevel ||
      capabilityVector?.lane ||
      "FAST";

    const targetLane =
      requestedReasoning === "HIGH"
        ? "HIGH"
        : requestedReasoning === "EFFICIENT"
          ? "EFFICIENT"
          : "FAST";

    const laneHierarchy =
      targetLane === "HIGH"
        ? ["HIGH", "FAST", "EFFICIENT"]
        : targetLane === "EFFICIENT"
          ? ["EFFICIENT", "FAST", "HIGH"]
          : ["FAST", "HIGH", "EFFICIENT"];

    const orderedCoordinates = [];
    const startKeyIdx = currentKeyIndex % totalKeys;

    // Reorder keys starting from the current active key index
    const orderedAccounts = [
      ...googleAccounts.slice(startKeyIdx),
      ...googleAccounts.slice(0, startKeyIdx),
    ];

    for (const lane of laneHierarchy) {
      const models = ModelCatalog.query({ lane, provider: "Google" });

      for (const model of models) {
        const exactName = model.name.replace("models/", "");
        const carFamily = exactName;

        for (const account of orderedAccounts) {
          const bucketKey = `${account.trackId}::${carFamily}`;

          const isBlocked =
            (exhaustedLedger && typeof exhaustedLedger.has === "function"
              ? exhaustedLedger.has(bucketKey)
              : Array.isArray(exhaustedLedger)
                ? exhaustedLedger.includes(bucketKey)
                : false) || isBucketExhausted(account.trackId, carFamily);

          // Check if key+car bucket is already recorded as exhausted
          if (!isBlocked) {
            orderedCoordinates.push({
              lane,
              trackId: account.trackId,
              carFamily,
              trailerAlias: "exact",
              provider: "Google",
              key: account.key,
              id: `Google:${account.trackId}:${lane}:${carFamily}:exact`,
              modelName: exactName,
            });
          }
        }
      }
    }

    return orderedCoordinates;
  }

  static getAvailableCoordinates(
    capabilityVector = {},
    exhaustedLedger = null,
  ) {
    return this.getOrderedTraversal(
      capabilityVector,
      exhaustedLedger || new Set(),
    );
  }

  static resolve(capabilityVector = {}, arg2 = 0, arg3 = null) {
    let iteration = 0;
    let exhaustedLedger = new Set();
    if (typeof arg2 === "number") {
      iteration = arg2;
      if (arg3) exhaustedLedger = arg3;
    } else if (arg2 && typeof arg2 === "object") {
      exhaustedLedger = arg2;
      if (typeof arg3 === "number") iteration = arg3;
    }

    const ordered = this.getOrderedTraversal(capabilityVector, exhaustedLedger);
    if (!ordered || ordered.length === 0) {
      console.warn(
        "[CoordinateResolver] ⚠️ NO AVAILABLE COORDINATES FOUND for capability vector:",
        capabilityVector,
      );
      console.warn(
        "[CoordinateResolver] Active Exhausted Buckets:",
        getExhaustedBuckets(),
      );
      return null;
    }

    const selected = ordered[iteration % ordered.length];
    console.log(
      `[CoordinateResolver] 🎯 Resolved coordinate (Index ${iteration % ordered.length}/${ordered.length}): Lane=${selected.lane}, Track=${selected.trackId}, Car=${selected.carFamily}, Trailer=${selected.trailerAlias}, Provider=${selected.provider}`,
    );
    return selected;
  }
}

/**
 * Loads inventory safely from disk
 */
function loadInventory() {
  try {
    if (!fs.existsSync(INVENTORY_FILE)) {
      console.warn("[Registry] Inventory not found. Syncing synchronously...");
      execSync("node scripts/list-gemini-models.js", { stdio: "inherit" });
    }

    let data = JSON.parse(fs.readFileSync(INVENTORY_FILE, "utf8"));

    if (!data || !data.all) {
      console.warn("[Registry] Inventory empty. Syncing synchronously...");
      execSync("node scripts/list-gemini-models.js", { stdio: "inherit" });
      data = JSON.parse(fs.readFileSync(INVENTORY_FILE, "utf8"));
    }
    return data;
  } catch (e) {
    console.error("[Registry] Failed to load or sync inventory:", e.message);
  }
  return null;
}

/**
 * Standard model metadata parser that derives version, family, supportsThinkingLevel, and capabilities.
 * @param {string|object} item
 * @returns {object} Standardized model metadata
 */
export function parseModelMetadata(item) {
  const name = typeof item === "string" ? item : item?.name || "";
  if (!name) {
    return {
      name: "",
      family: "unknown",
      version: null,
      supportsThinkingLevel: false,
      capabilities: [],
    };
  }

  const lower = name.toLowerCase();

  let family = lower.split("-")[0] || "unknown";
  let version = null;
  const verMatch = lower.match(/(\d+\.\d+|\b\d+\b)/);
  if (verMatch) {
    version = parseFloat(verMatch[1]);
  }

  const supportsThinkingLevel =
    Boolean(
      item && typeof item === "object" && item.supportsThinkingLevel === true,
    ) ||
    Boolean(
      item &&
      typeof item === "object" &&
      item.capabilities &&
      (item.capabilities.includes("thinking") ||
        item.capabilities.includes("reason")),
    );

  const capabilities =
    typeof item === "object" &&
    Array.isArray(item.capabilities) &&
    item.capabilities.length > 0
      ? item.capabilities
      : extractModelActionVerbs(typeof item === "object" ? item : {}, name);

  const base = typeof item === "object" ? { ...item } : { name };
  base.family = family;
  base.version = version;
  base.supportsThinkingLevel = supportsThinkingLevel;
  base.capabilities = capabilities;
  base.description =
    base.description ||
    `Family: ${family}, Version: ${version !== null ? version : "Unknown"}, Supports Thinking: ${supportsThinkingLevel ? "Yes" : "No"}`;
  return base;
}

/**
 * Retrieves queryable model metadata from modelInventory.json or standard fallback.
 * @param {string} modelName
 * @returns {object} Standardized queryable model metadata
 */
export function getModelMetadata(modelName) {
  if (!modelName) return parseModelMetadata("");
  const cleanName = modelName.replace(/^models\//, "");
  const inventory = loadInventory();
  if (inventory) {
    let found = null;
    if (inventory.all) found = inventory.all.find((m) => m.name === cleanName);
    if (found) return parseModelMetadata(found);
  }
  return parseModelMetadata(cleanName);
}

/**
 * @param {string} modelName
 * @returns {boolean}
 */
export function supportsThinkingLevel(modelName) {
  const meta = getModelMetadata(modelName);
  return Boolean(meta?.supportsThinkingLevel);
}

/**
 * Retrieves all model metadata objects from inventory.
 * @returns {Array<object>}
 */
export function getAllModelsMetadata() {
  const inventory = loadInventory();
  if (!inventory) return [];
  const list = inventory.all || [];
  return list.map((m) => parseModelMetadata(m));
}

let isSyncing = false;
export function triggerInventorySync() {
  if (isSyncing) return;
  isSyncing = true;
  console.log("[Registry] Triggering asynchronous inventory sync...");
  exec("node scripts/list-gemini-models.js", (err, stdout, stderr) => {
    if (err) {
      console.error("[Registry] list-gemini-models sync failed:", err.message);
    } else {
      console.log("[Registry] list-gemini-models sync complete.");
      ModelCatalog.initialize();
    }
    exec(
      "node scripts/Azure_foundry_provisioner.js --update-inventory",
      (err2, stdout2, stderr2) => {
        if (err2) {
          console.error("[Registry] Azure_foundry_provisioner sync failed:", err2.message);
        } else {
          console.log("[Registry] Azure_foundry_provisioner sync complete.");
          ModelCatalog.initialize();
        }
        isSyncing = false;
      },
    );
  });
}

export function getModelProvider(modelName) {
  try {
    const p = path.join(process.cwd(), "model-routing-map.json");
    if (fs.existsSync(p)) {
      const routingMap = JSON.parse(fs.readFileSync(p, "utf8"));
      if (routingMap[modelName]) return "Foundry";
    }
  } catch (e) {}
  return "Google";
}

/**
 * Resolves models based on dynamic action cloud ranking, phases, and fallback rules.
 * @param {object} criteria
 * @param {string} phase
 * @param {number} iteration
 * @param {string} targetProvider
 * @returns {string} model name
 */
export function resolveModelByCapability(
  cube,
  phase,
  iteration = 0,
  targetProvider = null,
) {
  if (!cube) cube = { thinking: false };
  const thinking = cube.thinking || false;
  const minTokens = cube.minInputTokens || 0;
  const isLocal = cube.isLocal || false;

  const inventory = loadInventory();
  if (!inventory || !inventory.all)
    throw new Error("No models available in model inventory.");

  const dynCloud = loadDynamicCapabilities() || {};
  const actionCloud = dynCloud.actionCloud || {};

  const filtered = inventory.all.filter((m) => {
    // Enforce provider
    if (targetProvider && getModelProvider(m.name) !== targetProvider)
      return false;

    // Enforce thinking capability requirement
    const modelThinking = Boolean(
      m.supportsThinkingLevel ||
      (m.capabilities &&
        (m.capabilities.includes("thinking") ||
          m.capabilities.includes("reason"))),
    );
    if (thinking && !modelThinking) return false;

    // Ensure token limits
    if (minTokens > 0) {
      // we use 0.8 safety factor
      if (m.inputTokenLimit && m.inputTokenLimit < minTokens * 0.8)
        return false;
    }

    if (cube.requiresBackground) {
      const lowerName = m.name.toLowerCase();
      if (runtimeBackgroundBlacklist.has(lowerName)) {
        return false;
      }
    }

    const lowerName = m.name.toLowerCase();
    if (runtimeExhaustedModels.has(lowerName)) {
      return false;
    }

    return true;
  });

  if (filtered.length === 0) {
    // fallback to anything if constraints too strict
    return inventory.all[iteration % inventory.all.length].name;
  }

  // Determine required action verbs from request intent/cube
  const requiredActions = new Set();
  if (Array.isArray(cube.requiredActions)) {
    cube.requiredActions.forEach((a) =>
      requiredActions.add(String(a).toLowerCase()),
    );
  }
  if (thinking) {
    requiredActions.add("thinking");
    requiredActions.add("reason");
  }
  if (cube.modality === "EMBEDDING") {
    requiredActions.add("embedcontent");
    requiredActions.add("embed");
  } else if (cube.modality === "AUDIO" || cube.isVoiceChat || cube.realtime) {
    requiredActions.add("bidigeneratecontent");
    requiredActions.add("bidi");
  } else {
    // Default to text generation actions
    requiredActions.add("generatecontent");
    requiredActions.add("generate");
  }

  // Build temporary inverted weighting map for the request
  const weightingMap = {};
  for (const [actionKey, meta] of Object.entries(actionCloud)) {
    const df = meta.documentFrequency;
    if (requiredActions.has(actionKey)) {
      // Boost required action verbs heavily (massive positive weight)
      weightingMap[actionKey] = 20000000;
    } else if (df <= 0.2) {
      // Specialization Penalty: rare unrequested verbs receive negative weight
      weightingMap[actionKey] = -(1 - df) * 10000000;
    } else {
      // Standard baseline verbs receive neutral / 0 weight
      weightingMap[actionKey] = 0;
    }
  }
  for (const req of requiredActions) {
    if (!weightingMap[req]) weightingMap[req] = 20000000;
  }

  // Sort by phase matching
  const phaseOrder =
    phase === "preview"
      ? ["preview", "latest", "stable"]
      : phase === "latest"
        ? ["latest", "stable", "preview"]
        : ["stable", "latest", "preview"];

  const scored = filtered.map((m) => {
    const lowerName = m.name.toLowerCase();
    let phaseScore = 0;
    if (lowerName.includes("preview"))
      phaseScore = phaseOrder.indexOf("preview");
    else if (lowerName.includes("latest"))
      phaseScore = phaseOrder.indexOf("latest");
    else phaseScore = phaseOrder.indexOf("stable");

    const modelCaps = new Set(
      (m.capabilities || m.supportedActions || m.methods || []).map((c) =>
        String(c).toLowerCase(),
      ),
    );

    let dynamicScore = 0;
    for (const cap of modelCaps) {
      if (weightingMap[cap] !== undefined) {
        dynamicScore += weightingMap[cap];
      }
    }

    // Heavy penalty if any required action is completely absent
    for (const req of requiredActions) {
      if (!modelCaps.has(req)) {
        dynamicScore -= 10000000;
      }
    }

    // Phase preference and token capacity tie-breakers
    const finalScore =
      dynamicScore - phaseScore * 10000 + (m.inputTokenLimit || 0) / 1000;
    return { model: m, score: finalScore };
  });

  // Sort descending (higher score = best match)
  scored.sort((a, b) => b.score - a.score);
  return scored[iteration % scored.length].model.name;
}
export function getModelName(
  routeId,
  currentPhase = "latest",
  iterationIndex = 0,
  targetProvider = null,
) {
  const QUOTA_CUBES = {
    A: { thinking: true, reasoningEffort: "high", isLocal: false },
    B: { thinking: false, reasoningEffort: "none", isLocal: false },
    C: { thinking: true, reasoningEffort: "medium", isLocal: false },
    D: { thinking: false, reasoningEffort: "none", isLocal: false },
    E: { thinking: false, reasoningEffort: "none", isLocal: false },
    M: { thinking: true, reasoningEffort: "high", isLocal: true },
    CLOUD_REASONING_HIGH: {
      thinking: true,
      reasoningEffort: "high",
      isLocal: false,
      modality: "TEXT",
    },
    CLOUD_REASONING_LOW: {
      thinking: true,
      reasoningEffort: "low",
      isLocal: false,
      modality: "TEXT",
    },
    CLOUD_STANDARD_HIGH: {
      thinking: false,
      reasoningEffort: "none",
      isLocal: false,
      modality: "TEXT",
    },
    CLOUD_STANDARD_LOW: {
      thinking: false,
      reasoningEffort: "none",
      isLocal: false,
      modality: "TEXT",
    },
    LOCAL_REASONING_HIGH: {
      thinking: true,
      reasoningEffort: "high",
      isLocal: true,
      modality: "TEXT",
    },
    LOCAL_STANDARD_LOW: {
      thinking: false,
      reasoningEffort: "none",
      isLocal: true,
      modality: "TEXT",
    },
  };
  return resolveModelByCapability(
    QUOTA_CUBES[routeId] || QUOTA_CUBES["CLOUD_STANDARD_LOW"],
    currentPhase,
    iterationIndex,
    targetProvider,
  );
}

/**
 * Resolves the embedding model from inventory or fallback
 * @returns {string}
 */
export function getEmbeddingModelName() {
  const inventory = loadInventory();
  if (inventory && inventory.all) {
    const allEmb = inventory.all
      .filter((m) => {
        const caps = (m.capabilities || []).map((c) => String(c).toLowerCase());
        return (
          caps.includes("embed") ||
          caps.includes("embedcontent") ||
          caps.includes("asyncbatchembedcontent")
        );
      })
      .map((m) => m.name);
    if (allEmb.length > 0) return allEmb[0];
  }
  throw new Error("No embedding models available in model inventory.");
}

// Initialize Model Catalog on startup
try {
  ModelCatalog.initialize();
} catch (e) {
  console.error("[ModelCatalog] Failed to run initial setup:", e.message);
}
