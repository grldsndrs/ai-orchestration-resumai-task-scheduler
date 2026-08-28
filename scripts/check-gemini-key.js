import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

// Load env variables if ENV_PATH is set
const envPath = process.env.ENV_PATH;
if (envPath) {
    dotenv.config({ path: envPath });
} else {
    dotenv.config();
}

async function checkKey(apiKey) {
    if (!apiKey) {
        console.error("❌ Error: No API key found. Please provide an API key as an argument or set GEMINI_API_KEY/API_KEY.");
        console.error("Usage: node scripts/check-gemini-key.js <your_api_key>");
        process.exit(1);
    }
    
    console.log("================================================================================");
    console.log(`[VERBOSE KEY CHECK] Initializing test with API Key (prefix: ${apiKey.substring(0, 6)}...)`);
    console.log("================================================================================");
    
    const ai = new GoogleGenAI({ apiKey });
    
    // We will test several distinct tiers of models to see which ones are available
    const modelsToTest = [
        { name: 'gemini-3.1-pro-preview', tier: 'PRO (Reasoning / Paid Tier)' },
        { name: 'gemini-3.5-flash', tier: 'FLASH (Standard Medium Tier)' },
        { name: 'gemini-3.1-flash-lite', tier: 'LITE (Basic Free Tier)' },
        { name: 'gemini-flash-latest', tier: 'FLASH-LATEST (Fallback Tier)' },
        { name: 'gemini-2.5-flash-lite', tier: 'LEGACY (Deprecated Tier)' }
    ];
    
    for (const modelInfo of modelsToTest) {
        const model = modelInfo.name;
        console.log(`\n--------------------------------------------------------------------------------`);
        console.log(`📡 [TESTING] Model: ${model} (${modelInfo.tier})`);
        console.log(`--------------------------------------------------------------------------------`);
        
        try {
            const start = Date.now();
            const response = await ai.models.generateContent({
                model: model,
                contents: 'Hi',
            });
            const duration = ((Date.now() - start) / 1000).toFixed(2);
            
            console.log(`✅ [SUCCESS] ${model} is fully active! (Response time: ${duration}s)`);
            console.log(`👉 Raw Response Text: "${response.text ? response.text.trim() : '(empty response)'}"`);
            
        } catch (error) {
            console.error(`❌ [FAILURE] ${model} failed to respond.`);
            const status = error.status || (error.response && error.response.status);
            console.error(`HTTP Status Code: ${status}`);
            
            // Output raw error for developer transparency (extremely verbose as requested)
            console.error("Raw Error Message / Payload:");
            console.error(error.message || error);
            
            if (error.response) {
                console.error("Raw HTTP Response Details:");
                console.error(JSON.stringify(error.response, null, 2));
            }
            
            // Check specifically for limit: 0 or quota failure
            const errorMsgStr = error.message ? error.message : String(error);
            const errorStrAll = errorMsgStr + ' ' + (error.stack || '') + ' ' + JSON.stringify(error);
            const isLimitZero = errorStrAll.includes('limit: 0') || errorStrAll.includes('limit:0');
            
            if (isLimitZero) {
                console.error("\n🔍 [DETECTION] Identified Google Quota 'limit: 0' Restriction!");
                console.error("  Explanation: Google AI Studio restricts this model under the standard free tier.");
                console.error("  Specifically, premium reasoning models like 'gemini-3.1-pro' have a default rate limit of 0 requests/tokens");
                console.error("  under the Free Tier project configuration, resulting in immediate RESOURCE_EXHAUSTED errors with limit: 0.");
                console.error("  Source/References:");
                console.error("  - Google AI Studio Rate Limits: https://ai.google.dev/gemini-api/docs/rate-limits");
                console.error("  - Gemini API Models & Pricing: https://ai.google.dev/pricing");
                console.error("  - Applet Gemini Skill Guidance: Paid models must be requested via the show_aistudio_ui paid model flow.");
            } else if (status === 404) {
                console.error("\n🔍 [DETECTION] Model Not Found (404) / Deprecated!");
                console.error("  Explanation: This model has been retired/deprecated and is no longer available to new users.");
            } else if (status === 400 && errorMsgStr.includes('API key')) {
                console.error("\n🔍 [DETECTION] Invalid API Key / Bad Key format!");
            }
        }
    }
    
    console.log("\n================================================================================");
    console.log("[VERBOSE KEY CHECK] Completed testing of all tiers.");
    console.log("================================================================================");
}

const key = process.argv[2] || process.env.GEMINI_API_KEY || process.env.API_KEY;
checkKey(key);
