import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import path from "node:path";
import fs from "node:fs";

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

function extractModelActionVerbs(apiModel = {}, name = "") {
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

function buildDynamicCapabilitiesCloud(modelsList = []) {
  const actionCounts = {};
  const totalModels = modelsList.length;
  for (const model of modelsList) {
    const actions =
      model.capabilities || model.supportedActions || model.methods || [];
    const uniqueActions = new Set(actions.map((a) => a.toLowerCase()));
    for (const action of uniqueActions) {
      actionCounts[action] = (actionCounts[action] || 0) + 1;
    }
  }
  return {
    updatedAt: new Date().toISOString(),
    totalModels,
    actionFrequencies: actionCounts,
    actionCloud: Object.entries(actionCounts)
      .sort((a, b) => b[1] - a[1])
      .reduce((acc, [k, v]) => {
        acc[k] = {
          count: v,
          documentFrequency: totalModels > 0 ? v / totalModels : 0,
        };
        return acc;
      }, {}),
  };
}

function getModelTier(name) {
  const lowerName = name.toLowerCase();
  if (lowerName.includes("flash-lite")) return "flash-lite";
  if (lowerName.includes("flash")) return "flash";
  if (lowerName.includes("pro")) return "pro";
  if (lowerName.includes("embedding")) return "embedding";
  if (lowerName.includes("aqa")) return "aqa";
  return "unknown";
}

function extractMatrixKeys(env = process.env) {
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
          trackId: match[1],
        });
      }
    }
  });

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

