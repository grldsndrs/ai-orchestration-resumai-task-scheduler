import test from 'node:test';
import assert from 'node:assert';
import { AdoService } from './adoService.js';

test('AdoService - Initialization', (t) => {
  const service = new AdoService('https://dev.azure.com/testorg', 'testpat', 'testproject');
  assert.strictEqual(service.orgUrl, 'https://dev.azure.com/testorg');
  assert.strictEqual(service.pat, 'testpat');
  assert.strictEqual(service.project, 'testproject');
});

test('AdoService - getHeaders', (t) => {
  const service = new AdoService('https://dev.azure.com/testorg', 'testpat', 'testproject');
  const headers = service.getHeaders();
  assert.strictEqual(headers['Content-Type'], 'application/json-patch+json');
  assert.ok(headers['Authorization'].startsWith('Basic '));
});

test('AdoService - createWorkItem throws if not configured', async (t) => {
  const service = new AdoService();
  await assert.rejects(
    async () => {
      await service.createWorkItem('Epic', 'Test Epic');
    },
    {
      name: 'Error',
      message: 'ADO credentials or project not configured.'
    }
  );
});

// Since we don't want to make actual network calls in unit tests, we could mock global.fetch
test('AdoService - createWorkItem constructs correct payload', async (t) => {
  const service = new AdoService('https://dev.azure.com/testorg', 'testpat', 'testproject');
  
  let fetchCalled = false;
  let fetchUrl = '';
  let fetchOptions = {};

  // Mock global fetch
  const originalFetch = global.fetch;
  global.fetch = async (url, options) => {
    fetchCalled = true;
    fetchUrl = url;
    fetchOptions = options;
    return {
      ok: true,
      json: async () => ({ id: 123, url: 'https://dev.azure.com/testorg/testproject/_apis/wit/workItems/123' })
    };
  };

  try {
    const result = await service.createWorkItem('Epic', 'Test Epic', 'Description here');
    
    assert.strictEqual(fetchCalled, true);
    assert.strictEqual(fetchUrl, 'https://dev.azure.com/testorg/testproject/_apis/wit/workitems/$Epic?api-version=7.1');
    assert.strictEqual(fetchOptions.method, 'POST');
    
    const body = JSON.parse(fetchOptions.body);
    assert.strictEqual(body.length, 2);
    assert.strictEqual(body[0].path, '/fields/System.Title');
    assert.strictEqual(body[0].value, 'Test Epic');
    
    assert.strictEqual(result.id, 123);
  } finally {
    // Restore fetch
    global.fetch = originalFetch;
  }
});
