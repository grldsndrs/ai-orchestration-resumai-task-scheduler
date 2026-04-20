
import express from 'express';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';

let CopilotClient;
try {
    const sdk = await import('@github/copilot-sdk');
    CopilotClient = sdk.CopilotClient;
} catch (e) {
    console.warn("[Server] @github/copilot-sdk not found. Copilot functionality will be disabled.");
}
import path from 'path';
import fs from 'node:fs';
import { exec } from 'child_process';
import util from 'util';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import os from 'os';
import * as Dispatcher from './dispatcher.js';

const execAsync = util.promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

if (!process.env.NODE_OPTIONS?.includes('max-old-space-size')) {
    process.env.NODE_OPTIONS = `${process.env.NODE_OPTIONS || ''} --max-old-space-size=8192`;
    console.log(`[Server] Injected NODE_OPTIONS: ${process.env.NODE_OPTIONS}`);
}

const homeDir = os.homedir();
const defaultExternalPath = path.join(homeDir, '.msa-control-plane', '.env');

try {
    if (fs.existsSync(defaultExternalPath)) {
        console.log(`[Server] Loading external config from: ${defaultExternalPath}`);
        dotenv.config({ path: defaultExternalPath });
    }
} catch (e) {
    console.warn("[Server] Failed to load default external env:", e.message);
}

// --- COPILOT BINARY RESOLUTION ---
async function resolveCopilotCli() {
    try {
        const { stdout } = await execAsync('npm config get prefix');
        const prefix = stdout.trim();
        const isWin = process.platform === 'win32';
        const binDir = isWin ? prefix : path.join(prefix, 'bin');
        
        // Prepend to PATH to ensure global npm binary is used over VS Code's internal one
        process.env.PATH = `${binDir}${path.delimiter}${process.env.PATH}`;
        console.log(`[Server] Copilot CLI Path resolved to: ${binDir}`);
    } catch (e) {
        console.warn(`[Server] Failed to resolve npm prefix: ${e.message}`);
    }
}
resolveCopilotCli();

console.log(`[Server] 🔐 API_KEY Present: ${!!process.env.API_KEY ? 'Yes (Loaded)' : 'NO (Gemini Disabled)'}`);
console.log(`[Server] 🔐 GITHUB_TOKEN Present: ${!!process.env.GITHUB_TOKEN ? 'Yes (Loaded)' : 'NO (Copilot Disabled)'}`);
console.log(`[Server] 🚀 STARTUP: v13.7.6-PATCH-1 (Fixing Copilot Routing & Quota)`);

const app = express();

// Determine environment
const isProduction = process.env.NODE_ENV === 'production' || !!process.env.WEBSITE_SITE_NAME;

// Cloud providers inject PORT; local dev strictly uses 3000
const port = isProduction ? (process.env.PORT || 8080) : 3000;

// Cloud providers require 0.0.0.0 for load balancers; local dev strictly uses 127.0.0.1
const host = isProduction ? '0.0.0.0' : '127.0.0.1';

app.use(cors({
    origin: [
        'http://127.0.0.1:3000', 
        'https://127.0.0.1:3000',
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

app.use(express.json({ limit: '10mb' }));

app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'online', 
        mode: 'INTEGRATED_RUNTIME',
        registers: Dispatcher.getSnapshot() 
    });
});

function resolvePayload(payload, route) {
    if (typeof payload === 'string') return payload;
    if (route === 'B' || route === 'D') {
        return payload.lowLatency || payload.highFidelity || "";
    } else {
        return payload.highFidelity || payload.lowLatency || "";
    }
}

const agentTools = {
    scan_github: async ({ count = 10 }) => {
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
    }
};

