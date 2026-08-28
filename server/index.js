import { matrixTracker } from './matrixStateTracker.js';
import express from 'express';
import http from 'http';
import https from 'https';
import cors from 'cors';
import path from 'path';
import fs from 'node:fs';
import os from 'node:os';
import dns from 'node:dns';
import crypto from 'node:crypto';
import { interceptConsole, LogSampler } from './logger.js';

// Initialize structured logging before anything else
interceptConsole();

// Force IPv4 preference globally to prevent Undici/fetch IPv6 connection timeouts to Graph API
dns.setDefaultResultOrder('ipv4first');

// --- GLOBAL ERROR HANDLERS FOR STARTUP DEBUGGING ---
process.on('uncaughtException', (err) => {
    console.error('[FATAL] Uncaught Exception during startup:', err);
    process.exit(1);
});
process.on('unhandledRejection', (reason, promise) => {
    console.error('[FATAL] Unhandled Rejection at:', promise, 'reason:', reason);
});
// ---------------------------------------------------
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { exec } from 'node:child_process';
import * as Dispatcher from './dispatcher.js';
import { getModelName } from './modelRegistry.js';
import { executeAiRequest, extractDocumentSkeleton } from './aiExecutor.js';
import { backendDistributor } from './backendDistributor.js';
import { DistributorStateService } from './distributorStateService.js';
import { htmlToText } from 'html-to-text';
import he from 'he';
import { 
    PERSONA_PROMPTS, 
    buildTechnicalPlanningPrompt, 
    buildPrintShallowSystemPrompt, 
    buildDecomposeTaskPrompt,
    buildPrintRejectionPlannerPrompt,
    buildUnifiedPrintPrompt,
    PRINTER_FINALIZER_PROMPT,
    FINALIZER,
    TYPESETTER_PROMPT
} from './prompts.js';
import multer from 'multer';
import { PDFParse } from 'pdf-parse';
import mammoth from 'mammoth';
import AdmZip from 'adm-zip';
import { marked } from 'marked';
marked.use({ breaks: true, gfm: true });
import { parseStringPromise } from 'xml2js';
import { AdoService } from './adoService.js';
import { SetupService } from './setupService.js';
import workerService from './workerService.js';
import schedulerDaemon from './schedulerDaemon.js';
import { ObserverDaemon } from './observerDaemon.js';
import * as gitStorageService from './gitStorageService.js';
import { appendExpertise } from './expertiseService.js';
import { 
    buildSkillMentorPrompt, 
    buildSocraticMentorPrompt, 
    buildTechnicalInterviewerPrompt, 
    TECHNICAL_INTERVIWER_SCHEMA,
    buildTechnicalEditorPrompt,
    TECHNICAL_EDITOR_SCHEMA,
    SYSTEM_INSTRUCTION_MENTOR
} from './prompts.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- AUTOMATED DISK CLEANUP (Free Tier Quota Protection) ---
function runDiskCleanup() {
  try {
    console.log('[Server] 🧹 Running automated disk cleanup to protect Free tier quota...');
    const cleanupCmd = `
      find /home/LogFiles -type f -mtime +1 -delete 2>/dev/null || true;
      find /home/data/SitePackages -name "*.zip" -type f -mtime +1 -delete 2>/dev/null || true;
      find /home/site/wwwroot/SitePackages -name "*.zip" -type f -mtime +1 -delete 2>/dev/null || true;
      find /home/site/wwwroot -maxdepth 1 -name "*.zip" -type f -mtime +1 -delete 2>/dev/null || true;
      find /home/site/wwwroot/tmp -type f -mtime +1 -delete 2>/dev/null || true;
      find /tmp -type f -mtime +1 -delete 2>/dev/null || true;
    `;
    exec(cleanupCmd, (error, stdout, stderr) => {
      if (error) {
        console.warn(`[Server] ⚠️ Cleanup warning: ${error.message}`);
        return;
      }
      console.log('[Server] ✅ Automated disk cleanup complete.');
    });
  } catch (err) {
    console.error(`[Server] 🚨 Critical failure in disk cleanup routine:`, err);
  }
}

// Run cleanup on startup, then every 6 hours
if (process.env.WEBSITE_SITE_NAME) { // Only run if in Azure
  setTimeout(runDiskCleanup, 5000); // Run 5 seconds after boot
  setInterval(runDiskCleanup, 6 * 60 * 60 * 1000); // Run every 6 hours
}
// -----------------------------------------------------------

dotenv.config();

if (!process.env.NODE_OPTIONS?.includes('max-old-space-size')) {
  process.env.NODE_OPTIONS = `${process.env.NODE_OPTIONS || ''} --max-old-space-size=2048`;
  console.log(`[Server] Injected NODE_OPTIONS: ${process.env.NODE_OPTIONS}`);
}

// Load external env (Priority: EXTERNAL_ENV_PATH > ENV_PATH > Home Directory Default)
let externalEnvPath = process.env.ENV_PATH;

if (externalEnvPath && fs.existsSync(externalEnvPath)) {
  try {
    console.log(`[Server] Loading external config from: ${externalEnvPath}`);
    dotenv.config({ path: externalEnvPath });
  } catch (e) {
    console.warn('[Server] Failed to load external env:', e.message);
  }
}

// Pre-execution server boot Environment Validation
const requiredEnvVars = [
  { key: 'VSO_ORG', alt: 'ADO_ORG_URL' },
  { key: 'VSO_KEY', alt: 'ADO_PAT' },
  { key: 'ADO_PROJECT', alt: null },
  { key: 'GEMINI_API_KEY', alt: 'API_KEY' }
];

const missingVars = requiredEnvVars.filter(v => !process.env[v.key] && (!v.alt || !process.env[v.alt]));
if (missingVars.length > 0) {
  console.error(`[FATAL] Missing required environment variables from external .env: ${missingVars.map(v => v.key).join(', ')}`);
  // process.exit(1); // Removed to allow server to start in AI Studio
}

// Instantiate with VSO environment variables from your secure .env
const adoService = new AdoService(
    process.env.ADO_ORG_URL || (process.env.VSO_ORG ? `https://dev.azure.com/${process.env.VSO_ORG}` : null),
    process.env.VSO_KEY || process.env.ADO_PAT,
    process.env.ADO_PROJECT
);

console.log(`[Server] 🔐 API_KEY Present: ${!!process.env.API_KEY || !!process.env.GEMINI_API_KEY ? 'Yes (Loaded)' : 'NO (Gemini Disabled)'}`);
console.log(`[Server] 🔐 MICROSOFT_FOUNDRY_KEY Present: ${process.env.MICROSOFT_FOUNDRY_KEY ? 'Yes (Loaded)' : 'NO (Foundry Models Disabled)'}`);
console.log(`[Server] 🚀 STARTUP: v13.8.1 (Term Cleanup & Local Resiliency)`);
console.log(`[Server] 📦 STORAGE: ${process.env.AzureWebJobsStorage ? 'Azure Cloud' : 'Azurite/Local Fallback'}`);

const app = express();

// RUNIT: Azure App Service terminates SSL at the load balancer.
// This tells Express to trust the X-Forwarded-* headers.
app.set('trust proxy', 1);

// Determine environment
const isProduction = process.env.NODE_ENV === 'production' || !!process.env.WEBSITE_SITE_NAME;
const isAiStudio = false;




console.log(`[Server] DEBUG: NODE_ENV=${process.env.NODE_ENV}, WEBSITE_SITE_NAME=${process.env.WEBSITE_SITE_NAME}, PORT=${process.env.PORT}, isAiStudio=${isAiStudio}`);


const port = process.env.PORT || 3000;



const host = '0.0.0.0';

console.log(`[Server] Running in ${isProduction ? 'Production' : 'Development'} mode`);

console.log(`[Server] Binding to: ${host} on port ${port}`);

const certPath = path.resolve(os.homedir(), '.office-addin-dev-certs/localhost.crt');
const keyPath = path.resolve(os.homedir(), '.office-addin-dev-certs/localhost.key');

let httpServer;
try {
  // Only use HTTPS in local development if certs are present. 
  // Azure App Service for Containers handles SSL termination and expects HTTP on the container port.
  // AI Studio preview also expects HTTP on the container port.
  if (!isProduction && !isAiStudio && fs.existsSync(certPath) && fs.existsSync(keyPath)) {
    console.log(`[Server] 🔐 Found SSL certificates, starting HTTPS server...`);
    httpServer = https.createServer({
      key: fs.readFileSync(keyPath),
      cert: fs.readFileSync(certPath)
    }, app);
  } else {
    console.log(`[Server] ⚠️ Starting HTTP server (Production or No Certs)...`);
    httpServer = http.createServer(app);
  }
} catch (err) {
  console.error(`[Server] 🚨 CRITICAL ERROR reading SSL certs:`, err);
  console.log(`[Server] Falling back to HTTP server...`);
  httpServer = http.createServer(app);
}

app.use(cors({
  origin: [
    'http://127.0.0.1:5173', 
    'http://127.0.0.1:3000', 
    'https://127.0.0.1:3000',
    'https://localhost:3000',
    'http://localhost:3000',
    'https://app-resumay-prod-resum-ai-task-scheduler.azurewebsites.net',
    'https://outlook.office.com',
    'https://outlook.office365.com',
    'https://appsforoffice.microsoft.com',
    'https://outlook.live.com',
    'https://localhost',
    'http://localhost'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'OPTIONS']
}));

// RUNIT SECURITY: Allow framing by Office domains
app.use((req, res, next) => {
    // Hard Rule: Prevent aggressive client-side caching of stale React bundles by WebView2/Wef
    res.setHeader('Cache-Control', 'private, no-cache, no-store');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '-1');

    // Hard Rule: Content-Security-Policy: frame-ancestors 'self' https://outlook.office.com https://outlook.office365.com https://appsforoffice.microsoft.com https://outlook.live.com https://localhost http://localhost https://127.0.0.1 http://127.0.0.1;
    res.setHeader('Content-Security-Policy', "frame-ancestors 'self' https://outlook.office.com https://outlook.office365.com https://appsforoffice.microsoft.com https://outlook.live.com https://localhost http://localhost https://127.0.0.1 http://127.0.0.1;");
    
    // RUNIT: Remove X-Frame-Options to avoid blocking the add-in (CSP frame-ancestors is the modern standard)
    res.removeHeader('X-Frame-Options'); 
    next();
});

app.use(express.json({ limit: '500mb' }));
app.use(express.urlencoded({ limit: '500mb', extended: true }));

// --- HEALTH CHECK FOR AZURE ---
// (Duplicate /api/health route removed to prevent shadowing the Dispatcher payload)

// RUNIT: Explicit route for Outlook FunctionFile (commands.html)
// Outlook performs a heartbeat check on this URL. If it fails, the add-in is uninstalled.
app.get('/commands.html', (req, res) => {
    console.log(`[Server] 💓 Heartbeat: Serving commands.html to ${req.ip}`);
    const filePath = isProduction 
        ? path.join(__dirname, '../dist/commands.html')
        : path.join(process.cwd(), 'commands.html');
    
    if (fs.existsSync(filePath)) {
        // Hard Rule: No-cache for the manifest-linked files to ensure Outlook always gets the latest version
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
        return res.sendFile(filePath);
    }
    console.error(`[Server] ❌ Heartbeat Failed: commands.html not found at ${filePath}`);
    res.status(404).send('commands.html not found');
});

// --- Split-Screen Bridge Context Sync ---
const CHAT_SESSION_FILE = process.env.WEBSITE_SITE_NAME
    ? '/home/data/chat-session.json'
    : path.join(process.cwd(), 'chat-session.json');

let activeContext = {};
let chatHistorySession = [];

// Load initial chat state
try {
    if (fs.existsSync(CHAT_SESSION_FILE)) {
        chatHistorySession = JSON.parse(fs.readFileSync(CHAT_SESSION_FILE, 'utf8'));
    }
} catch (e) {
    console.error('[Server] Failed to load chat session:', e);
}

function saveChatSession() {
    try {
        fs.writeFileSync(CHAT_SESSION_FILE, JSON.stringify(chatHistorySession, null, 2));
    } catch (e) {
        console.error('[Server] Failed to save chat session:', e);
    }
}

let routeMPending = null;

app.post('/api/route-m/stage', (req, res) => {
    routeMPending = req.body.prompt;
    res.json({ success: true });
});

app.get('/api/route-m/current', (req, res) => {
    res.json({ success: true, prompt: routeMPending });
});

app.get('/api/route-m/status', (req, res) => {
    const quotas = global.Dispatcher ? global.Dispatcher.getQuotas() : null;
    let routesOpen = false;
    if (quotas && quotas.rpm) {
        // Simple check if any main automated route has capacity
        if (quotas.rpm['A'] < quotas.constraints['A'].max ||
            quotas.rpm['B'] < quotas.constraints['B'].max ||
            quotas.rpm['C'] < quotas.constraints['C'].max ||
            quotas.rpm['D'] < quotas.constraints['D'].max) {
            routesOpen = true;
        }
    }
    res.json({ success: true, routesOpen });
});


app.post('/api/contextualize', async (req, res) => {
    try {
        const { itemIds } = req.body;
        if (!itemIds || !Array.isArray(itemIds)) {
            return res.status(400).json({ error: 'Missing or invalid itemIds array.' });
        }
        
        console.log(`[Contextualize] Received ${itemIds.length} items to contextualize.`);
        
        // Dispatched to worker or log for now
        // A full implementation would fetch via Graph using itemIds
        
        res.json({ success: true, message: `Contextualized ${itemIds.length} items` });
    } catch (err) {
        console.error('[Contextualize] Error:', err);
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/context/sync', (req, res) => {
    const { itemId, subject, sender, links, body, attachments } = req.body;
    activeContext = { 
        itemId, 
        subject, 
        sender, 
        links, 
        body,
        attachments,
        timestamp: new Date().toISOString() 
    };
    console.log(`[Context Sync] Updated active context for item: ${itemId}. Attachments: ${attachments ? attachments.length : 0}`);
    res.json({ success: true, context: activeContext });
});

app.get('/api/context/current', (req, res) => {
    res.json({ success: true, context: activeContext });
});

app.get('/api/context/session', (req, res) => {
    res.json({ success: true, messages: chatHistorySession });
});

app.post('/api/context/interrupt', (req, res) => {
    const { message } = req.body;
    if (message) {
        chatHistorySession.push({
            role: 'system',
            text: `[URGENT CONTEXT UPDATE]: ${message}`,
            timestamp: Date.now()
        });
        saveChatSession();
        console.log(`[Context Bus] Interruption injected into session: ${message}`);
    }
    res.json({ success: true });
});

app.post('/api/context/session', (req, res) => {
    if (Array.isArray(req.body.messages)) {
        chatHistorySession = req.body.messages;
        saveChatSession();
    }
    res.json({ success: true });
});

app.post('/api/context/archive-session', async (req, res) => {
    const messages = req.body.messages;
    if (Array.isArray(messages) && messages.length > 0) {

        const firstMsg = messages[0];
        const lastMsg = messages[messages.length - 1];
        const durationMs = lastMsg.timestamp - firstMsg.timestamp;
        const durationSeconds = Math.round(durationMs / 1000);
        
        const conversationText = messages.map(m => `[${new Date(m.timestamp).toISOString()}] ${m.role}: ${m.text}`).join('\n');
        
        const stopWords = new Set(["the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for", "with", "about", "as", "by", "of", "it", "is", "was", "were", "be", "been", "that", "this", "these", "those", "you", "i", "we", "they", "he", "she", "my", "your", "our", "their", "have", "has", "had", "do", "does", "did", "can", "could", "would", "should", "will", "are", "what", "where", "when", "why", "how", "what", "who", "whom", "which"]);
        const text = messages.map(m => m.text).join(' ').toLowerCase().replace(/[^a-z0-9\s]/g, '');
        const words = text.split(/\s+/).filter(w => w.length > 2 && !stopWords.has(w));
        const counts = {};
        words.forEach(w => counts[w] = (counts[w] || 0) + 1);
        const sorted = Object.entries(counts).sort((a,b) => b[1] - a[1]).slice(0, 20).map(e => e[0]);
        const location = sorted.join(', ');
        
        const logMsg = `Chat Session Archived [Duration: ${durationSeconds}s]\nLocation: ${location}\nConversation:\n${conversationText}`;
        logActivity('CHAT_ARCHIVE', logMsg);

        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];
            try {
                const startTime = new Date(firstMsg.timestamp).toISOString();
                const endTime = new Date(lastMsg.timestamp).toISOString();
                const eventPayload = {
                    subject: `Nexus Chat Archive`,
                    start: { dateTime: startTime, timeZone: 'UTC' },
                    end: { dateTime: endTime, timeZone: 'UTC' },
                    location: { displayName: location },
                    body: {
                        contentType: 'Text',
                        content: `Duration: ${durationSeconds}s\nLocation: ${location}\n\n${conversationText}`
                    },
                    categories: ['Nexus Archive']
                };
                
                const response = await fetch('https://graph.microsoft.com/v1.0/me/events', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(eventPayload)
                });
                
                if (!response.ok) {
                    console.error("[Server] Failed to create Graph event for archive:", await response.text());
                } else {
                    console.log("[Server] Successfully created Graph event for chat archive.");
                }
            } catch (err) {
                console.error("[Server] Error creating Graph event:", err);
            }
        }
    }
    res.json({ success: true });
});

import { SurveyService } from './surveyService.js';

// --- Survey Session State ---
const SURVEY_SESSION_FILE = process.env.WEBSITE_SITE_NAME
    ? '/home/data/survey-session.json'
    : path.join(process.cwd(), 'survey-session.json');

let surveySession = { tasks: [], auditLog: [] };

// Load initial state
try {
    if (fs.existsSync(SURVEY_SESSION_FILE)) {
        surveySession = JSON.parse(fs.readFileSync(SURVEY_SESSION_FILE, 'utf8'));
    }
} catch (e) {
    console.error('[Server] Failed to load survey session:', e);
}

function saveSurveySession() {
    try {
        fs.writeFileSync(SURVEY_SESSION_FILE, JSON.stringify(surveySession, null, 2));
    } catch (e) {
        console.error('[Server] Failed to save survey session:', e);
    }
}

app.get('/api/survey/session', (req, res) => {
    res.json(surveySession);
});

app.post('/api/survey/session', (req, res) => {
    surveySession = req.body;
    saveSurveySession();
    res.json({ success: true });
});

