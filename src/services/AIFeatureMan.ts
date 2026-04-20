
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

export class AIFeatureMan {
  private static quota: QuotaMetrics = { rpm: 0, tpm: 0, rpd: 0, totalTokens: 0 };
  private static instance: AIFeatureMan;

  public static getInstance(): AIFeatureMan {
      if (!this.instance) {
          this.instance = new AIFeatureMan();
      }
      return this.instance;
  }

  public static getQuotaSnapshot(): QuotaMetrics {
      return this.quota;
  }

  public async callDistributor(action: string, prompt: string | any, schema?: any, priority: 'NORMAL'|'CRITICAL' = 'NORMAL'): Promise<any> {
      // --- UNIFIED PIPELINE ---
      console.log(`[AIFeatureMan] Handing off ${action} to Distributor...`);

      try {
          let finalPrompt = prompt;
          if (typeof prompt === 'string' && action !== 'EMBEDDING' && action !== 'CODE') {
              const systemInstructions = await RoutingService.getSystemInstructions('GEMINI');
              finalPrompt = `${systemInstructions}\n\n${prompt}`;
          }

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
              finalPrompt,
              config,
              priority
          );

          AIFeatureMan.quota.rpm++;
          
          let textContent = '';

          let actualResponse = rawResponse;
          if (rawResponse && typeof rawResponse === 'object' && rawResponse.status === 'SUCCESS' && rawResponse.result !== undefined) {
              actualResponse = rawResponse.result;
          }

          if (actualResponse && typeof actualResponse === 'object') {
              if (actualResponse.candidates && actualResponse.candidates.length > 0 && actualResponse.candidates[0].content?.parts?.[0]?.text) {
                  textContent = actualResponse.candidates[0].content.parts[0].text;
              } else if (actualResponse.text) {
                  textContent = actualResponse.text;
              } else {
                  return actualResponse;
              }
          } else if (typeof actualResponse === 'string') {
              textContent = actualResponse;
          }

          if (schema) {
              const cleanText = textContent.trim()
                .replace(/^```json\s*/, '') 
                .replace(/^```\s*/, '') 
                .replace(/\s*```$/, ''); 

              try {
                  return JSON.parse(cleanText);
              } catch (e) {
                  console.error("JSON Parse Failure in AIFeatureMan. Raw text:", textContent);
                  throw new Error("Received malformed JSON from AI Model.");
              }
          }

          return textContent;

      } catch (error: any) {
          console.error(`[AIFeatureMan] API FAILURE: ${error.message}`);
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

  async modernizeCode(legacyCode: string): Promise<string> {
      const prompt = `Modernize the following legacy code to modern TypeScript/React standards:\n\n${legacyCode}`;
      return this.callDistributor('CODE', prompt);
  }

  public async getEmbedding(text: string, isCritical: boolean = false): Promise<number[]> {
      const response = await Distributor.getInstance().dispatch('EMBEDDING', text, { taskType: 'RETRIEVAL_QUERY' }, isCritical ? 'CRITICAL' : 'NORMAL');
      return response?.result || response;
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
  
  async performResurrection(legacyCode: string): Promise<any> {
    const prompt = `
    ROLE: Senior Software Architect and Legacy Systems Expert.
    TASK: Perform a deep decay analysis of the provided legacy code.
    
    REQUIREMENTS:
    1. Assess the "Health Score" (0-100) based on modernization potential.
    2. Identify specific technical issues (e.g., outdated patterns, security risks).
    3. Determine the overall complexity of modernization.
    
    LEGACY CODE:
    ${legacyCode.substring(0, 5000)}
    
    OUTPUT: JSON Schema { score: number, issues: string[], complexity: string }
    `;
    
    return this.callDistributor('RESURRECT_PROJECT', prompt, {
        type: Type.OBJECT,
        properties: {
            score: { type: Type.NUMBER },
            issues: { type: Type.ARRAY, items: { type: Type.STRING } },
            complexity: { type: Type.STRING }
        }
    }, 'NORMAL');
  }

  async performMarketForensics(jobDescription: string): Promise<JobMarketAnalysis> {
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
      
      CONTENT:
      ${jobDescription.substring(0, 10000)}
      `;
      
      return this.callDistributor('QUICK_ANALYSIS', prompt, {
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

  async generateDrillPlan(jobDescription: string, marketAnalysis: JobMarketAnalysis): Promise<any> {
      const prompt = `
      ROLE: Expert Technical Instructor and Curriculum Designer.
      TASK: Generate a strategic drill plan to prepare the candidate for the role.
      
      REQUIREMENTS:
      1. Extract and rank skills using LLM based on Job Description and Market Analysis.
      2. Categorize each skill by its current stage (1-5).
      3. Assemble a coherent sequence of 2 to 4 micro-tasks or questions for the top 3 critical skills.
      
      JOB DESCRIPTION:
      ${jobDescription.substring(0, 3000)}
      
      MARKET ANALYSIS:
      ${JSON.stringify(marketAnalysis).substring(0, 2000)}
      
      OUTPUT: JSON Schema.
      `;

      const result = await this.callDistributor('QUICK_ANALYSIS', prompt, {
          type: Type.OBJECT,
          properties: {
              plan: {
                  type: Type.ARRAY,
                  items: {
                      type: Type.OBJECT,
                      properties: {
                          skill: { type: Type.STRING },
                          importance: { type: Type.NUMBER },
                          stage: { type: Type.NUMBER },
                          isGap: { type: Type.BOOLEAN },
                          reason: { type: Type.STRING },
                          tasks: { type: Type.ARRAY, items: { type: Type.STRING } }
                      }
                  }
              }
          }
      }, 'NORMAL');
      
      return { status: 'SUCCESS', plan: result.plan };
  }

  async decomposeSkill(skillTag: string, isOnResume: boolean): Promise<any> {
      const prompt = `
      ROLE: Technical Skill Assessor.
      TASK: Decompose the skill "${skillTag}" into its current stage (1-5) and actionable tasks.
      CONTEXT: The candidate ${isOnResume ? "claims" : "does not claim"} this skill on their resume.
      
      OUTPUT: JSON Schema.
      `;

      const result = await this.callDistributor('QUICK_ANALYSIS', prompt, {
          type: Type.OBJECT,
          properties: {
              stage: { type: Type.NUMBER },
              tasks: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
      }, 'NORMAL');

      return { status: 'SUCCESS', ...result };
  }

  async generateReversePrompt(task: string): Promise<any> {
      const prompt = `
      ROLE: Socratic Interviewer.
      TASK: Generate a "Reverse Prompt" for the task: "${task}".
      A Reverse Prompt is a prompt that the user must answer to demonstrate their understanding.
      Also provide a rubric for evaluation.
      
      OUTPUT: JSON Schema.
      `;

      const result = await this.callDistributor('QUICK_ANALYSIS', prompt, {
          type: Type.OBJECT,
          properties: {
              prompt: { type: Type.STRING },
              rubric: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
      }, 'NORMAL');

      return { status: 'SUCCESS', ...result };
  }

  async critiqueAnswer(task: string, userAnswer: string): Promise<any> {
      const prompt = `
      ROLE: Harsh Technical Critic.
      TASK: Critique the user's answer to the task: "${task}".
      User Answer: "${userAnswer}"
      
      REQUIREMENTS:
      1. Provide an edited, high-quality version of the draft.
      2. Provide a rationale for the changes.
      
      OUTPUT: JSON Schema.
      `;

      const result = await this.callDistributor('QUICK_ANALYSIS', prompt, {
          type: Type.OBJECT,
          properties: {
              editedDraft: { type: Type.STRING },
              rationale: { type: Type.STRING }
          }
      }, 'NORMAL');

      return { status: 'SUCCESS', ...result };
  }

  async generatePersonaResponse(persona: string, context: string): Promise<any> {
      const prompt = `
      ROLE: ${persona}.
      TASK: Generate a response based on the context: "${context}".
      
      OUTPUT: JSON Schema.
      `;

      const result = await this.callDistributor('QUICK_ANALYSIS', prompt, {
          type: Type.OBJECT,
          properties: {
              text: { type: Type.STRING }
          }
      }, 'NORMAL');

      return { status: 'SUCCESS', ...result };
  }

  async performProjectAnalysis(projectText: string): Promise<any> {
      const prompt = `
      ROLE: Expert Project Manager and Technical Lead.
      TASK: Analyze this project/task and provide a high-level execution plan.
      
      PROJECT TEXT:
      ${projectText.substring(0, 5000)}
      
      OUTPUT: JSON Schema.
      `;

      const result = await this.callDistributor('QUICK_ANALYSIS', prompt, {
          type: Type.OBJECT,
          properties: {
              analysis: { type: Type.STRING }
          }
      }, 'NORMAL');

      return { status: 'SUCCESS', ...result };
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
