import nock from 'nock';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure we don't hit real APIs
nock.disableNetConnect();
nock.enableNetConnect('127.0.0.1');

// Set environment variables for the WebJob
process.env.GRAPH_ACCESS_TOKEN = 'MOCK_TOKEN';
process.env.ADO_ORG_URL = 'https://dev.azure.com/mockorg';
process.env.VSO_KEY = 'MOCK_PAT';
process.env.ADO_PROJECT = 'MockProject';
process.env.GEMINI_API_KEY = 'MOCK_GEMINI_KEY';
process.env.WEBJOBS_SHUTDOWN_FILE = path.join(__dirname, 'shutdown.txt');

// Clean up state files
const deltaStateFile = path.join(__dirname, '..', 'delta-state.json');
if (fs.existsSync(deltaStateFile)) fs.unlinkSync(deltaStateFile);
if (fs.existsSync(process.env.WEBJOBS_SHUTDOWN_FILE)) fs.unlinkSync(process.env.WEBJOBS_SHUTDOWN_FILE);

// Mock Gemini API
nock('https://generativelanguage.googleapis.com')
  .post(/v1beta\/models\/gemini-3-pro-preview:generateContent/)
  .reply(200, {
    candidates: [{ content: { parts: [{ text: 'Mocked AI Summary' }] } }]
  })
  .persist();

// Mock Graph API - Folders Initialization
nock('https://graph.microsoft.com')
  .get('/v1.0/me/mailFolders?$filter=displayName eq \'Nexus\'')
  .reply(200, { value: [{ id: 'nexus-folder-id', displayName: 'Nexus' }] })
  .persist();

nock('https://graph.microsoft.com')
  .get('/v1.0/me/mailFolders/nexus-folder-id/childFolders')
  .reply(200, {
    value: [
      { id: 'analyst-folder-id', displayName: 'Analyst' },
      { id: 'completed-folder-id', displayName: 'Completed' }
    ]
  })
  .persist();

// Mock Graph API - Delta Query (Analyst Folder)
// Rule 2: Accurate State Token Simulation
// Rule 3: Enforce Collection-Level Sync Behaviors (@removed entries)
// Rule 4: Inject Transient Errors and Throttling (429)

let deltaCallCount = 0;
nock('https://graph.microsoft.com')
  .get('/v1.0/me/mailFolders/analyst-folder-id/messages/delta')
  .reply(function(uri, requestBody) {
    deltaCallCount++;
    if (deltaCallCount === 1) {
      // First call: Simulate 429 Too Many Requests
      return [429, { error: { message: 'Too Many Requests' } }, { 'Retry-After': '1' }];
    } else if (deltaCallCount === 2) {
      // Second call: Return a page with a nextLink (skiptoken)
      return [200, {
        '@odata.nextLink': 'https://graph.microsoft.com/v1.0/me/mailFolders/analyst-folder-id/messages/delta?$skiptoken=123',
        value: [
          {
            id: 'msg-1',
            subject: 'Market Research Report',
            bodyPreview: 'Please analyze this market data.',
            categories: []
          },
          {
            id: 'msg-2',
            '@removed': { reason: 'deleted' } // Rule 3: @removed entry
          }
        ]
      }];
    }
    return [200, { value: [] }];
  })
  .persist();

nock('https://graph.microsoft.com')
  .get('/v1.0/me/mailFolders/analyst-folder-id/messages/delta?$skiptoken=123')
  .reply(200, {
    '@odata.deltaLink': 'https://graph.microsoft.com/v1.0/me/mailFolders/analyst-folder-id/messages/delta?$deltatoken=456',
    value: []
  })
  .persist();

// Mock Graph API - Write-Backs
nock('https://graph.microsoft.com')
  .patch('/v1.0/me/messages/msg-1')
  .reply(200, {})
  .persist();

nock('https://graph.microsoft.com')
  .post('/v1.0/me/messages/msg-1/createReply')
  .reply(200, {})
  .persist();

nock('https://graph.microsoft.com')
  .post('/v1.0/me/messages/msg-1/move')
  .reply(200, {})
  .persist();

// Mock ADO API - Rule 8: ADO Endpoint Isolation
let adoCalled = false;
nock('https://dev.azure.com')
  .post('/mockorg/MockProject/_apis/wit/workitems/$Task?api-version=7.1')
  .reply(200, function(uri, requestBody) {
    adoCalled = true;
    return { id: 999, url: 'https://dev.azure.com/mockorg/MockProject/_workitems/edit/999' };
  })
  .persist();

// Intercept process.exit so the test doesn't crash when WebJob shuts down
const originalExit = process.exit;
let exitCalled = false;
process.exit = (code) => {
  console.log(`[Test] Intercepted process.exit(${code})`);
  exitCalled = true;
};

// Run the WebJob entry point
console.log('[Test] Starting WebJob...');
import('../App_Data/jobs/continuous/NexusWorker/run.js').then(() => {
  // Wait for polling to process the messages
  setTimeout(() => {
    console.log('[Test] Verifying assertions...');
    
    // Assert ADO was called
    if (!adoCalled) {
      console.error('❌ ADO API was not called!');
      originalExit(1);
    } else {
      console.log('✅ ADO API was called successfully.');
    }

    // Assert Delta State was saved with deltatoken
    const savedState = JSON.parse(fs.readFileSync(deltaStateFile, 'utf8'));
    if (!savedState['analyst-folder-id'] || !savedState['analyst-folder-id'].includes('deltatoken=456')) {
      console.error('❌ Delta token was not saved correctly!', savedState);
      originalExit(1);
    } else {
      console.log('✅ Delta token was saved successfully.');
    }

    // Trigger graceful shutdown
    console.log('[Test] Triggering graceful shutdown...');
    fs.writeFileSync(process.env.WEBJOBS_SHUTDOWN_FILE, 'shutdown');
    
    setTimeout(() => {
      if (!exitCalled) {
        console.error('❌ Graceful shutdown did not call process.exit!');
        originalExit(1);
      } else {
        console.log('✅ Graceful shutdown completed successfully.');
        originalExit(0);
      }
    }, 3000);
  }, 5000); // Wait 5 seconds for the polling loop to run
}).catch(err => {
  console.error('[Test] Error running WebJob:', err);
  originalExit(1);
});