app.post('/api/process', async (req, res) => {
    const envelope = req.body;
    
    // Check for Thinking config to enforce quota
    const isThinking = envelope.config?.thinkingConfig?.thinkingBudget > 0;
    envelope.isThinking = isThinking;

    console.log(`[Server] Incoming Process Request: ID=${envelope.id}, Type=${envelope.type}, Thinking=${isThinking}`);

    const decision = Dispatcher.dispatch(envelope);
    
    if (decision.action === 'WAIT') {
         console.log(`[Server] Dispatcher requested WAIT for ID=${envelope.id}. Reason: ${decision.reason}`);
         return res.json({ status: 'WAIT', reason: decision.reason });
    }

    if (decision.action === 'FAIL') {
        return res.json({ status: 'FAIL', reason: decision.reason });
    }

    if (decision.action === 'ROUTE') {
        const route = decision.route;
        const finalPrompt = resolvePayload(envelope.payload, route);
        
        console.log(`[Server] Executing on Route ${route}.`);

        try {
            if (route === 'D') {
                Dispatcher.reportOutcome(route, true); // Local success
                return res.json({ status: 'SUCCESS', result: { instruction: 'DELEGATE_TO_CLIENT' }});
            }

            let output = null;

            if (route === 'C') {
                let rawRepoData = [];
                let rawAnswerData = [];
                try {
                    console.log(`[Server] Activating Copilot Agent: implementation-planner`);
                    if (!process.env.GITHUB_TOKEN) {
                            throw new Error('Configuration Error: GITHUB_TOKEN missing on server.');
                    }

                    let repoContext = "No repositories found or GITHUB_TOKEN missing.";
                    let stackExchangeContext = "No StackExchange context found.";
                    try {
                        repoContext = await agentTools.scan_github({ count: 10 });
                        const parsedContext = JSON.parse(repoContext);
                        if (parsedContext.candidates) {
                            rawRepoData = parsedContext.candidates.map(c => c.full_name);
                        }
                    } catch (err) {
                        console.warn(`[Server] GitHub scan warning: ${err.message}`);
                    }

                    try {
                        if (process.env.STACKEXCHANGE_USER_ID) {
                            stackExchangeContext = await agentTools.scan_stackexchange({ userId: process.env.STACKEXCHANGE_USER_ID });
                            const parsedSeContext = JSON.parse(stackExchangeContext);
                            if (parsedSeContext.top_answers) {
                                rawAnswerData = parsedSeContext.top_answers.map(a => a.link);
                            }
                        }
                    } catch (err) {
                        console.warn(`[Server] StackExchange scan warning: ${err.message}`);
                    }

                    const client = new CopilotClient({
                        token: process.env.GITHUB_TOKEN
                    });
                    const session = await client.createSession({
                        customAgents: [{
                            name: "implementation-planner",
                            displayName: "Implementation Planner",
                            description: "Creates detailed implementation plans",
                            prompt: `You are a technical planning specialist.
                            CURRENT REPOSITORY CONTEXT:
                            ${repoContext}
                            CURRENT STACKEXCHANGE CONTEXT:
                            ${stackExchangeContext}
                            Your responsibilities:
                            - Review the 'CURRENT REPOSITORY CONTEXT' and 'CURRENT STACKEXCHANGE CONTEXT' to find the best matching project or answer.
                            - Create detailed technical specifications.
                            - Output strictly in JSON format matching the ResurrectionResult schema.
                            `
                        }]
                    });

                    let fullText = "";
                    await new Promise((resolve, reject) => {
                        let timeout;
                        let isResolved = false;
                        
                        const finish = () => {
                            if (isResolved) return;
                            isResolved = true;
                            if (timeout) clearTimeout(timeout);
                            resolve();
                        };

                        const resetTimeout = () => {
                            if (isResolved) return;
                            if (timeout) clearTimeout(timeout);
                            timeout = setTimeout(() => {
                                console.log("[Server] Copilot stream timeout reached. Resolving early.");
                                finish();
                            }, 15000);
                        };

                        if (typeof session.on === 'function') {
                            session.on((event) => {
                                if (event.type === "assistant.message_delta") {
                                    if (event.data && event.data.deltaContent) {
                                        fullText += event.data.deltaContent;
                                        resetTimeout();
                                    }
                                }
                                if (event.type === "assistant.message_done" || event.type === "session.idle") {
                                    finish();
                                }
                                if (event.type === "error") {
                                    console.error("[Server] Copilot session error event:", event);
                                    if (!fullText) {
                                        if (!isResolved) {
                                            isResolved = true;
                                            if (timeout) clearTimeout(timeout);
                                            reject(new Error(event.data?.message || "Session error"));
                                        }
                                    } else {
                                        finish();
                                    }
                                }
                            });
                        }

                        const sendArgs = { 
                            prompt: finalPrompt,
                            agent: "implementation-planner"
                        };

                        if (typeof session.send === 'function') {
                            session.send(sendArgs).then(() => resetTimeout()).catch(err => {
                                if (!isResolved) {
                                    isResolved = true;
                                    if (timeout) clearTimeout(timeout);
                                    reject(err);
                                }
                            });
                        } else {
                            console.warn("[Server] session.send() not found, falling back to sendAndWait()");
                            session.sendAndWait(sendArgs).then(response => {
                                if (!fullText && response.data && response.data.content) {
                                    fullText = response.data.content;
                                }
                                finish();
                            }).catch(err => {
                                if (!isResolved) {
                                    isResolved = true;
                                    if (timeout) clearTimeout(timeout);
                                    reject(err);
                                }
                            });
                        }
                        
                        resetTimeout();
                    });
                    
                    output = { 
                        text: fullText,
                        meta: { scannedRepos: rawRepoData, scannedAnswers: rawAnswerData }
                    };
                    await client.stop();
                    
                    Dispatcher.reportOutcome(route, true);
                    
                } catch (e) {
                    console.error(`[Server] Copilot Agent Error:`, e);
                    // Partial success is still a "Success" for rate limiting purposes if we returned data
                    if (rawRepoData.length > 0 || rawAnswerData.length > 0) {
                            console.log("[Server] Returning Partial Success (Repos found, Agent failed)");
                            Dispatcher.reportOutcome(route, true);
                            return res.json({ 
                                status: 'SUCCESS',
                                result: { 
                                    text: JSON.stringify({
                                        projectId: "ERROR_PARTIAL_RECOVERY",
                                        modernReadme: `### Agent Error\n\nThe Copilot Agent failed to generate a plan.\n\n**Error Details:** ${e.message}`,
                                        resumeBullets: [],
                                        techStack: [],
                                        modernizationStrategy: "Manual Review Required",
                                        verificationPlan: ["Check Copilot Subscription", "Verify GITHUB_TOKEN permissions"],
                                        executionLog: ["Repo Scan: SUCCESS", "Agent Inference: FAILED"],
                                        availableRepositories: rawRepoData,
                                        availableAnswers: rawAnswerData
                                    }),
                                    meta: { scannedRepos: rawRepoData, scannedAnswers: rawAnswerData }
                                }
                            });
                    }
                    Dispatcher.reportOutcome(route, false);
                    throw e;
                }
            } else {
                // --- ROUTE A/B: GOOGLE GEMINI ---
                const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
                let modelName = route === 'A' ? 'gemini-3-pro-preview' : 'gemini-3-flash-preview';
                
                console.log(`[Server] ACTIVATING MODEL: ${modelName.toUpperCase()}`);
                
                output = await ai.models.generateContent({
                    model: modelName,
                    contents: [{ parts: [{ text: finalPrompt }] }],
                    config: envelope.config
                });

                if (output && output.usageMetadata) {
                    Dispatcher.recordTokenUsage(route, output.usageMetadata);
                } else if (output.response && output.response.usageMetadata) {
                    Dispatcher.recordTokenUsage(route, output.response.usageMetadata);
                }
                
                Dispatcher.reportOutcome(route, true);
            }

            return res.json({ status: 'SUCCESS', result: output });

        } catch (e) {
            console.error(`[Executor] Route ${route} Execution Error:`, e.message);
            const status = e.status || 500;
            
            if (status === 429 || status === 503) {
                // Adaptive Logic: This will trigger the reset to Min RPM
                Dispatcher.reportOutcome(route, false); 
                return res.json({ status: 'WAIT', reason: 'UPSTREAM_SATURATION' });
            }

            return res.json({ status: 'FAIL', reason: e.message });
        }
    }

    return res.json({ status: 'FAIL', reason: "Dispatch logic fell through." });
});

