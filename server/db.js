import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import * as gitStorageService from './gitStorageService.js';

let generateEmbedding = null;

export function setEmbeddingFunction(fn) {
    generateEmbedding = fn;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- Configuration ---
const isAzure = !!process.env.WEBSITE_SITE_NAME;
const DATA_DIR = isAzure ? '/home/data/vectordb' : path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'knowledge.json');
const CACHE_STATE_PATH = path.join(DATA_DIR, 'cache-state.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

// --- In-Memory Store ---
let vectors = [];
let isPersistent = false;
let cacheState = { lastProcessedCommit: null };

// --- Persistence Logic ---
let saveTimeout = null;

function loadDatabase() {
    try {
        if (fs.existsSync(DB_PATH)) {
            const data = fs.readFileSync(DB_PATH, 'utf-8');
            vectors = JSON.parse(data);
            
            // Auto-fix corrupted records where metadata and embedding were swapped
            let fixedCount = 0;
            for (const vec of vectors) {
                if (Array.isArray(vec.metadata) && typeof vec.embedding === 'object' && !Array.isArray(vec.embedding)) {
                    const temp = vec.metadata;
                    vec.metadata = vec.embedding;
                    vec.embedding = temp;
                    fixedCount++;
                }
            }
            if (fixedCount > 0) {
                console.log(`[Database] Auto-fixed ${fixedCount} corrupted vectors (swapped metadata/embedding).`);
                saveDatabase(); // Persist the fix
            }
            
            console.log(`[Database] Loaded ${vectors.length} vectors from JSON storage.`);
        } else {
            console.log(`[Database] No existing database found. Starting fresh.`);
            vectors = [];
        }
        
        if (fs.existsSync(CACHE_STATE_PATH)) {
            const stateData = fs.readFileSync(CACHE_STATE_PATH, 'utf-8');
            cacheState = JSON.parse(stateData);
        }
        
        isPersistent = true;
    } catch (e) {
        // Mandatory Verbosity: Log full error instead of summary
        console.error(`[Database] Failed to load JSON database from ${DB_PATH}:`, e);
        vectors = [];
    }
}

function saveDatabase() {
    // Debounce saves to prevent OOM and disk thrashing during batch ingestion
    if (saveTimeout) clearTimeout(saveTimeout);
    
    saveTimeout = setTimeout(() => {
        try {
            console.log(`[Database] Persisting ${vectors.length} vectors to disk...`);
            // Use no indentation to save memory and disk space
            fs.writeFileSync(DB_PATH, JSON.stringify(vectors), 'utf-8');
            fs.writeFileSync(CACHE_STATE_PATH, JSON.stringify(cacheState), 'utf-8');
            console.log(`[Database] Persistence complete.`);
        } catch (e) {
            // Mandatory Verbosity: Log full error instead of summary
            console.error(`[Database] Failed to save database to disk at ${DB_PATH}:`, e);
        }
        saveTimeout = null;
    }, 1000); // Wait 1 second after the last write
}

// Initialize
loadDatabase();

// --- Vector Store Logic ---

export function upsertVector(id, text, embedding, metadata) {
    const index = vectors.findIndex(v => v.id === id);
    const record = {
        id,
        text,
        embedding, // Stored as raw array in JSON
        metadata,
        created_at: new Date().toISOString()
    };

    if (index >= 0) {
        vectors[index] = record;
    } else {
        vectors.push(record);
    }

    // Persist on every write (simple but effective for this scale)
    saveDatabase();
}

// Query-triggered cache rebuild
async function rebuildCacheIfNecessary() {
    console.log(`[Database] Checking if cache rebuild is necessary...`);
    const currentHead = gitStorageService.getBranchHead('main');
    
    if (!currentHead) {
        console.log(`[Database] No Git HEAD found. Skipping cache rebuild.`);
        return;
    }

    if (cacheState.lastProcessedCommit === currentHead) {
        console.log(`[Database] Cache is up to date (HEAD: ${currentHead}).`);
        return;
    }

    console.log(`[Database] Cache out of date. Rebuilding from Git...`);
    
    // In a real Delta-RAG, we would get the diffs between lastProcessedCommit and currentHead.
    // For this prototype, we'll get all commits and process any that aren't in our cache.
    const commits = gitStorageService.getBranchCommits('main');
    
    // Find commits we haven't processed (simplified: just process the latest if it's different)
    // A robust implementation would traverse the graph.
    for (const commit of commits) {
        // Check if we already have vectors for this commit
        const hasCommit = vectors.some(v => v.metadata && v.metadata.commitHash === commit.hash);
        if (!hasCommit) {
            console.log(`[Database] Processing new commit: ${commit.hash}`);
            const diff = gitStorageService.getCommitDiff(commit.hash);
            
            if (diff && diff.trim().length > 0) {
                // Generate embedding for the diff
                try {
                    if (!generateEmbedding) throw new Error("Embedding function not initialized");
                    const embedding = await generateEmbedding(diff);
                    upsertVector(`commit_${commit.hash}`, diff, embedding, {
                        commitHash: commit.hash,
                        date: commit.date,
                        message: commit.message,
                        source: 'git-diff'
                    });
                } catch (e) {
                    // Mandatory Verbosity: Log full error instead of summary
                    console.error(`[Database] Failed to embed diff for commit ${commit.hash}:`, e);
                }
            }
        }
    }

    cacheState.lastProcessedCommit = currentHead;
    saveDatabase();
    console.log(`[Database] Cache rebuild complete. New HEAD: ${currentHead}`);
}

export async function queryVectors(queryEmbedding, topK = 5, options = {}) {
    // Rebuild cache if necessary before querying
    await rebuildCacheIfNecessary();

    if (!vectors || vectors.length === 0) return [];

    let queryableVectors = vectors;
    
    // Enforce strict silo boundaries if a source filter is provided
    if (options.source) {
        let expectedType = options.source;
        // Map conceptual silo names to underlying storage sourceTypes
        if (options.source === 'eRAG') expectedType = 'DOCUMENT';
        if (options.source === 'ADO') expectedType = 'REPOSITORY';
        if (options.source === 'StackExchange') expectedType = 'STACK_EXCHANGE';
        if (options.source === 'Inspiration' || options.source === 'Inspiration (Social/Web)') expectedType = 'EXTERNAL_INSPIRATION';
        
        queryableVectors = vectors.filter(v => v.metadata && (v.metadata.sourceType === expectedType || v.metadata.source === expectedType));
    } else {
        // If no specific source is requested, exclude EXTERNAL_INSPIRATION 
        // to prevent third-party strategies from polluting the user's primary RAG (which contains only their own work)
        queryableVectors = vectors.filter(v => !v.metadata || v.metadata.sourceType !== 'EXTERNAL_INSPIRATION');
    }

    const results = queryableVectors.map(vec => {
        const score = cosineSimilarity(queryEmbedding, vec.embedding);
        return {
            id: vec.id,
            text: vec.text,
            metadata: vec.metadata,
            score
        };
    });

    // Sort by score descending
    results.sort((a, b) => b.score - a.score);

    if (options.stratify) {
        const groups = {};
        for (const res of results) {
            let key = 'unknown';
            if (res.metadata) {
                key = res.metadata.sourceType || res.metadata.source || res.metadata.site || 'unknown';
            }
            if (!groups[key]) groups[key] = [];
            groups[key].push(res);
        }

        const stratifiedResults = [];
        const groupKeys = Object.keys(groups);
        
        let added = 0;
        let index = 0;
        while (added < topK) {
            let foundInRound = false;
            for (const key of groupKeys) {
                if (groups[key].length > index) {
                    stratifiedResults.push(groups[key][index]);
                    added++;
                    foundInRound = true;
                    if (added >= topK) break;
                }
            }
            if (!foundInRound) break;
            index++;
        }
        
        stratifiedResults.sort((a, b) => b.score - a.score);
        return stratifiedResults;
    }

    return results.slice(0, topK);
}

// --- Helper: Cosine Similarity ---
function cosineSimilarity(vecA, vecB) {
    if (!vecA || !vecB) return 0;
    
    // Support MRL (Matryoshka Representation Learning) truncation
    const minLength = Math.min(vecA.length, vecB.length);
    if (minLength === 0) return 0;

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < minLength; i++) {
        dotProduct += vecA[i] * vecB[i];
        normA += vecA[i] * vecA[i];
        normB += vecB[i] * vecB[i];
    }
    if (normA === 0 || normB === 0) return 0;
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

export function getAllVectors() {
    return vectors;
}

export default { upsertVector, queryVectors, rebuildCacheIfNecessary, getAllVectors };
export { isPersistent };
