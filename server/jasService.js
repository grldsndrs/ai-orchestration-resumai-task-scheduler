import { Type } from '@google/genai';
import { marked } from 'marked';
import { executeAiRequest } from './aiExecutor.js';

export class JASService {
    static async runForensics(jdText) {
        console.log(`[JAS] Running forensics on content. Text length: ${jdText?.length}`);
        
        const prompt = `
      ROLE: Expert Technical Recruiter, Market Analyst, and Form Specialist.
      TASK: Perform a deep forensic analysis of the provided content (Job Description, Survey Page, or Application Form).
      
      REQUIREMENTS:
      1. Identify the purpose of the content (e.g., Role Description, Profile Setup, Assessment Questions).
      2. If it's a Job Description: Identify if this is a "ghost job", extract sentiment, keywords, and company profile.
      3. If it's a Survey/Form: Extract key questions, instructions, or fields that the user needs to address.
      4. Provide a critical, unvarnished critique of the content's viability and potential red flags.
      5. Generate a "Copilot Brief" designed to help the user use Outlook's "Draft with Copilot" feature.
      6. Generate a "Survey Assistant Prompt" (inside copilotBrief) that can be used by an AI to help the user fill out this specific page based on their background.
      7. Output strictly in JSON format.
      8. STRICT GROUNDING: Any suggested drafts, prompts, or briefs must draw EXCLUSIVELY from the user's documented skill set and pre-skill evidence (eRAG). Do not include hallucinated experience. The user must be able to understand and explain all references on the spot based on fundamental concepts they have personally mapped.
      
      CONTENT:
      ${jdText?.substring(0, 10000)}
      `;

        const envelope = {
            id: `jas_forensics_${Date.now()}`,
            type: 'QUICK_ANALYSIS',
            payload: { highFidelity: prompt },
            config: {
                systemInstruction: "You are an expert technical recruiter and market analyst. Provide a comprehensive but concise analysis.",
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        jobTitle: { type: Type.STRING },
                        company: { type: Type.STRING },
                        ghostAnalysis: { type: Type.OBJECT, properties: { score: { type: Type.NUMBER }, isGhost: { type: Type.BOOLEAN }, redFlags: { type: Type.ARRAY, items: { type: Type.STRING } }, verdict: { type: Type.STRING }, confidenceScore: { type: Type.NUMBER } } },
                        sentimentAnalysis: { type: Type.OBJECT, properties: { local: { type: Type.OBJECT, properties: { tone: { type: Type.STRING }, keywords: { type: Type.ARRAY, items: { type: Type.STRING } } } }, community: { type: Type.OBJECT, properties: { signals: { type: Type.ARRAY, items: { type: Type.STRING } }, sources: { type: Type.ARRAY, items: { type: Type.STRING } }, sentiment: { type: Type.STRING } } }, subtext: { type: Type.STRING } } },
                        keywords: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { term: { type: Type.STRING }, count: { type: Type.NUMBER }, category: { type: Type.STRING } } } },
                        companyProfile: { type: Type.OBJECT, properties: { mission: { type: Type.STRING }, salary: { type: Type.OBJECT, properties: { junior: { type: Type.NUMBER }, mid: { type: Type.NUMBER }, senior: { type: Type.NUMBER } } } } },
                        critique: { type: Type.STRING },
                        viabilityScore: { type: Type.NUMBER },
                        painPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
                        competitors: { type: Type.ARRAY, items: { type: Type.STRING } },
                        links: { type: Type.ARRAY, items: { type: Type.STRING } },
                        copilotBrief: { 
                            type: Type.OBJECT, 
                            properties: { 
                                prompt: { type: Type.STRING }, 
                                keyFacts: { type: Type.ARRAY, items: { type: Type.STRING } },
                                surveyAssistantPrompt: { type: Type.STRING },
                                suggestedDrafts: { 
                                    type: Type.ARRAY, 
                                    items: { 
                                        type: Type.OBJECT, 
                                        properties: { 
                                            title: { type: Type.STRING }, 
                                            description: { type: Type.STRING } 
                                        } 
                                    } 
                                } 
                            } 
                        }
                    }
                }
            }
        };
        
        try {
            console.log(`[JAS] Calling Unified AI Executor...`);
            const response = await executeAiRequest(envelope);
            if (response.status !== 'SUCCESS') {
                throw new Error(`AI Execution Failed: ${response.reason}`);
            }
            
            if (response.result.instruction === 'DELEGATE_TO_CLIENT') {
                return {
                    instruction: 'DELEGATE_TO_CLIENT',
                    prompt: response.result.prompt
                };
            }
            
            const cleanText = response.result.text.trim()
                .replace(/^```json\s*/, '') 
                .replace(/^```\s*/, '') 
                .replace(/\s*```$/, ''); 
            
            return JSON.parse(cleanText);
        } catch (aiErr) {
            console.error(`[JAS] AI Executor Error:`, aiErr.message);
            throw aiErr;
        }
    }

    static formatForensicsMarkdown(forensics) {
        if (!forensics) return "No forensics data available.";
        if (typeof forensics === 'string') return forensics;
        
        let md = `## Market Forensics Analysis\n\n`;
        md += `**Viability Score:** ${forensics.viabilityScore || 'N/A'}%\n\n`;
        
        if (forensics.ghostAnalysis) {
            md += `### Ghost Job Analysis\n`;
            md += `- **Verdict:** ${forensics.ghostAnalysis.verdict}\n`;
            md += `- **Is Ghost:** ${forensics.ghostAnalysis.isGhost ? 'Yes' : 'No'}\n`;
            if (forensics.ghostAnalysis.redFlags && forensics.ghostAnalysis.redFlags.length > 0) {
                md += `- **Red Flags:**\n`;
                forensics.ghostAnalysis.redFlags.forEach(flag => md += `  - ${flag}\n`);
            }
            md += `\n`;
        }
        
        if (forensics.critique) {
            md += `### Critique\n${forensics.critique}\n\n`;
        }
        
        if (forensics.painPoints && forensics.painPoints.length > 0) {
            md += `### Pain Points\n`;
            forensics.painPoints.forEach(pp => md += `- ${pp}\n`);
            md += `\n`;
        }
        
        if (forensics.keywords && forensics.keywords.length > 0) {
            md += `### Key Skills\n`;
            forensics.keywords.forEach(kw => md += `- ${kw.term} (${kw.category})\n`);
            md += `\n`;
        }
        
        return md;
    }

    static async debateStrategy(forensics, resume) {
        console.log(`[JAS] Debating strategy via Unified AI Executor`);
        
        let forensicsText = typeof forensics === 'string' ? forensics : JSON.stringify(forensics, null, 2);
        
        const prompt = `Based on these forensics:\n${forensicsText}\n\nAnd this resume:\n${resume}\n\nREQUIREMENTS:\n1. Provide a spin strategy.\n2. Output strictly in JSON.\n3. STRICT GROUNDING: Any suggested strategy, "Copilot Brief", or examples must draw EXCLUSIVELY from the user's documented skill set and pre-skill evidence (eRAG). Do not reference concepts or frameworks outside of exactly what the user has provided. The user must be able to explain everything on the spot based on fundamental concepts they have mapped personally.`;
        
        const envelope = {
            id: `jas_debate_${Date.now()}`,
            type: 'QUICK_ANALYSIS',
            payload: { highFidelity: prompt },
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        strategyText: { type: Type.STRING },
                        copilotBrief: {
                            type: Type.OBJECT,
                            properties: {
                                prompt: { type: Type.STRING },
                                keyFacts: { type: Type.ARRAY, items: { type: Type.STRING } },
                                suggestedDrafts: {
                                    type: Type.ARRAY,
                                    items: {
                                        type: Type.OBJECT,
                                        properties: {
                                            title: { type: Type.STRING },
                                            description: { type: Type.STRING }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        };

        const response = await executeAiRequest(envelope);
        if (response.status !== 'SUCCESS') {
            throw new Error(`AI Execution Failed: ${response.reason}`);
        }
        
        const cleanText = response.result.text.trim()
            .replace(/^```json\s*/, '') 
            .replace(/^```\s*/, '') 
            .replace(/\s*```$/, ''); 
        
        return JSON.parse(cleanText);
    }

    static generateStatusCard(title, content, type = 'JAS') {
        const htmlContent = marked.parse(content);
        const color = type === 'JAS' ? '#10b981' : '#6366f1'; // Emerald vs Indigo
        return `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; margin-bottom: 20px;">
                <div style="background-color: ${color}; color: white; padding: 12px 16px; font-weight: bold; font-size: 16px;">
                    Nexus Living Document: ${title}
                </div>
                <div style="padding: 16px; background-color: #f8fafc; color: #1e293b; line-height: 1.5;">
                    <div style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; margin-bottom: 8px;">
                        AI Analysis Status
                    </div>
                    <div>${htmlContent}</div>
                </div>
                <div style="background-color: #f1f5f9; padding: 8px 16px; font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0;">
                    Generated by MSA Nexus • ${new Date().toLocaleString()}
                </div>
            </div>
        `;
    }
}
