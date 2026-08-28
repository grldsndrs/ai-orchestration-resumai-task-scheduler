import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const logFilePath = path.join(__dirname, '..', 'data', 'fine-tuning.jsonl');

/**
 * Initializes the fine-tuning JSONL file with a UTF-8 BOM if it doesn't exist.
 */
function initFile() {
    const dir = path.dirname(logFilePath);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(logFilePath)) {
        fs.writeFileSync(logFilePath, '\uFEFF', 'utf8');
    }
}

/**
 * Logs a prompt-response pair for Deep Reasoning SFT.
 * @param {string} systemPrompt 
 * @param {string} userPrompt 
 * @param {string} assistantResponse 
 */
export function logSFT(systemPrompt, userPrompt, assistantResponse) {
    try {
        initFile();
        
        const entry = {
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userPrompt },
                { role: "assistant", content: assistantResponse }
            ]
        };
        
        fs.appendFileSync(logFilePath, JSON.stringify(entry) + '\n', 'utf8');
    } catch (e) {
        console.error('[SFTLogger] Failed to write SFT log:', e.message);
    }
}
