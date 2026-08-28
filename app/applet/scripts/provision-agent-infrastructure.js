// scripts/provision-agent-infrastructure.js
// Run ONCE per environment: node scripts/provision-agent-infrastructure.js
import 'dotenv/config';
import { GraphUtility } from '../server/graphUtility.js';

async function provision(accessToken) {
  const BASE_URL = 'https://graph.microsoft.com/v1.0/me';

  // 1. Find the Nexus root folder
  const nexusRes = await fetch(
    `${BASE_URL}/mailFolders?$filter=displayName eq 'Nexus'`,
    { headers: { 'Authorization': `Bearer ${accessToken}` } }
  );
  
  const nexusData = await nexusRes.json();
  if (!nexusData.value?.length) throw new Error('Nexus folder not found. Run bootstrap first.');
  const nexusFolderId = nexusData.value[0].id;

  console.log(`✅ Nexus folder found: ${nexusFolderId}`);

  // 2. Create child folders inside Nexus
  const foldersToCreate = ['_AgentCheckpoints', '_SkillRegistry'];
  
  for (const name of foldersToCreate) {
    const res = await fetch(
      `${BASE_URL}/mailFolders/${nexusFolderId}/childFolders`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ displayName: name })
      }
    );
    const data = await res.json();
    
    if (res.ok) {
      console.log(`✅ Created folder: ${name} (ID: ${data.id})`);
    } else if (data.error?.code === 'ErrorFolderExists') {
      console.log(`ℹ️ Folder already exists: ${name}`);
    } else {
      console.error(`❌ Failed to create ${name}:`, data.error);
    }
  }

  // 3. Create a test Post item in _AgentCheckpoints to validate schema
  const checkpointFolderRes = await fetch(
    `${BASE_URL}/mailFolders/${nexusFolderId}/childFolders?$filter=displayName eq '_AgentCheckpoints'`,
    { headers: { 'Authorization': `Bearer ${accessToken}` } }
  );
  const checkpointData = await checkpointFolderRes.json();
  
  if (checkpointData.value?.length) {
    const checkpointFolderId = checkpointData.value[0].id;
    const testPost = await fetch(
      `${BASE_URL}/mailFolders/${checkpointFolderId}/messages`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          subject: 'AGENT_CHECKPOINT: Provisioning Validation',
          body: {
            contentType: 'text',
            content: JSON.stringify({
              type: 'CHECKPOINT',
              status: 'VALIDATION',
              createdAt: new Date().toISOString()
            }, null, 2)
          },
          categories: ['Nexus: Checkpoint', 'Status: VALIDATION'],
          singleValueExtendedProperties: [
            {
              id: 'String {00020329-0000-0000-C000-000000000046} Name NexusCheckpointType',
              value: 'VALIDATION'
            }
          ]
        })
      }
    );
    if (testPost.ok) console.log('✅ Test Post item created in _AgentCheckpoints');
    else console.error('❌ Failed to create test Post item:', await testPost.json());
  }

  console.log('\n🎯 Infrastructure provisioning complete.');
}

// Entry point: requires a delegated access token
const token = process.env.PROVISION_ACCESS_TOKEN;
if (!token) {
  console.error('Set PROVISION_ACCESS_TOKEN env var to a valid delegated Graph token');
  process.exit(1);
}

provision(token).catch(console.error);
