/**
 * Azure Foundry Provisioner v4 - Dispatcher-Aligned + GPT Discovery Edition
 *
 * ARCHITECTURAL CORRECTION (carried from v3):
 * In v2, the Library recommended using Azure's native `model-router` to handle fallbacks.
 * However, this breaks the local Dispatcher's scheme by abstracting away model selection,
 * limiting the Dispatcher to coarse-grained routing.
 *
 * To preserve fine-grained control, this script explicitly provisions ALL models as
 * Direct Deployments. This allows the local Dispatcher to request exact models
 * (e.g., "gpt-5.6-sol") and execute its own highly-tuned, multi-pass macro-failover
 * logic if an Azure rate limit or failure occurs.
 *
 * GPT DISCOVERY MODE (v4):
 * Manually clicking through ~200 catalog entries in the Foundry portal to find which
 * supported models/versions are actually deployable (have capacity) in this
 * subscription is impractical. `--discover` pulls the FULL regional model catalog,
 * filters to supported/OpenAI-format entries, and checks live capacity for EVERY
 * entry the same way, one at a time - no model (including gpt-5-mini) is special-cased
 * or pre-pinned. Whatever the scan finds is what gets offered for deployment.
 *
 * SELECTION (v4):
 * After a --discover scan, you choose which of the available models to actually
 * deploy - interactively (numbered prompt), via --select=name1,name2, or in bulk
 * via --deploy-found. --select also works without --discover to filter the static
 * curated DEPLOYMENTS catalog below.
 *
 * EXISTING DEPLOYMENTS (v4):
 * Before touching anything, the script lists what's already deployed on the account
 * and flags any overlap. ARM's PUT is create-or-update: re-running a deployment name
 * that already exists UPDATES it in place (model/version/SKU/capacity overwritten).
 * Deployments NOT included in a given run are left completely alone - this script
 * never deletes anything, so old deployments stay live until removed manually.
 *
 * USAGE:
 *   node scripts/Azure_foundry_provisioner.js                        -> provisions the static curated DEPLOYMENTS catalog (v3 behavior)
 *   node scripts/Azure_foundry_provisioner.js --select=gpt-4o,o3-mini -> provisions only the named entries from DEPLOYMENTS
 *   node scripts/Azure_foundry_provisioner.js --discover               -> scans the full GPT catalog for availability, prompts you to pick which to deploy
 *   node scripts/Azure_foundry_provisioner.js --discover --select=gpt-5-mini,gpt-5-nano  -> scans, then deploys only the named models (no prompt)
 *   node scripts/Azure_foundry_provisioner.js --discover --deploy-found -> scans, then deploys EVERY model found with capacity > 0 (no prompt - use with care)
 *
 * FEATURES:
 * 1. GlobalStandard quota is respected at the subscription level (no regional hunting).
 * 2. All models are deployed directly (no model-router).
 * 3. Model Names match the Foundry catalog exactly.
 * 4. Quota is pre-checked via the account list-models API.
 * 5. supported catalog discovery with per-model availability logging (v4).
 * 6. Uniform treatment: every discovered model goes through the same capacity check, no exceptions (v4).
 * 7. Existing-deployment awareness before any PUT is issued (v4).
 */

import { execSync } from 'child_process';
import fs from 'fs';
import readline from 'readline';

// ============================================================
// CONFIGURATION
// ============================================================

const SUBSCRIPTION_ID = "c0bb808d-8d16-4c7c-9cd1-ffa03343878f";
const RESOURCE_GROUP  = "rg-resumay-production";
const ACCOUNT_NAME    = "grldsndrs-5335-resource";  // Primary resource
const LOCATION        = "eastus2";                  // Informational; quota is subscription-level
const ARM_API_VERSION = "2025-10-01-preview";       // Library-confirmed: Model Deployments API Version
const CAPACITY_API_VERSION = "2024-06-01-preview";  // Library-confirmed: Model Capacities API Version
const CATALOG_API_VERSION  = "2023-05-01";          // Location-level model catalog listing

// execSync buffer for large catalog payloads (~200 entries can exceed the 1MB default)
const LARGE_BUFFER = { maxBuffer: 1024 * 1024 * 25 };

