import { GoogleGenAI } from "@google/genai";
import fs from "fs";
import dotenv from "dotenv";

const envPath = process.env.ENV_PATH;
if (envPath && fs.existsSync(envPath)) {
  const envConfig = dotenv.parse(fs.readFileSync(envPath));
  for (const key in envConfig) process.env[key] = envConfig[key];
} else {
  dotenv.config();
}

const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
const genAI = new GoogleGenAI({ apiKey });

async function checkModels() {
  const models = JSON.parse(fs.readFileSync('./server/modelInventory.json', 'utf8'));
  for (const cat of Object.keys(models.categories)) {
    for (const m of models.categories[cat]) {
      console.log(`Checking ${m.name}...`);
      try {
        if (cat === 'EMBEDDING') {
          await genAI.models.embedContent({ model: m.name, contents: "test" });
        } else {
          await genAI.models.generateContent({ model: m.name, contents: "test" });
        }
        console.log(`  -> SUCCESS`);
      } catch (e) {
        console.log(`  -> ERROR: ${e.message}`);
      }
    }
  }
}

checkModels();
