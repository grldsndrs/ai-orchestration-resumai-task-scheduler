import { Type } from '@google/genai';
import { backendDistributor } from './backendDistributor.js';

import { marked } from 'marked';
marked.use({ breaks: true, gfm: true });
import { VectorQueryService } from './vectorQueryService.js';
import { buildJasForensicsPrompt, JAS_FORENSICS_SCHEMA, buildJasStrategyPrompt, JAS_STRATEGY_SCHEMA, JAS_SYSTEM_PROMPT } from './prompts.js';

export class JASService {
    static async runForensics(jdText) {
        console.log(`[JAS] Running forensics on content. Text length: ${jdText?.length}`);
        
        // Phase 3: Task 3.1 - Grounding via Multi-Source RAG
        let ragContextString = "No RAG context available.";
        try {
            const ragContext = await VectorQueryService.queryUnifiedRAG(jdText, ['eRAG', 'ADO', 'StackExchange']);
            ragContextString = JSON.stringify(ragContext);
            console.log(`[JAS] RAG Grounding context successfully fetched and appended.`);
        } catch (ragErr) {
            console.warn(`[JAS] RAG Grounding failed, proceeding with JD text only:`, ragErr.message);
        }

        const prompt = buildJasForensicsPrompt(jdText, ragContextString);

        const envelope = {
            id: `jas_forensics_${Date.now()}`,
            type: 'QUICK_ANALYSIS',
            payload: { highFidelity: prompt },
            config: {
                systemInstruction: JAS_SYSTEM_PROMPT,
                responseMimeType: 'application/json',
                responseSchema: JAS_FORENSICS_SCHEMA
            }
        };
        
        try {
            console.log(`[JAS] Calling Unified AI Executor...`);
            const response = await backendDistributor.enqueue(envelope);
            if (response.status === 'EXHAUSTED_DELEGATE' || (response.result && response.result.instruction === 'DELEGATE_TO_CLIENT')) {
                return {
                    instruction: 'DELEGATE_TO_CLIENT',
                    prompt: response.result?.prompt
                };
            }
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
        md += `**Role:** ${forensics.jobTitle || 'N/A'}\n`;
        md += `**Company:** ${forensics.company || 'N/A'}\n`;
        md += `**Viability Score:** ${forensics.viabilityScore || 'N/A'}%\n\n`;
        
        if (forensics.ghostAnalysis) {
            md += `### Ghost Job Analysis\n`;
            md += `- **Verdict:** ${forensics.ghostAnalysis.verdict || 'N/A'}\n`;
            md += `- **Is Ghost:** ${forensics.ghostAnalysis.isGhost ? 'Yes' : 'No'}\n`;
            if (forensics.ghostAnalysis.redFlags && forensics.ghostAnalysis.redFlags.length > 0) {
                md += `- **Red Flags:**\n`;
                forensics.ghostAnalysis.redFlags.forEach(flag => md += `  - ${flag}\n`);
            }
            md += `\n`;
        }

        if (forensics.companyProfile) {
            md += `### Company Profile\n`;
            if (forensics.companyProfile.mission) md += `**Mission:** ${forensics.companyProfile.mission}\n\n`;
            if (forensics.companyProfile.salary) {
                md += `**Estimated Salary Range (Market):**\n`;
                md += `- Junior: $${(forensics.companyProfile.salary.junior || 0).toLocaleString()}\n`;
                md += `- Mid-Level: $${(forensics.companyProfile.salary.mid || 0).toLocaleString()}\n`;
                md += `- Senior: $${(forensics.companyProfile.salary.senior || 0).toLocaleString()}\n\n`;
            }
        }

        if (forensics.sentimentAnalysis) {
            md += `### Market Sentiment\n`;
            if (forensics.sentimentAnalysis.local) {
                md += `**Tone (Internal):** ${forensics.sentimentAnalysis.local.tone || 'N/A'}\n`;
            }
            if (forensics.sentimentAnalysis.community) {
                md += `**Community Signal:** ${forensics.sentimentAnalysis.community.sentiment || 'N/A'}\n`;
                if (forensics.sentimentAnalysis.community.signals && forensics.sentimentAnalysis.community.signals.length > 0) {
                    md += `- **Signals:** ${forensics.sentimentAnalysis.community.signals.join(', ')}\n`;
                }
            }
            if (forensics.sentimentAnalysis.subtext) md += `**Subtext:** ${forensics.sentimentAnalysis.subtext}\n`;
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

        if (forensics.competitors && forensics.competitors.length > 0) {
            md += `### Main Competitors\n`;
            forensics.competitors.forEach(comp => md += `- ${comp}\n`);
            md += `\n`;
        }
        
        return md;
    }

    static async debateStrategy(forensics, resume) {
        console.log(`[JAS] Debating strategy via Unified AI Executor`);
        
        let forensicsText = typeof forensics === 'string' ? forensics : JSON.stringify(forensics, null, 2);
        
        const prompt = buildJasStrategyPrompt(forensicsText, resume);
        
        const envelope = {
            id: `jas_debate_${Date.now()}`,
            type: 'QUICK_ANALYSIS',
            payload: { highFidelity: prompt },
            config: {
                responseMimeType: 'application/json',
                responseSchema: JAS_STRATEGY_SCHEMA
            }
        };

        const response = await backendDistributor.enqueue(envelope);
        if (response.status === 'EXHAUSTED_DELEGATE' || (response.result && response.result.instruction === 'DELEGATE_TO_CLIENT')) {
                return {
                    instruction: 'DELEGATE_TO_CLIENT',
                    prompt: response.result?.prompt
                };
            }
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