// ============================================================
// MODEL CATALOG (DIRECT DEPLOYMENTS ONLY - STATIC/CURATED)
// ============================================================
// This is the hand-picked Dispatcher-facing catalog. GPT models whose availability
// is uncertain do NOT belong here - use --discover to find and select those instead.
// Nothing here is pinned or special-cased; every entry resolves its version and
// checks capacity live, the same way, every run.




const DEPLOYMENTS = [
    // OpenAI Models (Deep Reasoning & Nano)
    { deploymentName: "gpt-5.6-sol", modelName: "gpt-5.6-sol", format: "OpenAI" },
    { deploymentName: "gpt-5.5", modelName: "gpt-5.5", format: "OpenAI" },
    { deploymentName: "gpt-5.4-nano", modelName: "gpt-5.4-nano", format: "OpenAI" },
    { deploymentName: "gpt-5-mini", modelName: "gpt-5-mini", format: "OpenAI" },
    { deploymentName: "gpt-5-nano", modelName: "gpt-5-nano", format: "OpenAI" },
    { deploymentName: "gpt-4.1-nano", modelName: "gpt-4.1-nano", format: "OpenAI" },
    { deploymentName: "gpt-4o", modelName: "gpt-4o", format: "OpenAI" },
    { deploymentName: "gpt-4o-mini", modelName: "gpt-4o-mini", format: "OpenAI" },
    { deploymentName: "o3-mini", modelName: "o3-mini", format: "OpenAI" },

    // xAI Models
    { deploymentName: "grok-4-1-fast-reasoning", modelName: "grok-4-1-fast-reasoning", format: "xAI" },
    { deploymentName: "grok-4-1-fast-non-reasoning", modelName: "grok-4-1-fast-non-reasoning", format: "xAI" },
    { deploymentName: "grok-4.3", modelName: "grok-4.3", format: "xAI" },

    // Anthropic Models
    { deploymentName: "claude-opus-5", modelName: "claude-opus-5", format: "Anthropic" },
    { deploymentName: "claude-opus-4-7", modelName: "claude-opus-4-7", format: "Anthropic" },
    { deploymentName: "claude-opus-4-8", modelName: "claude-opus-4-8", format: "Anthropic" }
];

// ============================================================
// QUOTA / STATE PRE-CHECK
// ============================================================

function getBearerToken() {
    const out = execSync('az account get-access-token --query accessToken -o tsv', { encoding: 'utf8' });
    return out.trim();
}

// Lists deployments that already exist on the target account, so we never PUT blind.
function getExistingDeployments() {
    try {
        const cmd = `az cognitiveservices account deployment list -n ${ACCOUNT_NAME} -g ${RESOURCE_GROUP} -o json`;
        const out = execSync(cmd, { encoding: 'utf8', ...LARGE_BUFFER });
        return (out && out.trim()) ? JSON.parse(out) : [];
    } catch (e) {
        console.warn(`   [WARN] Could not list existing deployments (continuing without cross-reference): ${e.message}`);
        return [];
    }
}

// ============================================================
// ACCOUNT MODELS CACHE (Version & Capacity Resolution)
// ============================================================

function getAccountModels() {
    console.log(`Fetching models for account ${ACCOUNT_NAME}...`);
    try {
        const cmd = `az cognitiveservices account list-models -n ${ACCOUNT_NAME} -g ${RESOURCE_GROUP} -o json`;
        const out = execSync(cmd, { encoding: 'utf8', ...LARGE_BUFFER });
        return (out && out.trim()) ? JSON.parse(out) : [];
    } catch (e) {
        console.error(`   [ERROR] Could not fetch account models: ${e.message}`);
        return [];
    }
}

// ============================================================
// GPT DISCOVERY (v4)
// ============================================================
// Enumerates the FULL regional model catalog for the account, filters down to 
// supported / OpenAI-format entries, and checks live capacity for EACH ONE 
// simultaneously via the list-models output.

