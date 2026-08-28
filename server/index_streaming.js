
import express from 'express';
import { GoogleGenAI } from '@google/genai';
import * as Dispatcher from './dispatcher.js';
import { getModelName, MODEL_PHASES } from './modelRegistry.js';
import fs from 'fs';

const router = express.Router();

/**
 * Experimental Streaming Endpoint
 * Compliant version: Consults Dispatcher for quota and routing, 
 * but handles the stream locally instead of bypassing the system.
 * 
 * Note: StackExchange logic has been successfully migrated to server/index.js 
 * and made compliant with the Ingestion Blueprint.
 */
router.post('/process-stream', async (req, res) => {
    const envelope = req.body;
    envelope.isThinking = envelope.config?.thinkingConfig?.thinkingBudget > 0;

    console.log(`[Streaming] Incoming Request: ID=${envelope.id}, Type=${envelope.type}`);

    // 1. Consult Dispatcher for centralized routing and quota gating
    const decision = Dispatcher.dispatch(envelope);
    
    if (decision.action === 'WAIT') {
         return res.status(429).json({ status: 'WAIT', reason: decision.reason });
    }
    if (decision.action === 'FAIL') {
        return res.status(400).json({ status: 'FAIL', reason: decision.reason });
    }

    if (decision.action === 'ROUTE') {
        const route = decision.route;
        
        // Resolve payload
        let finalPrompt = "";
        if (typeof envelope.payload === 'string') finalPrompt = envelope.payload;
        else if (route === 'B' || route === 'D') finalPrompt = envelope.payload.lowLatency || envelope.payload.highFidelity || "";
        else finalPrompt = envelope.payload.highFidelity || envelope.payload.lowLatency || "";

        try {
            if (route === 'D') {
                Dispatcher.reportOutcome(route, true);
                return res.json({ status: 'SUCCESS', result: { instruction: 'DELEGATE_TO_CLIENT' }});
            } else {
                const currentPhase = (Dispatcher.getSnapshot().activePhase) || MODEL_PHASES.PREVIEW;
                let modelName = getModelName(route, currentPhase, 0);

                let isAzureModel = false;
                let baseModelName = modelName;
                if (modelName.startsWith("azure-foundry-")) {
                    isAzureModel = true;
                    baseModelName = modelName.replace("azure-foundry-", "");
                }

                if (route === 'C' && !isAzureModel) {
                    throw new Error("Foundry Models REST API does not support native streaming proxying in this experimental router yet.");
                }

                console.log(`[Streaming] ACTIVATING STREAM ON: ${modelName.toUpperCase()}`);

                res.setHeader('Content-Type', 'text/event-stream');
                res.setHeader('Cache-Control', 'no-cache');
                res.setHeader('Connection', 'keep-alive');

                let totalUsage = null;

                const snapshot = Dispatcher.getSnapshot();
                let sysInstruction = envelope.config?.systemInstruction || "You are a helpful AI assistant.";
                if (snapshot.adaptiveDeterminismDirective && typeof snapshot.adaptiveDeterminismDirective[route] === "string") {
                    let determinismInstruction = snapshot.adaptiveDeterminismDirective[route];
                    if (determinismInstruction) {
                        sysInstruction += "\n\n" + determinismInstruction;
                    }
                }

                if (isAzureModel) {
                    let iterationKey = process.env.MICROSOFT_FOUNDRY_KEY;
                    if (!iterationKey) {
                        throw new Error("Configuration Error: MICROSOFT_FOUNDRY_KEY missing on server.");
                    }
                    
                    let endpointUrl = "https://grldsndrs-5335-resource.services.ai.azure.com/openai/v1/chat/completions";
                    const headers = {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${iterationKey}`
                    };

                    let routingMap = {};
                    try {
                        if (fs.existsSync('model-routing-map.json')) {
                            routingMap = JSON.parse(fs.readFileSync('model-routing-map.json', 'utf8'));
                        }
                    } catch (e) {
                        console.warn("[Streaming] Could not read model-routing-map.json", e.message);
                    }

                    if (routingMap[baseModelName]) {
                        endpointUrl = routingMap[baseModelName].endpoint;
                        headers["api-key"] = iterationKey;
                        if (routingMap[baseModelName].format === "Anthropic") {
                            headers["anthropic-version"] = "2023-06-01";
                        }
                    }

                    const requestBody = {
                        model: baseModelName,
                        messages: [
                            { role: "system", content: sysInstruction },
                            { role: "user", content: finalPrompt }
                        ],
                        stream: true,
                        temperature: envelope.config?.temperature ?? 0.1,
                        max_tokens: envelope.config?.maxOutputTokens ?? 4096
                    };

                    const response = await fetch(endpointUrl, {
                        method: 'POST',
                        headers: headers,
                        body: JSON.stringify(requestBody)
                    });

                    if (!response.ok) {
                        const err = await response.text();
                        throw new Error(`Azure Foundry API error: ${response.status} - ${err}`);
                    }

                    const reader = response.body.getReader();
                    const decoder = new TextDecoder('utf-8');

                    while (true) {
                        const { value, done } = await reader.read();
                        if (done) break;
                        
                        const chunkStr = decoder.decode(value, { stream: true });
                        const lines = chunkStr.split('\n');
                        
                        for (const line of lines) {
                            if (line.startsWith('data: ') && line.trim() !== 'data: [DONE]') {
                                try {
                                    const data = JSON.parse(line.slice(6));
                                    if (data.choices && data.choices[0] && data.choices[0].delta && data.choices[0].delta.content) {
                                        res.write(`data: ${JSON.stringify({ text: data.choices[0].delta.content })}\n\n`);
                                    }
                                    if (data.usage) {
                                        totalUsage = { 
                                            promptTokenCount: data.usage.prompt_tokens, 
                                            candidatesTokenCount: data.usage.completion_tokens, 
                                            totalTokenCount: data.usage.total_tokens 
                                        };
                                    }
                                } catch (e) {
                                    // Ignore parse errors for incomplete chunks
                                }
                            }
                        }
                    }
                } else {
                    // Google GenAI Interactions API
                    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || process.env.GEMINI_API_KEY });
                    
                    const responseStream = await ai.interactions.create({
                        model: modelName,
                        input: finalPrompt,
                        system_instruction: sysInstruction,
                        stream: true
                    });

                    for await (const event of responseStream) {
                        let textToEmit = "";
                        
                        // New Interactions API style
                        if (event.delta && event.delta.text) {
                            textToEmit = event.delta.text;
                        } 
                        // Legacy/Fallback style
                        else if (event.text) {
                            textToEmit = event.text;
                        }
                        
                        if (textToEmit) {
                            res.write(`data: ${JSON.stringify({ text: textToEmit })}\n\n`);
                        }
                        
                        if (event.interaction && event.interaction.usage) {
                            totalUsage = {
                                promptTokenCount: event.interaction.usage.total_input_tokens,
                                candidatesTokenCount: event.interaction.usage.total_output_tokens,
                                totalTokenCount: event.interaction.usage.total_tokens
                            };
                        } else if (event.usageMetadata) {
                            totalUsage = event.usageMetadata;
                        }
                    }
                }

                // Record final usage with Dispatcher to maintain quota
                if (totalUsage) {
                    Dispatcher.recordTokenUsage(route, totalUsage);
                }
                Dispatcher.reportOutcome(route, true);
                res.write(`data: [DONE]\n\n`);
                res.end();
            }
        } catch (e) {
            console.error(`[Streaming] Error:`, e.message);
            Dispatcher.reportOutcome(decision.route, false);
            if (!res.headersSent) {
                res.status(500).json({ error: e.message });
            } else {
                res.end();
            }
        }
    }
});

export default router;
