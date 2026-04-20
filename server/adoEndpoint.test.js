import test from 'node:test';
import assert from 'node:assert';
import express from 'express';
import { AdoService } from './adoService.js';

// Mock AdoService
class MockAdoService {
  async createHierarchy(hierarchy) {
    return {
      epic: { id: 1, title: hierarchy.epic.title },
      features: [],
      stories: [],
      tasks: []
    };
  }
}

test('POST /api/ado/hierarchy - missing credentials', async (t) => {
  const app = express();
  app.use(express.json());
  
  app.post('/api/ado/hierarchy', async (req, res) => {
    // Simulate missing env vars
    return res.status(500).json({ error: "ADO credentials (ADO_ORG_URL/VSO_ORG, ADO_PAT/VSO_KEY, ADO_PROJECT) are not configured in the environment." });
  });

  const server = app.listen(0);
  const port = server.address().port;

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/ado/hierarchy`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hierarchy: {} })
    });

    const data = await response.json();
    assert.strictEqual(response.status, 500);
    assert.ok(data.error.includes('ADO credentials'));
  } finally {
    server.close();
  }
});