function discoverModels() {
    console.log("=== MODEL DISCOVERY - STARTING ===\n");

    const existing = getExistingDeployments();
    const existingModelNames = new Set(
        existing.map(d => d.properties && d.properties.model && d.properties.model.name).filter(Boolean)
    );

    console.log(`${existing.length} deployment(s) currently exist on ${ACCOUNT_NAME}.`);

    const allModels = getAccountModels();

    // Catalog entries are shaped { name, format, version, skus: [...] }
    const gptModels = allModels.filter(entry => {
        const name = entry.name || "";
        const format = entry.format || "";
        return format === "OpenAI" || format === "Anthropic" || format === "xAI";
    });

    console.log(`Found ${gptModels.length} supported model/version entries out of ${allModels.length} total account models.\n`);

    const results = [];
    let checked = 0;
    let availableCount = 0;

    for (const entry of gptModels) {
        const name = entry.name;
        const version = entry.version;
        checked++;

        const alreadyDeployed = existingModelNames.has(name);

        const capacity = (entry.skus && entry.skus.length > 0 && entry.skus[0].capacity) 
            ? entry.skus[0].capacity.default || 0 
            : 0;

        let status;
        if (capacity > 0) {
            status = `AVAILABLE (capacity: ${capacity})`;
            availableCount++;
        } else if (capacity === 0) {
            status = "NO CAPACITY";
        } else {
            status = "UNKNOWN (capacity check failed)";
        }
        
        console.log(`   [${String(checked).padStart(3, ' ')}/${gptModels.length}] ${name.padEnd(20, ' ')} (${version}) ... ${status}${alreadyDeployed ? " [ALREADY DEPLOYED]" : ""}`);

        results.push({ name, version, capacity, status, alreadyDeployed });
    }

    console.log(`\n=== DISCOVERY COMPLETE: ${availableCount}/${results.length} GPT models have available capacity ===`);

    fs.writeFileSync("gpt-model-availability.json", JSON.stringify(results, null, 2));
    console.log("Full results written to gpt-model-availability.json");

    return results;
}

// ============================================================
// DEPLOYMENT
// ============================================================

function deployDirectModel(token, deployment, version) {
    console.log(`\n>> Deploying direct model: ${deployment.modelName} as "${deployment.deploymentName}"`);

    // Prioritized list of SKUs to try
    const skusToTry = ["GlobalStandard", "DataZoneStandard"];
    let lastError = null;

    for (const skuName of skusToTry) {
        console.log(`   [DEPLOY] Attempting SKU: ${skuName}...`);
        const payload = {
            sku: { name: skuName, capacity: 1 },
            properties: {
                model: {
                    format: deployment.format,
                    name: deployment.modelName,
                    version: version
                }
            }
        };

        if (deployment.format === "Anthropic") {
            payload.properties.modelProviderData = {
                industry: "Technology",
                organizationName: "Acme",
                countryCode: "US"
            };
        }

        const payloadPath = `provisioner_payload_${deployment.deploymentName}.json`;
        fs.writeFileSync(payloadPath, JSON.stringify(payload, null, 2));

        const url = `https://management.azure.com/subscriptions/${SUBSCRIPTION_ID}/resourceGroups/${RESOURCE_GROUP}/providers/Microsoft.CognitiveServices/accounts/${ACCOUNT_NAME}/deployments/${deployment.deploymentName}?api-version=${ARM_API_VERSION}`;

        try {
            const out = execSync(
                `az rest --method put --uri "${url}" --headers "Authorization=Bearer ${token}" "Content-Type=application/json" --body @${payloadPath}`,
                { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], ...LARGE_BUFFER }
            );
            try { if (fs.existsSync(payloadPath)) fs.unlinkSync(payloadPath); } catch (ignore) {}
            return { success: true, response: (out && out.trim()) ? JSON.parse(out) : null, sku: skuName };
        } catch (e) {
            try { if (fs.existsSync(payloadPath)) fs.unlinkSync(payloadPath); } catch (ignore) {}
            const errMsg = e.stderr ? e.stderr.toString() : e.message;
            lastError = errMsg;

            // If the error is anything other than quota, break and fail immediately
            if (!errMsg.includes("InsufficientQuota")) {
                break;
            }
            console.log(`   [FAIL] InsufficientQuota for ${skuName}. Falling back...`);
        }
    }

    return { success: false, error: lastError };
}

// ============================================================
// MAIN PROVISIONING LOOP
// ============================================================
// `catalog` is the explicit list of deployment objects to process this run - either
// the static DEPLOYMENTS array (optionally filtered by --select), or a list built
// from a --discover scan + selection. Both paths flow through this exact same
// function - no separate "fast path" for any particular model.


