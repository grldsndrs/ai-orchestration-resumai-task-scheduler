import fs from 'fs';
import path from 'path';
import os from 'os';

// 1. Load environment variables from .env file manually to avoid dependency issues
// Priority: ENV_PATH > Home Directory Default > Local .env
let envPath = process.env.ENV_PATH;
if (!envPath) {
  const homeDir = os.homedir();
  envPath = path.join(homeDir, '.msa-control-plane', '.env');
}

// Fallback to local .env if the external one doesn't exist
if (!fs.existsSync(envPath)) {
  envPath = path.resolve(process.cwd(), '.env');
}

if (fs.existsSync(envPath)) {
  console.log(`[Setup] Loading environment from: ${envPath}`);
  const envConfig = fs.readFileSync(envPath, 'utf8');
  envConfig.split('\n').forEach(line => {
    const match = line.match(/^([^=:#]+?)[=:](.*)/);
    if (match) {
      const key = match[1].trim();
      const value = match[2].trim().replace(/['"]/g, '');
      process.env[key] = value;
    }
  });
} else {
  console.warn(`[Setup] No .env file found at ${envPath}`);
}

// ============================================================================
// 🛑 USER CHOICES: REVIEW AND UPDATE THESE VALUES BEFORE RUNNING
// ============================================================================
const CONFIG = {
  // 1. Project Description: What is this project for?
  description: "Wake Up Call - AI-driven project management and execution platform.",
  
  // 2. Process Template: "Agile" is highly recommended for Epics/Features/User Stories.
  // Other options usually include: "Scrum", "Basic", "CMMI"
  processName: "Agile",
  
  // 3. Source Control: "Git" is the modern standard. ("Tfvc" is legacy).
  sourceControlType: "Git",
  
  // 4. Visibility: "private" (requires login) or "public" (visible to anyone)
  visibility: "private"
};
// ============================================================================

const org = process.env.VSO_ORG;
const pat = process.env.VSO_KEY || process.env.ADO_PAT;
const projectName = process.env.ADO_PROJECT || "Wake_Up_Call";

if (!org || !pat || !projectName) {
  console.error("❌ Missing required environment variables: VSO_ORG, VSO_KEY, or ADO_PROJECT.");
  console.error("Make sure your .env file is populated.");
  process.exit(1);
}

const baseUrl = `https://dev.azure.com/${org}`;
const headers = {
  'Authorization': `Basic ${Buffer.from(`:${pat}`).toString('base64')}`,
  'Content-Type': 'application/json'
};

async function setupProject() {
  console.log(`🚀 Starting ADO Project Setup for: ${projectName}`);
  console.log(`📋 Configuration:`);
  console.log(`   - Description: ${CONFIG.description}`);
  console.log(`   - Process: ${CONFIG.processName}`);
  console.log(`   - Source Control: ${CONFIG.sourceControlType}`);
  console.log(`   - Visibility: ${CONFIG.visibility}\n`);
  
  // Step 1: Get Process Template ID
  console.log(`🔍 Looking up process template ID for '${CONFIG.processName}'...`);
  const processRes = await fetch(`${baseUrl}/_apis/process/processes?api-version=6.0`, { headers });
  if (!processRes.ok) {
    const errText = await processRes.text();
    throw new Error(`Failed to fetch processes: ${processRes.status} ${processRes.statusText}\n${errText}`);
  }
  const processData = await processRes.json();
  
  const processTemplate = processData.value.find(p => p.name.toLowerCase() === CONFIG.processName.toLowerCase());
  if (!processTemplate) {
    throw new Error(`Process template '${CONFIG.processName}' not found. Available options: ${processData.value.map(p => p.name).join(', ')}`);
  }
  console.log(`✅ Found template ID: ${processTemplate.id}`);

  // Step 2: Create Project
  console.log(`\n🏗️  Initiating project creation...`);
  const createPayload = {
    name: projectName,
    description: CONFIG.description,
    visibility: CONFIG.visibility,
    capabilities: {
      versioncontrol: {
        sourceControlType: CONFIG.sourceControlType
      },
      processTemplate: {
        templateTypeId: processTemplate.id
      }
    }
  };

  const createRes = await fetch(`${baseUrl}/_apis/projects?api-version=6.0`, {
    method: 'POST',
    headers,
    body: JSON.stringify(createPayload)
  });

  if (!createRes.ok) {
    const err = await createRes.json().catch(() => ({}));
    if (err.message && err.message.includes("already exists")) {
      console.log(`\n⚠️  Project '${projectName}' already exists! No action needed.`);
      return;
    }
    throw new Error(`Project creation failed: ${err.message || createRes.statusText}`);
  }

  const operation = await createRes.json();
  console.log(`⏳ Project creation queued in Azure DevOps. Waiting for completion...`);

  // Step 3: Poll Operation Status (Project creation is async in ADO)
  let status = operation.status;
  const opUrl = operation.url;
  
  while (status === 'notSet' || status === 'queued' || status === 'inProgress') {
    await new Promise(resolve => setTimeout(resolve, 2000));
    const opRes = await fetch(opUrl, { headers });
    const opData = await opRes.json();
    status = opData.status;
    process.stdout.write('.');
  }

  if (status === 'succeeded') {
    console.log(`\n🎉 Success! Project '${projectName}' has been created in ADO.`);
    console.log(`🔗 Link: ${baseUrl}/${projectName}`);
  } else {
    console.log(`\n❌ Project creation finished with status: ${status}`);
  }
}

setupProject().catch(err => {
  console.error(`\n❌ Error: ${err.message}`);
  process.exit(1);
});
