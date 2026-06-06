// Recovery Script to restore missing sourceType metadata in knowledge.json
// This script maps the 'contentHash' of 'expertise' vectors (skills) 
// back to their parent 'raw_chunk' vectors to inherit the correct sourceType.

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure it points to the data directory exactly like server/db.js does
const isAzure = !!process.env.WEBSITE_SITE_NAME;
const DATA_DIR = isAzure ? '/home/data/vectordb' : path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'knowledge.json');

function runRecovery() {
    console.log(`[Recovery] Looking for database at ${DB_PATH}`);
    if (!fs.existsSync(DB_PATH)) {
        console.error(`[Recovery] Error: Database not found at ${DB_PATH}`);
        process.exit(1);
    }

    let vectors;
    try {
        const rawData = fs.readFileSync(DB_PATH, 'utf-8');
        vectors = JSON.parse(rawData);
    } catch (e) {
        console.error(`[Recovery] Error reading database: ${e.message}`);
        process.exit(1);
    }

    console.log(`[Recovery] Loaded ${vectors.length} vectors.`);

    // Step 1: Build maps of contentHash -> sourceType and rawText -> sourceType from raw chunks
    const hashToSourceType = new Map();
    const textToSourceType = new Map();
    let rawChunkCount = 0;

    for (const vec of vectors) {
        if (vec.metadata && vec.metadata.type === 'raw_chunk' && vec.metadata.sourceType) {
            if (vec.metadata.contentHash) {
                hashToSourceType.set(vec.metadata.contentHash, vec.metadata.sourceType);
            }
            if (vec.metadata.rawText) {
                textToSourceType.set(vec.metadata.rawText, vec.metadata.sourceType);
            }
            rawChunkCount++;
        }
    }

    console.log(`[Recovery] Found ${rawChunkCount} 'raw_chunk' vectors. Built mappings for ${hashToSourceType.size} hashes and ${textToSourceType.size} raw texts.`);

    // Step 2: Iterate over all vectors and repair missing sourceTypes
    let repairedCount = 0;
    let missingLinkCount = 0;
    let fallbackCount = 0;

    for (const vec of vectors) {
        // Target skill vectors that have a metadata block but are missing sourceType
        if (vec.metadata && vec.metadata.source === 'expertise' && !vec.metadata.sourceType) {
            
            let recoveredSourceType = null;
            
            // 1. Try to recover via contentHash
            if (vec.metadata.contentHash && hashToSourceType.has(vec.metadata.contentHash)) {
                recoveredSourceType = hashToSourceType.get(vec.metadata.contentHash);
            }
            
            // 2. Fallback to recovering via exact rawText match
            if (!recoveredSourceType && vec.metadata.rawText && textToSourceType.has(vec.metadata.rawText)) {
                recoveredSourceType = textToSourceType.get(vec.metadata.rawText);
            }
            
            if (recoveredSourceType) {
                vec.metadata.sourceType = recoveredSourceType;
                repairedCount++;
            } else {
                missingLinkCount++;
                // Final fallback to DOCUMENT if we can't find appropriate mapping
                vec.metadata.sourceType = 'DOCUMENT';
                fallbackCount++;
            }
        }
    }

    console.log(`[Recovery] Repaired ${repairedCount} vectors using contentHash/rawText mapping.`);

    console.log(`[Recovery] Applied 'DOCUMENT' fallback to ${fallbackCount} vectors (where contentHash was unmapped or missing).`);
    
    if (missingLinkCount > 0) {
        console.log(`[Recovery] Note: ${missingLinkCount} vectors lacked a mapping link entirely.`);
    }

    // Step 3: Write the repaired DB back
    if (repairedCount > 0 || fallbackCount > 0) {
        console.log(`[Recovery] Saving repaired database...`);
        try {
            // Backup the original database just in case
            const backupPath = path.join(DATA_DIR, `knowledge.backup-${Date.now()}.json`);
            fs.copyFileSync(DB_PATH, backupPath);
            console.log(`[Recovery] Backup created at ${backupPath}`);

            // Save the updated database
            fs.writeFileSync(DB_PATH, JSON.stringify(vectors), 'utf-8');
            console.log(`[Recovery] Complete! Successfully rewrote knowledge.json with recovered sourceTypes.`);
        } catch (e) {
            console.error(`[Recovery] Error saving repaired database: ${e.message}`);
        }
    } else {
        console.log(`[Recovery] No vectors needed repair. Database left unchanged.`);
    }
}

runRecovery();