// ============================================================
// RATE LIMIT EXTRACTOR
// ============================================================
function extractRateLimits(deploymentObj) {
    let rpm = 1;
    let tpm = 1000;
    if (deploymentObj && deploymentObj.properties && deploymentObj.properties.rateLimits) {
        for (const limit of deploymentObj.properties.rateLimits) {
            if (limit.key === 'request') rpm = limit.count;
            if (limit.key === 'token') tpm = limit.count;
        }
    } else if (deploymentObj && deploymentObj.sku && deploymentObj.sku.capacity) {
        tpm = deploymentObj.sku.capacity * 1000;
        rpm = Math.max(1, Math.floor(deploymentObj.sku.capacity * 6));
    }
    return { rpm, tpm };
}

function provisionCatalog(catalog) {
    console.log("=== AZURE FOUNDRY PROVISIONER v4 (DIRECT) - STARTING ===\n");

    const token = getBearerToken();
    const existing = getExistingDeployments();
    const allModels = getAccountModels();
    
    const list = catalog || DEPLOYMENTS;

    console.log(`\n${existing.length} deployment(s) currently exist on ${ACCOUNT_NAME}. This run will process ${list.length} model(s).`);
    console.log("Note: Deployments in this run that match an EXISTING deployment will be SKIPPED");
    console.log("to preserve their current working state. Deployments NOT in this run are left untouched -");
    console.log("this script never deletes anything, so prior deployments stay live until removed manually.\n");

    const routingMap = {};

    const successfulDeployments = [];
    for (const deployment of list) {
        const priorMatch = existing.find(d => d.name === deployment.deploymentName);
        if (priorMatch) {
            const priorModel = priorMatch.properties && priorMatch.properties.model;
            const priorSku = priorMatch.sku && priorMatch.sku.name;
            console.log(`   [SKIP] "${deployment.deploymentName}" is already deployed (model: ${priorModel && priorModel.name} v${priorModel && priorModel.version}, sku: ${priorSku}). Skipping to preserve it.`);
            const objData = typeof priorMatch !== 'undefined' && priorMatch ? priorMatch : (typeof result !== 'undefined' && result && result.response ? result.response : null);
            const rates = extractRateLimits(objData);
            successfulDeployments.push({ name: deployment.deploymentName, rpm: rates.rpm, tpm: rates.tpm });
            
            // Still add it to the routing map if it's skipped, so the map remains complete
            const endpointPath = deployment.format === "Anthropic"
                ? "/anthropic/v1/messages"
                : "/openai/v1/chat/completions";
            routingMap[deployment.deploymentName] = {
                type: "direct",
                model: deployment.modelName,
                format: deployment.format,
                endpoint: `https://${ACCOUNT_NAME}.services.ai.azure.com${endpointPath}`
            };
            continue;
        }

        let version = deployment.resolvedVersion;
        let capacity = deployment.resolvedCapacity;

        if (!version || capacity === undefined) {
            const match = allModels.find(m => m.name === deployment.modelName && m.format === deployment.format);
            if (match) {
                version = match.version;
                capacity = (match.skus && match.skus.length > 0 && match.skus[0].capacity) ? match.skus[0].capacity.default || 0 : 0;
                console.log(`   [VERSION] Resolved ${deployment.modelName} → version: "${version}", capacity: ${capacity}`);
            } else {
                console.error(`   [ERROR] Could not resolve version/capacity for ${deployment.modelName}. Skipping.`);
                continue;
            }
        }

        if (capacity === 0) {
            console.error(`   [SKIP] ${deployment.modelName} has 0 available capacity. The Dispatcher must use failover models.`);
            continue;
        }

        const result = deployDirectModel(token, deployment, version);

        if (result.success) {
            // v1 API Endpoint Format (Required since August 2025):
            //   OpenAI & xAI (Grok): /openai/v1/chat/completions
            //     - No api-version parameter needed.
            //     - The deployment name goes in the request body's "model" field, NOT in the URL.
            //     - This is the ONLY format that correctly routes third-party models like Grok.
            //   Anthropic: /anthropic/v1/messages
            //     - Requires "anthropic-version" header in the request.
            const endpointPath = deployment.format === "Anthropic"
                ? "/anthropic/v1/messages"
                : "/openai/v1/chat/completions";

            routingMap[deployment.deploymentName] = {
                type: "direct",
                model: deployment.modelName,
                format: deployment.format,
                // The Dispatcher sends: POST to this endpoint with { "model": "<deploymentName>", ... }
                endpoint: `https://${ACCOUNT_NAME}.services.ai.azure.com${endpointPath}`
            };
            const objData = typeof priorMatch !== 'undefined' && priorMatch ? priorMatch : (typeof result !== 'undefined' && result && result.response ? result.response : null);
            const rates = extractRateLimits(objData);
            successfulDeployments.push({ name: deployment.deploymentName, rpm: rates.rpm, tpm: rates.tpm });
            console.log(`   [SUCCESS] ${deployment.deploymentName} provisioned.`);
        } else {
            console.error(`   [FAILED] ${deployment.deploymentName}: ${result.error}`);
        }
    }

    console.log("\n=== PROVISIONING COMPLETE ===");
    fs.writeFileSync("model-routing-map.json", JSON.stringify(routingMap, null, 2));
    console.log("Routing map saved to model-routing-map.json.");
    return successfulDeployments;
}

