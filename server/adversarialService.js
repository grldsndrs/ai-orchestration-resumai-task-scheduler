import { backendDistributor } from './backendDistributor.js';

import { VectorQueryService } from './vectorQueryService.js';
import { JASService } from './jasService.js';
import { buildAdversarialSystemInstruction, ADVERSARIAL_SCHEMA } from './prompts.js';

export class AdversarialService {
    static async hone(jdText, options = {}) {
        // [GHOST JOB PROTECTION] Run forensics first to abort on ghost jobs
        const forensics = await JASService.runForensics(jdText);
        
        const timestamp = Date.now();
        // Persist early forensics to Git Storage so we don't lose the record
        try {
            const { storeComponent } = await import('./gitStorageService.js');
            await storeComponent('jas_evaluations', `forensics_${timestamp}`, {
                jdText,
                forensics
            });
        } catch(e) {
            console.error('[AdvService] Failed to persist forensics:', e);
        }

        if (forensics && forensics.ghostAnalysis && forensics.ghostAnalysis.isGhost) {
            console.log(`[AdvService] Ghost Job Trap Avoided: ${forensics.ghostAnalysis.verdict}`);
            return {
                status: 'GHOST_JOB_DETECTED',
                message: `JD to Crystal Resume Workflow aborted. Ghost Job Detected: ${forensics.ghostAnalysis.verdict}`,
                forensics: forensics,
                requirements: [] // Short circuit
            };
        }

        // Fetch requisite RAG history for unification
        const ragEvidence = await VectorQueryService.queryUnifiedRAG(jdText);
        const evidenceStr = JSON.stringify(ragEvidence || {});

        const systemInstruction = buildAdversarialSystemInstruction(evidenceStr);

        const envelope = {
            id: `adv_hone_${Date.now()}`,
            type: 'QUICK_ANALYSIS',
            payload: { highFidelity: jdText },
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: ADVERSARIAL_SCHEMA
            }
        };

        try {
            console.log(`[AdvService] Calling Unified AI Executor...`);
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
                throw new Error("Delegated to client, unexpected behavior for server hone.");
            }
            
            const cleanText = response.result.text.trim()
                .replace(/^```json\s*/, '') 
                .replace(/^```\s*/, '') 
                .replace(/\s*```$/, ''); 
            
            const finalResponse = JSON.parse(cleanText);
            
            if (forensics) {
                finalResponse.ghostAnalysis = forensics.ghostAnalysis;
                finalResponse.company = forensics.company;
                finalResponse.companyProfile = forensics.companyProfile;
                finalResponse.viabilityScore = forensics.viabilityScore;
                finalResponse.critique = forensics.critique;
            }

            // Persist full adversarial evaluation
            try {
                const { storeComponent } = await import('./gitStorageService.js');
                await storeComponent('jas_evaluations', `honed_${timestamp}`, {
                    jdText,
                    result: finalResponse
                });
            } catch(e) {
                console.error('[AdvService] Failed to persist final response:', e);
            }

            return finalResponse;
        } catch (err) {
            console.error("Failed to parse honing response.", err);
            return { requirements: [] };
        }
    }
}
