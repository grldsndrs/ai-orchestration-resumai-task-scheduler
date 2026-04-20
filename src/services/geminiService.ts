
import { Type, ThinkingLevel } from "@google/genai";
import { JobMarketAnalysis, SpinResult, ResurrectionResult, AdversaryResult } from '../engine/types';
import Distributor from './Distributor';
import { RoutingService } from './RoutingService';

export interface QuotaMetrics {
    rpm: number;
    tpm: number;
    rpd: number;
    totalTokens: number;
}

export class GeminiService {
  private static quota: QuotaMetrics = { rpm: 0, tpm: 0, rpd: 0, totalTokens: 0 };
  private static instance: GeminiService;

  public static getInstance(): GeminiService {
      if (!this.instance) {
          this.instance = new GeminiService();
      }
      return this.instance;
  }

  public static getQuotaSnapshot(): QuotaMetrics {
      return this.quota;
  }

  public async callDistributor(action: string, prompt: string | any, schema?: any, priority: 'NORMAL'|'CRITICAL' = 'NORMAL'): Promise<any> {
      // --- UNIFIED PIPELINE ---
      console.log(`[GeminiService] Handing off ${action} to Distributor...`);

      try {
          const config: any = {};
          
          if (schema) {
              config.responseMimeType = 'application/json';
              config.responseSchema = schema;
          }

          // Enable Thinking Mode for Deep Reasoning tasks if quota allows (Server enforces quota)
          // Budget: 15/day. Token budget ~2048 is usually sufficient for initial reasoning.
          if (action === 'DEEP_REASONING') {
             config.thinkingConfig = { thinkingLevel: ThinkingLevel.HIGH };
          }

          const rawResponse = await Distributor.getInstance().dispatch(
              action as any, 
              prompt,
              config,
              priority
          );

          GeminiService.quota.rpm++;
          
          let textContent = '';

          if (rawResponse && typeof rawResponse === 'object') {
              if (rawResponse.candidates && rawResponse.candidates.length > 0 && rawResponse.candidates[0].content?.parts?.[0]?.text) {
                  textContent = rawResponse.candidates[0].content.parts[0].text;
              } else if (rawResponse.text) {
                  textContent = rawResponse.text;
              } else {
                  return rawResponse;
              }
          } else if (typeof rawResponse === 'string') {
              textContent = rawResponse;
          }

          if (schema) {
              const cleanText = textContent.trim()
                .replace(/^```json\s*/, '') 
                .replace(/^```\s*/, '') 
                .replace(/\s*```$/, ''); 

              try {
                  return JSON.parse(cleanText);
              } catch (e) {
                  console.error("JSON Parse Failure in GeminiService. Raw text:", textContent);
                  throw new Error("Received malformed JSON from AI Model.");
              }
          }

          return textContent;

      } catch (error: any) {
          console.error(`[GeminiService] API FAILURE: ${error.message}`);
          throw error;
      }
  }

  async verifyConnection(): Promise<'FULL' | 'LIMITED' | 'NONE'> {
      try {
          const res = await fetch('/api/health');
          return res.ok ? 'FULL' : 'NONE';
      } catch {
          return 'NONE';
      }
  }

  // --- SEMANTIC WRAPPERS ---

  async validateJobViability(jobDescription: string): Promise<any> {
      const prompt = `
      ROLE: Senior Talent Acquisition Specialist.
      TASK: Perform a rapid, high-level viability check on this job description.
      
      REQUIREMENTS:
      1. Quickly assess if this is a legitimate opportunity or a "ghost job" (fake listing).
      2. Provide a viability score (0-100) based on role clarity, realistic requirements, and company transparency.
      3. Give a concise, one-sentence reason for your verdict.
      
      JOB DESCRIPTION:
      ${jobDescription.substring(0, 2000)}
      
      OUTPUT: JSON Schema.
      `;
      
      return this.callDistributor('QUICK_ANALYSIS', prompt, {
         type: Type.OBJECT,
         properties: {
             viabilityScore: { type: Type.NUMBER },
             isGhost: { type: Type.BOOLEAN },
             reason: { type: Type.STRING }
         }
     });
  }
  
  async performMarketForensics(jobDescription: string): Promise<JobMarketAnalysis> {
      const prompt = `
      ROLE: Expert Technical Recruiter and Market Analyst.
      TASK: Perform a deep forensic analysis of the provided job description.
      
      REQUIREMENTS:
      1. Identify if this is a "ghost job" (fake listing to collect resumes or show growth) based on generic language, unrealistic requirements, or contradictory statements.
      2. Extract the true underlying sentiment and company culture subtext (e.g., "fast-paced" = "overworked").
      3. Identify the core technical and soft skill keywords required, categorizing them accurately.
      4. Estimate the company's mission and salary bands based on industry standards for the described role.
      5. Provide a critical, unvarnished critique of the role's viability and potential red flags.
      6. NEW: Generate a "Copilot Brief" designed to help the user use Outlook's "Draft with Copilot" feature. 
         - Include a high-fidelity prompt the user can paste into Copilot.
         - List 3-5 key facts about the role that Copilot should know.
         - Suggest 2 specific draft titles (e.g., "Inquiry about Tech Stack", "Direct Application").
      
      JOB DESCRIPTION:
      ${jobDescription.substring(0, 5000)}
      
      OUTPUT: JSON Schema matching JobMarketAnalysis.
      `;
      
      return this.callDistributor('QUICK_ANALYSIS', prompt, {
         type: Type.OBJECT,
         properties: {
             ghostAnalysis: { type: Type.OBJECT, properties: { score: { type: Type.NUMBER }, isGhost: { type: Type.BOOLEAN }, redFlags: { type: Type.ARRAY, items: { type: Type.STRING } }, verdict: { type: Type.STRING }, confidenceScore: { type: Type.NUMBER } } },
             sentimentAnalysis: { type: Type.OBJECT, properties: { local: { type: Type.OBJECT, properties: { tone: { type: Type.STRING }, keywords: { type: Type.ARRAY, items: { type: Type.STRING } } } }, community: { type: Type.OBJECT, properties: { signals: { type: Type.ARRAY, items: { type: Type.STRING } }, sources: { type: Type.ARRAY, items: { type: Type.STRING } }, sentiment: { type: Type.STRING } } }, subtext: { type: Type.STRING } } },
             keywords: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { term: { type: Type.STRING }, count: { type: Type.NUMBER }, category: { type: Type.STRING } } } },
             companyProfile: { type: Type.OBJECT, properties: { mission: { type: Type.STRING }, salary: { type: Type.OBJECT, properties: { junior: { type: Type.NUMBER }, mid: { type: Type.NUMBER }, senior: { type: Type.NUMBER } } } } },
             critique: { type: Type.STRING },
             viabilityScore: { type: Type.NUMBER },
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
     });
  }

  async performSpinDoctor(jobDescription: string, analysis: JobMarketAnalysis, projectContext?: ResurrectionResult): Promise<SpinResult> {
      let contextStr = "";
      if (projectContext) {
          // Extract repos to ensure they aren't truncated
          const repos = projectContext.availableRepositories?.join(', ') || 'None';
          const answers = projectContext.availableAnswers?.join(', ') || 'None';
          
          contextStr = `
PROJECT CONTEXT & AVAILABLE ASSETS:
- Primary Project ID: ${projectContext.projectId}
- Tech Stack: ${projectContext.techStack?.join(', ')}
- Available Repositories (GitHub & VSO): ${repos.substring(0, 1500)}
- Available StackExchange Answers: ${answers.substring(0, 1000)}
- Modernization Strategy: ${typeof projectContext.modernizationStrategy === 'string' ? projectContext.modernizationStrategy : JSON.stringify(projectContext.modernizationStrategy)}
          `.trim();
      }
      
      const prompt = `
      ROLE: Elite Career Spin Doctor and Product Strategist.
      TASK: Generate a narrative strategy to bridge the candidate's history with the target JD.
      REQUIREMENTS:
      1. Create a structured email response broken into specific psychological components.
      2. Create 3 distinct "OneNote" page drafts representing different angles/personas.
      3. The PROJECT CONTEXT describes a newly invented, simple, useful widget/project designed to demonstrate the candidate's skills.
      4. Clearly articulate the *pain point* this widget addresses.
      5. Weave a narrative showing how the candidate's past atomic skills (from their actual GitHub/VSO repos and StackExchange answers) uniquely qualify them to build this exact solution for the employer.
      6. NEW: Generate a "Copilot Brief" for the final drafting stage.
         - Include a high-fidelity prompt for Copilot to draft the final email or response based on this strategy.
         - The prompt should be written so that the user can paste it into Copilot to get a near-perfect draft.
         - List key narrative hooks and key facts to emphasize.
         - Suggest 2 specific draft titles.
      
      JOB DESCRIPTION:
      ${jobDescription.substring(0, 3000)}
      
      MARKET ANALYSIS:
      ${JSON.stringify(analysis).substring(0, 1500)}
      
      ${contextStr}
      
      OUTPUT: JSON Schema (SpinResult).
      `;
      
      return this.callDistributor('DEEP_REASONING', prompt, {
          type: Type.OBJECT,
          properties: {
              strategy: { 
                  type: Type.OBJECT, 
                  properties: {
                      theme: { type: Type.STRING },
                      keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                      tone: { type: Type.STRING },
                      painPoints: { type: Type.ARRAY, items: { type: Type.STRING } }
                  }
              },
              trajectory: {
                  type: Type.OBJECT,
                  properties: {
                      narrative: { type: Type.STRING },
                      evidencePoints: { type: Type.ARRAY, items: { type: Type.STRING } },
                      momentum: { type: Type.STRING, enum: ["ACCELERATING", "PIVOTING", "STAGNANT"] }
                  }
              },
              emailStructure: {
                  type: Type.OBJECT,
                  properties: {
                      subject: { type: Type.STRING },
                      salutation: { type: Type.STRING },
                      openingHook: { type: Type.STRING },
                      narrativeBridge: { type: Type.STRING },
                      valueProposition: { type: Type.STRING },
                      differentiation: { type: Type.STRING },
                      closingAsk: { type: Type.STRING },
                      signoff: { type: Type.STRING }
                  }
              },
              oneNoteDrafts: {
                  type: Type.ARRAY,
                  items: {
                      type: Type.OBJECT,
                      properties: {
                          title: { type: Type.STRING },
                          content: { type: Type.STRING },
                          tags: { type: Type.ARRAY, items: { type: Type.STRING } }
                      }
                  }
              },
              copilotBrief: { 
                  type: Type.OBJECT, 
                  properties: { 
                      prompt: { type: Type.STRING }, 
                      forwardingPrompt: { type: Type.STRING, description: "A prompt for Copilot to help the user forward this analysis to a peer or recruiter with a professional introduction." },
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
      });
  }

  // NEW: SELF-CORRECTION LOOP
  async optimizeStrategy(currentStrategy: SpinResult, report: AdversaryResult[]): Promise<SpinResult> {
      const damages = report.filter(r => r.status !== 'SURVIVED').map(r => `${r.adversary}: ${r.damageReport}`).join('\n');
      
      // We append a specialized tag so the Gatekeeper can intercept it
      const prompt = `
      ROLE: Strategy Optimizer.
      TASK: Repair a career strategy that failed adversarial simulation.
      
      CURRENT STRATEGY:
      ${JSON.stringify(currentStrategy).substring(0, 2000)}
      
      GAUNTLET DAMAGE REPORT:
      ${damages}
      
      INSTRUCTION:
      1. Analyze the damage report.
      2. Rewrite the email structure and narrative to address the specific failures.
      3. Add 'iteration' count (increment current) and 'optimizationNotes'.
      4. NEW: Update the "Copilot Brief" to reflect the optimized strategy.
      
      [TAG: OPTIMIZE_STRATEGY]
      `;

      return this.callDistributor('DEEP_REASONING', prompt, {
          type: Type.OBJECT,
          properties: {
              strategy: { 
                  type: Type.OBJECT, 
                  properties: {
                      theme: { type: Type.STRING },
                      keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                      tone: { type: Type.STRING },
                      painPoints: { type: Type.ARRAY, items: { type: Type.STRING } }
                  }
              },
              trajectory: {
                  type: Type.OBJECT,
                  properties: {
                      narrative: { type: Type.STRING },
                      evidencePoints: { type: Type.ARRAY, items: { type: Type.STRING } },
                      momentum: { type: Type.STRING, enum: ["ACCELERATING", "PIVOTING", "STAGNANT"] }
                  }
              },
              emailStructure: {
                  type: Type.OBJECT,
                  properties: {
                      subject: { type: Type.STRING },
                      salutation: { type: Type.STRING },
                      openingHook: { type: Type.STRING },
                      narrativeBridge: { type: Type.STRING },
                      valueProposition: { type: Type.STRING },
                      differentiation: { type: Type.STRING },
                      closingAsk: { type: Type.STRING },
                      signoff: { type: Type.STRING }
                  }
              },
              oneNoteDrafts: {
                  type: Type.ARRAY,
                  items: {
                      type: Type.OBJECT,
                      properties: {
                          title: { type: Type.STRING },
                          content: { type: Type.STRING },
                          tags: { type: Type.ARRAY, items: { type: Type.STRING } }
                      }
                  }
              },
              iteration: { type: Type.NUMBER },
              optimizationNotes: { type: Type.STRING },
              copilotBrief: { 
                  type: Type.OBJECT, 
                  properties: { 
                      prompt: { type: Type.STRING }, 
                      forwardingPrompt: { type: Type.STRING, description: "A prompt for Copilot to help the user forward this analysis to a peer or recruiter with a professional introduction." },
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
      });
  }

  async orchestrateWorkflow(emailContext: any, currentAnalysis: any): Promise<any> {
    const prompt = `
    ROLE: Nexus Orchestrator (Senior Engineering Manager & Career Strategist).
    TASK: Review the generated career strategy against the original job requirements and context.
    
    REQUIREMENTS:
    1. Evaluate if the proposed strategy effectively bridges the candidate's skills with the job's pain points.
    2. Determine if the narrative is compelling, authentic, and free of generic buzzwords.
    3. If the strategy is strong, return "APPROVED" with strategic advice for execution.
    4. If the strategy is weak, generic, or misses the mark, return "REVISE" and provide specific validation flags (e.g., "Missed the requirement for distributed systems", "Tone is too arrogant").
    
    INPUT ARTIFACT (Email/Strategy Draft): 
    ${JSON.stringify(emailContext).substring(0, 3000)}
    
    MARKET ANALYSIS & REQUIREMENTS: 
    ${JSON.stringify(currentAnalysis).substring(0, 3000)}
    
    OUTPUT JSON: { status: "APPROVED"|"REVISE", strategicAdvice: string, validationFlags: string[] }
    `;

    // Note: Orchestration is high-level reasoning but often doesn't require "Deep Thinking" budget.
    // Using QUICK_ANALYSIS to save thinking quota for Strategy/SpinDoctor.
    return this.callDistributor('QUICK_ANALYSIS', prompt, {
        type: Type.OBJECT,
        properties: {
            status: { type: Type.STRING, enum: ["APPROVED", "REVISE"] },
            strategicAdvice: { type: Type.STRING },
            validationFlags: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
    });
  }
}
