import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Respect ENV_PATH if provided, else fallback to standard project root
if (process.env.ENV_PATH) {
    dotenv.config({ path: process.env.ENV_PATH });
} else {
    dotenv.config({ path: path.join(__dirname, '..', '.env') });
    dotenv.config();
}

const isAzure = !!process.env.WEBSITE_SITE_NAME;
const DATA_DIR = isAzure ? '/home/data/vectordb' : path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'knowledge.json');

async function reembed() {
    const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;

    if (!apiKey) {
        console.error("\n❌ CRITICAL ERROR: API Key is missing.");
        console.error("The 'GEMINI_API_KEY' (or 'API_KEY') environment variable was not found.");
        console.error("Ensure you've provided it in your shell context or .env file before running this script.");
        console.error(`- ENV_PATH value: ${process.env.ENV_PATH || 'Not set'}`);
        process.exit(1);
    }

    if (!fs.existsSync(DB_PATH)) {
        console.log("No knowledge.json found. Nothing to re-embed.");
        return;
    }

    const data = fs.readFileSync(DB_PATH, 'utf-8');
    const vectors = JSON.parse(data);

    console.log(`Found ${vectors.length} vectors to re-embed.`);

    const ai = new GoogleGenAI({ apiKey });
    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < vectors.length; i++) {
        const vec = vectors[i];
        
        // Skip if there's no text to re-embed
        if (!vec.text) {
             console.log(`[${i + 1}/${vectors.length}] Skipping ${vec.id} (No text)`);
             continue;
        }

        console.log(`[${i + 1}/${vectors.length}] Re-embedding ${vec.id}...`);
        
        try {
            const result = await ai.models.embedContent({
                model: 'gemini-embedding-2-preview',
                contents: `title: none | text: ${vec.text}`,
                config: { outputDimensionality: 768 }
            });
            
            vec.embedding = result.embeddings[0].values;
            successCount++;
            
            // Save periodically to avoid losing progress
            if (successCount % 10 === 0) {
                fs.writeFileSync(DB_PATH, JSON.stringify(vectors)); // Save compressed formatting like in db.js
                console.log(`Saved progress at ${successCount} vectors.`);
            }
            
            // Small delay to avoid rate limits
            await new Promise(resolve => setTimeout(resolve, 500));
        } catch (e) {
            console.error(`Failed to re-embed ${vec.id}:`, e.message);
            failCount++;
        }
    }

    // Final save
    fs.writeFileSync(DB_PATH, JSON.stringify(vectors));
    console.log(`Re-embedding complete. Success: ${successCount}, Failed: ${failCount}`);
}

reembed().catch(console.error);