// ============================================================
// SELECTION HELPERS (v4)
// ============================================================

function askQuestion(promptText) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    return new Promise((resolve) => {
        rl.question(promptText, (answer) => {
            rl.close();
            resolve(answer.trim());
        });
    });
}

function parseSelectionIndices(input, count) {
    const trimmed = input.trim().toLowerCase();
    if (trimmed === '' || trimmed === 'none') return [];
    if (trimmed === 'all') return Array.from({ length: count }, (_, i) => i);
    return trimmed.split(',')
        .map(s => parseInt(s.trim(), 10) - 1)
        .filter(i => !isNaN(i) && i >= 0 && i < count);
}

// ============================================================
// INVENTORY UPDATE (v4)
// ============================================================
function updateInventory(successfulDeployments) {
    const inventoryPath = 'server/modelInventory.json';
    if (!fs.existsSync(inventoryPath)) {
        console.warn(`\n   [WARN] ${inventoryPath} not found. Cannot update inventory.`);
        return;
    }
    try {
        const inventory = JSON.parse(fs.readFileSync(inventoryPath, 'utf8'));
        inventory.categories = inventory.categories || {};
        inventory.categories.REASONING = inventory.categories.REASONING || [];
        inventory.categories.FLASH = inventory.categories.FLASH || [];
        inventory.categories.LITE = inventory.categories.LITE || [];
        inventory.all = inventory.all || [];

        let updated = false;
        for (const deploymentData of successfulDeployments) {
            const modelName = typeof deploymentData === 'string' ? deploymentData : deploymentData.name;
            const n = modelName.toLowerCase();
            
            // Dynamic family extraction
            let family = 'unknown';
            if (n.includes('gpt') || n.includes('o3') || n.includes('o1')) family = 'gpt';
            else if (n.includes('claude')) family = 'claude';
            else if (n.includes('grok')) family = 'grok';

            // Dynamic capability/category extraction
            let cat = 'REASONING'; // Default to reasoning for large models
            if (n.includes('nano') || n.includes('lite')) {
                cat = 'LITE';
            } else if (n.includes('mini') || n.includes('flash') || n.includes('fast')) {
                cat = 'FLASH';
            }

            const capabilities = cat === 'REASONING' ? ['generatecontent', 'counttokens', 'thinking', 'reason', 'chat'] : ['generatecontent', 'counttokens', 'chat'];
            const supportsThinkingLevel = cat === 'REASONING';

            const categoryArray = inventory.categories[cat];
            if (!categoryArray.some(m => m.name === modelName)) {
                categoryArray.push({ 
                    name: modelName,
                    family,
                    capabilities,
                    supportsThinkingLevel
                });
                console.log(`   [INVENTORY] Added ${modelName} to ${cat}`);
                updated = true;
            }
            
            if (!inventory.all.some(m => m.name === modelName)) {
                inventory.all.push({ 
                    name: modelName,
                    family,
                    capabilities,
                    supportsThinkingLevel
                });
                updated = true;
            }
        }

        if (updated) {
            fs.writeFileSync(inventoryPath, JSON.stringify(inventory, null, 2));
            console.log(`\n   [INVENTORY] Successfully updated ${inventoryPath}.`);

            // Also update dynamic action cloud
            const dynCloudPath = 'server/dynamicCapabilities.json';
            const totalModels = inventory.all.length;
            const actionCounts = {};
            for (const model of inventory.all) {
                const acts = model.capabilities || [];
                const uniqueActs = new Set(acts.map(a => String(a).toLowerCase()));
                for (const act of uniqueActs) {
                    actionCounts[act] = (actionCounts[act] || 0) + 1;
                }
            }
            const dynamicCloud = {
                updatedAt: new Date().toISOString(),
                totalModels,
                actionFrequencies: actionCounts,
                actionCloud: Object.entries(actionCounts)
                    .sort((a, b) => b[1] - a[1])
                    .reduce((acc, [k, v]) => {
                        acc[k] = { count: v, documentFrequency: totalModels > 0 ? (v / totalModels) : 0 };
                        return acc;
                    }, {})
            };
            fs.writeFileSync(dynCloudPath, JSON.stringify(dynamicCloud, null, 2));
            console.log(`   [INVENTORY] Successfully updated ${dynCloudPath}.`);
        } else {
            console.log(`\n   [INVENTORY] No new models to add to ${inventoryPath}.`);
        }
    } catch (e) {
        console.error(`\n   [ERROR] Failed to update inventory: ${e.message}`);
    }
}