const { htmlToText } = require('html-to-text');
const he = require('he');

// --- LOCAL VECTOR STORE (Phase 1) ---
class LocalVectorStore {
  constructor() {
    this.vectors = [];
  }

  // Upsert a chunk into the store
  upsert(id, text, metadata, embedding) {
    const existingIndex = this.vectors.findIndex(v => v.id === id);
    if (existingIndex >= 0) {
      this.vectors[existingIndex] = { id, text, metadata, embedding };
    } else {
      this.vectors.push({ id, text, metadata, embedding });
    }
  }

  // Cosine similarity math
  cosineSimilarity(vecA, vecB) {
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

  // Query the store
  query(queryEmbedding, topK = 5) {
    const scored = this.vectors.map(v => ({
      ...v,
      score: this.cosineSimilarity(queryEmbedding, v.embedding)
    }));
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, topK);
  }
}

const vectorStore = new LocalVectorStore();

// Helper to generate embeddings via Google GenAI
async function generateEmbedding(text, taskType = 'RETRIEVAL_DOCUMENT') {
  const { GoogleGenAI } = await import('@google/genai');
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || process.env.API_KEY });
  
  let formattedText = text;
  if (taskType === 'RETRIEVAL_QUERY') {
      formattedText = `task: search result | query: ${text}`;
  } else if (taskType === 'RETRIEVAL_DOCUMENT') {
      formattedText = `title: none | text: ${text}`;
  }

  const result = await ai.models.embedContent({
      model: 'gemini-embedding-2-preview',
      contents: formattedText,
      config: { outputDimensionality: 768 }
  });
  return result.embeddings[0].values;
}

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
function chunkText(text, maxChars = 1500) {
  const paragraphs = text.split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
  const chunks = [];
  let buffer = '';
  for (const p of paragraphs) {
    if ((buffer + '\n\n' + p).length > maxChars) {
      if (buffer) {
        chunks.push(buffer.trim());
        buffer = p;
      } else {
        chunks.push(p.substring(0, maxChars)); // Hard split if single paragraph is massive
        buffer = '';
      }
    } else {
      buffer = buffer ? (buffer + '\n\n' + p) : p;
    }
  }
  if (buffer) chunks.push(buffer.trim());
  return chunks;
}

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

  stackExchangeIngestionStatus = { status: 'PROCESSING', indexedChunks: 0, error: null };
  res.json({ status: 'PROCESSING', message: 'Ingestion started in the background.' });

  // Process in background
  (async () => {
    try {
      // 1. Fetch associated accounts to map Network Account ID to site-specific User IDs
      const associatedUrl = `https://api.stackexchange.com/2.3/users/${userId}/associated?pagesize=100${keyParam}`;
      const associatedResp = await fetch(associatedUrl);
      if (!associatedResp.ok) {
        throw new Error(`Failed to fetch associated accounts: ${associatedResp.statusText}`);
      }
      const associatedData = await associatedResp.json();
      
      if (!associatedData.items || associatedData.items.length === 0) {
        stackExchangeIngestionStatus = { status: 'SUCCESS', indexedChunks: 0, error: null };
        return;
      }

      let totalIndexed = 0;

      for (const account of associatedData.items) {
        // Extract site identifier from site_url (e.g., "https://stackoverflow.com" -> "stackoverflow")
        const urlObj = new URL(account.site_url);
        const site = urlObj.hostname.replace('.stackexchange.com', '').replace('.com', '');
        const siteUserId = account.user_id;

        console.log(`[Server] Ingesting StackExchange data from site: ${site} (User ID: ${siteUserId})`);
        
        // Fetch answers
        let answersUrl = `https://api.stackexchange.com/2.3/users/${siteUserId}/answers?order=desc&sort=votes&site=${site}&filter=withbody${keyParam}${tokenParam}`;
        let answersResp = await fetch(answersUrl);
        
        // Fallback if token is invalid (e.g., 400 Bad Request due to mismatched key/token)
        if (!answersResp.ok && answersResp.status === 400 && tokenParam) {
          console.warn(`[Server] Token rejected for ${site}. Falling back to unauthenticated request and clearing token for subsequent requests.`);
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

        const processItems = async (items, type) => {
          if (!items) return;
          for (const item of items) {
            const bodyText = cleanHtml(item.body);
            const chunks = chunkText(bodyText);
            
            for (let i = 0; i < chunks.length; i++) {
              const chunk = chunks[i];
              try {
                const embedding = await generateEmbedding(chunk);
                const id = `${site}_${type}_${item[`${type}_id`]}_${i}`;
                vectorStore.upsert(id, chunk, {
                  site,
                  type,
                  originalId: item[`${type}_id`],
                  tags: item.tags || [],
                  score: item.score,
                  link: item.link
                }, embedding);
                totalIndexed++;
                stackExchangeIngestionStatus.indexedChunks = totalIndexed;
              } catch (err) {
                console.warn(`[Server] Failed to embed chunk: ${err.message}`);
              }
            }
          }
        };

        await processItems(answersData.items, 'answer');
        await processItems(questionsData.items, 'question');
        await processItems(commentsData.items, 'comment');
      }

      stackExchangeIngestionStatus = { status: 'SUCCESS', indexedChunks: totalIndexed, error: null };
    } catch (e) {
      console.error("Background Ingestion Error:", e);
      stackExchangeIngestionStatus = { status: 'ERROR', indexedChunks: stackExchangeIngestionStatus.indexedChunks, error: e.message };
    }
  })();
});

