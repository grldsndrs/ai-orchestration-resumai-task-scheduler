import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isAzure = !!process.env.WEBSITE_SITE_NAME;
const LEDGER_FILE = isAzure 
    ? '/home/data/secure_pipeline.json' 
    : path.join(__dirname, '..', 'secure_pipeline.json');

export class SecurePipeline {
    /**
     * Normalizes HTML content to plain text to ensure hashes survive 
     * minor transport mutations (like CRLF changes or HTML wrapper injection).
     */
    static normalizeText(html) {
        if (!html) return '';
        // Strip HTML tags
        let text = html.replace(/<[^>]*>?/gm, ' ');
        // Decode common entities
        text = text.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
        // Normalize whitespace
        return text.replace(/\s+/g, ' ').trim();
    }

    /**
     * Generates a SHA-256 hash of the governing parameters.
     */
    static generateHash(subject, bodyHtml, metadata = {}) {
        const normalizedBody = this.normalizeText(bodyHtml);
        
        // Sort keys and array values to ensure deterministic JSON stringification
        const sortedMeta = {};
        Object.keys(metadata).sort().forEach(key => {
            const val = metadata[key];
            if (Array.isArray(val)) {
                sortedMeta[key] = [...val].sort();
            } else {
                sortedMeta[key] = val;
            }
        });
        
        const metaStr = JSON.stringify(sortedMeta);
        const payload = `${subject}||${normalizedBody}||${metaStr}`;
        return crypto.createHash('sha256').update(payload).digest('hex');
    }

    static _loadLedger() {
        try {
            if (fs.existsSync(LEDGER_FILE)) {
                const ledger = JSON.parse(fs.readFileSync(LEDGER_FILE, 'utf8'));
                const now = Date.now();
                // Filter out expired hashes (older than 30 days) to prevent memory leaks while supporting offline sync
                const validLedger = ledger.filter(entry => {
                    if (typeof entry === 'string') return true; // Keep legacy string hashes
                    return now - entry.timestamp < 30 * 24 * 60 * 60 * 1000;
                });
                return validLedger;
            }
        } catch (e) {
            console.error('[SecurePipeline] Failed to load ledger:', e);
        }
        return [];
    }

    static _saveLedger(ledger) {
        try {
            fs.writeFileSync(LEDGER_FILE, JSON.stringify(ledger, null, 2));
        } catch (e) {
            console.error('[SecurePipeline] Failed to save ledger:', e);
        }
    }

    /**
     * Registers an authorized command in the secure ledger (Whitelist).
     */
    static registerCommand(subject, bodyHtml, metadata = {}) {
        const hash = this.generateHash(subject, bodyHtml, metadata);
        const ledger = this._loadLedger();
        
        const exists = ledger.some(entry => typeof entry === 'string' ? entry === hash : entry.hash === hash);
        
        if (!exists) {
            ledger.push({ hash, timestamp: Date.now() });
            this._saveLedger(ledger);
            console.log(`[SecurePipeline] Registered authorized command hash: ${hash} with metadata: ${JSON.stringify(metadata)}`);
        }
        return hash;
    }

    /**
     * Verifies if a command exists in the whitelist ledger, and consumes it if found.
     * Returns true if authorized, false if spoofed or already consumed.
     */
    static verifyAndConsumeCommand(subject, bodyHtml, metadata = {}) {
        const hash = this.generateHash(subject, bodyHtml, metadata);
        const ledger = this._loadLedger();
        
        const index = ledger.findIndex(entry => typeof entry === 'string' ? entry === hash : entry.hash === hash);
        
        if (index !== -1) {
            // Hash found in whitelist, consume it to prevent replay
            ledger.splice(index, 1);
            this._saveLedger(ledger);
            console.log(`[SecurePipeline] Verified and consumed command hash: ${hash}`);
            return true;
        }
        
        console.warn(`[SecurePipeline] SECURITY ALERT: Command hash NOT FOUND in whitelist: ${hash}. Metadata: ${JSON.stringify(metadata)}`);
        return false;
    }
}