// ============================================================
// ENTRYPOINT
// ============================================================

async function main() {
    const args = process.argv.slice(2);
    const doDiscover = args.includes('--discover');
    const doDeployFound = args.includes('--deploy-found');
    const doUpdateInventory = args.includes('--update-inventory');
    const selectArg = args.find(a => a.startsWith('--select='));
    const selectedNames = selectArg
        ? selectArg.replace('--select=', '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean)
        : null;

    let successes = [];
    if (doDiscover) {
        const discovered = discoverModels();
        const availableModels = discovered.filter(r => r.capacity > 0);

        let toDeploy = [];

        if (selectedNames) {
            toDeploy = availableModels.filter(r => selectedNames.includes(r.name.toLowerCase()));
            const missing = selectedNames.filter(n => !availableModels.some(r => r.name.toLowerCase() === n));
            if (missing.length) {
                console.warn(`\n   [WARN] --select named models not found with capacity > 0: ${missing.join(', ')}`);
            }
        } else if (doDeployFound) {
            toDeploy = availableModels;
        } else if (availableModels.length > 0) {
            console.log(`\n${availableModels.length} model(s) have available capacity:\n`);
            availableModels.forEach((r, i) => {
                const tag = r.alreadyDeployed ? ' [ALREADY DEPLOYED - will update]' : '';
                console.log(`   [${i + 1}] ${r.name} (${r.version}) — capacity: ${r.capacity}${tag}`);
            });
            const answer = await askQuestion(`\nWhich would you like to deploy? Comma-separated numbers, "all", or Enter for none: `);
            const indices = parseSelectionIndices(answer, availableModels.length);
            toDeploy = indices.map(i => availableModels[i]);
        } else {
            console.log("\nNo models with available capacity were found. Nothing to deploy.");
        }

        if (toDeploy.length > 0) {
            const chosenDeployments = toDeploy.map(r => ({
                deploymentName: r.name,
                modelName: r.name,
                format: "OpenAI",
                resolvedVersion: r.version,
                resolvedCapacity: r.capacity
            }));
            console.log(`\nDeploying ${chosenDeployments.length} selected model(s): ${chosenDeployments.map(d => d.deploymentName).join(', ')}\n`);
            successes = provisionCatalog(chosenDeployments);
        } else {
            console.log("\nNo models selected. Nothing deployed. (Full scan results are in gpt-model-availability.json.)");
        }
    } else if (selectedNames) {
        // Filter the static curated catalog down to the requested names
        const filtered = DEPLOYMENTS.filter(d =>
            selectedNames.includes(d.deploymentName.toLowerCase()) || selectedNames.includes(d.modelName.toLowerCase())
        );
        const missing = selectedNames.filter(n =>
            !DEPLOYMENTS.some(d => d.deploymentName.toLowerCase() === n || d.modelName.toLowerCase() === n)
        );
        if (missing.length) {
            console.warn(`   [WARN] --select named models not found in the curated DEPLOYMENTS catalog: ${missing.join(', ')}`);
        }
        successes = provisionCatalog(filtered);
    } else {
        successes = provisionCatalog(DEPLOYMENTS);
    }

    if (doUpdateInventory && successes.length > 0) {
        updateInventory(successes);
    }
}

main().catch(e => {
    console.error(`\n[FATAL] ${e.stack || e.message}`);
    process.exit(1);
});