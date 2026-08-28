import fs from 'fs';
import path from 'path';

const LOG_FILE = path.join(process.cwd(), 'data', 'server-logs.jsonl');

export const StructuredLogger = {
    init: () => {
        const dataDir = path.dirname(LOG_FILE);
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }
    },

    log: (level, module, action, details) => {
        const entry = {
            timestamp: new Date().toISOString(),
            level,
            module,
            action,
            details: typeof details === 'string' ? details : JSON.stringify(details)
        };
        try {
            fs.appendFileSync(LOG_FILE, JSON.stringify(entry) + '\n');
        } catch (e) {
            // Silently fail to avoid crashing the server on log write
        }
    },

    info: (module, action, details) => StructuredLogger.log('INFO', module, action, details),
    warn: (module, action, details) => StructuredLogger.log('WARN', module, action, details),
    error: (module, action, details) => StructuredLogger.log('ERROR', module, action, details)
};

export const LogSampler = {
    getRecentLogsYaml: (minutes = 30, maxEntries = 50) => {
        if (!fs.existsSync(LOG_FILE)) return "No server logs available.";
        try {
            const content = fs.readFileSync(LOG_FILE, 'utf8');
            const lines = content.split('\n').filter(l => l.trim());
            const entries = lines.map(l => {
                try { return JSON.parse(l); } catch(e) { return null; }
            }).filter(Boolean);
            
            const cutoff = new Date(Date.now() - minutes * 60000);
            const recent = entries.filter(e => new Date(e.timestamp) >= cutoff);
            
            // Take last N entries if still too many
            const sampled = recent.slice(-maxEntries);
            
            if (sampled.length === 0) return "No recent server logs in the specified window.";
            
            // Convert to simple YAML-like format to save tokens
            return sampled.map(e => 
                `- timestamp: ${e.timestamp}\n  level: ${e.level}\n  module: ${e.module}\n  action: ${e.action}\n  details: ${e.details}`
            ).join('\n');
            
        } catch (e) {
            console.error("Failed to read server logs:", e);
            return "Error reading server logs.";
        }
    }
}

// Intercept console to auto-capture structured logs
export const interceptConsole = () => {
    StructuredLogger.init();
    
    const originalLog = console.log;
    const originalWarn = console.warn;
    const originalError = console.error;

    const parseMessage = (args) => {
        const msg = args.map(a => typeof a === 'object' ? JSON.stringify(a) : a).join(' ');
        const match = msg.match(/^\[(.*?)\]\s*(.*)$/);
        if (match) {
            return { module: match[1], message: match[2] };
        }
        return { module: 'System', message: msg };
    };

    console.log = (...args) => {
        originalLog.apply(console, args);
        const { module, message } = parseMessage(args);
        StructuredLogger.info(module, 'LOG', message);
    };

    console.warn = (...args) => {
        originalWarn.apply(console, args);
        const { module, message } = parseMessage(args);
        StructuredLogger.warn(module, 'WARN', message);
    };

    console.error = (...args) => {
        originalError.apply(console, args);
        const { module, message } = parseMessage(args);
        StructuredLogger.error(module, 'ERROR', message);
    };
};
