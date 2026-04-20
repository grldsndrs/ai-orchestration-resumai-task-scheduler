import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const REPOS_ROOT = path.join(__dirname, '..');
const CLERK_FILE = path.join(REPOS_ROOT, 'clerk-reports.json');
const OUT_FILE = path.join(REPOS_ROOT, 'clerk-summary.md');

async function run() {
    if (!fs.existsSync(CLERK_FILE)) {
        console.log("No clerk-reports.json found. Skipping ADO summaries.");
        process.exit(0);
    }

    const reportsInfo = fs.readFileSync(CLERK_FILE, 'utf8');
    const reports = JSON.parse(reportsInfo);
    if (!reports || reports.length === 0) {
        console.log("clerk-reports.json is empty. Skipping.");
        process.exit(0);
    }

    // =========================================================================
    // 1. GENERATE PIPELINE UI SUMMARY (Markdown)
    // =========================================================================
    let md = `# Nexus Clerk - System Quota Optimizations\n\n`;
    md += `*The following system tuning events occurred before this deployment:* \n\n<hr>\n\n`;

    // Take the 5 most recent reports
    const recent = reports.slice(0, 5);

    for (let r of recent) {
        const dateStr = new Date(r.timestamp).toLocaleString('en-US', { timeZoneName: 'short' });
        md += `### 📄 ${r.subject}\n`;
        md += `**Date:** ${dateStr}\n\n`;
        md += `${r.content}\n\n`;
        md += `---\n`;
    }

    fs.writeFileSync(OUT_FILE, md);
    console.log("✅ Successfully generated clerk-summary.md for ADO UI.");

    // =========================================================================
    // 2. CREATE ADO BOARD WORK ITEM (Task)
    // =========================================================================
    const uri = process.env.SYSTEM_COLLECTIONURI;
    const project = process.env.SYSTEM_TEAMPROJECT;
    let authHeader = '';

    // Pipeline provides AccessToken, local testing provides VSO_KEY
    if (process.env.SYSTEM_ACCESSTOKEN) {
        authHeader = `Bearer ${process.env.SYSTEM_ACCESSTOKEN}`;
    } else if (process.env.VSO_KEY) {
        authHeader = `Basic ${Buffer.from(`:${process.env.VSO_KEY}`).toString('base64')}`;
    }

    if (!uri || !project || !authHeader) {
        console.warn("⚠️  Skipping ADO Board Sync: Missing SYSTEM_COLLECTIONURI, SYSTEM_TEAMPROJECT, or SYSTEM_ACCESSTOKEN in pipeline env.");
        return;
    }

    const buildId = process.env.BUILD_BUILDID || 'Manual';
    
    // Board items require HTML description fields (rather than markdown)
    let html = `<div><strong>Nexus Clerk - System Quota Optimizations (Build ${buildId})</strong></div><br/>`;
    for (let r of recent) {
         const dateStr = new Date(r.timestamp).toLocaleString('en-US', { timeZoneName: 'short' });
         html += `<div style="padding:10px; border:1px solid #ccc; margin-bottom:10px;">
                    <b>Subject:</b> ${r.subject}<br/>
                    <b>Date:</b> ${dateStr}<br/>
                    <hr/>
                    <p>${r.content.replace(/\n/g, '<br/>')}</p>
                  </div>`;
    }

    const url = `${uri}${project}/_apis/wit/workitems/$Task?api-version=7.0`;
    const patchPayload = [
        { op: "add", path: "/fields/System.Title", value: `AI Quota Optimization Sync (Deploy ${buildId})` },
        { op: "add", path: "/fields/System.Description", value: html },
        { op: "add", path: "/fields/System.Tags", value: "AI-Clerk; Documentation" }
    ];

    console.log(`📡 Posting Work Item to ADO Boards: ${uri}${project}/_apis/wit/workitems/$Task`);
    
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Authorization': authHeader,
            'Content-Type': 'application/json-patch+json'
        },
        body: JSON.stringify(patchPayload)
    });

    if (!res.ok) {
        const errText = await res.text();
        console.error(`❌ ADO API Error: ${res.status} ${res.statusText}`);
        console.error(errText);
        // Do not throw; we don't want to break the pipeline just for board documentation
    } else {
        const data = await res.json();
        console.log(`✅ Successfully created ADO Task #${data.id}: ${data.url}`);
    }
}

run().catch(e => {
    console.error("Error running ADO board integration:", e.message);
    process.exit(1);
});
