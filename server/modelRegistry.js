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
 * Resolves the precise model name based on route, phase, and iteration.
 * @param {string} route 
 * @param {string} phase 
 * @param {number} iterationIndex 0 for base, 1 for advanced
 */
export function getModelName(route, phase, iterationIndex = 0) {
  // 3x3 Quota Cube Matrix mapping to isolate rate-limits.
  // Rows: PRO (A), FLASH (B/E), LITE (D)
  // Cols: 1 (STABLE), 2 (PREVIEW), 3 (LATEST)
  const MATRIX = {
    PRO:   { 1: 'gemini-2.5-pro',        2: 'gemini-3-pro-preview',          3: 'gemini-pro-latest' },
    FLASH: { 1: 'gemini-2.5-flash',      2: 'gemini-3-flash-preview',        3: 'gemini-flash-latest' },
    LITE:  { 1: 'gemini-2.5-flash-lite', 2: 'gemini-3.1-flash-lite-preview', 3: 'gemini-flash-lite-latest' }
  };

  let iter = iterationIndex % 4; // Safely cycle permutations
  
  // Phase Shift Route E so that running B and E simultaneously won't result in grid collision
  if (route === 'E') {
      iter = (iter + 2) % 4; 
  }

  if (iter === 0) {
    // 1-5-9 (Primary Diagonal)
    if (route === 'A') return MATRIX.PRO[1];
    if (route === 'B' || route === 'E') return MATRIX.FLASH[2];
    if (route === 'D') return MATRIX.LITE[3];
  } else if (iter === 1) {
    // 3-5-7 (Secondary Back-Diagonal)
    if (route === 'A') return MATRIX.PRO[3];
    if (route === 'B' || route === 'E') return MATRIX.FLASH[2];  // 2.0-flash can substitute here if desired, but sticking to matrix layout
    if (route === 'D') return MATRIX.LITE[1];
  } else if (iter === 2) {
    // 2-4-9 (Knight's Move / Diamond Edge Variation)
    if (route === 'A') return MATRIX.PRO[2];
    if (route === 'B' || route === 'E') return MATRIX.FLASH[1];
    if (route === 'D') return MATRIX.LITE[3];
  } else {
    // 8-6-1 (Inverse Diamond Variation)
    if (route === 'A') return MATRIX.PRO[1];
    if (route === 'B' || route === 'E') return MATRIX.FLASH[3];
    if (route === 'D') return MATRIX.LITE[2];
  }

  // Absolute baseline fallback (Center of Grid)
  if (route === 'C') return 'gpt-4o';
  return MATRIX.FLASH[2];
}

/**
 * Resolves the embedding model from inventory or fallback
 * @returns {string}
 */
export function getEmbeddingModelName() {
  const inventory = loadInventory();
  if (inventory && inventory.categories && inventory.categories.EMBEDDING && inventory.categories.EMBEDDING.length > 0) {
    // Prefer gemini-embedding-2-preview if available
    const v2 = inventory.categories.EMBEDDING.find(m => m.name.includes('2'));
    return v2 ? v2.name : inventory.categories.EMBEDDING[0].name;
  }
  return 'gemini-embedding-2-preview';
}
