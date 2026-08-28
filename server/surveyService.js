import { backendDistributor } from './backendDistributor.js';
import { htmlToText } from 'html-to-text';
import { JASService } from './jasService.js';

export class SurveyService {
    static async ingestUrl(url) {
        console.log(`[SurveyService] Ingesting URL: ${url}`);
        let text = "";
        try {
            const response = await fetch(url, { 
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } 
            });
            if (!response.ok) throw new Error(`HTTP ${response.status} ${response.statusText}`);
            const html = await response.text();
            text = htmlToText(html, {
                wordwrap: 130,
                selectors: [
                    { selector: 'a', options: { ignoreHref: true } },
                    { selector: 'img', format: 'skip' }
                ]
            });
        } catch (networkError) {
            console.warn(`[SurveyService] Direct fetch failed for ${url} (${networkError.message}). Triggering client delegation.`);
            return {
                url,
                instruction: 'DELEGATE_TO_CLIENT',
                prompt: `I encountered a network or security block while trying to read this URL directly.\n\nPlease navigate to this URL manually: ${url}\n\nSelect all content on the page (Ctrl+A / Cmd+A), copy it (Ctrl+C), and paste it into the hydration text area to run the forensics protocol.`,
                timestamp: Date.now()
            };
        }

        try {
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
