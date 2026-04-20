import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import path from "node:path";
import fs from "node:fs";

async function listModels() {
  console.log("[Script] Initializing model check (Option C Implementation)...");

  // Mandatory Project Rule: Load env/secrets from the absolute path in ENV_PATH
  const envPath = process.env.ENV_PATH;

  if (envPath && fs.existsSync(envPath)) {
    console.log(`[Script] Source of Truth: Loading secrets from ENV_PATH -> ${envPath}`);
    const envConfig = dotenv.parse(fs.readFileSync(envPath));
    for (const key in envConfig) {
      process.env[key] = envConfig[key];
    }
  } else {
    console.warn("[Script] Warning: ENV_PATH not set or file not found. Falling back to default .env...");
    dotenv.config(); // fallback
  }

  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!apiKey) {
    console.error("[Error] No API_KEY found. Ensure GEMINI_API_KEY is set in your .env or via ENV_PATH.");
    return;
  }

  const genAI = new GoogleGenAI(apiKey);
  
  try {
    console.log("Checking available models via REST (v1beta)...");
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    const data = await response.json();
    
    if (data.models) {
      const inventory = {
        updatedAt: new Date().toISOString(),
        categories: {
          REASONING: [],
          FLASH: [],
          LITE: [],
          EMBEDDING: []
        },
        all: []
      };

      console.log("Available Gemini Models:");
      data.models.forEach(m => {
        const name = m.name.replace('models/', '');
        const methods = m.supportedGenerationMethods || [];
        
        const entry = { name, methods };
        inventory.all.push(entry);

        if (name.includes('embedding')) {
          inventory.categories.EMBEDDING.push(entry);
        } else if (name.includes('lite')) {
          inventory.categories.LITE.push(entry);
        } else if (name.includes('pro') || name.includes('deep-research')) {
          inventory.categories.REASONING.push(entry);
        } else if (name.includes('flash')) {
          inventory.categories.FLASH.push(entry);
        }

        console.log(`- ${name} [${methods.join(', ')}]`);
      });

      // Write to server/modelInventory.json
      const inventoryPath = path.join(process.cwd(), 'server', 'modelInventory.json');
      fs.writeFileSync(inventoryPath, JSON.stringify(inventory, null, 2));
      console.log(`[Script] Inventory persisted to: ${inventoryPath}`);

    } else {
      console.log("No models returned. Response:", data);
    }
  } catch (error) {
    console.error("Error listing models:", error);
  }
}

listModels();
