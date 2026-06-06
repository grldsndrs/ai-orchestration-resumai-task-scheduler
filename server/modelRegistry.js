import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const INVENTORY_FILE = path.join(__dirname, 'modelInventory.json');

export const MODEL_PHASES = {
  PREVIEW: 'preview',
  LATEST: 'latest',
  STABLE: 'stable'
};

/**
 * Loads inventory safely from disk
 */
function loadInventory() {
    try {
        if (fs.existsSync(INVENTORY_FILE)) {
            return JSON.parse(fs.readFileSync(INVENTORY_FILE, 'utf8'));
        }
    } catch(e) {
        console.warn('[Registry] Inventory not found. Using fallback hardcoded list.');
    }
    return null;
}

/**
 * Classifies models into pools based on categories from inventory.
 */
function getTargetPools() {
    const inventory = loadInventory() || { categories: {} };
    const categories = inventory.categories || {};
    
    const proList = (categories.REASONING || []).filter(m => !m.name.includes('-tts') && !m.name.includes('-audio') && !m.name.includes('-image')).map(m => m.name);
    const flashList = (categories.FLASH || []).filter(m => !m.name.includes('-tts') && !m.name.includes('-audio') && !m.name.includes('-image')).map(m => m.name);
    const liteList = (categories.LITE || []).filter(m => !m.name.includes('-tts') && !m.name.includes('-audio') && !m.name.includes('-image')).map(m => m.name);

    // Dynamic addition of antigravity if in "all" but not in REASONING category
    const allList = (inventory.all || []);
    for (const model of allList) {
        if (model.name && model.name.includes('antigravity') && !proList.includes(model.name)) {
            proList.push(model.name);
        }
    }

    // Default list backups
    if (proList.length === 0) {
        proList.push('gemini-2.5-pro', 'deep-research-preview-04-2026', 'antigravity-preview-05-2026');
    }
    if (flashList.length === 0) {
        flashList.push('gemini-2.5-flash', 'gemini-3.5-flash', 'gemini-flash-latest');
    }
    if (liteList.length === 0) {
        liteList.push('gemini-2.5-flash-lite', 'gemini-3.1-flash-lite-preview', 'gemini-flash-lite-latest');
    }

    const classify = (list) => {
        const pool = { stable: [], preview: [], latest: [] };
        for (const name of list) {
            const lower = name.toLowerCase();
            if (lower.includes('latest')) {
                pool.latest.push(name);
            } else if (lower.includes('preview') || lower.includes('beta') || lower.includes('alpha') || lower.includes('draft')) {
                pool.preview.push(name);
            } else {
                pool.stable.push(name);
            }
        }
        return pool;
    };

    return {
        PRO: classify(proList),
        FLASH: classify(flashList),
        LITE: classify(liteList),
        raw: {
            PRO: proList,
            FLASH: flashList,
            LITE: liteList
        }
    };
}

/**
 * Resolves the precise model name based on route, phase, and iteration.
 * @param {string} route 
 * @param {string} phase 
 * @param {number} iterationIndex 0 for base, 1 for advanced
 */
export function getModelName(route, phase, iterationIndex = 0) {
  const pools = getTargetPools();
  
  // Identify row
  let row = 1; // Default FLASH
  let currentPool = pools.FLASH;
  let fallbackList = pools.raw.FLASH;
  
  if (route === 'A') {
      row = 0;
      currentPool = pools.PRO;
      fallbackList = pools.raw.PRO;
  } else if (route === 'B' || route === 'E') {
      row = 1;
      currentPool = pools.FLASH;
      fallbackList = pools.raw.FLASH;
  } else if (route === 'D') {
      row = 2;
      currentPool = pools.LITE;
      fallbackList = pools.raw.LITE;
  } else if (route === 'C') {
      return 'gpt-4o'; // 4th Dimensional Architect (GitHub Models) override
  }

  // Adjust iteration for route E to dodge collisions
  let iter = iterationIndex;
  if (route === 'E') {
      iter = iter + 2;
  }

  // Permutation-driven phase choice
  // Map iter to a phase choice for three rows
  const permIndex = iter % 4;
  const permutation = [
      ['stable', 'preview', 'latest'], // 0: 1-5-9 Diagonal
      ['latest', 'preview', 'stable'], // 1: 3-5-7 Diagonal
      ['preview', 'stable', 'latest'], // 2: 2-4-9 variation
      ['stable', 'latest', 'preview']  // 3: 8-6-1 variation
  ];
  
  const targetPhase = permutation[permIndex][row];

  // Resolve sub-pool based on targetPhase
  let subPool = currentPool[targetPhase] || [];
  if (subPool.length === 0) {
      // Fallback order: preview -> stable -> latest
      const fallbacks = ['preview', 'stable', 'latest'];
      for (const f of fallbacks) {
          if (currentPool[f] && currentPool[f].length > 0) {
              subPool = currentPool[f];
              break;
          }
      }
  }

  if (subPool.length === 0) {
      return fallbackList[iter % fallbackList.length];
  }

  // Cycle through unique models in the subPool for deeper iterations
  const choiceIndex = Math.floor(iter / 4) % subPool.length;
  return subPool[choiceIndex];
}

/**
 * Resolves the embedding model from inventory or fallback
 * @returns {string}
 */
export function getEmbeddingModelName() {
  const inventory = loadInventory();
  if (inventory && inventory.categories && inventory.categories.EMBEDDING && inventory.categories.EMBEDDING.length > 0) {
    // Prefer gemini-embedding-2 if available, otherwise gemini-embedding-2-preview, then default
    const embModels = inventory.categories.EMBEDDING.map(m => m.name);
    const v2 = embModels.find(name => name === 'gemini-embedding-2');
    const v2Preview = embModels.find(name => name === 'gemini-embedding-2-preview');
    return v2 || v2Preview || embModels[0];
  }
  return 'gemini-embedding-2-preview';
}