// 2. Atomic Decomposition & Stage Determination
app.post('/api/stackexchange/decompose', async (req, res) => {
  const { questionBody, skillTag, isOnResume } = req.body;
  if (!process.env.GITHUB_TOKEN) return res.status(500).json({ error: "MISSING_GITHUB_TOKEN" });

  try {
    // 1. Determine Stage via RAG
    const skillEmbedding = await generateEmbedding(skillTag, 'RETRIEVAL_QUERY');
    const evidenceHits = vectorStore.query(skillEmbedding, 3);
    const hasEvidence = evidenceHits.length > 0 && evidenceHits[0].score > 0.75; // Threshold for relevance
    
    let stage = 5;
    if (isOnResume && hasEvidence) stage = 1;
    else if (isOnResume && !hasEvidence) stage = 2;
    else if (!isOnResume && hasEvidence) stage = 3;
    else if (!isOnResume && !hasEvidence) stage = 4;

    // 2. Build Prompt based on Stage
    let systemInstruction = `You are an expert technical instructor and career coach.`;
    let stageInstructions = "";

    if (stage === 1) {
      stageInstructions = `STAGE 1 (Reinforce): The user already has this skill on their resume AND has proven evidence. 
      Do NOT review the same material. Instead, locate or invent a scenario where this same underlying skill appears in a completely NEW context (different domain, genre, or application). The goal is skill transfer and contextual flexibility.`;
    } else if (stage === 2) {
      stageInstructions = `STAGE 2 (Generate Artifact): The user claims this skill but lacks evidence. 
      Surface a real, highly relevant, and challenging problem that meaningfully exercises this skill. The goal is for the user to solve it so they can contribute a real answer as verifiable evidence.`;
    } else if (stage === 3) {
      stageInstructions = `STAGE 3 (Surface Hidden Competence): The user has proven evidence but it's not on their resume. 
      Enter "rapid-fire" mode. Identify a sequence of 2-3 quick, meaningful questions the user can answer to add incremental value to existing discussions, building cumulative credibility. Also, ask them to summarize the business value of their past work.`;
    } else if (stage === 4) {
      stageInstructions = `STAGE 4 (Build Foundation): The user does not claim this skill and has no evidence. 
      Identify a progression of real questions that incrementally build prerequisite skills. These smaller competencies should converge into a new, coherent skill class.`;
    } else {
      stageInstructions = `STAGE 5 (Expand Domain): This skill is outside the user's current domain. 
      Locate genuinely basic questions within this new domain and actively guide the user through constructing a real, relevant, and nuanced answer. Emphasize meaningful participation from the start.`;
    }

    let evidenceContext = hasEvidence ? `\n\nUSER'S PAST EVIDENCE:\n${evidenceHits.map(h => `[Source: ${h.metadata.source || h.metadata.site || 'unknown'}]\n${h.metadata.rawText || h.text}`).join('\n\n')}` : "";

    const prompt = `
${stageInstructions}

Given the following technical topic related to the skill "${skillTag}", break it down into 2 to 6 minimal, atomic micro-tasks required for a correct solution, tailored to the Stage instructions above.
Output strictly as a JSON array of strings.${evidenceContext}

TOPIC/QUESTION:
${questionBody}`;

    const response = await fetch('https://models.inference.ai.azure.com/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.GITHUB_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: systemInstruction },
          { role: 'user', content: prompt }
        ],
        response_format: { type: 'json_object' } // Enforce JSON
      })
    });

    const data = await response.json();
    // gpt-4o json_object mode requires the output to be an object, so we wrap the array
    const parsed = JSON.parse(data.choices[0].message.content);
    const tasks = parsed.tasks || Object.values(parsed)[0]; // Fallback extraction

    res.json({ status: 'SUCCESS', stage, tasks });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 3. Reverse Prompt Generator
