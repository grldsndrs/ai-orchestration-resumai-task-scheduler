import fs from 'fs';
import path from 'path';
import 'dotenv/config';
import { executeAiRequest } from '../server/aiExecutor.js';
import db from '../server/db.js';

// Simple text chunking function
function chunkText(text, maxLength = 3000) {
    const chunks = [];
    let i = 0;
    while (i < text.length) {
        chunks.push(text.slice(i, i + maxLength));
        i += maxLength;
    }
    return chunks;
}

async function ingestLibrary() {
    const docsDir = path.join(process.cwd(), 'docs', 'knowledge');
    
    if (!fs.existsSync(docsDir)) {
        console.error(`Directory not found: ${docsDir}`);
        return;
    }

    const files = fs.readdirSync(docsDir).filter(f => f.endsWith('.md') || f.endsWith('.txt'));

    console.log(`Found ${files.length} library reference files to ingest.`);

    for (const file of files) {
        console.log(`\nProcessing file: ${file}`);
        const filePath = path.join(docsDir, file);
        const textContent = fs.readFileSync(filePath, 'utf8');
        
        // Chunk the text
        const chunks = chunkText(textContent, 3000);
        console.log(`Generated ${chunks.length} chunks for ${file}`);

        for (let i = 0; i < chunks.length; i++) {
            const chunk = chunks[i];
            const id = 'library_' + file.replace(/[^a-zA-Z0-9]/g, '_') + '_' + i;
            
            console.log(`Embedding chunk ${i + 1}/${chunks.length}...`);
            const metadata = {
                sourceType: 'LIBRARY',
                usageContext: 'reference',
                filename: file,
                chunkIndex: i
            };

            try {
                const embedResponse = await executeAiRequest({
                    type: 'EMBEDDING',
                    payload: { lowLatency: chunk },
                    config: { taskType: 'RETRIEVAL_DOCUMENT' }
                });

                if (embedResponse.status === 'SUCCESS' && embedResponse.result) {
                    await db.upsertVector(id, chunk, embedResponse.result, metadata);
                    console.log(`[SUCCESS] Upserted chunk ${i + 1}`);
                } else {
                    console.error(`[ERROR] Failed to embed chunk ${i + 1}: ${embedResponse.reason}`);
                }
            } catch (e) {
                console.error(`[ERROR] Exception embedding chunk ${i + 1}:`, e.message);
            }
        }
    }
    
    console.log('\nLibrary ingestion completed.');
}

ingestLibrary().catch(console.error);
