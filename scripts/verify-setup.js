import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import dotenv from 'dotenv';

dotenv.config();

async function verifySetup() {
    console.log('🚀 Starting Outlook Add-In Local Verification...\n');
    let allPassed = true;

    // 1. Check SSL Certificates (Required for Outlook Add-Ins)
    console.log('[1/3] Checking SSL Certificates...');
    const certPath = path.resolve(os.homedir(), '.office-addin-dev-certs/localhost.crt');
    const keyPath = path.resolve(os.homedir(), '.office-addin-dev-certs/localhost.key');
    
    if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
        console.log('  ✅ SSL Certificates found.');
    } else {
        console.warn('  ⚠️ SSL Certificates missing. (Not required if using Cloud Run URL)');
    }

    // 2. Check Environment Variables
    console.log('\n[2/3] Checking Environment Variables...');
    let envPath = process.env.EXTERNAL_ENV_PATH || process.env.ENV_PATH;
    if (!envPath) {
        envPath = path.join(os.homedir(), '.msa-control-plane', '.env');
    }

    if (process.env.API_KEY || process.env.GEMINI_API_KEY) {
        console.log('  ✅ API Key found in environment.');
    } else if (fs.existsSync(envPath)) {
        const envContent = fs.readFileSync(envPath, 'utf8');
        if (envContent.includes('API_KEY=') || envContent.includes('GEMINI_API_KEY=')) {
            console.log('  ✅ API Key found in environment file.');
        } else {
            console.warn('  ⚠️ API Key missing in environment. AI features may be disabled.');
        }
    } else {
        console.warn(`  ⚠️ Environment file not found at ${envPath} and no API key in process.env`);
    }

    // 3. Check Local Server Health
    console.log('\n[3/3] Checking Local Server Health...');
    try {
        let response;
        try {
            process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
            response = await fetch('https://127.0.0.1:3000/api/health');
        } catch (e) {
            response = await fetch('http://127.0.0.1:3000/api/health');
        }
        if (response.ok) {
            const data = await response.json();
            console.log(`  ✅ Server is online (Mode: ${data.mode || 'Unknown'})`);
        } else {
            console.error(`  ❌ Server returned status: ${response.status}`);
            allPassed = false;
        }
    } catch (e) {
        console.error('  ❌ Server is unreachable. Is the dev server running?');
        console.error('     Run: npm run dev');
        allPassed = false;
    }

    console.log('\n=================================================');
    if (allPassed) {
        console.log('✨ Verification Complete: Your local environment is ready!');
        console.log('   You can now sideload the manifest.xml into Outlook.');
    } else {
        console.log('⚠️ Verification Failed: Please resolve the issues above.');
        process.exit(1);
    }
}

verifySetup();