async function listModels() {
  console.log(
    "[Script] Initializing model check (Multi-Key Implementation)...",
  );
  const envPath = process.env.ENV_PATH || path.join(process.cwd(), ".env");
  dotenv.config({ path: envPath });

  // 1. The Truth Fix (Dashboard Injection)
  let limitsDict = {};
  try {
    const limitsRaw = fs.readFileSync(
      path.join(process.cwd(), "server", "aistudio-limits.json"),
      "utf8",
    );
    const limitsData = JSON.parse(limitsRaw);
    if (Array.isArray(limitsData)) {
      for (const item of limitsData) {
        if (item.name) limitsDict[item.name.replace("models/", "")] = item;
      }
    } else {
      for (const [key, val] of Object.entries(limitsData)) {
        limitsDict[key.replace("models/", "")] = val;
      }
    }
  } catch (e) {
    console.warn(
      "[Warning] Could not read server/aistudio-limits.json, proceeding with empty limits dictionary:",
      e.message,
    );
  }

  // 2. The SPOF Fix (Multi-Key Scanner) - Aligned with Dynamic Horizontal Matrix
  const keys = extractMatrixKeys(process.env).map((account) => account.key);

  if (keys.length === 0) {
    console.error(
      "[Error] No GEMINI_API_KEY or GEMINI_KEY_* found in environment.",
    );
    return;
  }

  let modelsResponse = null;
  let activeGenAI = null;

  for (const key of keys) {
    try {
      const genAI = new GoogleGenAI({ apiKey: key });
      console.log("Checking available models via official SDK using a key...");
      const tempResponse = await genAI.models.list();
      // Ensure we can iterate it or it has data
      modelsResponse = [];
      for await (const m of tempResponse) {
        modelsResponse.push(m);
      }
      activeGenAI = genAI;
      break; // Success!
    } catch (e) {
      console.warn(
        "Key failed to fetch models. Trying next key. Error:",
        e.message,
      );
    }
  }

  if (!modelsResponse || !activeGenAI) {
    console.error("[Error] All keys failed to fetch models.");
    return;
  }

  try {
    const inventory = {
      updatedAt: new Date().toISOString(),
      categories: {
        REASONING: [],
        FLASH: [],
        LITE: [],
        EMBEDDING: [],
      },
      all: [],
    };

    console.log("Testing Gemini Models for active quota availability...");

    for (const m of modelsResponse) {
      const name = m.name.replace("models/", "");
      const methods = m.supportedGenerationMethods || m.supportedActions || [];
      const capabilities = extractModelActionVerbs(m, name);

      // 3. The 0-Quota Purge & Heuristic Fallback
      let meta = limitsDict[name];
      let rpm = meta?.rpm;
      let tpm = meta?.tpm;
      let rpd = meta?.rpd;
      let inputTokenLimit = meta?.inputTokenLimit;
      let description = meta?.description || m.description;

      if (meta) {
        if (rpm === 0 || rpm === null || rpm === undefined) {
          console.log(
            `❌ ${name} (Dropped: 0 or null RPM in limits dictionary)`,
          );
          continue;
        }
      } else {
        // No match found -> Heuristic Fallback
        const tier = getModelTier(name);
        let sumRpm = 0,
          sumTpm = 0,
          count = 0;
        for (const [k, v] of Object.entries(limitsDict)) {
          if (getModelTier(k) === tier && v.rpm > 0) {
            sumRpm += v.rpm;
            sumTpm += v.tpm || 0;
            count++;
          }
        }
        if (count > 0) {
          rpm = Math.floor(sumRpm / count);
          tpm = Math.floor(sumTpm / count);
        }

        if (rpm === 0 || rpm === null || rpm === undefined) {
          console.log(
            `❌ ${name} (Dropped: Heuristic fallback yielded 0 RPM for tier '${tier}')`,
          );
          continue;
        }
      }

      let isAvailable = true;

      // Skip non-standard text actions during quick probe
      const hasLiveOrMedia = capabilities.some((c) =>
        ["bidi", "clip", "compose", "transcribe", "synthesize"].includes(
          c.toLowerCase(),
        ),
      );
      if (
        !hasLiveOrMedia &&
        !name.includes("embedding") &&
        !name.includes("aqa")
      ) {
        try {
          // Test availability
          await activeGenAI.models.generateContent({
            model: name,
            contents: "hi",
          });
        } catch (err) {
          // Broaden Capability Error Catching: ANY error marks it as failed
          isAvailable = false;
        }
      }

      if (isAvailable) {
        // Merge Missing Metadata
        const entry = {
          name,
          methods,
          capabilities,
          supportsThinkingLevel:
            capabilities.includes("thinking") ||
            capabilities.includes("reason"),
          rpm,
          tpm,
          rpd,
          inputTokenLimit,
          description,
        };
        inventory.all.push(entry);

        if (
          capabilities.includes("embed") ||
          capabilities.includes("embedcontent") ||
          name.includes("embedding")
        ) {
          inventory.categories.EMBEDDING.push(entry);
        } else if (name.includes("lite") || name.includes("nano")) {
          inventory.categories.LITE.push(entry);
        } else if (
          name.includes("pro") ||
          capabilities.includes("reason") ||
          capabilities.includes("thinking")
        ) {
          inventory.categories.REASONING.push(entry);
        } else {
          inventory.categories.FLASH.push(entry);
        }
        console.log(`✅ ${name} [${capabilities.join(", ")}] (RPM: ${rpm})`);
      } else {
        console.log(`❌ ${name} (Unavailable / Failed Capability Probe)`);
      }
    }

    // Write to server/modelInventory.json
    const inventoryPath = path.join(
      process.cwd(),
      "server",
      "modelInventory.json",
    );
    fs.writeFileSync(inventoryPath, JSON.stringify(inventory, null, 2));
    console.log(
      `\n[Script] Verified active inventory persisted to: ${inventoryPath}`,
    );

    const dynCloudPath = path.join(
      process.cwd(),
      "server",
      "dynamicCapabilities.json",
    );
    const dynamicCloud = buildDynamicCapabilitiesCloud(inventory.all);
    fs.writeFileSync(dynCloudPath, JSON.stringify(dynamicCloud, null, 2));
    console.log(
      `[Script] Dynamic capabilities cloud persisted to: ${dynCloudPath}`,
    );
  } catch (error) {
    console.error("Error listing models:", error);
  }
}

listModels();
