import dotenv from 'dotenv';
import { AdoService } from '../server/adoService.js';
import { GoogleGenAI } from '@google/genai';

// Rule 1: ALWAYS check the system/user environment variable ENV_PATH first.
const envPath = process.env.ENV_PATH || '.env';
dotenv.config({ path: envPath });

async function runTests() {
    console.log(`\n🚀 Starting Nexus Infrastructure Validation`);
    console.log(`📁 Loading environment from: ${envPath}\n`);

    let passed = 0;
    let failed = 0;

    // --- TEST 1: VSO (Azure DevOps) ---
    console.log(`[Test 1] Validating Azure DevOps (VSO) Connectivity...`);
    try {
        const orgUrl = process.env.ADO_ORG_URL || (process.env.VSO_ORG ? `https://dev.azure.com/${process.env.VSO_ORG}` : null);
        if (!orgUrl || !process.env.VSO_KEY || !process.env.ADO_PROJECT) {
            throw new Error('Missing VSO environment variables (VSO_ORG/ADO_ORG_URL, VSO_KEY, ADO_PROJECT)');
        }

        const ado = new AdoService(orgUrl, process.env.VSO_KEY, process.env.ADO_PROJECT);
        const items = await ado.getWorkItems();
        console.log(`  ✅ SUCCESS: Connected to VSO. Retrieved ${items.length} active work items.`);
        passed++;
    } catch (err) {
        console.error(`  ❌ FAILED: VSO Connection Error ->`, err.message);
        failed++;
    }

    // --- TEST 2: Gemini AI ---
    console.log(`\n[Test 2] Validating Gemini AI Connectivity...`);
    try {
        if (!process.env.GEMINI_API_KEY) {
            throw new Error('Missing GEMINI_API_KEY environment variable');
        }
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview', // Fast model for testing
            contents: 'Respond with exactly: "SUCCESS: Connected to Gemini API."'
        });
        console.log(`  ✅ ${response.text.trim()}`);
        passed++;
    } catch (err) {
        console.error(`  ❌ FAILED: Gemini Connection Error ->`, err.message);
        failed++;
    }

    // --- SUMMARY ---
    console.log(`\n📊 Validation Summary: ${passed} Passed, ${failed} Failed.`);
    if (failed > 0) {
        process.exit(1);
    }
}

runTests();
