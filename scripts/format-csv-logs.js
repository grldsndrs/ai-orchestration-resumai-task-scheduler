import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';

// The logs should persist strictly inside C:\Users\grlds\.msa-control-plane\server-logs.csv by default
const logFilePath = process.env.LOG_FILE_PATH || 'C:\\Users\\grlds\\.msa-control-plane\\server-logs.csv';

// Ensure directory exists
const logDir = path.dirname(logFilePath);
if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
}

// Append CSV header if file doesn't exist or is empty
if (!fs.existsSync(logFilePath) || fs.statSync(logFilePath).size === 0) {
    fs.writeFileSync(logFilePath, 'Timestamp,Level,Source,Message\n');
}

const csvStream = fs.createWriteStream(logFilePath, { flags: 'a' });

function escapeCsv(field) {
    if (field === null || field === undefined) {
        return '""';
    }
    const str = String(field);
    return `"${str.replace(/"/g, '""')}"`;
}

function stripAnsi(str) {
    // eslint-disable-next-line no-control-regex
    const ansiRegex = /[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><]/g;
    return str.replace(ansiRegex, '');
}

function processLine(line) {
    // Keep normal terminal UI functional by echoing to stdout (with original colors)
    console.log(line);

    // Strip colors for clean CSV parsing
    const cleanLine = stripAnsi(line);

    const timestamp = new Date().toISOString();
    let level = 'INFO';
    let source = 'System';
    let message = cleanLine;

    // Intelligent Source Tagging: extract prefixes like [Server], [Context Sync]
    const sourceRegex = /^\[(.*?)\]\s*/;
    const sourceMatch = cleanLine.match(sourceRegex);
    if (sourceMatch) {
        source = sourceMatch[1];
        message = cleanLine.replace(sourceRegex, '');
    }

    // Symbol & Text Severity Inferencing
    const lowerMessage = message.toLowerCase();
    if (lowerMessage.includes('error') || lowerMessage.includes('fail') || message.includes('🚨') || message.includes('❌')) {
        level = 'ERROR';
    } else if (lowerMessage.includes('warn') || message.includes('⚠️')) {
        level = 'WARN';
    }

    // Robust Excel Escaping
    const csvLine = `${escapeCsv(timestamp)},${escapeCsv(level)},${escapeCsv(source)},${escapeCsv(message)}\n`;
    csvStream.write(csvLine);
}

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: false
});

rl.on('line', (line) => {
    processLine(line);
});

// Since node may be killed forcefully, we'll try to clean up
process.on('SIGINT', () => {
    csvStream.end();
    process.exit();
});
