import { executeAiRequest } from './aiExecutor.js';
import { htmlToText } from 'html-to-text';
import { JASService } from './jasService.js';

export class SurveyService {
    static async ingestUrl(url) {
        console.log(`[SurveyService] Ingesting URL: ${url}`);
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`Failed to fetch URL: ${response.statusText}`);
            const html = await response.text();
            const text = htmlToText(html, {
                wordwrap: 130,
                selectors: [
                    { selector: 'a', options: { ignoreHref: true } },
                    { selector: 'img', format: 'skip' }
                ]
            });

            const forensics = await JASService.runForensics(text);
            
            if (forensics.instruction === 'DELEGATE_TO_CLIENT') {
                return {
                    url,
                    instruction: 'DELEGATE_TO_CLIENT',
                    prompt: forensics.prompt,
                    timestamp: Date.now()
                };
            }

            const analysis = JASService.formatForensicsMarkdown(forensics);
            const surveyPrompt = forensics.copilotBrief?.surveyAssistantPrompt || forensics.copilotBrief?.prompt || "";

            return {
                url,
                analysis: analysis + (surveyPrompt ? `\n\n### Survey Assistant Prompt\n${surveyPrompt}` : ""),
                timestamp: Date.now()
            };
        } catch (e) {
            console.error(`[SurveyService] Ingestion failed for ${url}:`, e);
            throw e;
        }
    }
}
