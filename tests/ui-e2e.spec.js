import { test, expect } from '@playwright/test';
import nock from 'nock';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

test.describe('E2E Simulation: UI to WebJob to APIs', () => {
  let webJobProcess;
  let adoCalled = false;
  let deltaStateFile;
  let activityLogFile;

  test.beforeAll(async () => {
    // We need to set up the mocks for the WebJob.
    // However, Playwright tests run in a separate process from the WebJob if we spawn it.
    // Instead of spawning a child process, we can just import the WebJob's run.js here
    // so that nock can intercept its requests.
    
    nock.disableNetConnect();
    nock.enableNetConnect('127.0.0.1');

    process.env.GRAPH_ACCESS_TOKEN = 'MOCK_TOKEN';
    process.env.ADO_ORG_URL = 'https://dev.azure.com/mockorg';
    process.env.VSO_KEY = 'MOCK_PAT';
    process.env.ADO_PROJECT = 'MockProject';
    process.env.GEMINI_API_KEY = 'MOCK_GEMINI_KEY';
    process.env.WEBJOBS_SHUTDOWN_FILE = path.join(__dirname, 'shutdown-ui.txt');
    process.env.AzureWebJobsStorage = 'UseDevelopmentStorage=true';

    deltaStateFile = path.join(__dirname, '..', 'delta-state.json');
    activityLogFile = path.join(__dirname, '..', 'activity-log.json');
    if (fs.existsSync(deltaStateFile)) fs.unlinkSync(deltaStateFile);
    if (fs.existsSync(activityLogFile)) fs.unlinkSync(activityLogFile);
    if (fs.existsSync(process.env.WEBJOBS_SHUTDOWN_FILE)) fs.unlinkSync(process.env.WEBJOBS_SHUTDOWN_FILE);

    // Mock Gemini API
    nock('https://generativelanguage.googleapis.com')
      .post(/v1beta\/models\/gemini-3-pro-preview:generateContent/)
      .reply(200, {
        candidates: [{ content: { parts: [{ text: 'Mocked AI Summary' }] } }]
      })
      .persist();

    // Mock Graph API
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

    let deltaCallCount = 0;
    nock('https://graph.microsoft.com')
      .get('/v1.0/me/mailFolders/analyst-folder-id/messages/delta')
      .reply(function(uri, requestBody) {
        deltaCallCount++;
        if (deltaCallCount === 1) {
          return [200, {
            '@odata.nextLink': 'https://graph.microsoft.com/v1.0/me/mailFolders/analyst-folder-id/messages/delta?$skiptoken=123',
            value: [
              {
                id: 'msg-1',
                subject: 'Market Research Report',
                bodyPreview: 'Please analyze this market data.',
                categories: []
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

    nock('https://graph.microsoft.com').patch('/v1.0/me/messages/msg-1').reply(200, {}).persist();
    nock('https://graph.microsoft.com').post('/v1.0/me/messages/msg-1/createReply').reply(200, {}).persist();
    nock('https://graph.microsoft.com').post('/v1.0/me/messages/msg-1/move').reply(200, {}).persist();

    // Mock ADO API
    nock('https://dev.azure.com')
      .post('/mockorg/MockProject/_apis/wit/workitems/$Task?api-version=7.1')
      .reply(200, function(uri, requestBody) {
        adoCalled = true;
        return { id: 999, url: 'https://dev.azure.com/mockorg/MockProject/_workitems/edit/999' };
      })
      .persist();

    // Start WebJob in the same process so Nock intercepts its requests
    // We use dynamic import to run it
    import('../App_Data/jobs/continuous/NexusWorker/run.js').catch(console.error);
  });

  test.afterAll(() => {
    // Trigger graceful shutdown
    fs.writeFileSync(process.env.WEBJOBS_SHUTDOWN_FILE, 'shutdown');
  });

  test('should trigger WebJob via Azurite queue when Force Sync is clicked', async ({ page }) => {
    // 1. Playwright simulates a user action in React 19.
    await page.goto('/');
    
    // Accept the First Run Experience if it appears
    // The FRE dialog intercepts clicks, so we wait for the close button and click it.
    try {
      const closeButton = page.locator('button[aria-label="Close Tour"]');
      await closeButton.waitFor({ state: 'visible', timeout: 5000 });
      await closeButton.click();
      await page.locator('div[role="dialog"][aria-labelledby="fre-title"]').waitFor({ state: 'hidden' });
    } catch (e) {
      // FRE might not have appeared or was already dismissed
      console.log('FRE dialog not found or already dismissed');
    }

    // Navigate to Nexus Module
    await page.click('text=Command Center');

    // Handle alert dialog
    page.on('dialog', async dialog => {
      expect(dialog.message()).toContain('Sync triggered successfully');
      await dialog.accept();
    });

    // Click Force Sync
    await page.click('text=Force Sync');

    // 2. React calls the Express backend.
    // 3. Express drops a payload into the Azurite local storage queue.
    // 4. The Azure WebJob picks up the queue message.
    // 5. The WebJob requests Delta changes from the Mocked Graph API.
    // 6. The WebJob parses the mock delta payload and sends an update to the Mocked Azure DevOps API.
    
    // 7. Test Assertion: Verify ADO was called
    await expect.poll(() => adoCalled, { timeout: 25000 }).toBe(true);

    // Verify Delta token was saved
    const savedState = JSON.parse(fs.readFileSync(deltaStateFile, 'utf8'));
    expect(savedState['analyst-folder-id']).toContain('deltatoken=456');

    // 8. Verify UI updates to reflect the changes made by the WebJob
    await expect(page.locator('text=ADO Sync complete: [Analyst] Market Research Report')).toBeVisible({ timeout: 25000 });
  });
});