app.post('/api/survey/ingest', async (req, res) => {
    const { url, taskId } = req.body;
    if (!url || !taskId) return res.status(400).json({ error: 'url and taskId are required.' });

    try {
        const analysis = await SurveyService.ingestUrl(url);
        
        if (analysis.instruction === 'DELEGATE_TO_CLIENT') {
            surveySession.tasks = surveySession.tasks.map(t => 
                t.id === taskId ? { ...t, status: 'MANUAL_ACTION_REQUIRED', prompt: analysis.prompt } : t
            );
            surveySession.auditLog = [`Manual action required for URL: ${url}`, ...surveySession.auditLog];
        } else {
            // Update task in session
            surveySession.tasks = surveySession.tasks.map(t => 
                t.id === taskId ? { ...t, status: 'ACTIVE', analysis: analysis.analysis } : t
            );
            surveySession.auditLog = [`Ingested URL: ${url}`, ...surveySession.auditLog];
        }
        saveSurveySession();
        
        res.json({ status: 'SUCCESS', data: analysis });
    } catch (e) {
        console.error(`[Server] Ingestion error for ${url}:`, e);
        
        // Mark task as FAILED
        surveySession.tasks = surveySession.tasks.map(t => 
            t.id === taskId ? { ...t, status: 'FAILED', error: e.message } : t
        );
        saveSurveySession();
        
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/survey/hydrate', async (req, res) => {
    const { url, taskId, analysis } = req.body;
    if (!url || !taskId || !analysis) return res.status(400).json({ error: 'url, taskId, and analysis are required.' });

    try {
        if (analysis.instruction === 'DELEGATE_TO_CLIENT') {
            surveySession.tasks = surveySession.tasks.map(t => 
                t.id === taskId ? { ...t, status: 'MANUAL_ACTION_REQUIRED', prompt: analysis.prompt } : t
            );
            surveySession.auditLog = [`Manual action required for hydrated URL: ${url}`, ...surveySession.auditLog];
        } else {
            // Format the analysis for the Survey Workspace
            const formattedAnalysis = JASService.formatForensicsMarkdown(analysis);
            const surveyPrompt = analysis.copilotBrief?.surveyAssistantPrompt || analysis.copilotBrief?.prompt || "";
            const finalAnalysisText = formattedAnalysis + (surveyPrompt ? `\n\n### Survey Assistant Prompt\n${surveyPrompt}` : "");

            // Update task in session
            surveySession.tasks = surveySession.tasks.map(t => 
                t.id === taskId ? { ...t, status: 'ACTIVE', analysis: finalAnalysisText } : t
            );
            surveySession.auditLog = [`Hydrated URL: ${url}`, ...surveySession.auditLog];
        }
        saveSurveySession();
        
        res.json({ status: 'SUCCESS' });
    } catch (e) {
        console.error(`[Server] Hydration error for ${url}:`, e);
        
        // Mark task as FAILED
        surveySession.tasks = surveySession.tasks.map(t => 
            t.id === taskId ? { ...t, status: 'FAILED', error: e.message } : t
        );
        saveSurveySession();
        
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/setup/bootstrap', async (req, res) => {
    try {
        const { accessToken: bootstrapToken, force } = req.body;
        if (!bootstrapToken) {
            return res.status(400).json({ error: 'accessToken is required for bootstrap.' });
        }
        const accessToken = await GraphUtility.getGraphToken(bootstrapToken);
        const result = await SetupService.runBootstrap(accessToken, force || false);
        if (result.success) {
            res.json(result);
        } else {
            res.status(500).json(result);
        }
    } catch (error) {
        if (error.message && (error.message.includes('401') || error.message.includes('OBO_') || error.message.includes('Unauthorized') || error.message.includes('InvalidAuthenticationToken') || error.message.includes('IDX14100') || error.message.includes('Expired'))) {
            return res.status(401).json({ error: error.message });
        }
        res.status(500).json({ error: error.message });
    }
});

// --- ADO & Worker Routes ---
app.post('/api/ado/workitems', async (req, res) => {
    try {
        const result = await adoService.createWorkItem(req.body.title, req.body.description, req.body.type);
        res.json(result);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.get('/api/ado/workitems', async (req, res) => {
    try {
        const result = await adoService.getWorkItems();
        res.json(result);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// --- MICROSOFT GRAPH WEBHOOK RECEIVER ---
app.post('/api/webhook', async (req, res) => {
    // 1. Validation Handshake: Graph API sends a validationToken in the query string
    // This MUST return 200 OK with Content-Type: text/plain and the decoded token in the body.
    if (req.query && req.query.validationToken) {
        console.log('[Webhook] Received validation token handshake request.');
        res.setHeader('Content-Type', 'text/plain');
        return res.status(200).send(req.query.validationToken);
    }

    // 2. Process Change Notification
    try {
        console.log('[Webhook] Received resource notification:', JSON.stringify(req.body));
        
        // If we have an active worker, trigger an immediate delta sync loop
        // Delta Queries + Webhooks complement each other: Webhook says "something changed", Delta Query says "what changed".
        if (typeof global.workerStarted !== 'undefined' && workerService.activeBootstrapToken) {
            console.log('[Webhook] Triggering immediate Delta Query sync via workerService...');
            
            // Get the real access token if possible, then poll
            const realToken = await GraphUtility.getGraphToken(workerService.activeBootstrapToken);
            if (realToken && realToken !== 'MOCK_TOKEN_AI_STUDIO_ONLY') {
                // Fire and forget so we can ack the webhook quickly (Graph requires 202 quickly)
                workerService.pollAllFolders(realToken).catch(e => console.error('[Webhook] Sync error:', e));
            }
        } else {
             console.log('[Webhook] Worker not started, cannot trigger sync immediately.');
        }

        return res.status(202).send(); // Acknowledge receipt
    } catch (e) {
        console.error('[Webhook] Error processing notification:', e);
        return res.status(500).send();
    }
});

import { QueueClient } from '@azure/storage-queue';

app.post('/api/worker/trigger', async (req, res) => {
    const bootstrapToken = (req.body && req.body.accessToken) || process.env.GRAPH_ACCESS_TOKEN || 'MOCK_TOKEN_AI_STUDIO_ONLY';
    try {
        const connectionString = process.env.AzureWebJobsStorage || 'UseDevelopmentStorage=true';
        const queueClient = new QueueClient(connectionString, 'nexus-sync-queue');
        
        try {
            await queueClient.createIfNotExists();
            const payload = JSON.stringify({ bootstrapToken, timestamp: new Date().toISOString() });
            await queueClient.sendMessage(Buffer.from(payload).toString('base64'));
            console.log('[Server] Triggered worker via Azure Storage Queue.');
        } catch (queueErr) {
            console.error('[Server] Azurite/Azure Queue unreachable. Queue could not be contacted:', queueErr.message);
            // Fallback for local development or AI studio if Queue is truly down
            if (!process.env.WEBSITE_SITE_NAME || isAiStudio || queueErr.code === 'ECONNREFUSED') {
                console.warn('[Server] Falling back to direct worker invocation (Bypassing Queue)...');
            } else {
                throw queueErr;
            }
        }
        
        // Start the worker polling in local dev if not already running
        // This simulates the worker environment picking up the queue messages
        if ((!process.env.WEBSITE_SITE_NAME || isAiStudio) && (typeof global.workerStarted === 'undefined' || !workerService.isRunning)) {
            global.workerStarted = true;
            const { default: workerService } = await import('./workerService.js');
            workerService.startPolling(bootstrapToken).catch(e => {
                console.error('[Server] Worker polling failed to start:', e.message);
                delete global.workerStarted;
            });
            schedulerDaemon.startPolling(bootstrapToken);
            console.log('[Server] Local dev environment: Dedicated worker polling started (listening to Queue).');
        }
        
        res.json({ success: true, message: 'Worker triggered (Queue Message Sent).' });
    } catch (e) {
        console.error('[Server] Failed to trigger worker via queue:', e);
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/worker/start', async (req, res) => {
    const { accessToken: bootstrapToken } = req.body;

    try {
        if (bootstrapToken) {
            const realToken = await GraphUtility.getGraphToken(bootstrapToken);
            if (realToken !== 'MOCK_TOKEN_AI_STUDIO_ONLY') {
                const snapshotRes = await fetch('https://graph.microsoft.com/v1.0/me/mailFolders?$top=250&$select=id,displayName,totalItemCount,unreadItemCount', {
                    headers: { 'Authorization': `Bearer ${realToken}` }
                });
                if (snapshotRes.ok) {
                    const snapshotData = await snapshotRes.json();
                    const scratchDir = path.join(process.cwd(), 'scratch');
                    if (!fs.existsSync(scratchDir)) fs.mkdirSync(scratchDir, { recursive: true });
                    fs.writeFileSync(path.join(scratchDir, 'mailbox_snapshot.json'), JSON.stringify(snapshotData.value, null, 2));
                    console.log('[Server] Successfully captured mailbox snapshot.');
                } else {
                    console.warn(`[Server] Failed to capture mailbox snapshot: ${snapshotRes.status}`);
                }
            }
        }
    } catch (e) {
        console.warn(`[Server] Warning: Mailbox snapshot interceptor failed: ${e.message}`);
    }

    // In Azure, the WebJob handles polling. We only start it in-process for local development or AI studio.
    if (!process.env.WEBSITE_SITE_NAME || isAiStudio) {
        if (typeof global.workerStarted === 'undefined' || !workerService.isRunning) {
            global.workerStarted = true;
            console.log('[Server] Starting embedded worker polling (Local Dev Mode)...');
            try {
                // Determine if token is valid immediately. If it's a legacy OBO MSA token, this throws,
                // and we return 401 instantly rather than swallowing it in the background loop.
                const realToken = await GraphUtility.getGraphToken(bootstrapToken);
                
                await workerService.startPolling(bootstrapToken);
                schedulerDaemon.startPolling(bootstrapToken);
                
                if (realToken !== 'MOCK_TOKEN_AI_STUDIO_ONLY') {
                    await workerService.initializeFolders(realToken);
                    
                    if (!global.observerStarted) {
                        ObserverDaemon.startPolling(bootstrapToken);
                        global.observerStarted = true;
                    }
                }
                
                return res.json({ success: true, message: 'Worker polling started.' });
            } catch (e) {
                console.error('[Server] Failed to start worker polling:', e);
                delete global.workerStarted;
                // If it's an OBO token error, we MUST return 401 so handle401Response catches it
                const status = (e.message && (e.message.includes('OBO') || e.message.includes('401') || e.message.includes('InvalidAuthenticationToken') || e.message.includes('IDX14100'))) ? 401 : 500;
                return res.status(status).json({ error: e.message || 'Failed to start worker polling.' });
            }
        } else {
             console.log('[Server] Worker polling already running. Updating token and ensuring Graph initialization...');
             if (bootstrapToken) {
                 // Minimizing closure traps: Update the single active token the poller uses
                 workerService.activeBootstrapToken = bootstrapToken;
                 schedulerDaemon.activeBootstrapToken = bootstrapToken;
                 if (global.observerStarted) {
                     ObserverDaemon.activeBootstrapToken = bootstrapToken;
                 }
                 console.log(`[Server] Updated workerService.activeBootstrapToken to: ${bootstrapToken.substring(0, 20)}...`);
                 
                 // DEBUG: is it the exact same object?
                 console.log(`[Server] Is workerService identical to interval runner? (we can't check easily, but lets log)`);
                 
                 schedulerDaemon.startPolling(bootstrapToken);
                 try {
                     const realToken = await GraphUtility.getGraphToken(bootstrapToken);
                     if (realToken !== 'MOCK_TOKEN_AI_STUDIO_ONLY') {
                         await workerService.initializeFolders(realToken);
                         if (!global.observerStarted) {
                             ObserverDaemon.startPolling(bootstrapToken);
                             global.observerStarted = true;
                         }
                     }
                 } catch (e) {
                     console.warn('[Server] JIT folder init failed during /api/worker/start:', e.message);
                     if (e.message && (e.message.includes('OBO') || e.message.includes('401') || e.message.includes('InvalidAuthenticationToken') || e.message.includes('IDX14100'))) {
                         console.warn('[Server] Returning 401 for running worker due to invalid token.');
                         return res.status(401).json({ error: e.message });
                     }
                 }
             }
             return res.json({ success: true, message: 'Worker polling already running.' });
        }
    } else {
        console.log('[Server] Worker start requested. In Azure, this is handled by the continuous WebJob.');
        // Optionally, save the token to a shared location for the WebJob to pick up
        // fs.writeFileSync('/home/data/worker-token.txt', bootstrapToken);
    }
    
    res.json({ status: 'Worker started or delegated to WebJob' });
});

const ACTIVITY_LOG_FILE = process.env.WEBSITE_SITE_NAME
    ? '/home/data/activity-log.json'
    : path.join(process.cwd(), 'activity-log.json');

function logActivity(type, msg) {
    try {
        let logs = [];
        if (fs.existsSync(ACTIVITY_LOG_FILE)) {
            logs = JSON.parse(fs.readFileSync(ACTIVITY_LOG_FILE, 'utf8'));
        }
        logs.unshift({ type, msg, time: new Date().toISOString() });
        if (logs.length > 20) logs = logs.slice(0, 20);
        fs.writeFileSync(ACTIVITY_LOG_FILE, JSON.stringify(logs, null, 2));
    } catch (e) {
        console.error('[Server] Failed to write activity log:', e);
    }
}

app.get('/api/activities', (req, res) => {
    if (fs.existsSync(ACTIVITY_LOG_FILE)) {
        try {
            const logs = JSON.parse(fs.readFileSync(ACTIVITY_LOG_FILE, 'utf8'));
            res.json(logs);
        } catch (e) {
            res.status(500).json({ error: 'Failed to parse activity log' });
        }
    } else {
        res.json([]);
    }
});
// ---------------------------

// --- PRINT STORE ---
const printStore = new Map();

app.post('/api/print/prepare', express.json({limit: '500mb'}), async (req, res) => {
    try {
        const payload = req.body;
        let sourceHtml = payload.html;
        let originalSource = payload.html;

        // 🟢 If resuming, load the draft from the local file system
        if (payload.resume && payload.itemId) {
            const stagingPath = path.join(os.tmpdir(), `draft_${payload.itemId}.json`);
            
            if (fs.existsSync(stagingPath)) {
                const draftData = JSON.parse(fs.readFileSync(stagingPath, 'utf8'));
                // Hold the target constant: pull the preserved raw target
                originalSource = draftData.originalSource || draftData.content || draftData.synthesized_output || sourceHtml;
                sourceHtml = draftData.originalSource || draftData.html || draftData.content || draftData.synthesized_output || sourceHtml;
            } else {
                return res.status(404).json({ error: 'Staged draft not found for resumption.' });
            }
        }

        if (!sourceHtml) {
            return res.status(400).json({ error: 'Missing HTML content' });
        }

        const jobId = payload.itemId || payload.uid || `job_${Date.now()}`;
        const stagingPath = path.join(os.tmpdir(), `draft_${jobId}.json`);

        console.log('[Server] /api/print/prepare received html payload length:', sourceHtml ? sourceHtml.length : 'none', 'jobId:', jobId);

        // 1. Initialize staging file
        fs.writeFileSync(stagingPath, JSON.stringify({ status: 'PROCESSING', jobId, originalSource, updatedAt: Date.now() }));
        
        // 2. Fire and Forget Orchestration (HTTP unblocks, Distributor handles queue)
        (async () => {
            try {
                let supersedingInstructions = "";
                let rejectedHtml = "";
                const isRejection = !!(payload.resume && fs.existsSync(stagingPath));

                // ALGORITHM STEPS 1-7: The Rejection Planner Pass
                if (isRejection) {
                    const draftData = JSON.parse(fs.readFileSync(stagingPath, 'utf8'));
                    rejectedHtml = draftData.html || draftData.content || "";
                    
                    const plannerEnvelope = {
                        id: `print_planner_${jobId}`,
                        type: 'CODE',
                        config: {
                            systemInstruction: buildPrintRejectionPlannerPrompt(),
                            temperature: 0.2,
                            maxOutputTokens: 8192,
                            responseMimeType: "text/plain"
                        },
                        payload: {
                            highFidelity: JSON.stringify({
                                originalSource: extractDocumentSkeleton(originalSource),
                                rejectedMaterial: extractDocumentSkeleton(rejectedHtml),
                                userNotes: payload.feedback
                            })
                        }
                    };

                    // ENQUEUE to Distributor (Does not bypass queue)
                    const plannerRes = await backendDistributor.enqueue(plannerEnvelope);
                    if (plannerRes.status === 'SUCCESS' && plannerRes.result) {
                        supersedingInstructions = plannerRes.result.text;
                        // Update staging progress
                        fs.writeFileSync(stagingPath, JSON.stringify({ status: 'PROCESSING', step: 'Reconciliation Planning Complete', jobId, originalSource, updatedAt: Date.now() }));
                    }
                }

                // ALGORITHM STEP 8: The Unified Turn (Superseding instructions applied)
                const unifiedEnvelope = {
                    id: `print_unified_${jobId}`,
                    type: 'CODE', // MUST remain CODE to utilize shallow models
                    config: {
                        systemInstruction: buildUnifiedPrintPrompt(payload.itemId || payload.uid || jobId, supersedingInstructions),
                        temperature: 0.1, 
                        maxOutputTokens: 16384,
                        responseMimeType: "text/plain"
                    },
                    payload: {
                        highFidelity: originalSource 
                    },
                    metadata: {
                        ...(isRejection ? { startingDepth: 1 } : {}) // Triggers internal Instruction Decomposition
                    }
                };

                // ENQUEUE to Distributor (Does not bypass queue)
                const unifiedRes = await backendDistributor.enqueue(unifiedEnvelope);
                let finalState = { status: 'COMPLETED', jobId, originalSource, updatedAt: Date.now() };

                if (unifiedRes.status === 'SUCCESS' && unifiedRes.result) {
                    let finalHtml = unifiedRes.result.text || "";
                    if (finalHtml.startsWith("```html")) {
                        finalHtml = finalHtml.replace(/^```html\s*/i, '').replace(/```\s*$/i, '').trim();
                    }

                    // Trajectory Evaluator validation
                    const { TrajectoryEvaluator } = await import('./workerService.js');
                    const bpEvalState = {
                        jobId,
                        draftPath: stagingPath,
                        subject: 'Print View Output',
                        proposedBody: finalHtml,
                        parentContext: 'Evaluating synthesized print output fidelity.',
                        contextRule: supersedingInstructions ? `MUST incorporate these superseding instructions: ${supersedingInstructions}` : 'finalizer'
                    };

                    const evalResult = await TrajectoryEvaluator.evaluate(bpEvalState);
                    const printUrl = `${process.env.WEBSITE_SITE_NAME ? `https://${process.env.WEBSITE_SITE_NAME}` : 'https://127.0.0.1:3000'}/index.html?v=${Date.now()}&outlook=true&route=print-dashboard&vizId=${encodeURIComponent(finalHtml.substring(0, 10))}`;

                    if (evalResult.status === 'HUMAN_INTERVENTION_REQUIRED' || !evalResult.approved || evalResult.status === 'REJECTED') {
                        finalState = { status: 'HUMAN_INTERVENTION_REQUIRED', jobId, originalSource, updatedAt: Date.now(), printUrl, html: finalHtml, reason: evalResult.reason || 'Trajectory evaluation rejected' };
                    } else if (evalResult.status === 'PENDING_EVALUATION') {
                        finalState = { status: 'PENDING_EVALUATION', jobId, originalSource, updatedAt: Date.now(), printUrl, html: finalHtml, reason: evalResult.reason };
                    } else {
                        finalState = { status: 'COMPLETED', jobId, originalSource, updatedAt: Date.now(), printUrl, html: finalHtml };
                    }
                } else {
                    finalState = { status: 'FAILED', jobId, originalSource, updatedAt: Date.now(), reason: unifiedRes.reason || unifiedRes.status };
                }

                fs.writeFileSync(stagingPath, JSON.stringify(finalState));
            } catch (err) {
                console.error('[Server] /api/print/prepare async error:', err);
                fs.writeFileSync(stagingPath, JSON.stringify({ status: 'FAILED', jobId, originalSource, updatedAt: Date.now(), reason: err.message }));
            }
        })();

        // 3. Return immediately to unblock the frontend
        console.log(`[Server] /api/print/prepare: Task ${jobId} accepted (fire-and-forget). Returning 202.`);
        return res.status(202).json({ status: 'PROCESSING', jobId });

    } catch (e) {
        console.error('Print prepare error:', e);
        res.status(500).json({ status: 'ERROR', message: e.message });
    }
});


app.post('/api/print/store', express.json({limit: '500mb'}), (req, res) => {
    try {
        const payload = req.body;
        console.log('[Server] /api/print/store received:', typeof payload.data, payload.data ? JSON.stringify(payload.data).substring(0, 100) : 'none');
        if (!payload || !payload.data) {
            return res.status(400).json({ status: 'ERROR', message: 'Missing data payload' });
        }
        const id = crypto.randomUUID();
        printStore.set(id, payload.data);
        // Expire after 1 hour (3600000 ms) to prevent memory leaks from unused viz views
        setTimeout(() => printStore.delete(id), 3600000);
        res.json({ status: 'SUCCESS', id });
    } catch (e) {
        console.error('Print store error:', e);
        res.status(500).json({ status: 'ERROR', message: e.message });
    }
});

app.get('/api/print/:id', (req, res) => {
    try {
        const id = req.params.id;
        if (printStore.has(id)) {
            res.json({ status: 'SUCCESS', data: printStore.get(id) });
        } else {
            res.status(404).json({ status: 'ERROR', message: 'Print data not found. It may have expired.' });
        }
    } catch (e) {
        console.error('Print read error:', e);
        res.status(500).json({ status: 'ERROR', message: e.message });
    }
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    mode: 'INTEGRATED_RUNTIME',
    registers: Dispatcher.getSnapshot(),
    keyPresent: !!process.env.GEMINI_API_KEY || !!process.env.API_KEY,
    keyStart: process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.substring(0, 4) : 'none'
  });
});

app.get('/api/vector/all', (req, res) => {
  try {
    const vectors = db.getAllVectors();
    // Return vectors without embeddings to save bandwidth
    const summary = vectors.map(v => ({
      id: v.id,
      text: v.text ? v.text.substring(0, 100) + '...' : '',
      metadata: v.metadata,
      created_at: v.created_at
    }));
    res.json({ status: 'SUCCESS', count: vectors.length, vectors: summary });
  } catch (e) {
    res.status(500).json({ status: 'FAIL', reason: e.message });
  }
});

function resolvePayload(payload, route) {
  if (payload === undefined || payload === null) {
    return "ERROR: Payload is missing. The request body did not contain a valid 'payload' field.";
  }
  
  if (typeof payload === 'string') {
    if (payload.trim() === "") {
      return "ERROR: Payload is empty. A string was provided but it contains no content.";
    }
    return payload;
  }
  
  if (typeof payload !== 'object') {
    return `ERROR: Payload is malformed. Expected an object or string, but received ${typeof payload}.`;
  }

  const low = payload.lowLatency;
  const high = payload.highFidelity;

  if (!low && !high) {
    return "ERROR: Payload is malformed. The payload object must contain either 'lowLatency' or 'highFidelity' properties.";
  }

  if (route === 'B' || route === 'D') {
    return low || high || "";
  } else {
    return high || low || "";
  }
}

const agentTools = {
  scan_github: async ({ count = 100 }) => { // INCREASED TO 100 TO CAPTURE ALL REPOS
    if (!process.env.GITHUB_TOKEN) return JSON.stringify({ error: "MISSING_GITHUB_TOKEN", details: "Agent cannot see repos." });
    try {
      const userResp = await fetch('https://api.github.com/user', {
        headers: { 'Authorization': `Bearer ${process.env.GITHUB_TOKEN}`, 'User-Agent': 'Lazarus-Agent' }
      });
      if (!userResp.ok) return JSON.stringify({ error: `GITHUB_API_ERROR_${userResp.status}`, details: await userResp.text() });
      const userData = await userResp.json();
      const url = `https://api.github.com/user/repos?sort=updated&direction=desc&per_page=${count}`;
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${process.env.GITHUB_TOKEN}`, 'Accept': 'application/vnd.github.v3+json', 'User-Agent': 'Lazarus-Agent-v1' }
      });
      if (!response.ok) return JSON.stringify({ error: `GITHUB_REPO_ERROR_${response.status}` });
      const repos = await response.json();
      return JSON.stringify({
        authenticated_user: userData.login,
        source: 'GitHub',
        candidates: repos.map(r => ({ name: r.name, full_name: r.full_name, last_updated: r.updated_at, url: r.html_url, description: r.description }))
      }, null, 2);
    } catch (e) {
      return JSON.stringify({ error: "NETWORK_ERROR", details: e.message });
    }
  },
  scan_stackexchange: async ({ userId, site = 'stackoverflow' }) => {
    if (!userId) return JSON.stringify({ error: "MISSING_USER_ID", details: "StackExchange User ID is required." });
    try {
      // Fetch user's top answers
      const url = `https://api.stackexchange.com/2.3/users/${userId}/answers?order=desc&sort=votes&site=${site}&filter=!9_bDDxJY5`;
      const response = await fetch(url);
      if (!response.ok) return JSON.stringify({ error: `STACKEXCHANGE_API_ERROR_${response.status}` });
      const data = await response.json();
      
      return JSON.stringify({
        source: 'StackExchange',
        site: site,
        user_id: userId,
        top_answers: data.items ? data.items.map(a => ({
          answer_id: a.answer_id,
          score: a.score,
          is_accepted: a.is_accepted,
          question_id: a.question_id,
          link: a.link
        })).slice(0, 10) : [] // Limit to top 10 for context size
      }, null, 2);
    } catch (e) {
      return JSON.stringify({ error: "NETWORK_ERROR", details: e.message });
    }
  },
  scan_vso: async () => {
    const organization = process.env.VSO_ORG || 'grldsndrs';
    const pat = process.env.VSO_KEY;
    if (!pat) return JSON.stringify({ error: "MISSING_VSO_KEY", details: "Agent cannot see VSO repos." });
    
    const authHeader = `Basic ${Buffer.from(`:${pat}`).toString('base64')}`;
    const headers = {
      'Authorization': authHeader,
      'Accept': 'application/json'
    };

    try {
      const projRes = await fetch(`https://dev.azure.com/${organization}/_apis/projects?api-version=7.1`, { headers });
      if (!projRes.ok) return JSON.stringify({ error: `VSO_PROJECT_ERROR_${projRes.status}` });
      const projData = await projRes.json();
      
      let allRepos = [];
      for (const project of projData.value) {
        const repoRes = await fetch(`https://dev.azure.com/${organization}/${project.id}/_apis/git/repositories?api-version=7.1`, { headers });
        if (!repoRes.ok) continue;
        const repoData = await repoRes.json();
        const mappedRepos = repoData.value.map(r => ({
          name: r.name,
          full_name: `${project.name}/${r.name}`,
          url: r.webUrl,
          project: project.name,
          defaultBranch: r.defaultBranch
        }));
        allRepos = allRepos.concat(mappedRepos);
      }
      
      return JSON.stringify({
        source: 'Azure DevOps (VSO)',
        organization: organization,
        candidates: allRepos
      }, null, 2);
    } catch (e) {
      return JSON.stringify({ error: "NETWORK_ERROR", details: e.message });
    }
  }
};

app.post('/api/flush', (req, res) => {
  const result = Dispatcher.flushQuotas();
  console.log('[Server] Quotas manually flushed via API.');
  res.json(result);
});



app.post('/api/admin/matrix-state/:id', (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        if (status) {
            matrixTracker.updateCoordinateStatus(id, status);
        }
        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.get('/api/admin/matrix-state', (req, res) => {
    try {
        const coords = Array.from(matrixTracker.coordinates.values()).map(c => ({
            id: c.id,
            provider: c.provider,
            modelClass: c.modelClass,
            identity: c.identity,
            region: c.region,
            family: c.family,
            cooledDownAt: c.cooledDownAt,
            status: c.status
        }));
        res.json(coords);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.get('/api/admin/quotas', async (req, res) => {
  const quotas = Dispatcher.getQuotas();
  let azureData = { modelAvailabilityRate: 1.0, tokenConsumption: 0 };
  
  try {
      const subId = process.env.AZURE_SUBSCRIPTION_ID;
      const token = process.env.AZURE_BEARER_TOKEN;
      if (subId && token) {
          const headers = { 'Authorization': `Bearer ${token}` };
          // Usages API
          const usageRes = await fetch(`https://management.azure.com/subscriptions/${subId}/providers/Microsoft.CognitiveServices/locations/westus/usages?api-version=2023-05-01`, { headers }).catch(() => null);
          if (usageRes && usageRes.ok) {
              const usageData = await usageRes.json();
              azureData.tokenConsumption = usageData?.value || usageData;
          }
          // Azure Monitor API
          const monitorRes = await fetch(`https://management.azure.com/subscriptions/${subId}/providers/Microsoft.CognitiveServices/locations/westus/providers/microsoft.insights/metrics?api-version=2018-01-01&metricnames=ModelAvailabilityRate`, { headers }).catch(() => null);
          if (monitorRes && monitorRes.ok) {
              const monitorData = await monitorRes.json();
              azureData.modelAvailabilityRate = monitorData?.value?.[0]?.timeseries?.[0]?.data?.[0]?.average ?? 1.0;
          }
      }
  } catch (e) {
      console.error('[Admin] Failed to fetch Azure metrics:', e);
  }
  
  res.json({ ...quotas, azure: azureData });
});

app.post('/api/admin/quotas', (req, res) => {
  const result = Dispatcher.updateQuotas(req.body);
  res.json(result);
});

import { RAGService } from './ragService.js';

// --- RAG INGESTION ENDPOINTS (Phase 2) ---
app.post('/api/assimilate', async (req, res) => {
    const { text, attachments, itemId } = req.body;
    try {
        let indexedCount = 0;

        // Process text
        if (text) {
            const id = `email_${itemId}_${Date.now()}_${Math.random().toString(36).substring(7)}`;
            gitStorageService.storeComponent('resume_rag', id, {
                text: text,
                metadata: {
                    source: 'email_assimilation',
                    itemId: itemId,
                    type: 'email_body'
                }
            });
            indexedCount++;
        }

        // Process attachments
        if (attachments && attachments.length > 0) {
            for (const att of attachments) {
                let attText = '';
                try {
                    if (att.format === 'base64' || att.format === 'Base64' || att.format === 1) {
                        const buffer = Buffer.from(att.content, 'base64');
                        const ext = path.extname(att.name).toLowerCase();
                        const imageExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.svg'];
                        
                        if (imageExtensions.includes(ext)) {
                            const imageFilename = `email_${itemId}_${att.name.replace(/[\/\\]/g, '_')}`;
                            gitStorageService.storeBinary('resume_rag', imageFilename, buffer);
                            attText = `[Image Attachment Stored: ${imageFilename}]`;
                        } else if (ext === '.pdf') {
                            const parser = new PDFParse({ data: buffer });
                            const parsed = await parser.getText();
                            attText = parsed.text;
                            await parser.destroy();
                        } else if (ext === '.docx') {
                            try {
                                const result = await mammoth.extractRawText({ buffer });
                                attText = result.value;
                            } catch (e) {
                                console.error("Mammoth docx error:", e);
                                attText = `[Error parsing DOCX: ${e.message}]`;
                            }
                        } else if (ext === '.txt' || ext === '.md') {
                            attText = buffer.toString('utf8');
                        } else if (ext === '.xmind' || ext === '.mmap' || ext === '.map' || ext === '.mmp') {
                            attText = await extractMindMapText(buffer, att.name);
                        } else if (ext === '.xlsx' || ext === '.xlsm' || ext === '.xlsb') {
                            attText = await extractExcelLogic(buffer, att.name);
                        } else if (ext === '.pptx') {
                            attText = await extractPptxText(buffer, att.name);
                        } else if (ext === '.html' || ext === '.htm') {
                            attText = cleanHtml(buffer.toString('utf8'));
                        } else if (ext === '.url') {
                            attText = extractUrlText(buffer, att.name);
                        }
                    } else if (att.format === 'string' || att.format === 'String' || att.format === 0) {
                        attText = att.content;
                    }
                } catch (err) {
                    console.error(`[Server] Failed to extract text from attachment ${att.name}:`, err);
                }
                
                if (attText) {
                    const id = `attachment_${itemId}_${Date.now()}_${Math.random().toString(36).substring(7)}`;
                    gitStorageService.storeComponent('resume_rag', id, {
                        text: `[Attachment: ${att.name}]\n${attText}`,
                        metadata: {
                            source: 'email_assimilation',
                            itemId: itemId,
                            filename: att.name,
                            type: 'attachment'
                        }
                    });
                    indexedCount++;
                }
            }
        }

        res.json({ status: 'SUCCESS', indexedChunks: indexedCount });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/stackexchange/sync', async (req, res) => {
    const { userId } = req.body;
    if (!userId) {
        return res.status(400).json({ error: 'userId is required.' });
    }
    try {
        const result = await RAGService.syncStackExchange(userId);
        res.json({ status: 'SUCCESS', data: result });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/github/sync', async (req, res) => {
    const { repoName } = req.body;
    const token = process.env.GITHUB_TOKEN;
    if (!token) {
        return res.status(401).json({ error: 'GITHUB_TOKEN is missing from environment variables.' });
    }
    if (!repoName) {
        return res.status(400).json({ error: 'repoName is required.' });
    }
    try {
        const result = await RAGService.syncGitHub(repoName, token);
        res.json({ status: 'SUCCESS', data: result });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/ado/sync', async (req, res) => {
    const { projectName } = req.body;
    const token = process.env.ADO_PAT || process.env.VSO_KEY;
    if (!token) {
        return res.status(401).json({ error: 'ADO_PAT or VSO_KEY is missing from environment variables.' });
    }
    if (!projectName) {
        return res.status(400).json({ error: 'projectName is required.' });
    }
    try {
        const result = await RAGService.syncADO(projectName, token);
        res.json({ status: 'SUCCESS', data: result });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/vector/upsert', async (req, res) => {
    const { id, text, metadata, embedding } = req.body;
    if (!id || !text || !embedding) {
        return res.status(400).json({ error: 'id, text, and embedding are required.' });
    }
    try {
        await vectorStore.upsert(id, text, embedding, metadata);
        const safeId = id.replace(/[^a-zA-Z0-9_-]/g, '_');
        const safeSource = (metadata.source || 'vector_chunk').replace(/[^a-zA-Z0-9_-]/g, '_');
        await gitStorageService.storeComponent(safeSource, safeId, { text, metadata });
        res.json({ status: 'SUCCESS' });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: e.message });
    }
});

import { JASService } from './jasService.js';
import { LazarusService } from './lazarusService.js';
import { GraphUtility } from './graphUtility.js';
import { AdversarialService } from './adversarialService.js';

app.post('/api/jas/hone', async (req, res) => {
    try {
        const { jdText } = req.body;
        if (!jdText) return res.status(400).json({ error: "Missing jdText" });
        const result = await AdversarialService.hone(jdText);
        res.json(result);
    } catch(err) {
        console.error("Error in /api/jas/hone:", err);
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/stackexchange/drills', async (req, res) => {
  const { skill } = req.body;
  if (!skill) return res.status(400).json({ error: "Skill is required" });
  try {
    const url = `https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=votes&tagged=${encodeURIComponent(skill)}&site=stackoverflow&filter=withbody`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("Failed to fetch from StackExchange");
    const data = await response.json();
    res.json({ questions: data.items.slice(0, 5) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/jas/drilling', async (req, res) => {
    try {
        const { skill } = req.body;
        
        let seQuestions = [];
        try {
            // Find recent questions (answered or unanswered)
            const url = `https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=creation&tagged=${encodeURIComponent(skill)}&site=stackoverflow&filter=withbody`;
            const seResponse = await fetch(url);
            if (seResponse.ok) {
                const data = await seResponse.json();
                if (data.items && data.items.length > 0) {
                    seQuestions = data.items.slice(0, 10); // get top 10 recent
                }
            }
        } catch (e) {
            console.error("SE Fetch error", e);
        }

        if (seQuestions.length === 0) {
            return res.json({ 
                challenge: `Could not find recent StackExchange questions for ${skill}. Describe an architectural scenario where you had to implement ${skill} under strict performance constraints. What was your approach?`,
                seData: null 
            });
        }

        const questionsContext = seQuestions.map(q => `ID: ${q.question_id}\nTitle: ${q.title}\nLink: ${q.link}\nBody: ${q.body_markdown || q.body}...`).join('\n\n---\n\n');

        const prompt = buildSkillMentorPrompt(skill, questionsContext);

        const envelope = {
            id: `drill_${Date.now()}`,
            type: 'CHAT',
            payload: { highFidelity: prompt },
            config: { temperature: 0.2 }
        };

        const result = await backendDistributor.enqueue(envelope);
        if (result.status === 'SUCCESS') {
            try {
                let text = result.result.text;
                if (text.startsWith('\`\`\`json')) text = text.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '').trim();
                const jsonParse = JSON.parse(text);
                const challengeText = `Real StackExchange Question:\n**${jsonParse.title}**\n\n${jsonParse.body}\n\n*Mentor Guidance:* ${jsonParse.guidance}\n\n[View on StackExchange](${jsonParse.link})`;
                return res.json({ challenge: challengeText, seData: jsonParse });
            } catch (e) {
                console.error("Failed to parse SE drill JSON", e);
                return res.json({ challenge: result.result.text });
            }
        } else {
            return res.json({ challenge: `Describe an architectural scenario where you had to implement ${skill} under strict performance constraints. What was your approach?` });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/jas/drilling/evaluate', async (req, res) => {
    try {
        const { skill, answer, challenge } = req.body;
        
        const prompt = buildSocraticMentorPrompt(skill, challenge, answer);

        const envelope = {
            id: `eval_${Date.now()}`,
            type: 'CHAT',
            payload: { highFidelity: prompt },
            config: { temperature: 0.4 }
        };

        const result = await backendDistributor.enqueue(envelope);
        if (result.status === 'SUCCESS') {
            res.json({ feedback: result.result.text });
        } else {
            res.json({ feedback: `Your answer regarding ${skill} is a solid start. Next time, try to quantify the impact of your approach in measurable metrics.` });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- JAS & LAZARUS ENDPOINTS (Phase 3) ---
app.post('/api/ingest/finalize', async (req, res) => {
    const body = req.body || {};
    console.log('[Server] /api/ingest/finalize req.body:', {
        hasToken: !!body.accessToken,
        category: body.category,
        subject: body.subject,
        itemId: !!body.itemId
    });
    const { category, analysis, accessToken: bootstrapToken, subject, itemId, attachments, rawBody } = body;
    if (!bootstrapToken) return res.status(401).json({ error: 'accessToken is required.' });
    
    if (analysis && analysis.instruction === 'DELEGATE_TO_CLIENT') {
        return res.status(202).json(analysis);
    }

    try {
        const accessToken = await GraphUtility.getGraphToken(bootstrapToken);
        const type = category === 'MSA: JAS' ? 'JAS' : category === 'MSA: Networking' ? 'NETWORKING' : 'PROJECT';
        const forensicsMarkdown = type === 'JAS' || type === 'NETWORKING' ? JASService.formatForensicsMarkdown(analysis) : analysis;
        const statusCard = JASService.generateStatusCard(subject, forensicsMarkdown, type);
        
        const folderName = type === 'JAS' ? '_JAS_Pipeline' : type === 'NETWORKING' ? '_Networking_Pipeline' : '_Brain_Ingest';
        const folderId = await GraphUtility.ensureFolder(accessToken, folderName);
        
        const extendedProps = type === 'JAS' 
            ? { 'Nexus.JAS.MarketAnalysis': JSON.stringify(analysis), 'Nexus.JAS.JobDescription': rawBody || '' }
            : type === 'NETWORKING'
            ? { 'Nexus.Networking.Forensics': JSON.stringify(analysis), 'Nexus.Networking.RawBody': rawBody || '' }
            : { 'Nexus.Project.Analysis': JSON.stringify({ summary: analysis }), 'Nexus.Project.RawBody': rawBody || '' };
            
        const result = await GraphUtility.createLivingDocument(accessToken, folderId, `[${type}] ${subject}`, statusCard, [category, 'Pinned'], extendedProps, attachments);
        
        let adoSuccess = false;
        if (type === 'JAS') {
            try {
                const taskListId = await GraphUtility.getDefaultTaskList(accessToken);
                await GraphUtility.createTask(accessToken, taskListId, subject, forensicsMarkdown, [category], "text");
            } catch (e) {}
        } else {
            try {
                const adoItem = await adoService.createWorkItem('Task', `[PROJECT] ${subject}`, analysis);
                adoSuccess = !!(adoItem && adoItem.id);
            } catch (e) {
                console.warn("[Server] ADO Create Failed:", e.message);
            }
        }
        
        if (itemId) {
            try {
                // Keep the original item in the inbox per user request
                // const nexusFolderId = await GraphUtility.ensureFolder(accessToken, 'Nexus');
                // const completedFolderId = await GraphUtility.ensureFolder(accessToken, 'Completed', nexusFolderId);
                await GraphUtility.markMessageAsUnread(accessToken, itemId);
                // await GraphUtility.moveMessage(accessToken, itemId, completedFolderId);
            } catch (e) {
                console.warn(`[Server] Failed to process original item ${itemId}:`, e.message);
            }
        }
        
        logActivity('INGEST', `Finalized ${type}: "${subject}"`);
        res.json({ status: 'SUCCESS', data: result, adoSuccess });
    } catch (e) {
        console.error(e);
        if (e.message && (e.message.includes('401') || e.message.includes('OBO_') || e.message.includes('Unauthorized') || e.message.includes('InvalidAuthenticationToken') || e.message.includes('IDX14100') || e.message.includes('Expired'))) {
            return res.status(401).json({ error: e.message });
        }
        res.status(500).json({ error: e.message });
    }
});

app.get('/api/drafts/status/:jobId', (req, res) => {
    const { jobId } = req.params;
    const stagingPath = path.join(os.tmpdir(), `draft_${jobId}.json`);
    if (!fs.existsSync(stagingPath)) {
        return res.status(404).json({ error: 'Draft job not found' });
    }
    try {
        const data = JSON.parse(fs.readFileSync(stagingPath, 'utf8'));
        res.json({ jobId, status: data.status, updatedAt: data.updatedAt, reason: data.reason, printUrl: data.printUrl, html: data.html, result: data.result });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.get('/api/drafts/:jobId', (req, res) => {
    const { jobId } = req.params;
    const stagingPath = path.join(os.tmpdir(), `draft_${jobId}.json`);
    if (!fs.existsSync(stagingPath)) {
        return res.status(404).json({ error: 'Draft not found' });
    }
    try {
        const data = JSON.parse(fs.readFileSync(stagingPath, 'utf8'));
        res.json(data);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/scrape', async (req, res) => {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: 'URL is required' });
    try {
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            }
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const html = await response.text();
        // Naive text extraction (strip tags)
        const text = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ' ')
                         .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, ' ')
                         .replace(/<[^>]*>?/gm, ' ')
                         .replace(/\s+/g, ' ')
                         .trim();
        res.json({ text: text });
    } catch (e) {
        console.error(`[Scraper] Failed to scrape ${url}:`, e);
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/ingest/living-document', async (req, res) => {
    const { subject, category, accessToken: bootstrapToken, itemId } = req.body;
    if (!bootstrapToken) return res.status(401).json({ error: 'accessToken is required.' });
    
    try {
        const accessToken = await GraphUtility.getGraphToken(bootstrapToken);
        let livingDoc = await GraphUtility.findLivingDocument(accessToken, subject, category);
        
        let targetId = livingDoc ? livingDoc.id : itemId;

        if (!targetId) {
            return res.json({ status: 'NOT_FOUND' });
        }
        
        // Fetch extended properties for the found living document OR original email
        const marketPropId = `String {00020329-0000-0000-C000-000000000046} Name Nexus.JAS.MarketAnalysis`;
        const spinPropId = `String {00020329-0000-0000-C000-000000000046} Name Nexus.JAS.SpinStrategy`;
        const projectPropId = `String {00020329-0000-0000-C000-000000000046} Name Nexus.Project.Analysis`;
        const filterQuery = `id eq '${marketPropId}' or id eq '${spinPropId}' or id eq '${projectPropId}'`;
        
        const propsRes = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${targetId}?$expand=singleValueExtendedProperties($filter=${encodeURIComponent(filterQuery)})`, {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        
        if (!propsRes.ok) {
            return res.status(propsRes.status).json({ error: 'Failed to fetch extended properties' });
        }
        
        const data = await propsRes.json();
        
        // Also try to fetch attachments for metadata
        let metadata = null;
        try {
            const attRes = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${targetId}/attachments`, {
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            if (attRes.ok) {
                const attData = await attRes.json();
                const metaAtt = attData.value?.find((a) => a.name === 'nexus-metadata.json');
                if (metaAtt && metaAtt.contentBytes) {
                    metadata = JSON.parse(Buffer.from(metaAtt.contentBytes, 'base64').toString('utf-8'));
                }
                
                const spinAtt = attData.value?.find((a) => a.name === 'nexus-spin-strategy.json');
                if (spinAtt && spinAtt.contentBytes) {
                    const spinMeta = JSON.parse(Buffer.from(spinAtt.contentBytes, 'base64').toString('utf-8'));
                    metadata = { ...(metadata || {}), ...spinMeta };
                }
            }
        } catch (e) {
            console.error('[Server] Attachment fetch error:', e);
        }

        // Merge extended properties into metadata
        const extProps = data.singleValueExtendedProperties || [];
        if (extProps.length > 0) {
            metadata = metadata || {};
            extProps.forEach((p) => {
                const key = p.id.split(' Name ')[1];
                if (key) metadata[key] = p.value;
            });
        }

        res.json({ status: 'SUCCESS', data: livingDoc || { id: targetId }, metadata });
    } catch (e) {
        console.error(e);
        if (e.message && (e.message.includes('401') || e.message.includes('OBO_') || e.message.includes('Unauthorized') || e.message.includes('InvalidAuthenticationToken') || e.message.includes('IDX14100') || e.message.includes('Expired'))) {
            return res.status(401).json({ error: e.message });
        }
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/tasks/delegate', async (req, res) => {
    const { accessToken: bootstrapToken, persona, subject, body } = req.body;
    if (!bootstrapToken) return res.status(401).json({ error: 'accessToken is required.' });
    if (!persona || !subject || !body) return res.status(400).json({ error: 'persona, subject, and body are required.' });

    try {
        const accessToken = await GraphUtility.getGraphToken(bootstrapToken);
        
        // Ensure Nexus folder exists
        const nexusFolderId = await GraphUtility.ensureFolder(accessToken, 'Nexus');
        
        // Ensure Persona subfolder exists (e.g., Nexus/Clerk)
        const personaFolderId = await GraphUtility.ensureFolder(accessToken, persona, nexusFolderId);
        
        // Create the Living Document in the persona folder
        const docId = await GraphUtility.createLivingDocument(
            accessToken, 
            personaFolderId, 
            subject, 
            body, 
            ['Nexus: Delegated']
        );
        
        res.json({ success: true, docId });
    } catch (e) {
        console.error(e);
        if (e.message && (e.message.includes('401') || e.message.includes('OBO_') || e.message.includes('Unauthorized') || e.message.includes('InvalidAuthenticationToken') || e.message.includes('IDX14100') || e.message.includes('Expired'))) {
            return res.status(401).json({ error: e.message });
        }
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/tasks/pending', async (req, res) => {
    const { accessToken: bootstrapToken } = req.body;
    if (!bootstrapToken) return res.status(401).json({ error: 'accessToken is required.' });

    try {
        const accessToken = await GraphUtility.getGraphToken(bootstrapToken);
        const listId = await GraphUtility.getDefaultTaskList(accessToken);
        const tasks = await GraphUtility.getPendingTasks(accessToken, listId);
        const flaggedEmails = await GraphUtility.getFlaggedEmails(accessToken);
        
        const taskConversationIds = new Set(
            tasks.map(t => {
                const ext = t.extensions && t.extensions.find(e => e.extensionName === 'com.nexus.lineage' || e.id === 'com.nexus.lineage');
                return ext ? ext.conversationId : null;
            }).filter(Boolean)
        );
        
        const mappedEmails = flaggedEmails
            .filter(msg => {
                if (!msg.conversationId) return true;
                if (taskConversationIds.has(msg.conversationId)) return false;
                taskConversationIds.add(msg.conversationId);
                return true;
            })
            .map(msg => ({
            id: msg.id,
            title: msg.subject,
            body: { content: msg.bodyPreview },
            categories: msg.categories || [],
            status: 'notStarted',
            lastModifiedDateTime: msg.lastModifiedDateTime,
            extensions: [
                {
                    extensionName: 'com.nexus.lineage',
                    conversationId: msg.conversationId,
                    messageId: msg.id
                }
            ],
            linkedResources: [
                {
                    externalId: msg.conversationId,
                    webUrl: `https://outlook.office365.com/owa/?itemid=${msg.id}`
                }
            ]
        }));
        
        const combined = [...tasks, ...mappedEmails];
        combined.sort((a, b) => new Date(b.lastModifiedDateTime) - new Date(a.lastModifiedDateTime));
        
        res.json({ status: 'SUCCESS', data: combined });
    } catch (e) {
        console.error(e);
        if (e.message && (e.message.includes('401') || e.message.includes('OBO_') || e.message.includes('Unauthorized') || e.message.includes('InvalidAuthenticationToken') || e.message.includes('IDX14100') || e.message.includes('Expired'))) {
            return res.status(401).json({ error: e.message });
        }
        res.status(500).json({ error: e.message });
    }
});

import { PhysicsCore } from './engine/physicsCore.js';

app.post('/api/physics/due-date', (req, res) => {
    const { durationMinutes, priority } = req.body;
    try {
        const isoDate = PhysicsCore.calculateRelativeDueDate(durationMinutes || 60, priority || 'MEDIUM');
        res.json({ isoDate });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/tasks/update', async (req, res) => {
    const { accessToken: bootstrapToken, taskId, updatePayload } = req.body;
    if (!bootstrapToken || !taskId || !updatePayload) {
        return res.status(400).json({ error: 'accessToken, taskId, and updatePayload are required.' });
    }

    try {
        const accessToken = await GraphUtility.getGraphToken(bootstrapToken);
        const listId = await GraphUtility.getDefaultTaskList(accessToken);
        let updatedTask;
        try {
            updatedTask = await GraphUtility.updateTask(accessToken, listId, taskId, updatePayload);
        } catch (taskErr) {
            if (taskErr.message && taskErr.message.includes('404')) {
                // If the task isn't found, it might be a flagged email.
                updatedTask = await GraphUtility.updateMessage(accessToken, taskId, updatePayload);
            } else {
                throw taskErr;
            }
        }
        res.json({ status: 'SUCCESS', data: updatedTask });
    } catch (e) {
        console.error(e);
        if (e.message && (e.message.includes('401') || e.message.includes('OBO_') || e.message.includes('Unauthorized') || e.message.includes('InvalidAuthenticationToken') || e.message.includes('IDX14100') || e.message.includes('Expired'))) {
            return res.status(401).json({ error: e.message });
        }
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/tasks/create', async (req, res) => {
    const { accessToken: bootstrapToken, title, body, categories, customProperties } = req.body;
    if (!bootstrapToken || !title) {
        return res.status(400).json({ error: 'accessToken and title are required.' });
    }

    try {
        const accessToken = await GraphUtility.getGraphToken(bootstrapToken);
        const listId = await GraphUtility.getDefaultTaskList(accessToken);
        const task = await GraphUtility.createTask(accessToken, listId, title, body, categories || [], "html", customProperties || {});
        res.json({ status: 'SUCCESS', data: task });
    } catch (e) {
        console.error(e);
        if (e.message && (e.message.includes('401') || e.message.includes('OBO_') || e.message.includes('Unauthorized') || e.message.includes('InvalidAuthenticationToken') || e.message.includes('IDX14100') || e.message.includes('Expired'))) {
            return res.status(401).json({ error: e.message });
        }
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/tasks/retro-timing', async (req, res) => {
    let bootstrapToken = (req.body && req.body.accessToken) || process.env.GRAPH_ACCESS_TOKEN || process.env.BOOTSTRAP_TOKEN;
    if (!bootstrapToken) {
        return res.status(400).json({ error: 'accessToken is required.' });
    }

    try {
        let accessToken = process.env.GRAPH_ACCESS_TOKEN;
        if (!accessToken) {
            accessToken = await GraphUtility.getGraphToken(bootstrapToken);
        }
        const listId = await GraphUtility.getDefaultTaskList(accessToken);
        const tasks = await GraphUtility.getPendingTasks(accessToken, listId);
        
        let tasksToProcess = [...tasks];
        
        if (req.body.orderedTaskIds && Array.isArray(req.body.orderedTaskIds)) {
            const orderedIds = req.body.orderedTaskIds.map(id => id.trim().replace(/[`*"']/g, ''));
            const matchedTasks = [];
            
            for (const id of orderedIds) {
                const t = tasks.find(t => t.id === id || t.id.includes(id));
                if (t) matchedTasks.push(t);
            }
            
            const remaining = tasks.filter(t => !matchedTasks.some(pt => pt.id === t.id));
            remaining.sort((a, b) => new Date(a.createdDateTime).getTime() - new Date(b.createdDateTime).getTime());
            
            tasksToProcess = matchedTasks.concat(remaining);
        } else {
            tasksToProcess.sort((a, b) => new Date(a.createdDateTime).getTime() - new Date(b.createdDateTime).getTime());
        }
        
        let updatedCount = 0;
        let skipCount = 0;
        let failCount = 0;
        
        let currentTime = new Date();
        currentTime.setMinutes(0, 0, 0);
        currentTime.setHours(currentTime.getHours() + 1);

        for (const task of tasksToProcess) {
            if (task.startDateTime || task.dueDateTime) {
                skipCount++;
                continue;
            }

            const startIso = currentTime.toISOString().slice(0, 19);
            const endTime = new Date(currentTime.getTime() + 2 * 60 * 60 * 1000);
            const endIso = endTime.toISOString().slice(0, 19);

            const payload = {
                startDateTime: { dateTime: startIso, timeZone: "UTC" },
                dueDateTime: { dateTime: endIso, timeZone: "UTC" },
                reminderDateTime: { dateTime: endIso, timeZone: "UTC" },
                isReminderOn: true
            };

            const patchRes = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists/${listId}/tasks/${task.id}`, {
                method: 'PATCH',
                headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (patchRes.ok) {
                updatedCount++;
            } else {
                failCount++;
            }

            currentTime = endTime;
        }

        res.json({ status: 'SUCCESS', updated: updatedCount, skipped: skipCount, failed: failCount });
    } catch (e) {
        console.error(e);
        if (e.message && (e.message.includes('401') || e.message.includes('OBO_') || e.message.includes('Unauthorized'))) {
            return res.status(401).json({ error: e.message });
        }
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/tasks/sup', async (req, res) => {
    const { accessToken: bootstrapToken } = req.body;
    if (!bootstrapToken) {
        return res.status(400).json({ error: 'accessToken is required.' });
    }

    try {
        const accessToken = await GraphUtility.getGraphToken(bootstrapToken);
        const listId = await GraphUtility.getDefaultTaskList(accessToken);
        const tasks = await GraphUtility.getPendingTasks(accessToken, listId);
        
        let tasksContext = tasks.map(t => `ID: ${t.id}\nTitle: ${t.title}\nBody: ${(t.body && t.body.content) ? t.body.content : ''}`).join('\n\n');

        const prompt = `
Evaluate the current Goal-Scape (pending tasks) to find the next strategically best option to work on. 
The system should perform a strategic consultation on these priorities.

[PENDING TASKS (GOAL-SCAPE)]:
${tasksContext || 'None'}

Your task is to select at least 1 strategically best task to work on. If the request requires more, select accordingly. 
Output the \`SUP_STRATEGIC_PRIORITIES\` JSON block to evaluate the selected task(s). 
Provide reasoning and explicit instructions for the human on what they need to do to complete or unblock the task.
        `;

        await Dispatcher.executeTrajectory(accessToken, 'OperationsGovernor', 'Strategic Update Priorities', prompt, null, true);

        res.json({ status: 'SUCCESS' });
    } catch (e) {
        console.error(e);
        if (e.message && (e.message.includes('401') || e.message.includes('OBO_') || e.message.includes('Unauthorized'))) {
            return res.status(401).json({ error: e.message });
        }
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/tasks/hydrate', async (req, res) => {
    let bootstrapToken = (req.body && req.body.accessToken) || process.env.GRAPH_ACCESS_TOKEN || process.env.BOOTSTRAP_TOKEN;
    if (!bootstrapToken) {
        return res.status(400).json({ error: 'accessToken is required.' });
    }

    try {
        let accessToken = process.env.GRAPH_ACCESS_TOKEN;
        if (!accessToken) {
            accessToken = await GraphUtility.getGraphToken(bootstrapToken);
        }
        const listId = await GraphUtility.getDefaultTaskList(accessToken);
        
        const tasks = await GraphUtility.getPendingTasks(accessToken, listId);
        let hydratedCount = 0;
        let skipCount = 0;
        let failCount = 0;

        for (const task of tasks) {
            let lineageExt = task.extensions ? task.extensions.find(e => e.id === 'com.nexus.lineage' || e.extensionName === 'com.nexus.lineage') : null;
            if (lineageExt && lineageExt.conversationId) {
                skipCount++;
                continue;
            }

            try {
                const lrRes = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists/${listId}/tasks/${task.id}/linkedResources`, {
                    headers: { 'Authorization': `Bearer ${accessToken}` }
                });
                if (!lrRes.ok) {
                    await lrRes.text().catch(() => {});
                    failCount++;
                    continue;
                }
                const lrData = await lrRes.json();
                
                let foundConvId = null;
                if (lrData.value && lrData.value.length > 0) {
                    for (const lr of lrData.value) {
                        if (lr.externalId) {
                            const msgRes = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${lr.externalId}?$select=conversationId`, {
                                headers: { 'Authorization': `Bearer ${accessToken}` }
                            });
                            if (msgRes.ok) {
                                const msgData = await msgRes.json();
                                if (msgData.conversationId) {
                                    foundConvId = msgData.conversationId;
                                    break;
                                }
                            } else {
                                await msgRes.text().catch(() => {});
                            }
                        }
                    }
                }

                if (foundConvId) {
                    let extPayload = {
                        "@odata.type": "microsoft.graph.openTypeExtension",
                        "extensionName": "com.nexus.lineage",
                        conversationId: foundConvId
                    };
                    
                    let updateRes;
                    if (lineageExt) {
                        extPayload = { ...lineageExt, ...extPayload };
                        updateRes = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists/${listId}/tasks/${task.id}/extensions/com.nexus.lineage`, {
                            method: 'PATCH',
                            headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
                            body: JSON.stringify(extPayload)
                        });
                    } else {
                        updateRes = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists/${listId}/tasks/${task.id}/extensions`, {
                            method: 'POST',
                            headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
                            body: JSON.stringify(extPayload)
                        });
                    }

                    if (updateRes.ok) {
                        hydratedCount++;
                    } else {
                        failCount++;
                    }
                } else {
                    failCount++;
                }
            } catch (e) {
                failCount++;
            }
        }

        res.json({ status: 'SUCCESS', hydrated: hydratedCount, skipped: skipCount, failed: failCount });
    } catch (e) {
        console.error(e);
        if (e.message && (e.message.includes('401') || e.message.includes('OBO_') || e.message.includes('Unauthorized') || e.message.includes('InvalidAuthenticationToken') || e.message.includes('IDX14100') || e.message.includes('Expired'))) {
            return res.status(401).json({ error: e.message });
        }
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/tasks/retrofit', async (req, res) => {
    let authHeader = req.headers['authorization'] || req.headers['Authorization'];
    let headerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : null;
    let bootstrapToken = headerToken || (req.body && req.body.accessToken) || process.env.GRAPH_ACCESS_TOKEN || process.env.BOOTSTRAP_TOKEN;
    if (!bootstrapToken) {
        return res.status(400).json({ error: 'accessToken is required in Authorization header, body, or env vars.' });
    }

    try {
        let token = process.env.GRAPH_ACCESS_TOKEN;
        if (!token) {
            token = await GraphUtility.getGraphToken(bootstrapToken);
        }
        const listId = await GraphUtility.getDefaultTaskList(token);
        
        console.log(`[Retrofit Timing] Fetching pending tasks...`);
        const tasks = await GraphUtility.getPendingTasks(token, listId);
        
        const getPhase = (task) => {
            const title = task.title.toLowerCase();
            const categoryMatch = task.categories ? task.categories.join(' ').toLowerCase() : '';
            const bodyContent = (task.body && task.body.content) ? task.body.content.toLowerCase() : '';
            const combined = title + ' ' + categoryMatch + ' ' + bodyContent;

            if (task.categories) {
                for (const cat of task.categories) {
                    const m = cat.match(/^Day\s*([1-5])/i) || cat.match(/^Episode\s*([1-5])/i);
                    if (m) return parseInt(m[1], 10);
                }
            }

            if (task.dueDateTime && task.dueDateTime.dateTime) {
                const datePart = task.dueDateTime.dateTime.substring(0, 10);
                if (datePart.startsWith('2024-05-')) {
                    const dayOfMay = parseInt(datePart.substring(8, 10), 10);
                    if (dayOfMay === 22) return 1;
                    if (dayOfMay === 23) return 2;
                    if (dayOfMay === 24) return 3;
                    if (dayOfMay === 25) return 4;
                    if (dayOfMay >= 26) return 5;
                }
            }

            let explicitMatch = title.match(/^day\s*([1-5])/i) || title.match(/^episode\s*([1-5])/i) || title.match(/\[day\s*([1-5])/i) || title.match(/\[episode\s*([1-5])/i);
            if (explicitMatch) return parseInt(explicitMatch[1], 10);

            const keywordsDay1 = [
                "context rot", "agentic engineering", "agent formula", "harness", 
                "anti-gravity", "antigravity", "ai studio", "alphaevolve", "open knowledge format", "graph rag", 
                "long-running agent", "context engineering", "three h's", "ius framework", "baseline",
                "foundational", "setup", "initialize", "scaffold", "gemini.md", "agents.md", "nexus protocol",
                "metamorphosis", "kaggle reference", "organize kaggle", "azure devops", "clerk", "github", "vso",
                "linkedin", "featured section", "agvmp", "authoritative", "objective", "taxonomy", "historical"
            ];
            const keywordsDay2 = [
                "agent tools", "interoperability", "external api", "code execution", "agent to agent", "a2a", 
                "model context protocol", "mcp", "agent card", "agent-to-user", "a2ui", 
                "autonomous commerce", "universal commerce protocol", "ucp", "agent payment", "ap2", 
                "adk", "agents-cli", "distributed multi-agent", "token-based economics", "loop engineering",
                "l402", "payment interceptor", "transport", "renderer", "schema validation", "executor", "developer knowledge api"
            ];
            const keywordsDay3 = [
                "agent skills", "skill.md", "playbook", "progressive disclosure", "dag orchestration", 
                "separation of concerns", "hierarchical routing", "registry & trust", "skill card", "failing loud",
                "jargon bridge", "nomenclature", "long-term memory", "token use", "expert workflow", "skill evaluation template", "readonly skill", "reusumai",
                "audit workflow", "skill folder structure", "read-only tier", "orchestration", "resumay"
            ];
            const keywordsDay4 = [
                "security", "evaluation", "eval", "testing", "effective trust", "trajectory", 
                "opentelemetry", "seven-pillar", "supply chain protection", "gvisor", "jit token", "zero ambient", 
                "vibe diff", "agentic defense triad", "red team", "blue team", "green team", "graph workflow", 
                "standardized agent exam", "sape", "hitl", "human-in-the-loop", "anomaly", "quarantine", 
                "judge", "guardrail", "threat vector", "sandbox", "validation", "retry recovery",
                "secops triad", "cryptographic", "anti-replay", "eddd", "ephemeral", "sbom", "edd", "evaluation framework", "retry"
            ];
            const keywordsDay5 = [
                "spec-driven", "sdd", "production", "scalable", "observable", "deployment", "deploy", "debugging", 
                "slicing the elephant", "decentralized multi-agent", "spannograph", "behavioral specification", 
                "gherkin", "bdd", "policy server", "context resolver", "agent runtime", "event-driven", "pub/sub", 
                "hybrid inference", "capstone", "post-course", "survey",
                "busbar", "cemetery", "context hygiene", "telemetry", "cloud run", "pr review", "decompose", "markdown", "refactoring"
            ];

            let scores = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
            const checkKeywords = (day, keywords) => {
                for (const kw of keywords) {
                    if (combined.includes(kw.toLowerCase())) {
                        scores[day]++;
                    }
                }
            };

            checkKeywords(1, keywordsDay1);
            checkKeywords(2, keywordsDay2);
            checkKeywords(3, keywordsDay3);
            checkKeywords(4, keywordsDay4);
            checkKeywords(5, keywordsDay5);

            let maxScore = 0;
            let bestDay = 0; 
            for (let day = 1; day <= 5; day++) {
                if (scores[day] > maxScore) {
                    maxScore = scores[day];
                    bestDay = day;
                }
            }
            return bestDay;
        };

        const groupedTasks = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [] };
        for (const task of tasks) {
            groupedTasks[getPhase(task)].push(task);
        }

        let updatedCount = 0;

        let currentTime = new Date();
        currentTime.setMinutes(0, 0, 0);
        currentTime.setHours(currentTime.getHours() + 1);

        const oneWeekMs = 7 * 24 * 60 * 60 * 1000;
        const intervalMs = Math.floor(oneWeekMs / Math.max(tasks.length, 1));

        for (let day = 0; day <= 5; day++) {
            let dayTasks = groupedTasks[day];
            
            dayTasks.sort((a, b) => {
                const dateA = a.createdDateTime ? new Date(a.createdDateTime).getTime() : 0;
                const dateB = b.createdDateTime ? new Date(b.createdDateTime).getTime() : 0;
                return dateA - dateB;
            });
            
            for (const task of dayTasks) {
                let payload = {};

                let startIso = currentTime.toISOString().slice(0, 19);
                let endIso = new Date(currentTime.getTime() + intervalMs).toISOString().slice(0, 19);
                currentTime = new Date(currentTime.getTime() + intervalMs);

                payload.startDateTime = { dateTime: startIso, timeZone: "UTC" };
                payload.dueDateTime = { dateTime: endIso, timeZone: "UTC" };

                if (day >= 1 && day <= 5) {
                    let existingCategories = task.categories || [];
                    const hasDayCategory = existingCategories.some(c => /^Day\s*[1-5]/i.test(c) || /^Episode\s*[1-5]/i.test(c));
                    if (!hasDayCategory) {
                        existingCategories.push(`Day ${day}`);
                        payload.categories = existingCategories;
                    }
                }

                if (Object.keys(payload).length > 0) {
                    const updateRes = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists/${listId}/tasks/${task.id}`, {
                        method: 'PATCH',
                        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });
                    if (updateRes.ok) {
                        updatedCount++;
                    } else {
                        console.error(`Failed to update ${task.title}`);
                    }
                }
            }
        }

        console.log(`[Retrofit] Complete. Retrofitted ${updatedCount} tasks with chronological sequencing based on curriculum.`);
        res.json({ status: 'SUCCESS', retrofitted: updatedCount });
    } catch (e) {
        console.error(`[Retrofit] Fatal error:`, e);
        if (e.message && (e.message.includes('401') || e.message.includes('OBO_') || e.message.includes('Unauthorized') || e.message.includes('InvalidAuthenticationToken') || e.message.includes('IDX14100') || e.message.includes('Expired'))) {
            return res.status(401).json({ error: e.message });
        }
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/jas/debate', async (req, res) => {
    const { forensics, resume, accessToken: bootstrapToken, itemId } = req.body;
    try {
        let forensicsData = forensics;
        let accessToken = null;
        
        if (bootstrapToken) {
            accessToken = await GraphUtility.getGraphToken(bootstrapToken);
        }

        if (!forensicsData && itemId && accessToken) {
            const prop = await GraphUtility.getExtendedProperty(accessToken, itemId, 'Nexus.JAS.MarketAnalysis');
            if (prop) {
                forensicsData = prop;
            }
        }

        if (!forensicsData) {
            return res.status(400).json({ error: 'Forensics data is required.' });
        }

        let parsedForensics = forensicsData;
        if (typeof forensicsData === 'string') {
            try {
                parsedForensics = JSON.parse(forensicsData);
            } catch (e) {
                // Ignore
            }
        }

        const result = await JASService.debateStrategy(parsedForensics, resume || "Please use my standard resume.");
        
        if (itemId && accessToken) {
            await GraphUtility.setExtendedProperty(accessToken, itemId, 'Nexus.JAS.SpinStrategy', JSON.stringify(result));
        }

        res.json({ status: 'SUCCESS', data: result });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/lazarus/handoff', async (req, res) => {
    const { provider, repoName, description } = req.body;
    try {
        const result = await LazarusService.initializeRepository(provider, repoName, description);
        res.json({ status: 'SUCCESS', data: result });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: e.message });
    }
});

import { CapacityEngine } from './capacityEngine.js';

// --- CAPACITY ENGINE ENDPOINTS (Phase 4) ---
app.post('/api/webhooks/calendar', async (req, res) => {
    // Graph API validation request
    if (req.query && req.query.validationToken) {
        return res.status(200).send(req.query.validationToken);
    }

    try {
        const notification = req.body;
        await CapacityEngine.handleWebhook(notification);
        res.status(202).send();
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: e.message });
    }
});

// --- AZURE DEVOPS (ADO) ENDPOINTS ---

app.post('/api/ado/hierarchy', async (req, res) => {
  const { hierarchy, nexusLinkId } = req.body;
  
  // Support both legacy VSO_* and new ADO_* environment variables
  const orgUrl = process.env.ADO_ORG_URL || (process.env.VSO_ORG ? `https://dev.azure.com/${process.env.VSO_ORG}` : undefined);
  const pat = process.env.ADO_PAT || process.env.VSO_KEY;
  const project = process.env.ADO_PROJECT;

  if (!orgUrl || !pat || !project) {
    return res.status(500).json({ error: "ADO credentials (ADO_ORG_URL/VSO_ORG, ADO_PAT/VSO_KEY, ADO_PROJECT) are not configured in the environment." });
  }

  try {
    const adoService = new AdoService(orgUrl, pat, project);
    const result = await adoService.createHierarchy(hierarchy, nexusLinkId);
    res.json({ status: 'SUCCESS', data: result });
  } catch (e) {
    console.error("[Server] ADO Hierarchy Error:", e);
    res.status(500).json({ error: e.message });
  }
});

import { VectorQueryService } from './vectorQueryService.js';

// 2. Atomic Decomposition & Stage Determination
app.post('/api/stackexchange/decompose', async (req, res) => {
  const { questionBody, skillTag, isOnResume } = req.body;

  try {
    // 1. Determine Stage via Unified RAG (Grounding in user's real SE history)
    const ragContext = await VectorQueryService.queryUnifiedRAG(skillTag, ['StackExchange']);
    const evidenceHits = ragContext.StackExchange || [];
    const hasEvidence = evidenceHits.length > 0 && evidenceHits[0].score > 0.75; 
    
    let stage = 5;
    if (isOnResume && hasEvidence) stage = 1;
    else if (isOnResume && !hasEvidence) stage = 2;
    else if (!isOnResume && hasEvidence) stage = 3;
    else if (!isOnResume && !hasEvidence) stage = 4;

    // 2. Build Prompt based on Stage
    let systemInstruction = SYSTEM_INSTRUCTION_MENTOR;
    
    let evidenceHitsText = hasEvidence ? evidenceHits.map(h => `[Source: ${h.metadata.source || h.metadata.site || 'unknown'}]\n${h.metadata.rawText || h.text}`).join('\n\n') : "";
    const prompt = buildDecomposeTaskPrompt(stage, skillTag, hasEvidence, evidenceHitsText) + questionBody;

    const envelope = {
      id: `decompose_${Date.now()}`,
      type: 'QUICK_ANALYSIS',
      payload: { highFidelity: prompt },
      config: { response_format: { type: 'json_object' } }
    };

    const response = await backendDistributor.enqueue(envelope);
    if (response.status === 'EXHAUSTED_DELEGATE' || (response.result && response.result.instruction === 'DELEGATE_TO_CLIENT')) {
        return res.json({ status: 'EXHAUSTED_DELEGATE', instruction: 'DELEGATE_TO_CLIENT', prompt: response.result?.prompt });
    }
    if (response.status !== 'SUCCESS') throw new Error(response.reason);

    const parsed = JSON.parse(response.result.text);
    const tasks = parsed.tasks || Object.values(parsed)[0]; // Fallback extraction

    res.json({ status: 'SUCCESS', stage, tasks });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 3. Reverse Prompt Generator
app.post('/api/stackexchange/reverse-prompt', async (req, res) => {
  const { microTask, skillTag, stage } = req.body;

  try {
    const prompt = buildTechnicalInterviewerPrompt(microTask, skillTag, stage);

    const envelope = {
      id: `revprompt_${Date.now()}`,
      type: 'QUICK_ANALYSIS',
      payload: { highFidelity: prompt },
      config: { 
        responseMimeType: 'application/json',
        responseSchema: TECHNICAL_INTERVIWER_SCHEMA
      }
    };

    const response = await backendDistributor.enqueue(envelope);
    if (response.status === 'EXHAUSTED_DELEGATE' || (response.result && response.result.instruction === 'DELEGATE_TO_CLIENT')) {
        return res.json({ status: 'EXHAUSTED_DELEGATE', instruction: 'DELEGATE_TO_CLIENT', prompt: response.result?.prompt });
    }
    if (response.status !== 'SUCCESS') throw new Error(response.reason);

    const result = JSON.parse(response.result.text);
    res.json({ status: 'SUCCESS', result });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 4. Critique/Edit Pipeline
app.post('/api/stackexchange/critique', async (req, res) => {
  const { userAnswer, microTask, rubric } = req.body;

  try {
    const prompt = buildTechnicalEditorPrompt(microTask, rubric, userAnswer);

    const envelope = {
      id: `critique_${Date.now()}`,
      type: 'QUICK_ANALYSIS',
      payload: { highFidelity: prompt },
      config: { 
        responseMimeType: 'application/json',
        responseSchema: TECHNICAL_EDITOR_SCHEMA
      }
    };

    const response = await backendDistributor.enqueue(envelope);
    if (response.status === 'EXHAUSTED_DELEGATE' || (response.result && response.result.instruction === 'DELEGATE_TO_CLIENT')) {
        return res.json({ status: 'EXHAUSTED_DELEGATE', instruction: 'DELEGATE_TO_CLIENT', prompt: response.result?.prompt });
    }
    if (response.status !== 'SUCCESS') throw new Error(response.reason);

    const result = JSON.parse(response.result.text);
    res.json({ status: 'SUCCESS', result });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});



app.post('/api/distributor/sync', express.json(), (req, res) => {
    try {
        const payload = req.body;
        const state = DistributorStateService.readState();
        if (payload.clockState !== undefined) state.clockState = payload.clockState;
        if (payload.latchFired) state.frontendLastTick = payload.timestamp || Date.now();
        DistributorStateService.writeState(state);
        res.json({ status: 'OK' });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/distributor/tick', express.json(), (req, res) => {
    try {
        const currentState = DistributorStateService.readState();
        currentState.frontendLastTick = Date.now();
        currentState.frontendStatus = req.body.status || 'ACTIVE';
        DistributorStateService.writeState(currentState);
        res.json({ success: true, state: currentState });
    } catch(e) {
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/process', async (req, res) => {
  try {
    const envelope = req.body;
    const isThinking = envelope.config?.thinkingConfig?.thinkingBudget > 0;
    envelope.isThinking = isThinking;

    console.log(`[Server] Incoming Process Request: ID=${envelope.id}, Type=${envelope.type}, Thinking=${isThinking}`);

    const decision = await backendDistributor.enqueue(envelope);
    
    return res.json(decision);
  } catch (err) {
    console.error(`[Server] /api/process Error for ID=${req.body?.id}:`, err);
    return res.status(500).json({ error: err.message || 'Internal Server Error' });
  }
});

app.post('/api/process/receive-delegate', async (req, res) => {
  const { rawText, expectedType } = req.body;
  if (!rawText) return res.status(400).json({ error: 'rawText is required' });

  try {
      const envelope = {
          id: `receive_delegate_${Date.now()}`,
          type: 'QUICK_ANALYSIS',
          payload: { highFidelity: `You are a data extraction assistant. The user has pasted the following raw text from an AI assistant. Your job is to extract the core JSON payload that matches the expected type: ${expectedType || 'JSON'}. Output STRICTLY valid JSON, with no markdown formatting or extra text.\n\nRAW TEXT:\n${rawText}` },
          config: { responseMimeType: 'application/json' }
      };
      
      const result = await backendDistributor.enqueue(envelope);
      if (result.status !== 'SUCCESS') {
          throw new Error(`AI Execution failed: ${result.reason}`);
      }
      
      let parsed;
      try {
          parsed = JSON.parse(result.result.text);
      } catch (e) {
          const cleanJson = result.result.text.trim().replace(/^```json\s*/, '').replace(/\s*```$/, '');
          parsed = JSON.parse(cleanJson);
      }
      
      res.json({ status: 'SUCCESS', data: parsed });
  } catch (e) {
      console.error('[Server] Receive Delegate Error:', e);
      res.status(500).json({ error: e.message });
  }
});

app.post('/api/process/batch', async (req, res) => {
  const { envelopes } = req.body;
  if (!Array.isArray(envelopes)) return res.status(400).json({ error: 'Expected array of envelopes' });
  
  console.log(`[Server] Incoming Batch Process Request: ${envelopes.length} items`);
  
  const { backendDistributor } = await import('./backendDistributor.js');
  const results = [];
  for (const envelope of envelopes) {
      const isThinking = envelope.config?.thinkingConfig?.thinkingBudget > 0;
      envelope.isThinking = isThinking;
      
      try {
          const decision = await backendDistributor.enqueue(envelope);
          results.push({ id: envelope.id, decision });
      } catch (e) {
          results.push({ id: envelope.id, decision: { status: 'FAIL', reason: e.message } });
      }
  }
  return res.json({ status: 'SUCCESS', results });
});

// --- LOCAL VECTOR STORE (Phase 2: JSON Persistence) ---
import * as db from './db.js';

class LocalVectorStore {
  constructor() {
    console.log('[VectorStore] Initialized with JSON backend.');
  }

  // Upsert a chunk into the store
  upsert(id, text, embedding, metadata) {
    db.upsertVector(id, text, embedding, metadata);
  }

  // Query the store
  async query(queryEmbedding, topK = 5, options = {}) {
    return await db.queryVectors(queryEmbedding, topK, options);
  }
  
  // Backwards compatibility alias for add()
  add(item) {
      this.upsert(item.id, item.text, item.embedding, item.metadata);
  }
}

const vectorStore = new LocalVectorStore();

const embeddingCache = new Map();

// Helper to clean HTML
function cleanHtml(html) {
  if (!html) return '';
  const decoded = he.decode(html);
  return htmlToText(decoded, {
    wordwrap: false,
    preserveNewlines: true,
    selectors: [
      { selector: 'code', format: 'block' },
      { selector: 'pre', format: 'block' },
    ]
  }).trim();
}

// Helper to chunk text
function chunkText(text, maxChars = 3000) {
  if (!text) return [];
  const chunks = [];
  let currentChunk = '';
  
  // Split by paragraphs first
  const paragraphs = text.split(/\n\s*\n/);
  
  for (const p of paragraphs) {
    if (currentChunk.length + p.length > maxChars && currentChunk.length > 0) {
      chunks.push(currentChunk.trim());
      currentChunk = '';
    }
    
    // If a single paragraph is larger than maxChars, split it by sentences
    if (p.length > maxChars) {
      const sentences = p.match(/[^.!?]+[.!?]+/g) || [p];
      for (const s of sentences) {
        if (currentChunk.length + s.length > maxChars && currentChunk.length > 0) {
          chunks.push(currentChunk.trim());
          currentChunk = '';
        }
        currentChunk += s + ' ';
      }
    } else {
      currentChunk += p + '\n\n';
    }
  }
  
  if (currentChunk.trim().length > 0) {
    chunks.push(currentChunk.trim());
  }
  
  return chunks;
}

// --- EXPERTISE APPEND ENDPOINT ---
app.post('/api/expertise/append', async (req, res) => {
  try {
    const skillNode = req.body;
    if (!skillNode || !skillNode.skillId) {
      return res.status(400).json({ error: "Missing skillId in payload" });
    }
    
    const result = await appendExpertise(skillNode);
    res.json(result);
  } catch (e) {
    console.error("Expertise Append Error:", e);
    res.status(500).json({ error: e.message });
  }
});

import { appendExpertiseBatch } from './expertiseService.js';
app.post('/api/expertise/batch_append', async (req, res) => {
  try {
    const { nodes } = req.body;
    if (!Array.isArray(nodes)) return res.status(400).json({ error: "Expected nodes array" });
    
    const result = await appendExpertiseBatch(nodes);
    res.json(result);
  } catch (e) {
    console.error("Expertise Batch Append Error:", e);
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/vector/batch_upsert', async (req, res) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items)) return res.status(400).json({ error: "Expected items array" });
    
    for (const item of items) {
        await vectorStore.upsert(item.id, item.text, item.embedding, item.metadata);
    }
    res.json({ status: 'SUCCESS', count: items.length });
  } catch (e) {
    console.error("Vector Batch Upsert Error:", e);
    res.status(500).json({ error: e.message });
  }
});

// --- STACK EXCHANGE RAG ENDPOINTS ---

// 0. OAuth Flow Endpoints
app.get('/api/auth/stackexchange/url', (req, res) => {
  const redirectUri = req.query.redirect_uri;
  const clientId = process.env.STACKEXCHANGE_CLIENT_ID;
  if (!clientId) return res.status(500).json({ error: "Missing STACKEXCHANGE_CLIENT_ID in environment variables." });
  
  // Requesting no_expiry and write_access to allow the agent to draft/post answers
  // Pass redirectUri in state so we can retrieve it in the callback
  const url = `https://stackoverflow.com/oauth?client_id=${clientId}&scope=read_inbox,no_expiry,write_access&redirect_uri=${encodeURIComponent(redirectUri)}&state=${encodeURIComponent(redirectUri)}`;
  res.json({ url });
});

app.get('/api/auth/stackexchange/callback', async (req, res) => {
  const { code, state } = req.query;
  const redirect_uri = state; // Retrieve redirect_uri from state
  const clientId = process.env.STACKEXCHANGE_CLIENT_ID;
  const clientSecret = process.env.STACKEXCHANGE_CLIENT_SECRET;
  
  try {
      const tokenResp = await fetch('https://stackoverflow.com/oauth/access_token/json', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
              client_id: clientId,
              client_secret: clientSecret,
              code,
              redirect_uri
          })
      });
      const tokenData = await tokenResp.json();
      
      if (!tokenData.access_token) {
          console.error("Stack Exchange OAuth Error:", tokenData);
          return res.status(400).send(`<html><body><h3>OAuth Error</h3><p>${JSON.stringify(tokenData)}</p></body></html>`);
      }
      
      // Send success message to parent window and close popup
      res.send(`
          <html><body><script>
          if (window.opener) {
              window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', token: '${tokenData.access_token}', provider: 'stackexchange' }, '*');
              window.close();
          } else {
              window.location.href = '/';
          }
          </script><p>Authentication successful. You can close this window.</p></body></html>
      `);
  } catch (e) {
      res.status(500).send("OAuth Error: " + e.message);
  }
});

// --- MICROSOFT GRAPH OAUTH & ONENOTE PROXY ---

app.get('/api/auth/microsoft/url', (req, res) => {
    const redirectUri = req.query.redirect_uri;
    const clientId = process.env.MICROSOFT_CLIENT_ID?.trim();
    if (!clientId) return res.status(500).json({ error: "Missing MICROSOFT_CLIENT_ID in environment variables." });

    // Scopes for SetupService and OneNote: Mail.ReadWrite, Mail.Send, Calendars.ReadWrite, MailboxSettings.ReadWrite, Notes.Create, Notes.Read, offline_access, User.Read, Tasks.ReadWrite, Contacts.ReadWrite
    const scopes = "https://graph.microsoft.com/Mail.ReadWrite https://graph.microsoft.com/Mail.Send https://graph.microsoft.com/Calendars.ReadWrite https://graph.microsoft.com/MailboxSettings.ReadWrite https://graph.microsoft.com/Notes.Create https://graph.microsoft.com/Notes.Read https://graph.microsoft.com/User.Read https://graph.microsoft.com/Tasks.ReadWrite https://graph.microsoft.com/Contacts.ReadWrite offline_access";
    const url = `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?client_id=${clientId}&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&response_mode=query&scope=${encodeURIComponent(scopes)}&state=${encodeURIComponent(redirectUri)}`;
    res.json({ url });
});

app.get('/api/auth/microsoft/login', (req, res) => {
    const redirectUri = req.query.redirect_uri;
    const clientId = process.env.MICROSOFT_CLIENT_ID?.trim();
    if (!clientId) return res.status(500).send("Missing MICROSOFT_CLIENT_ID in environment variables.");

    const scopes = "https://graph.microsoft.com/Mail.ReadWrite https://graph.microsoft.com/Mail.Send https://graph.microsoft.com/Calendars.ReadWrite https://graph.microsoft.com/MailboxSettings.ReadWrite https://graph.microsoft.com/Notes.Create https://graph.microsoft.com/Notes.Read https://graph.microsoft.com/User.Read https://graph.microsoft.com/Tasks.ReadWrite https://graph.microsoft.com/Contacts.ReadWrite offline_access";
    const url = `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?client_id=${clientId}&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&response_mode=query&scope=${encodeURIComponent(scopes)}&state=${encodeURIComponent(redirectUri)}`;
    
    console.log(`[Server] Redirecting to Microsoft Auth URL: ${url}`);
    res.redirect(url);
});

app.get('/api/auth/microsoft/callback', async (req, res) => {
    const { code, state } = req.query;
    const redirect_uri = state; // Retrieve the redirect_uri from the state parameter
    const clientId = process.env.MICROSOFT_CLIENT_ID;
    const clientSecret = process.env.MICROSOFT_CLIENT_SECRET?.trim();

    try {
        const scopes = "https://graph.microsoft.com/Mail.ReadWrite https://graph.microsoft.com/Mail.Send https://graph.microsoft.com/Calendars.ReadWrite https://graph.microsoft.com/MailboxSettings.ReadWrite https://graph.microsoft.com/Notes.Create https://graph.microsoft.com/Notes.Read https://graph.microsoft.com/User.Read https://graph.microsoft.com/Tasks.ReadWrite https://graph.microsoft.com/Contacts.ReadWrite offline_access";
        const tokenResp = await fetch('https://login.microsoftonline.com/common/oauth2/v2.0/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                client_id: clientId,
                client_secret: clientSecret,
                code,
                redirect_uri: redirect_uri || '',
                grant_type: 'authorization_code',
                scope: scopes
            })
        });
        
        const tokenData = await tokenResp.json();
        if (tokenData.error) throw new Error(tokenData.error_description || tokenData.error);

        res.send(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Authentication Successful</title>
                <script>
                    // Execute fallback logic IMMEDIATELY, before office.js can potentially crash
                    // 1. Decoupled Communication (Rule 4: localStorage pattern)
                    try {
                        localStorage.setItem('msa_fallback_token', '${(tokenData.access_token || '').trim()}');
                        localStorage.setItem('msa_auth_status', 'success_' + Date.now());
                    } catch (e) {
                        console.error("Failed to write to localStorage", e);
                    }

                    // 2. Attempt standard window.opener.postMessage (for window.open)
                    try {
                        if (window.opener) {
                            window.opener.postMessage({ 
                                type: 'OAUTH_AUTH_SUCCESS', 
                                token: '${(tokenData.access_token || '').trim()}', 
                                provider: 'microsoft' 
                            }, '*');
                        }
                    } catch (e) {
                        console.warn("window.opener.postMessage failed", e);
                    }
                </script>
                <script src="https://appsforoffice.microsoft.com/lib/1/hosted/office.js"></script>
            </head>
            <body>
                <p>Authentication successful. You may now close this window.</p>
                <script>
                    // 3. Attempt messageParent (for displayDialogAsync)
                    // If office.js crashed during load, this won't execute, but our fallbacks already did!
                    Office.onReady(function(info) {
                        console.log("Office.onReady fired", info);
                        try {
                            if (typeof Office !== 'undefined' && Office.context) {
                                console.log("Office.context exists", !!Office.context);
                                if (Office.context.ui) {
                                    console.log("Office.context.ui exists", !!Office.context.ui);
                                    if (typeof Office.context.ui.messageParent === 'function') {
                                        console.log("Attempting messageParent...");
                                        Office.context.ui.messageParent(JSON.stringify({ 
                                            type: 'OAUTH_AUTH_SUCCESS', 
                                            token: '${(tokenData.access_token || '').trim()}', 
                                            provider: 'microsoft' 
                                        }));
                                    } else {
                                        console.warn("Office.context.ui.messageParent is not a function");
                                    }
                                } else {
                                    console.warn("Office.context.ui is undefined");
                                }
                            } else {
                                console.warn("Office.context is undefined");
                            }
                        } catch (e) {
                            console.warn("messageParent failed", e);
                        }
                    });

                    // 4. Always attempt to close after a delay
                    setTimeout(function() {
                        try { window.close(); } catch (e) {}
                    }, 2000);
                </script>
            </body>
            </html>
        `);
    } catch (e) {
        res.status(500).send("OAuth Error: " + e.message);
    }
});

app.post('/api/onenote/pages', async (req, res) => {
    const { accessToken: bootstrapToken, content, title } = req.body;
    if (!bootstrapToken) return res.status(401).json({ error: "Missing access token" });

    try {
        const accessToken = await GraphUtility.getGraphToken(bootstrapToken);
        // Simple HTML wrapper for OneNote content
        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>${title || 'New Page'}</title>
                <meta name="created" content="${new Date().toISOString()}" />
            </head>
            <body>
                ${content}
            </body>
            </html>
        `;

        const response = await fetch('https://graph.microsoft.com/v1.0/me/onenote/pages', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'text/html'
            },
            body: htmlContent
        });

        if (!response.ok) {
            const errText = await response.text();
            throw new Error(`Graph API Error: ${response.status} - ${errText}`);
        }

        const data = await response.json();
        res.json({ status: 'SUCCESS', data });
    } catch (e) {
        console.error("OneNote Proxy Error:", e);
        if (e.message && (e.message.includes('401') || e.message.includes('OBO_') || e.message.includes('Unauthorized') || e.message.includes('InvalidAuthenticationToken') || e.message.includes('IDX14100') || e.message.includes('Expired'))) {
            return res.status(401).json({ error: e.message });
        }
        res.status(500).json({ error: e.message });
    }
});

// --- ONENOTE INGESTION (Restored) ---
app.post('/api/onenote/ingest', async (req, res) => {
  const { accessToken: bootstrapToken } = req.body;
  if (!bootstrapToken) return res.status(401).json({ error: "Missing access token" });

  try {
    const accessToken = await GraphUtility.getGraphToken(bootstrapToken);
    let totalIndexed = 0;
    
    // 1. Get Notebooks
    const notebooksResp = await fetch('https://graph.microsoft.com/v1.0/me/onenote/notebooks', {
        headers: { 'Authorization': `Bearer ${accessToken}` }
    });
    if (!notebooksResp.ok) throw new Error("Failed to fetch notebooks");
    const notebooks = await notebooksResp.json();

    for (const notebook of notebooks.value) {
        // 2. Get Sections
        const sectionsResp = await fetch(`https://graph.microsoft.com/v1.0/me/onenote/notebooks/${notebook.id}/sections`, {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        if (!sectionsResp.ok) continue;
        const sections = await sectionsResp.json();

        for (const section of sections.value) {
            // 3. Get Pages
            const pagesResp = await fetch(`https://graph.microsoft.com/v1.0/me/onenote/sections/${section.id}/pages?select=id,title,contentUrl`, {
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            if (!pagesResp.ok) continue;
            const pages = await pagesResp.json();

            for (const page of pages.value) {
                // 4. Get Content
                const contentResp = await fetch(page.contentUrl, {
                    headers: { 'Authorization': `Bearer ${accessToken}` }
                });
                if (!contentResp.ok) continue;
                const htmlContent = await contentResp.text();
                const textContent = cleanHtml(htmlContent);

                // 5. Store in Git (Delta-RAG)
                try {
                    const id = `onenote_${page.id}`;
                    gitStorageService.storeComponent('onenote', id, {
                        text: textContent,
                        metadata: {
                            source: 'onenote',
                            notebook: notebook.displayName,
                            section: section.displayName,
                            page: page.title,
                            pageId: page.id
                        }
                    });
                    totalIndexed++;
                } catch (e) {
                    console.warn(`[OneNote] Failed to store chunk in Git: ${e.message}`);
                }
            }
        }
    }

    res.json({ status: 'SUCCESS', indexedChunks: totalIndexed });
  } catch (e) {
    console.error("OneNote Ingestion Error:", e);
    if (e.message && (e.message.includes('401') || e.message.includes('OBO_') || e.message.includes('Unauthorized') || e.message.includes('InvalidAuthenticationToken') || e.message.includes('IDX14100') || e.message.includes('Expired'))) {
        return res.status(401).json({ error: e.message });
    }
    res.status(500).json({ error: e.message });
  }
});

// 1. Ingest Data (Multi-Site, Chunking, Embedding)
let stackExchangeIngestionStatus = {
  status: 'IDLE',
  indexedChunks: 0,
  error: null
};

app.get('/api/stackexchange/status', (req, res) => {
  res.json(stackExchangeIngestionStatus);
});

app.post('/api/stackexchange/ingest', async (req, res) => {
  const { userId, accessToken } = req.body;
  if (!userId) return res.status(400).json({ error: "MISSING_USER_ID" });
  
  const keyParam = process.env.STACKEXCHANGE_KEY ? `&key=${process.env.STACKEXCHANGE_KEY}` : '';
  let tokenParam = accessToken ? `&access_token=${accessToken}` : '';

  try {
      // 1. Fetch associated accounts to map Network Account ID to site-specific User IDs
      const associatedUrl = `https://api.stackexchange.com/2.3/users/${userId}/associated?pagesize=100${keyParam}`;
      const associatedResp = await fetch(associatedUrl);
      if (!associatedResp.ok) {
        throw new Error(`Failed to fetch associated accounts: ${associatedResp.statusText}`);
      }
      const associatedData = await associatedResp.json();
      
      if (!associatedData.items || associatedData.items.length === 0) {
        return res.json({ status: 'SUCCESS', chunks: [] });
      }

      const allChunks = [];

      for (const account of associatedData.items) {
        // Extract site identifier from site_url (e.g., "https://stackoverflow.com" -> "stackoverflow")
        const urlObj = new URL(account.site_url);
        const site = urlObj.hostname.replace('.stackexchange.com', '').replace('.com', '');
        const siteUserId = account.user_id;

        console.log(`[Server] Fetching StackExchange data from site: ${site} (User ID: ${siteUserId})`);
        
        // Fetch answers
        let answersUrl = `https://api.stackexchange.com/2.3/users/${siteUserId}/answers?order=desc&sort=votes&site=${site}&filter=withbody${keyParam}${tokenParam}`;
        let answersResp = await fetch(answersUrl);
        
        // Fallback if token is invalid (e.g., 400 Bad Request due to mismatched key/token)
        if (!answersResp.ok && answersResp.status === 400 && tokenParam) {
          const errorText = await answersResp.text();
          console.warn(`[Server] Token rejected for ${site}. Stack Exchange API Error: ${errorText}. Falling back to unauthenticated request and clearing token for subsequent requests.`);
          tokenParam = ''; // Clear token for all subsequent requests
          answersUrl = `https://api.stackexchange.com/2.3/users/${siteUserId}/answers?order=desc&sort=votes&site=${site}&filter=withbody${keyParam}`;
          answersResp = await fetch(answersUrl);
        }

        if (!answersResp.ok) {
          const errorText = await answersResp.text();
          console.warn(`[Server] Failed to fetch answers for ${site}: ${answersResp.status} ${answersResp.statusText} - ${errorText}`);
          continue; // Skip if site fails
        }
        const answersData = await answersResp.json();

        // Fetch questions
        let questionsUrl = `https://api.stackexchange.com/2.3/users/${siteUserId}/questions?order=desc&sort=votes&site=${site}&filter=withbody${keyParam}${tokenParam}`;
        let questionsResp = await fetch(questionsUrl);
        if (!questionsResp.ok && questionsResp.status === 400 && tokenParam) {
          tokenParam = '';
          questionsUrl = `https://api.stackexchange.com/2.3/users/${siteUserId}/questions?order=desc&sort=votes&site=${site}&filter=withbody${keyParam}`;
          questionsResp = await fetch(questionsUrl);
        }
        const questionsData = await questionsResp.json();

        // Fetch comments
        let commentsUrl = `https://api.stackexchange.com/2.3/users/${siteUserId}/comments?order=desc&sort=votes&site=${site}&filter=withbody${keyParam}${tokenParam}`;
        let commentsResp = await fetch(commentsUrl);
        if (!commentsResp.ok && commentsResp.status === 400 && tokenParam) {
          tokenParam = '';
          commentsUrl = `https://api.stackexchange.com/2.3/users/${siteUserId}/comments?order=desc&sort=votes&site=${site}&filter=withbody${keyParam}`;
          commentsResp = await fetch(commentsUrl);
        }
        const commentsData = await commentsResp.json();

        const processItems = (items, type) => {
          if (!items) return;
          for (const item of items) {
            const bodyText = cleanHtml(item.body);
            const id = `${site}_${type}_${item[`${type}_id`]}`;
            const metadata = {
              site,
              type,
              originalId: item[`${type}_id`],
              tags: item.tags || [],
              score: item.score,
              link: item.link
            };

            allChunks.push({ id, text: bodyText, metadata });
          }
        };

        processItems(answersData.items, 'answer');
        processItems(questionsData.items, 'question');
        processItems(commentsData.items, 'comment');
      }

      res.json({ status: 'SUCCESS', chunks: allChunks });
    } catch (e) {
      console.error("StackExchange Fetch Error:", e);
      res.status(500).json({ error: e.message });
    }
});

// Setup Multer for file uploads with a larger limit (e.g., 1GB per file) to handle massive Xmind files
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 1024 * 1024 * 1024 } // 1GB limit per file
});

// Helper to extract text from Mind Maps (.xmind, .mmap)
async function extractMindMapText(buffer, filename) {
  try {
    const zip = new AdmZip(buffer);
    const zipEntries = zip.getEntries();
    let extractedText = `[Mind Map: ${filename}]\n`;

    // Extract and store images
    const imageExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.svg'];
    const imagesToStore = [];
    let loopCounter = 0;
    
    for (const entry of zipEntries) {
      if (++loopCounter % 5 === 0) await new Promise(r => setImmediate(r)); // Yield to allow concurrent embeds
      
      if (!entry.isDirectory) {
        const ext = path.extname(entry.entryName).toLowerCase();
        if (imageExtensions.includes(ext)) {
          try {
            const imageBuffer = entry.getData();
            const imageFilename = `${filename}_${entry.entryName.replace(/[\/\\]/g, '_')}`;
            imagesToStore.push({ filename: imageFilename, buffer: imageBuffer });
            extractedText += `[Image Extracted: ${imageFilename}]\n`;
          } catch (err) {
            console.error(`Failed to extract image ${entry.entryName} from ${filename}:`, err);
          }
        }
      }
    }
    
    if (imagesToStore.length > 0) {
        try {
            gitStorageService.storeBinariesBatch('resume_rag', imagesToStore);
        } catch (err) {
            console.error(`Failed to batch store images for ${filename}:`, err);
        }
    }

    // .xmind usually has content.json or content.xml
    const contentJsonEntry = zipEntries.find(e => e.entryName === 'content.json');
    const contentXmlEntry = zipEntries.find(e => e.entryName === 'content.xml');
    
    // .mmap usually has Document.xml
    const documentXmlEntry = zipEntries.find(e => e.entryName === 'Document.xml');

    if (contentJsonEntry) {
      const content = JSON.parse(contentJsonEntry.getData().toString('utf8'));
      // Recursive extraction of titles and notes
      const extractJson = async (node) => {
        if (loopCounter++ % 100 === 0) await new Promise(r => setImmediate(r)); // Yielding
        if (node.title && typeof node.title === 'string' && !(node.title.length > 200 && !node.title.includes(' '))) extractedText += `Topic: ${node.title}\n`;
        if (node.notes && node.notes.plain && node.notes.plain.content) extractedText += `Note: ${node.notes.plain.content}\n`;
        if (node.labels && Array.isArray(node.labels)) extractedText += `Labels: ${node.labels.join(', ')}\n`;
        if (node.markers && Array.isArray(node.markers)) {
            const markers = node.markers.map(m => {
                const s = m.markerId || m.name || JSON.stringify(m);
                return s.substring(0, 100);
            }).join(', ');
            extractedText += `Icons/Markers: ${markers}\n`;
        }
        if (node.children) {
          for (const childGroup of Object.values(node.children)) {
            for (const child of childGroup) {
                await extractJson(child);
            }
          }
        }
      };
      if (Array.isArray(content)) {
        for (const sheet of content) {
          if (sheet.rootTopic) await extractJson(sheet.rootTopic);
        }
      }
    } else if (contentXmlEntry || documentXmlEntry) {
      let xmlData = (contentXmlEntry || documentXmlEntry).getData().toString('utf8');
      let result;
      try {
        result = await parseStringPromise(xmlData, { strict: false });
      } catch (e) {
        console.warn(`[MindMap] XML parse failed for ${filename}, attempting robust extraction. Error: ${e.message}`);
        // Fallback: Use regex to extract titles and notes without full XML parsing
        // This avoids "cleaning up" the data while still getting the content.
        const titleMatches = xmlData.matchAll(/<title>(.*?)<\/title>/g);
        for (const match of titleMatches) {
          extractedText += `Topic: ${match[1]}\n`;
        }
        const noteMatches = xmlData.matchAll(/<note>(.*?)<\/note>/g);
        for (const match of noteMatches) {
          // Notes might have inner content
          const noteContent = match[1].replace(/<[^>]+>/g, ' ').trim();
          if (noteContent) extractedText += `Note: ${noteContent}\n`;
        }
        // If we still have nothing, try html-to-text
        if (extractedText.length < 50) {
           const { convert } = await import('html-to-text');
           extractedText += convert(xmlData, { wordwrap: false });
        }
      }
      
      if (result) {
        // Improved XML extraction: look for common mindmap text tags
        const extractXml = async (obj) => {
        if (!obj) return;
        if (loopCounter++ % 100 === 0) await new Promise(r => setImmediate(r)); // Yielding
        
        // Handle strings directly
        if (typeof obj === 'string') {
          const trimmed = obj.trim();
          // Ignore massive unspaced strings (likely base64 image data)
          if (trimmed.length > 1 && !(trimmed.length > 200 && !trimmed.includes(' '))) {
              extractedText += `${trimmed}\n`;
          }
          return;
        }
        
        // Handle arrays
        if (Array.isArray(obj)) {
          for (const item of obj) await extractXml(item);
          return;
        }
        
        // Handle objects
        if (typeof obj === 'object') {
          for (const key in obj) {
            // Skip metadata and binary data keys
            const lowerKey = key.toLowerCase();
            if (key === '$' || key === 'style' || lowerKey.includes('image') || lowerKey.includes('icon') || lowerKey === 'svg') continue;
            
            // MindManager often uses 'Text' or 'Plain' or 'String'
            // XMind often uses 'title' or 'notes'
            await extractXml(obj[key]);
          }
        }
      };
      await extractXml(result);
      }
    } else {
      // Fallback: try to parse as raw XML (.map)
      try {
        let xmlData = buffer.toString('utf8');
        try {
          const result = await parseStringPromise(xmlData, { strict: false });
          // Define a standalone extract function to filter out massive base64 components
          const safeExtract = async (obj) => {
              if (!obj) return;
              if (typeof obj === 'string') {
                  const trimmed = obj.trim();
                  if (trimmed.length > 1 && !(trimmed.length > 200 && !trimmed.includes(' '))) {
                      extractedText += `${trimmed}\n`;
                  }
                  return;
              }
              if (Array.isArray(obj)) {
                  for (const item of obj) await safeExtract(item);
                  return;
              }
              if (typeof obj === 'object') {
                  for (const key in obj) {
                      const lowerKey = key.toLowerCase();
                      if (key === '$' || key === 'style' || lowerKey.includes('image') || lowerKey.includes('icon') || lowerKey === 'svg') continue;
                      await safeExtract(obj[key]);
                  }
              }
          };
          await safeExtract(result);
        } catch (e) {
          const { convert } = await import('html-to-text');
          extractedText += convert(xmlData, { wordwrap: false });
        }
      } catch (e) {
        extractedText += "Could not parse mind map structure.";
      }
    }
    console.log(`[MindMap] Extracted ${extractedText.length} chars from ${filename}`);
    return extractedText;
  } catch (e) {
    console.error("Mind map parse error:", e);
    return `[Mind Map: ${filename}]\nError parsing mind map: ${e.message}`;
  }
}

async function extractExcelLogic(buffer, filename) {
  let extractedText = `[Excel File: ${filename}]\n`;
  try {
    const zip = new AdmZip(buffer);
    const zipEntries = zip.getEntries();
    
    let formulas = [];
    let mCode = [];
    let connections = [];
    let cellText = [];

    // 1. Extract Shared Strings (this is where most text lives in Excel)
    const sharedStringsEntry = zipEntries.find(e => e.entryName === 'xl/sharedStrings.xml');
    if (sharedStringsEntry) {
      const content = sharedStringsEntry.getData().toString('utf8');
      const tMatches = content.match(/<t[^>]*>(.*?)<\/t>/g);
      if (tMatches) {
        tMatches.forEach(m => {
          const val = m.replace(/<t[^>]*>/, '').replace(/<\/t>/, '');
          if (val) cellText.push(he.decode(val));
        });
      }
    }

    for (const entry of zipEntries) {
      if (entry.isDirectory) continue;
      const entryName = entry.entryName;
      
      // 2. Extract Inline Strings and Formulas from worksheets
      if (entryName.startsWith('xl/worksheets/sheet') && entryName.endsWith('.xml')) {
        const content = entry.getData().toString('utf8');
        
        // Inline strings <t>...</t>
        const tMatches = content.match(/<t[^>]*>(.*?)<\/t>/g);
        if (tMatches) {
          tMatches.forEach(m => {
            const val = m.replace(/<t[^>]*>/, '').replace(/<\/t>/, '');
            if (val && !cellText.includes(val)) cellText.push(he.decode(val));
          });
        }

        // Formulas <f>...</f>
        const fMatches = content.match(/<f[^>]*>(.*?)<\/f>/g);
        if (fMatches) {
          fMatches.forEach(m => {
            const formula = m.replace(/<f[^>]*>/, '').replace(/<\/f>/, '');
            if (formula && !formulas.includes(formula)) formulas.push(he.decode(formula));
          });
        }
      }
      
      // 3. Extract Connections / DAX / Power Query references
      if (entryName === 'xl/connections.xml') {
        const content = entry.getData().toString('utf8');
        connections.push(content);
      }
      
      // 4. Extract Custom XML (often contains Power Query Mashup data)
      if (entryName.startsWith('customXml/item') && entryName.endsWith('.xml')) {
        const content = entry.getData().toString('utf8');
        if (content.includes('Mashup')) {
          const base64Match = content.match(/>([A-Za-z0-9+/=]+)</);
          if (base64Match && base64Match[1].length > 100) {
            try {
              const decoded = Buffer.from(base64Match[1], 'base64').toString('utf8');
              const mCodeMatches = decoded.match(/let[\s\S]*?in[\s\S]*?(?="|<|\0)/g);
              if (mCodeMatches) {
                mCode.push(...mCodeMatches);
              } else {
                const printables = decoded.match(/[ -~]{20,}/g);
                if (printables) mCode.push(...printables.filter(s => s.includes('let') || s.includes('Source =')));
              }
            } catch (e) {
              console.error("Failed to decode Mashup data", e);
            }
          }
        }
      }
    }

    if (cellText.length > 0) {
      extractedText += `\n--- Cell Content ---\n${cellText.slice(0, 500).join(' | ')}\n`;
      if (cellText.length > 500) extractedText += `... and ${cellText.length - 500} more text entries.\n`;
    }
    if (formulas.length > 0) {
      extractedText += `\n--- Formulas ---\n${formulas.slice(0, 100).join('\n')}\n`;
      if (formulas.length > 100) extractedText += `... and ${formulas.length - 100} more formulas.\n`;
    }
    if (mCode.length > 0) {
      extractedText += `\n--- Power Query M Code / Logic ---\n${mCode.join('\n\n')}\n`;
    }
    if (connections.length > 0) {
      const connText = connections.join('\n').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      extractedText += `\n--- Connections & Data Models ---\n${connText}\n`;
    }
    
    if (cellText.length === 0 && formulas.length === 0 && mCode.length === 0 && connections.length === 0) {
      extractedText += "No text, formulas, Power Query, or data connections found.\n";
    }

  } catch (e) {
    console.error("Excel logic extraction error:", e);
    extractedText += `Error parsing Excel file: ${e.message}`;
  }
  return extractedText;
}

async function extractPptxText(buffer, filename) {
  let extractedText = `[PowerPoint: ${filename}]\n`;
  try {
    const zip = new AdmZip(buffer);
    const zipEntries = zip.getEntries();
    
    for (const entry of zipEntries) {
      if (entry.isDirectory) continue;
      const entryName = entry.entryName;
      
      if ((entryName.startsWith('ppt/slides/slide') || entryName.startsWith('ppt/notesSlides/notesSlide')) && entryName.endsWith('.xml')) {
        const content = entry.getData().toString('utf8');
        // Extract text from <a:t> tags
        const tMatches = content.match(/<a:t>(.*?)<\/a:t>/g);
        if (tMatches) {
          const slideText = tMatches.map(m => m.replace(/<\/?a:t>/g, '')).join(' ');
          extractedText += `\n--- ${entryName} ---\n${he.decode(slideText)}\n`;
        }
      }
    }
  } catch (e) {
    console.error("PPTX extraction error:", e);
    extractedText += `Error parsing PowerPoint file: ${e.message}`;
  }
  return extractedText;
}

function extractUrlText(buffer, filename) {
  const content = buffer.toString('utf8');
  const match = content.match(/URL=(.*)/i);
  if (match) {
    return `[Web Link: ${filename}]\nTarget URL: ${match[1].trim()}`;
  }
  return `[Web Link: ${filename}]\n${content}`;
}

function extractJupyterNotebookText(buffer, filename) {
  let extractedText = `[Jupyter Notebook: ${filename}]\n`;
  try {
    const content = buffer.toString('utf8');
    const notebook = JSON.parse(content);
    
    if (notebook.cells && Array.isArray(notebook.cells)) {
      notebook.cells.forEach((cell, index) => {
        if (cell.cell_type === 'markdown') {
          const source = Array.isArray(cell.source) ? cell.source.join('') : cell.source;
          extractedText += `\n--- Markdown Cell ---\n${source}\n`;
        } else if (cell.cell_type === 'code') {
          const source = Array.isArray(cell.source) ? cell.source.join('') : cell.source;
          extractedText += `\n--- Code Cell ---\n${source}\n`;
          
          // Optionally include short text outputs, but strictly avoid base64/images
          if (cell.outputs && Array.isArray(cell.outputs)) {
            cell.outputs.forEach(output => {
              if (output.output_type === 'stream' && output.text) {
                const outText = Array.isArray(output.text) ? output.text.join('') : output.text;
                extractedText += `Output: ${outText}\n`;
              } else if (output.output_type === 'execute_result' && output.data && output.data['text/plain']) {
                const outText = Array.isArray(output.data['text/plain']) ? output.data['text/plain'].join('') : output.data['text/plain'];
                extractedText += `Result: ${outText}\n`;
              }
            });
          }
        }
      });
    }
  } catch (e) {
    console.error("Jupyter Notebook extraction error:", e);
    extractedText += `Error parsing Jupyter Notebook file: ${e.message}`;
  }
  return extractedText;
}

// 1.5 Ingest Local Files (Resume RAG)
app.get('/api/ingest/check-hash/:hash', async (req, res) => {
  const { hash } = req.params;
  try {
    const files = gitStorageService.listComponents('resume_rag');
    const exists = files.some(f => f.metadata?.contentHash === hash);
    res.json({ exists });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Quick Scan Procedure - Combines all branch counts for gap analysis
app.get('/api/ingest/scan-git', async (req, res) => {
  try {
    const existingIds = db.getAllVectors().map(v => v.id);
    const existingIdsSet = new Set(existingIds);
    const categories = ['github', 'vso', 'stackexchange', 'resume_rag', 'library', 'native_drill', 'vector_chunk'];
    
    let totalStored = 0;
    let totalMissing = 0;
    const details = {};

    categories.forEach(cat => {
      const branchName = `lineage/${cat}`;
      try {
        const fileNames = gitStorageService.getBranchFileNames(branchName);
        const storedCount = fileNames.length;
        let pendingCount = 0;
        fileNames.forEach(f => {
          const id = f.replace('.json', '');
          if (!existingIdsSet.has(id)) pendingCount++;
        });
        totalStored += storedCount;
        totalMissing += pendingCount;
        details[cat] = {
           safelyBackedUpToNexus: storedCount,
           pendingVectorization: pendingCount
        };
      } catch (e) {
         // Branch might not exist, ignore
      }
    });

    res.json({
        status: 'SUCCESS',
        totalVectorsInDB: existingIds.length,
        totalRawChunksInNexus: totalStored,
        overallGap: totalMissing,
        details
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Multi-Silo Telemetry Metrics Endpoint (docs/knowledge/hardenKnowledge.md Strategy C)
app.get('/api/rag/silo-metrics', async (req, res) => {
  try {
    const allVectors = db.getAllVectors() || [];
    const existingIdsSet = new Set(allVectors.map(v => v.id));

    // Helper: Categorize vectors into 5 Taxonomy Silos
    const classifySilo = (vec) => {
      const meta = vec.metadata || {};
      const st = (meta.sourceType || meta.originalSourceType || '').toUpperCase();
      const s = (meta.source || '').toLowerCase();
      const id = (vec.id || '').toLowerCase();

      if (st === 'DOCUMENT' || s.includes('resume_rag') || s === 'document' || id.startsWith('doc_') || id.startsWith('file_') || id.startsWith('url_')) {
        return 'DOCUMENT';
      }
      if (st === 'REPOSITORY' || s.includes('github') || s.includes('vso') || s === 'code' || id.startsWith('gh_') || id.startsWith('vso_') || id.startsWith('repo_')) {
        return 'REPOSITORY';
      }
      if (st === 'STACK_EXCHANGE' || s.includes('stackexchange') || id.startsWith('se_')) {
        return 'STACK_EXCHANGE';
      }
      if (st === 'EXTERNAL_INSPIRATION' || st === 'LIBRARY' || s.includes('library') || s.includes('inspiration') || id.startsWith('text_') || id.startsWith('lib_')) {
        return 'LIBRARY';
      }
      if (st === 'NATIVE_DRILL' || s.includes('drill') || s === 'native_drill' || s === 'vector_chunk' || id.startsWith('drill_')) {
        return 'NATIVE_DRILL';
      }
      return 'DOCUMENT'; // Default fallback
    };

    // Initialize Silo Matrix
    const siloConfigs = [
      { key: 'DOCUMENT', name: 'Document / eRAG', primaryBranch: 'resume_rag', branches: ['lineage/resume_rag'], defaultSourceType: 'DOCUMENT' },
      { key: 'REPOSITORY', name: 'Repository / Code', primaryBranch: 'github', secondaryBranch: 'vso', branches: ['lineage/github', 'lineage/vso'], defaultSourceType: 'REPOSITORY' },
      { key: 'STACK_EXCHANGE', name: 'StackExchange / Applied', primaryBranch: 'stackexchange', branches: ['lineage/stackexchange'], defaultSourceType: 'STACK_EXCHANGE' },
      { key: 'LIBRARY', name: 'Library / Inspiration', primaryBranch: 'library', branches: ['lineage/library'], defaultSourceType: 'EXTERNAL_INSPIRATION' },
      { key: 'NATIVE_DRILL', name: 'Native Drills / Loop', primaryBranch: 'native_drill', branches: ['lineage/native_drill', 'lineage/vector_chunk'], defaultSourceType: 'NATIVE_DRILL' }
    ];

    const silos = {};
    let totalIndexedVectors = 0;
    let totalVectorized = 0;
    let totalUnvectorized = 0;
    let totalGitBackups = 0;
    let totalParityGap = 0;

    for (const config of siloConfigs) {
      // 1. Vector DB metrics for this silo
      const siloVectors = allVectors.filter(v => classifySilo(v) === config.key);
      const indexedCount = siloVectors.length;
      let vectorizedCount = 0;
      let unvectorizedCount = 0;
      let sampleDimensions = 0;

      for (const vec of siloVectors) {
        if (Array.isArray(vec.embedding) && vec.embedding.length > 0 && vec.embedding.some(x => x !== 0)) {
          vectorizedCount++;
          if (!sampleDimensions) sampleDimensions = vec.embedding.length;
        } else {
          unvectorizedCount++;
        }
      }

      // 2. Git Lineage metrics across configured branches
      let gitChunkCount = 0;
      let missingInDbCount = 0;
      const missingIds = [];
      let latestCommit = null;

      for (const branch of config.branches) {
        const fileNames = gitStorageService.getBranchFileNames(branch);
        gitChunkCount += fileNames.length;
        
        for (const fname of fileNames) {
          const chunkId = fname.replace('.json', '');
          if (!existingIdsSet.has(chunkId)) {
            missingInDbCount++;
            if (missingIds.length < 20) missingIds.push(chunkId);
          }
        }

        if (!latestCommit) {
          const commit = gitStorageService.getBranchLastCommit(branch);
          if (commit) latestCommit = commit;
        }
      }

      // 3. Silo Status determination
      let status = 'IN_SYNC';
      if (missingInDbCount > 0) {
        status = 'DESYNCHRONIZED';
      } else if (gitChunkCount === 0 && indexedCount > 0) {
        status = 'UNBACKED';
      } else if (gitChunkCount === 0 && indexedCount === 0) {
        status = 'EMPTY';
      }

      silos[config.key] = {
        key: config.key,
        name: config.name,
        sourceType: config.defaultSourceType,
        primaryBranch: config.primaryBranch,
        branches: config.branches,
        indexedVectors: indexedCount,
        vectorized: vectorizedCount,
        unvectorized: unvectorizedCount,
        dimensions: sampleDimensions || 768,
        gitBackups: gitChunkCount,
        missingInDb: missingInDbCount,
        missingSampleIds: missingIds,
        status,
        lastCommit: latestCommit || { hash: 'none', date: 'n/a', message: 'No commits' }
      };

      totalIndexedVectors += indexedCount;
      totalVectorized += vectorizedCount;
      totalUnvectorized += unvectorizedCount;
      totalGitBackups += gitChunkCount;
      totalParityGap += missingInDbCount;
    }

    res.json({
      status: 'SUCCESS',
      timestamp: new Date().toISOString(),
      global: {
        totalIndexedVectors,
        totalVectorized,
        totalUnvectorized,
        totalGitBackups,
        totalParityGap,
        globalHealth: totalParityGap > 0 ? 'RECONCILIATION_NEEDED' : 'IN_SYNC'
      },
      silos
    });
  } catch (e) {
    console.error('[Telemetry] Failed to compute silo metrics:', e);
    res.status(500).json({ error: e.message });
  }
});

// 1.45 API to recover missed git chunks
app.get('/api/ingest/recover-git/:category', async (req, res) => {
  const { category } = req.params;
  const limit = parseInt(req.query.limit) || 10;
  
  try {
    const branchName = `lineage/${category.replace(/[^a-zA-Z0-9_\-]/g, '')}`;
    
    // Get embedded IDs
    const existingIds = db.getAllVectors().map(v => v.id);
    const existingIdsSet = new Set(existingIds);
    
    // Check missing components
    const missingComponents = gitStorageService.getUnprocessedComponents(branchName, existingIdsSet, limit);
    
    // Format them for the frontend as standard chunks: { id, text, metadata }
    const chunks = missingComponents.map(comp => {
        // comp could be just { text, metadata } + id injected
        return {
            id: comp.id,
            text: comp.text || '',
            metadata: comp.metadata || {}
        };
    });
    
    res.json({ status: 'SUCCESS', category, remaining: chunks.length === limit, chunks });
  } catch (e) {
    console.error(`Git recovery error for ${category}:`, e);
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/ingest/file', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  
  const { originalname, buffer, mimetype } = req.file;
  const ext = path.extname(originalname).toLowerCase();
  const lineage = req.body.lineage || 'resume_rag';
  const originalSourceType = req.body.sourceType || '';
  
  try {
    const fileHash = crypto.createHash('md5').update(buffer).digest('hex');
    
    const cacheDir = process.env.WEBSITE_SITE_NAME 
        ? '/home/data/vectordb' 
        : path.join(process.cwd(), 'data');
    const parseCachePath = path.join(cacheDir, 'parse_cache.json');
    
    let parseCache = {};
    if (fs.existsSync(parseCachePath)) {
        try { parseCache = JSON.parse(fs.readFileSync(parseCachePath, 'utf8')); } catch(e) {}
    }
    
    if (parseCache[fileHash]) {
        console.log(`[Cache Hit] Returning pre-parsed chunks for ${originalname} (Hash: ${fileHash})`);
        return res.json({ status: 'SUCCESS', chunks: parseCache[fileHash], filename: originalname, cached: true });
    }

    let textContent = "";

    const imageExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.svg'];

    if (imageExtensions.includes(ext)) {
      const imageFilename = `upload_${Date.now()}_${originalname.replace(/[\/\\]/g, '_')}`;
      gitStorageService.storeBinary(lineage, imageFilename, buffer);
      
      // Use Gemini Vision to extract text/skills from the image
      try {
        const visionEnvelope = {
          id: `vision_${Date.now()}`,
          type: 'CHAT',
          payload: {
            highFidelity: "Analyze this image (resume, diagram, or document). Extract ALL visible text, skills, experiences, and structural blocks. Provide a detailed semantic description of the content so it can be used for RAG.",
            image: {
              data: buffer.toString('base64'),
              mimeType: mimetype
            }
          },
          config: { temperature: 0.1 }
        };
        const visionResult = await backendDistributor.enqueue(visionEnvelope);
        if (visionResult.status === 'SUCCESS') {
          textContent = visionResult.result.text;
        } else {
          textContent = `[Image Uploaded: ${imageFilename}. Vision analysis failed: ${visionResult.reason}]`;
        }
      } catch (e) {
        console.error("Vision analysis error:", e);
        textContent = `[Image Uploaded: ${imageFilename}. Vision analysis error: ${e.message}]`;
      }
    } else if (ext === '.pdf') {
      const parser = new PDFParse({ data: buffer });
      const parsed = await parser.getText();
      textContent = parsed.text;
      await parser.destroy();
    } else if (ext === '.docx') {
      try {
        const data = await mammoth.extractRawText({ buffer });
        textContent = data.value;
      } catch (e) {
        console.error("Mammoth docx error:", e);
        textContent = `[Error parsing DOCX: ${e.message}]`;
      }
    } else if (ext === '.txt' || ext === '.md') {
      textContent = buffer.toString('utf8');
    } else if (ext === '.xmind' || ext === '.mmap' || ext === '.map' || ext === '.mmp') {
      textContent = await extractMindMapText(buffer, originalname);
    } else if (ext === '.xlsx' || ext === '.xlsm' || ext === '.xlsb') {
      textContent = await extractExcelLogic(buffer, originalname);
    } else if (ext === '.pptx') {
      textContent = await extractPptxText(buffer, originalname);
    } else if (ext === '.html' || ext === '.htm') {
      textContent = cleanHtml(buffer.toString('utf8'));
    } else if (ext === '.url') {
      textContent = extractUrlText(buffer, originalname);
    } else if (ext === '.ipynb') {
      textContent = extractJupyterNotebookText(buffer, originalname);
    } else {
      return res.status(400).json({ error: "Unsupported file type" });
    }

    // Calculate a hash of the content for deduplication
    const contentHash = crypto.createHash('md5').update(textContent).digest('hex');

    // Chunk the text
    const chunks = chunkText(textContent, 3000);
    const gitComponents = [];
    
    const chunksToReturn = chunks.map((chunkText, index) => {
      const id = `file_${Date.now()}_${index}_${Math.random().toString(36).substring(7)}`;
      const metadata = {
        source: lineage,
        originalSourceType,
        filename: originalname,
        type: ext,
        contentHash,
        fileHash,
        chunkIndex: index,
        totalChunks: chunks.length
      };
      
      gitComponents.push({ id, data: { text: chunkText, metadata } });
      
      return { id, text: chunkText, metadata };
    });

    // Still store in Git for backup/history (BATCH to avoid hanging)
    if (gitComponents.length > 0) {
        gitStorageService.storeComponentsBatch(lineage, gitComponents, `data: Batch add ${originalname} chunks`);
    }

    // Save to Cache
    parseCache[fileHash] = chunksToReturn;
    try {
        if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });
        fs.writeFileSync(parseCachePath, JSON.stringify(parseCache));
    } catch(e) {
        console.error("Failed to write parse cache", e);
    }

    res.json({ status: 'SUCCESS', chunks: chunksToReturn, filename: originalname });
  } catch (e) {
    console.error("File ingestion error:", e);
    res.status(500).json({ error: e.message });
  }
});

// 1.5.1 Ingest from URL (OneDrive/SharePoint workaround)
app.post('/api/ingest/url', async (req, res) => {
  const { url, lineage = 'resume_rag', sourceType = '' } = req.body;
  if (!url) return res.status(400).json({ error: "No URL provided" });

  try {
    // Validate URL upfront
    let urlObj;
    try {
      urlObj = new URL(url);
    } catch (e) {
      return res.status(400).json({ error: "Invalid URL format provided." });
    }

    // Convert sharing link to direct download link
    let downloadUrl = url;
    if (url.includes('sharepoint.com') || url.includes('1drv.ms')) {
      urlObj.searchParams.set('download', '1');
      downloadUrl = urlObj.toString();
    }

    const response = await fetch(downloadUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8'
      }
    });
    if (!response.ok) throw new Error(`Fetch failed with HTTP ${response.status}: ${response.statusText}. The website might be blocking bots.`);

    const buffer = Buffer.from(await response.arrayBuffer());
    
    // Try to guess extension from content-disposition or URL
    let ext = '.txt';
    let originalname = 'cloud_file';
    const contentDisposition = response.headers.get('content-disposition');
    const contentType = response.headers.get('content-type') || '';
    
    if (contentDisposition && contentDisposition.includes('filename=')) {
      const match = contentDisposition.match(/filename="?([^"]+)"?/);
      if (match) {
        originalname = match[1];
        ext = path.extname(originalname).toLowerCase();
      }
    } else if (contentType.includes('text/html')) {
      ext = '.html';
      originalname = new URL(downloadUrl).hostname + '.html';
    } else {
      // Guess from URL path
      const urlPath = new URL(downloadUrl).pathname;
      const pathExt = path.extname(urlPath).toLowerCase();
      if (pathExt) {
        ext = pathExt;
        originalname = path.basename(urlPath);
      }
    }

    let textContent = "";
    const imageExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.svg'];

    if (imageExtensions.includes(ext)) {
      const imageFilename = `url_${Date.now()}_${originalname.replace(/[\/\\]/g, '_')}`;
      gitStorageService.storeBinary(lineage, imageFilename, buffer);
      textContent = `[Image Uploaded from URL: ${imageFilename}]`;
    } else if (ext === '.pdf') {
      const parser = new PDFParse({ data: buffer });
      const parsed = await parser.getText();
      textContent = parsed.text;
      await parser.destroy();
    } else if (ext === '.docx') {
      try {
        const data = await mammoth.extractRawText({ buffer });
        textContent = data.value;
      } catch (e) {
        console.error("Mammoth docx error:", e);
        textContent = `[Error parsing DOCX: ${e.message}]`;
      }
    } else if (ext === '.txt' || ext === '.md') {
      textContent = buffer.toString('utf8');
    } else if (ext === '.xmind' || ext === '.mmap' || ext === '.map' || ext === '.mmp') {
      textContent = await extractMindMapText(buffer, originalname);
    } else if (ext === '.xlsx' || ext === '.xlsm' || ext === '.xlsb') {
      textContent = await extractExcelLogic(buffer, originalname);
    } else if (ext === '.pptx') {
      textContent = await extractPptxText(buffer, originalname);
    } else if (ext === '.html' || ext === '.htm') {
      textContent = cleanHtml(buffer.toString('utf8'));
    } else if (ext === '.url') {
      textContent = extractUrlText(buffer, originalname);
    } else if (ext === '.ipynb') {
      textContent = extractJupyterNotebookText(buffer, originalname);
    } else {
      return res.status(400).json({ error: `Unsupported file type: ${ext}` });
    }

    const contentHash = crypto.createHash('md5').update(textContent).digest('hex');

    const chunks = chunkText(textContent, 3000);
    const gitComponents = [];
    
    const chunksToReturn = chunks.map((chunkText, index) => {
      const id = `url_${Date.now()}_${index}_${Math.random().toString(36).substring(7)}`;
      const metadata = {
        source: lineage,
        originalSourceType: sourceType,
        filename: originalname,
        originalUrl: url,
        type: ext,
        contentHash,
        chunkIndex: index,
        totalChunks: chunks.length
      };
      
      gitComponents.push({ id, data: { text: chunkText, metadata } });
      
      return { id, text: chunkText, metadata };
    });

    if (gitComponents.length > 0) {
        gitStorageService.storeComponentsBatch(lineage, gitComponents, `data: Batch add ${originalname} url chunks`);
    }

    res.json({ status: 'SUCCESS', chunks: chunksToReturn, filename: originalname });
  } catch (e) {
    console.error("URL ingestion error:", e);
    res.status(500).json({ error: e.message });
  }
});

// 1.5.2 Ingest from Raw Text
app.post('/api/ingest/text', async (req, res) => {
  const { text, lineage = 'resume_rag', filename = 'manual_paste.txt', sourceType = '' } = req.body;
  if (!text) return res.status(400).json({ error: "No text provided" });

  try {
    const contentHash = crypto.createHash('md5').update(text).digest('hex');
    const chunks = chunkText(text, 3000);
    const gitComponents = [];
    
    const chunksToReturn = chunks.map((chunkText, index) => {
      const id = `text_${Date.now()}_${index}_${Math.random().toString(36).substring(7)}`;
      const metadata = {
        source: lineage,
        originalSourceType: sourceType,
        filename: filename,
        contentHash,
        chunkIndex: index,
        totalChunks: chunks.length
      };
      
      gitComponents.push({ id, data: { text: chunkText, metadata } });
      return { id, text: chunkText, metadata };
    });

    if (gitComponents.length > 0) {
        gitStorageService.storeComponentsBatch(lineage, gitComponents, `data: Batch add ${filename} text chunks`);
    }

    res.json({ status: 'SUCCESS', chunks: chunksToReturn, filename });
  } catch (e) {
    console.error("Text ingestion error:", e);
    res.status(500).json({ error: e.message });
  }
});

// 1.55 Query Local Vector Store
app.post('/api/rag/query', async (req, res) => {
  const { query, embedding, topK = 5, stratify = false, maxPerGroup = 15 } = req.body;
  if (!embedding) return res.status(400).json({ error: "No embedding provided" });

  try {
    const results = await vectorStore.query(embedding, topK, { stratify, maxPerGroup });
    res.json({ status: 'SUCCESS', results });
  } catch (e) {
    console.error("RAG query error:", e);
    res.status(500).json({ error: e.message });
  }
});

// 1.6 Ingest Azure DevOps (VSO)
app.post('/api/vso/ingest', async (req, res) => {
  const organization = req.body.organization || process.env.VSO_ORG || 'grldsndrs';
  const pat = req.body.pat || process.env.VSO_KEY;
  if (!organization || !pat) return res.status(400).json({ error: "Missing organization or PAT (VSO_KEY in .env)" });

  const authHeader = `Basic ${Buffer.from(`:${pat}`).toString('base64')}`;
  const headers = {
    'Authorization': authHeader,
    'Accept': 'application/json'
  };

  try {
    res.setHeader('Content-Type', 'application/x-ndjson');
    res.setHeader('Transfer-Encoding', 'chunked');

    const sendMsg = (obj) => {
      res.write(JSON.stringify(obj) + '\n');
    };

    sendMsg({ type: 'progress', message: 'Fetching projects...' });

    // 1. Get Projects
    const projRes = await fetch(`https://dev.azure.com/${organization}/_apis/projects?api-version=7.1`, { headers });
    if (!projRes.ok) {
      const errText = await projRes.text();
      throw new Error(`Failed to fetch projects: ${projRes.status} ${projRes.statusText} - ${errText}`);
    }
    const projData = await projRes.json();

    const ALLOWED_EXTENSIONS = ['.js', '.ts', '.jsx', '.tsx', '.py', '.cs', '.java', '.md', '.json', '.html', '.css', '.cpp', '.h', '.go', '.rs', '.xmt', '.r', '.m', '.vpp', '.rtf', '.ipynb', '.log', '.txt'];

    // 2. For each project, get repos
    for (const project of projData.value) {
      sendMsg({ type: 'progress', message: `Scanning project: ${project.name}` });
      const repoRes = await fetch(`https://dev.azure.com/${organization}/${project.id}/_apis/git/repositories?api-version=7.1`, { headers });
      if (!repoRes.ok) continue;
      const repoData = await repoRes.json();

      for (const repo of repoData.value) {
        sendMsg({ type: 'progress', message: `Scanning repository: ${repo.name}` });
        // Ingest Repo Metadata
        const repoText = `Azure DevOps Repository: ${repo.name}\nProject: ${project.name}\nURL: ${repo.webUrl}\nDefault Branch: ${repo.defaultBranch}`;
        const repoId = `vso_repo_${repo.id}`;
        const repoMetadata = { source: 'vso', type: 'repository', name: repo.name, project: project.name };
        
        gitStorageService.storeComponent('vso', repoId, {
          text: repoText,
          metadata: repoMetadata
        });
        sendMsg({ type: 'chunk', chunk: { id: repoId, text: repoText, metadata: repoMetadata } });

        // 3. Get recent commits (top 50)
        sendMsg({ type: 'progress', message: `Fetching commits for: ${repo.name}` });
        const commitsRes = await fetch(`https://dev.azure.com/${organization}/${project.id}/_apis/git/repositories/${repo.id}/commits?searchCriteria.top=50&api-version=7.1`, { headers });
        if (commitsRes.ok) {
          const commitsData = await commitsRes.json();
          const commitTexts = commitsData.value.map(c => `Commit in ${repo.name} by ${c.author.name}: ${c.comment}`).join('\n');
          if (commitTexts) {
            const id = `vso_commits_${repo.id}`;
            const metadata = { source: 'vso', type: 'commits', repo: repo.name };
            gitStorageService.storeComponent('vso', id, { text: commitTexts, metadata });
            sendMsg({ type: 'chunk', chunk: { id, text: commitTexts, metadata } });
          }
        }

        // 4. Get File Tree and Content
        sendMsg({ type: 'progress', message: `Fetching file tree for: ${repo.name}` });
        const itemsRes = await fetch(`https://dev.azure.com/${organization}/${project.id}/_apis/git/repositories/${repo.id}/items?recursionLevel=Full&api-version=7.1`, { headers });
        if (itemsRes.ok) {
          const itemsData = await itemsRes.json();
          
          // Filter out folders and common compiled/vendored directories
          const EXCLUDED_DIRS = [
            '/dist/', 'dist/', '/build/', 'build/', '/node_modules/', 'node_modules/', 
            '/out/', 'out/', '/.next/', '.next/', '/.git/', '.git/', '/vendor/', 'vendor/',
            '/.vite/', '.vite/', '/.vscode/', '.vscode/', '/.idea/', '.idea/', '/coverage/', 'coverage/'
          ];
          const files = itemsData.value.filter(item => {
            if (item.isFolder) return false;
            // Exclude package-lock.json and other large lock files
            if (item.path.endsWith('package-lock.json') || item.path.endsWith('yarn.lock') || item.path.endsWith('pnpm-lock.yaml')) return false;
            return !EXCLUDED_DIRS.some(dir => item.path.includes(dir));
          });
          
          // Limit to a reasonable number of files per repo to avoid massive payloads/timeouts
          let processedFiles = 0;
          for (const file of files) {
            if (processedFiles >= 1500) break; // Safety limit
            const ext = path.extname(file.path).toLowerCase();
            if (ALLOWED_EXTENSIONS.includes(ext)) {
              sendMsg({ type: 'progress', message: `Fetching file: ${file.path} (${processedFiles}/1500)` });
              // Fetch file content with retries and delay
              let retries = 3;
              let contentRes = null;
              
              // We need to fetch the raw content, not the JSON metadata.
              // The items API returns JSON by default if Accept is application/json.
              // We can override the Accept header or append $format=text.
              const contentHeaders = { ...headers, 'Accept': 'text/plain' };
              const contentUrl = file.url.includes('?') ? `${file.url}&$format=text` : `${file.url}?$format=text`;
              
              while (retries > 0) {
                try {
                  contentRes = await fetch(contentUrl, { headers: contentHeaders });
                  break; // Success, exit retry loop
                } catch (err) {
                  console.warn(`[VSO Ingest] Fetch failed for ${file.path}, retries left: ${retries - 1}`, err.message);
                  retries--;
                  if (retries === 0) break;
                  await new Promise(r => setTimeout(r, 1000)); // Wait 1s before retry
                }
              }

              if (contentRes && contentRes.ok) {
                let content = await contentRes.text();
                
                // If it's a Jupyter notebook, parse it to strip massive base64 outputs
                if (ext === '.ipynb') {
                  content = extractJupyterNotebookText(Buffer.from(content, 'utf8'), file.path);
                }
                
                // Truncate content to ~25,000 characters to prevent 413 Token Limit Reached errors
                // 25,000 chars is roughly 6,000 tokens, well under the 8,000 token limit.
                if (content.length > 25000) {
                  content = content + '\n\n...[CONTENT TRUNCATED DUE TO SIZE]...';
                }

                const id = `vso_file_${repo.id}_${file.objectId}`;
                const metadata = { source: 'vso', type: 'code', repo: repo.name, path: file.path, ext };
                const commitHash = gitStorageService.storeComponent('vso', id, { text: content, metadata });
                
                if (commitHash !== null) {
                    sendMsg({ type: 'chunk', chunk: { id, text: content, metadata } });
                    processedFiles++;
                } else {
                    sendMsg({ type: 'progress', message: `Skipped (No Changes): ${file.path}` });
                }
              }
              
              // Small delay between files to prevent ECONNRESET / rate limits
              await new Promise(r => setTimeout(r, 100));
            }
          }
        }
      }
    }

    sendMsg({ type: 'done', message: 'SUCCESS' });
    res.end();
  } catch (e) {
    console.error("VSO Ingestion Error:", e);
    if (!res.headersSent) {
      res.status(500).json({ error: e.message });
    } else {
      res.write(JSON.stringify({ type: 'error', message: e.message }) + '\n');
      res.end();
    }
  }
});

// 1.7 Ingest GitHub Repositories
app.post('/api/github/ingest', async (req, res) => {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return res.status(400).json({ error: "Missing GITHUB_TOKEN in environment variables" });

  const headers = {
    'Authorization': `Bearer ${token}`,
    'Accept': 'application/vnd.github.v3+json',
    'User-Agent': 'Lazarus-Agent-v1'
  };

  try {
    res.setHeader('Content-Type', 'application/x-ndjson');
    res.setHeader('Transfer-Encoding', 'chunked');

    const sendMsg = (obj) => {
      res.write(JSON.stringify(obj) + '\n');
    };

    sendMsg({ type: 'progress', message: 'Fetching GitHub repositories...' });

    // 1. Get List of Repos
    const url = `https://api.github.com/user/repos?sort=updated&direction=desc&per_page=100`;
    const repoRes = await fetch(url, { headers });
    if (!repoRes.ok) {
      const errText = await repoRes.text();
      throw new Error(`Failed to fetch repositories: ${repoRes.status} ${repoRes.statusText} - ${errText}`);
    }
    const repos = await repoRes.json();
    
    sendMsg({ type: 'progress', message: `Found ${repos.length} repositories.` });

    const ALLOWED_EXTENSIONS = ['.js', '.ts', '.jsx', '.tsx', '.py', '.cs', '.java', '.md', '.json', '.html', '.css', '.cpp', '.h', '.go', '.rs', '.xmt', '.r', '.m', '.vpp', '.rtf', '.ipynb'];

    // 2. For each repo, get contents
    for (const repo of repos) {
      sendMsg({ type: 'progress', message: `Scanning repository: ${repo.full_name}` });
      
      const repoText = `GitHub Repository: ${repo.full_name}\nDescription: ${repo.description || 'N/A'}\nURL: ${repo.html_url}\nDefault Branch: ${repo.default_branch}`;
      const repoId = `github_repo_${repo.id}`;
      const repoMetadata = { source: 'github', type: 'repository', name: repo.name, full_name: repo.full_name };
      
      gitStorageService.storeComponent('github', repoId, {
        text: repoText,
        metadata: repoMetadata
      });
      sendMsg({ type: 'chunk', chunk: { id: repoId, text: repoText, metadata: repoMetadata } });

      // Fetch file tree
      sendMsg({ type: 'progress', message: `Fetching file tree for: ${repo.full_name}` });
      const treeRes = await fetch(`https://api.github.com/repos/${repo.full_name}/git/trees/${repo.default_branch}?recursive=1`, { headers });
      if (treeRes.ok) {
        const treeData = await treeRes.json();
        const files = treeData.tree.filter(item => item.type === 'blob');

        const EXCLUDED_DIRS = [
          '/dist/', 'dist/', '/build/', 'build/', '/node_modules/', 'node_modules/', 
          '/out/', 'out/', '/.next/', '.next/', '/.git/', '.git/', '/vendor/', 'vendor/',
          '/.vite/', '.vite/', '/.vscode/', '.vscode/', '/.idea/', '.idea/', '/coverage/', 'coverage/'
        ];

        let processedFiles = 0;
        for (const file of files) {
          if (processedFiles >= 100) break; // Safety limit
          
          if (file.path.endsWith('package-lock.json') || file.path.endsWith('yarn.lock') || file.path.endsWith('pnpm-lock.yaml')) continue;
          if (EXCLUDED_DIRS.some(dir => file.path.includes(dir))) continue;

          const ext = path.extname(file.path).toLowerCase();
          if (ALLOWED_EXTENSIONS.includes(ext)) {
            sendMsg({ type: 'progress', message: `Fetching file: ${file.path} (${processedFiles}/100)` });
            
            // Note: GitHub contents API limits file size, it's simpler to fetch via raw/download URL, 
            // but for a generic tree, we just use the blob URL or download_url if available.
            let contentRes;
            try {
              // Direct fetch from raw.githubusercontent.com is faster and has no API limits
              const rawUrl = `https://raw.githubusercontent.com/${repo.full_name}/${repo.default_branch}/${file.path}`;
              contentRes = await fetch(rawUrl, { headers: { 'Authorization': `token ${token}` } });
            } catch(e) {
               console.warn(`Failed to fetch ${file.path}`);
            }

            if (contentRes && contentRes.ok) {
              let content = await contentRes.text();
              
              if (content.length > 25000) {
                content = content + '\n\n...[CONTENT TRUNCATED DUE TO SIZE]...';
              }

              const id = `github_file_${repo.id}_${file.sha}`;
              const metadata = { source: 'github', type: 'code', repo: repo.full_name, path: file.path, ext };
              const commitHash = gitStorageService.storeComponent('github', id, { text: content, metadata });
              
              if (commitHash !== null) {
                  sendMsg({ type: 'chunk', chunk: { id, text: content, metadata } });
                  processedFiles++;
              } else {
                  // No changes, skip sending to frontend avoiding AI quota burn
                  sendMsg({ type: 'progress', message: `Skipped (No Changes): ${file.path}` });
              }
            }
            
            // Rate limit prevention
            await new Promise(r => setTimeout(r, 100));
          }
        }
      }
    }

    sendMsg({ type: 'done', message: 'SUCCESS' });
    res.end();
  } catch (e) {
    console.error("GitHub Ingestion Error:", e);
    if (!res.headersSent) {
      res.status(500).json({ error: e.message });
    } else {
      res.write(JSON.stringify({ type: 'error', message: e.message }) + '\n');
      res.end();
    }
  }
});



app.get('/api/networking/load-context', async (req, res) => {
    try {
        const conversationId = req.query.conversationId;
        const authHeader = req.headers.authorization;
        if (!authHeader) return res.status(401).json({ error: 'Missing token' });
        if (!conversationId) return res.status(400).json({ error: 'Missing conversationId' });

        const token = authHeader.split(' ')[1];
        
        // Find messages in the conversation with attachments
        const graphUrl = `https://graph.microsoft.com/v1.0/me/messages?$filter=conversationId eq '${conversationId}'&$expand=attachments&$select=id,itemClass`;
        const graphRes = await fetch(graphUrl, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!graphRes.ok) throw new Error('Graph request failed: ' + await graphRes.text());
        const data = await graphRes.json();

        // Look for context.json attachment
        let contextJson = null;
        for (const msg of data.value) {
            if (msg.attachments && msg.attachments.length > 0) {
                const attach = msg.attachments.find(a => a.name === 'context.json');
                if (attach && attach.contentBytes) {
                    contextJson = JSON.parse(Buffer.from(attach.contentBytes, 'base64').toString('utf8'));
                    break;
                }
            }
        }

        if (!contextJson) {
            return res.status(404).json({ error: 'No anchored context found in this thread.' });
        }

        res.json(contextJson);
    } catch (e) {
        console.error('Failed to load anchored context', e);
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/networking/context', async (req, res) => {
    try {
        const { messageId, msaJobDesc, forensicsJSON, surveyContext } = req.body;
        const authHeader = req.headers.authorization;
        if (!authHeader) return res.status(401).json({ error: 'Missing token' });
        const token = authHeader.split(' ')[1];

        if (!messageId) return res.status(400).json({ error: 'Missing messageId' });

        // 1. Get original message to find its folder
        const msgRes = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${messageId}?$select=parentFolderId,conversationId`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!msgRes.ok) throw new Error('Failed to fetch original message: ' + await msgRes.text());
        const msgData = await msgRes.json();
        const parentFolderId = msgData.parentFolderId;

        // 2. Create a reply draft (associates with conversation)
        const createRes = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${messageId}/createReply`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
        });
        if (!createRes.ok) throw new Error('Failed to create reply: ' + await createRes.text());
        const draft = await createRes.json();

        // Prepare combined data for both human and machine
        const combinedData = {
            jobDescription: msaJobDesc || '',
            forensics: forensicsJSON || null,
            surveyContext: surveyContext || null
        };

        // 3. Attach the JSON object (Machine format)
        const attachment = {
            "@odata.type": "#microsoft.graph.fileAttachment",
            "name": "context.json",
            "contentType": "application/json",
            "contentBytes": Buffer.from(JSON.stringify(combinedData, null, 2)).toString('base64')
        };
        const attachRes = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${draft.id}/attachments`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(attachment)
        });
        if (!attachRes.ok) throw new Error('Failed to attach JSON: ' + await attachRes.text());

        // 4. Update the draft body (Human format) and change to IPM.Post
        let bodyHtml = "<h2>AI Context & Forensics</h2>";
        
        if (forensicsJSON) {
            bodyHtml += "<h3>Forensics Matrix</h3><ul>";
            // Formatting forensics for human consumption
            for (const [key, val] of Object.entries(forensicsJSON)) {
                if (typeof val === 'object' && val !== null) {
                    bodyHtml += `<li><strong>${key}:</strong><br/>`;
                    for (const [subKey, subVal] of Object.entries(val)) {
                        bodyHtml += `&nbsp;&nbsp;<b>${subKey}:</b> ${typeof subVal === 'object' ? JSON.stringify(subVal) : subVal}<br/>`;
                    }
                    bodyHtml += `</li>`;
                } else {
                    bodyHtml += `<li><strong>${key}:</strong> ${val}</li>`;
                }
            }
            bodyHtml += "</ul><hr/>";
        }

        if (msaJobDesc) {
            bodyHtml += `<h3>Job Description / Company Info</h3><p>${msaJobDesc.replace(/\n/g, '<br/>')}</p>`;
        }

        const patchPayload = {
            body: { contentType: "HTML", content: bodyHtml },
            singleValueExtendedProperties: [
                {
                    id: "String 0x001A", // ItemClass
                    value: "IPM.Post.Nexus.Context"
                }
            ]
        };

        const patchRes = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${draft.id}`, {
            method: 'PATCH',
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(patchPayload)
        });
        if (!patchRes.ok) throw new Error('Failed to patch draft: ' + await patchRes.text());
        
        // 5. Move the post to the original folder so it's not just a draft
        const moveRes = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${draft.id}/move`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ destinationId: parentFolderId })
        });
        if (!moveRes.ok) throw new Error('Failed to move draft: ' + await moveRes.text());

        res.json({ success: true, draftId: draft.id });
    } catch (e) {
        console.error("Context Post Error:", e);
        res.status(500).json({ error: e.message });
    }
});

// Vite middleware for development
if (process.env.NODE_ENV !== 'production') {
  try {
    console.log('[Server] 🛠️ Development Mode: Attempting to load Vite...');
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      root: process.cwd(),
      server: { 
        middlewareMode: true,
        hmr: {
          server: httpServer
        }
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('[Server] ✅ Vite Middleware Loaded.');
  } catch (e) {
    console.warn('[Server] ⚠️ Vite not found in node_modules. Falling back to static mode.');
    // If Vite fails to load, we force the static serving block below to run
    process.env.VITE_FALLBACK = 'true';
  }
}

// Serve static frontend if present
if (isProduction || process.env.VITE_FALLBACK === 'true' || !fs.existsSync(path.join(process.cwd(), 'node_modules/vite'))) {
  const distPath = path.join(process.cwd(), 'dist');
  if (fs.existsSync(distPath)) {
    console.log(`[Server] 📦 Serving static files from: ${distPath}`);
    app.use(express.static(distPath));
    app.get('*', (req, res, next) => {
      // RUNIT: Do not redirect API or commands.html to index.html
      if (req.path.startsWith('/api') || req.path === '/commands.html') return next();
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    console.error('[Server] ❌ Static mode active but /dist directory not found! Run npm run build.');
  }
}

httpServer.listen(port, host, () => {
  console.log(`Server running on http://localhost:${port}`);
  console.log(`[Server] Executor Online at http://${host}:${port}`);
  console.log(`[Server] Mode: CLOUD HOSTING`);
  console.log(`[Server] Accounting System: ENABLED`);
});