app.post('/api/stackexchange/reverse-prompt', async (req, res) => {
  const { microTask, skillTag, stage } = req.body;
  if (!process.env.GITHUB_TOKEN) return res.status(500).json({ error: "MISSING_GITHUB_TOKEN" });

  try {
    const prompt = `You are an expert technical interviewer.
Generate a short, targeted prompt asking the user to explain or solve the following micro-task in their own words.
Keep in mind the user is at STAGE ${stage} for this skill.
Also provide a brief grading rubric.
Output strictly as JSON: { "prompt": "...", "rubric": ["...", "..."] }

MICRO-TASK: ${microTask}
SKILL: ${skillTag}`;

    const response = await fetch('https://models.inference.ai.azure.com/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.GITHUB_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' }
      })
    });

    const data = await response.json();
    const result = JSON.parse(data.choices[0].message.content);
    res.json({ status: 'SUCCESS', result });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 4. Critique/Edit Pipeline
app.post('/api/stackexchange/critique', async (req, res) => {
  const { userAnswer, microTask, rubric } = req.body;
  if (!process.env.GITHUB_TOKEN) return res.status(500).json({ error: "MISSING_GITHUB_TOKEN" });

  try {
    const prompt = `You are an expert technical editor.
Evaluate the user's answer to the micro-task based on the rubric.
Return an edited draft that improves clarity, correctness, and concision while preserving the user's voice.
Provide a one-line rationale for your edits.
Output strictly as JSON: { "editedDraft": "...", "rationale": "..." }

MICRO-TASK: ${microTask}
RUBRIC: ${JSON.stringify(rubric)}
USER ANSWER: ${userAnswer}`;

    const response = await fetch('https://models.inference.ai.azure.com/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.GITHUB_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' }
      })
    });

    const data = await response.json();
    const result = JSON.parse(data.choices[0].message.content);
    res.json({ status: 'SUCCESS', result });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(port, host, () => {
    console.log(`[Server] Running in ${isProduction ? 'Production' : 'Development'} mode`);
    console.log(`[Server] Bound to ${host}:${port}`);
    console.log(`[Server] Accounting System: ENABLED`);
});
