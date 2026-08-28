
import { Type, ThinkingLevel } from "@google/genai";
import { JobMarketAnalysis, SpinResult, ResurrectionResult, AdversaryResult } from '../engine/types';
import { 
    buildSummarizeItemPrompt,
    buildConnectContextDotsPrompt,
    buildValidateJobViabilityPrompt,
    buildNetworkingForensicsPrompt,
    buildChatForensicsPrompt,
    buildChatResponsePrompt,
    buildNetworkingStrategyPrompt,
    buildMarketForensicsPrompt,
    buildDebateStrategyPrompt,
    buildProjectAnalysisPrompt,
    buildResurrectionPrompt,
    buildDrillPlanPrompt,
    buildDecomposeSkillPrompt,
    buildReversePromptPrompt,
    buildCritiqueAnswerPrompt,
    buildOrchestrateWorkflowPrompt,
    buildPersonaResponsePrompt,
    buildOptimizeStrategyPrompt
} from '../prompts';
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

  public async summarizeItemContext(subject: string, sender: string, bodyContent: string, attachments: any[]): Promise<string> {
      const prompt = buildSummarizeItemPrompt(subject, sender, bodyContent, attachments);

        let result;
        try {
            result = await this.callDistributor('SUMMARIZE_CONTEXT', prompt, null);
        } catch(e) {
            console.error("Distributor failed", e);
            return "Failed to summarize Context.";
        }
        
        if (result && result.text) {
            return result.text;
        } else if (result && result.response) {
            return result.response;
        } else if (typeof result === 'string') {
            return result;
        }
        return "Failed to summarize Context.";
  }

  public async connectContextDots(subject: string, type: string, pastedSummary: string): Promise<string> {
      const prompt = buildConnectContextDotsPrompt(subject, type, pastedSummary);

        let result;
        try {
            result = await this.callDistributor('CONNECT_DOTS', prompt, null);
        } catch(e) {
            console.error("Distributor failed", e);
            return "Failed to connect context dots.";
        }
        
        if (result && result.text) {
            return result.text;
        } else if (result && result.response) {
            return result.response;
        } else if (typeof result === 'string') {
            return result;
        }
        return "Failed to connect context dots.";
  }

  public async callDistributor(action: string, prompt: string | any, schema?: any, priority: 'NORMAL'|'CRITICAL' = 'NORMAL'): Promise<any> {
      // --- UNIFIED PIPELINE ---
      console.log(`[AIFeatureMan] Handing off ${action} to Distributor...`);

      try {
          let finalPrompt = prompt;
          let textForSystem = typeof prompt === 'string' ? prompt : (prompt.text || '');
          
          if (textForSystem && action !== 'EMBEDDING' && action !== 'CODE' && action !== 'SUMMARIZE_CONTEXT' && action !== 'CONNECT_DOTS') {
              const systemInstructions = await RoutingService.getSystemInstructions('GEMINI', action);
              const mergedText = `${systemInstructions}\n\n${textForSystem}`;
              
              if (typeof prompt === 'string') {
                  finalPrompt = mergedText;
              } else {
                  finalPrompt = {
                      ...prompt,
                      text: mergedText,
                      contents: [{ parts: [{ text: mergedText }] }]
                  };
              }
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
              let cleanText = textContent.trim();
              
              // Find JSON code block if present (closed)
              const codeBlockMatch = cleanText.match(/```(?:json)?\s*([\s\S]*?)```/);
              if (codeBlockMatch && codeBlockMatch[1]) {
                  cleanText = codeBlockMatch[1].trim();
              } else {
                  // If there's an open code block without a closing one, slice after it
                  const openBlockMatch = cleanText.match(/```(?:json)?\s*/);
                  if (openBlockMatch && openBlockMatch.index !== undefined) {
                      cleanText = cleanText.substring(openBlockMatch.index + openBlockMatch[0].length).trim();
                  }

                  // Fallback: try to grab first { to last }, or first [ to last ]
                  const firstBrace = cleanText.indexOf('{');
                  const lastBrace = cleanText.lastIndexOf('}');
                  const firstBracket = cleanText.indexOf('[');
                  const lastBracket = cleanText.lastIndexOf(']');
                  
                  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
                      if (firstBracket === -1 || firstBrace < firstBracket) {
                          cleanText = cleanText.substring(firstBrace, lastBrace + 1);
                      }
                  }
                  if (firstBracket !== -1 && lastBracket !== -1 && lastBracket > firstBracket) {
                      if (firstBrace === -1 || firstBracket < firstBrace) {
                          cleanText = cleanText.substring(firstBracket, lastBracket + 1);
                      }
                  }
              }

              try {
                  return JSON.parse(cleanText);
              } catch (e) {
                  console.warn("[AIFeatureMan] Standard parse failed, executing robust recovery pipeline...");
                  try {
                      return this.robustParseJson(cleanText);
                  } catch (recoveryError: any) {
                      console.error("JSON Parse Failure in AIFeatureMan even after recovery of raw text:", textContent, "Error:", recoveryError.message);
                      throw new Error("Received malformed JSON from AI Model.");
                  }
              }
          }

          return textContent;

      } catch (error: any) {
          console.error(`[AIFeatureMan] API FAILURE: ${error.message}`);
          throw error;
      }
  }

  private repairTruncatedJson(input: string): string {
      let inString = false;
      let escaped = false;
      const stack: string[] = [];

      for (let i = 0; i < input.length; i++) {
          const char = input[i];
          if (escaped) {
              escaped = false;
              continue;
          }
          if (char === '\\') {
              escaped = true;
              continue;
          }
          if (char === '"') {
              inString = !inString;
              continue;
          }
          if (!inString) {
              if (char === '{' || char === '[') {
                  stack.push(char);
              } else if (char === '}') {
                  if (stack[stack.length - 1] === '{') stack.pop();
              } else if (char === ']') {
                  if (stack[stack.length - 1] === '[') stack.pop();
              }
          }
      }

      let result = input;
      if (inString) {
          if (result.endsWith('\\')) result = result.slice(0, -1);
          result += '"';
      }

      while (true) {
          const trimmed = result.trim();
          if (trimmed.endsWith(',') || trimmed.endsWith(':')) {
              result = trimmed.slice(0, -1);
          } else {
              break;
          }
      }

      while (stack.length > 0) {
          const openChar = stack.pop();
          if (openChar === '{') result += '}';
          else if (openChar === '[') result += ']';
      }

      return result;
  }

  private robustParseJson(raw: string): any {
      let cleaned = raw.trim();
      
      // Clear out any unclosed markdown block backticks
      if (cleaned.startsWith('```')) {
          cleaned = cleaned.replace(/^```(?:json)?\s*/i, '');
      }
      if (cleaned.endsWith('```')) {
          cleaned = cleaned.substring(0, cleaned.length - 3).trim();
      }

      // Find the starting bracket/brace
      const firstBrace = cleaned.indexOf('{');
      const firstBracket = cleaned.indexOf('[');
      let startIdx = -1;
      let expectedEnd = '';

      if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
          startIdx = firstBrace;
          expectedEnd = '}';
      } else if (firstBracket !== -1) {
          startIdx = firstBracket;
          expectedEnd = ']';
      }

      if (startIdx === -1) {
          throw new Error("No JSON boundaries found");
      }

      let jsonCandidate = cleaned.substring(startIdx);
      let temp = jsonCandidate;

      while (temp.length > 0) {
          const candidate = this.repairTruncatedJson(temp);
          try {
              return JSON.parse(candidate);
          } catch {
              // Try to find the last comma and slice there to eliminate the dangling/partial field
              const lastComma = temp.lastIndexOf(',');
              if (lastComma !== -1 && lastComma < temp.length) {
                  temp = temp.substring(0, lastComma);
              } else {
                  break;
              }
          }
      }

      if (expectedEnd === '}') {
          return {};
      } else {
          return [];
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
      const prompt = buildValidateJobViabilityPrompt(jobDescription);
      
      return this.callDistributor('QUICK_ANALYSIS', prompt, {
         type: Type.OBJECT,
         properties: {
             viabilityScore: { type: Type.NUMBER },
             isGhost: { type: Type.BOOLEAN },
             reason: { type: Type.STRING }
         }
     });
  }
  
  async performNetworkingForensics(targetProfile: string): Promise<any> {
      const ragContext = await RoutingService.getRagContext(targetProfile);
      const prompt = buildNetworkingForensicsPrompt(targetProfile);
      return this.callDistributor('QUICK_ANALYSIS', { lowLatency: prompt, highFidelity: prompt, ragContext }, {
          type: Type.OBJECT,
          properties: {
              targetGoals: { type: Type.ARRAY, items: { type: Type.STRING } },
              connections: { type: Type.ARRAY, items: { type: Type.STRING } },
              painPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
              writingStyle: { type: Type.STRING },
              skillLevel: { type: Type.STRING },
              summary: { type: Type.STRING }
          }
      });
  }

  async performChatForensics(transcript: string): Promise<any> {
      const ragContext = await RoutingService.getRagContext(transcript);
      const prompt = buildChatForensicsPrompt(transcript);
      return this.callDistributor('QUICK_ANALYSIS', { lowLatency: prompt, highFidelity: prompt, ragContext }, {
          type: Type.OBJECT,
          properties: {
              topics: { type: Type.ARRAY, items: { type: Type.STRING } },
              questions: { type: Type.ARRAY, items: { type: Type.STRING } },
              writingStyle: { type: Type.STRING },
              skillLevel: { type: Type.STRING },
              glossary: { 
                  type: Type.ARRAY, 
                  items: { 
                      type: Type.OBJECT,
                      properties: {
                          term: { type: Type.STRING },
                          laymanDefinition: { type: Type.STRING },
                          analogy: { type: Type.STRING }
                      }
                  } 
              },
              tone: { type: Type.STRING },
              summary: { type: Type.STRING }
          }
      });
  }

  async performChatResponse(transcript: string, forensics: any, userDirectives: string): Promise<any> {
      const queryContext = userDirectives ? userDirectives : transcript;
      const ragContext = await RoutingService.getRagContext(queryContext, true);
      
      const prompt = buildChatResponsePrompt(transcript, forensics, userDirectives);
      
      return this.callDistributor('QUICK_ANALYSIS', { lowLatency: prompt, highFidelity: prompt, ragContext }, {
          required: ["drafts", "strategy"],
          type: Type.OBJECT,
          properties: {
             drafts: { 
                 type: Type.ARRAY, 
                 items: { 
                     type: Type.OBJECT, 
                     properties: { 
                         name: { type: Type.STRING }, 
                         content: { type: Type.STRING },
                         rationale: { type: Type.STRING }
                     } 
                 } 
             },
             strategy: { type: Type.STRING },
             copilotBrief: {
                 type: Type.OBJECT, 
                 properties: { 
                     prompt: { type: Type.STRING }
                 }
             }
          }
      });
  }

  async performNetworkingSpinDoctor(targetProfile: string, forensics: any, userIdea: string, actionType: 'invite_someone' | 'handle_invite' | 'field_response' = 'handle_invite'): Promise<any> {
      const queryContext = userIdea ? userIdea : targetProfile;
      let ragContext = await RoutingService.getRagContext(queryContext, actionType === 'field_response');
      ragContext += "\n\nPRIORITY OVERRIDE: Weight the targetProfile equally against the RAG context.";
      
      let modeSpecificReq = "";
      console.log(modeSpecificReq);
      if (actionType === 'invite_someone') {
          modeSpecificReq = "2. Draft a short, snappy, irresistible cold outreach message (for LinkedIn or Email), leading with value or a shared pain point.";
      } else if (actionType === 'field_response') {
          modeSpecificReq = "2. Draft a precise, context-aware reply to the ongoing chat transcript. Address any questions directly using the provided eRAG background knowledge. Match the conversational tone.";
      } else {
          modeSpecificReq = "2. Disguise this pitch within a concise response thanking the inviter and inquiring what prompted the invite (e.g., projects or questions).";
      }

      const prompt = buildNetworkingStrategyPrompt(targetProfile, forensics, userIdea, modeSpecificReq);
      
      return this.callDistributor('DEEP_REASONING', { lowLatency: prompt, highFidelity: prompt, ragContext }, {
          required: ["strategy", "trajectory", "emailStructure"],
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
                      forwardingPrompt: { type: Type.STRING },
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

  async performResurrection(legacyCode: string): Promise<any> {
    const prompt = buildResurrectionPrompt(legacyCode);
    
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
      const ragContext = await RoutingService.getRagContext(jobDescription);
      const prompt = buildMarketForensicsPrompt(jobDescription);
      
      return this.callDistributor('QUICK_ANALYSIS', { lowLatency: prompt, highFidelity: prompt, ragContext }, {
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
- Available Repositories (GitHub & VSO): ${repos}
- Available StackExchange Answers: ${answers}
- Modernization Strategy: ${typeof projectContext.modernizationStrategy === 'string' ? projectContext.modernizationStrategy : JSON.stringify(projectContext.modernizationStrategy)}
          `.trim();
      }
      
      const prompt = buildDebateStrategyPrompt(jobDescription, contextStr);
      
      return this.callDistributor('DEEP_REASONING', { lowLatency: prompt, highFidelity: prompt, ragContext: await RoutingService.getRagContext(jobDescription) }, {
          required: ["strategy", "trajectory", "emailStructure"],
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
      const prompt = buildDrillPlanPrompt(jobDescription, marketAnalysis);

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
      const prompt = buildDecomposeSkillPrompt(skillTag, isOnResume);

      const result = await this.callDistributor('QUICK_ANALYSIS', prompt, {
          type: Type.OBJECT,
          properties: {
              stage: { type: Type.NUMBER },
              tasks: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
      }, 'NORMAL');

      return { status: 'SUCCESS', ...result };
  }

  public async scheduleDrillTask(accessToken: string, title: string, body: string, stage: number, skill: string): Promise<any> {
      const response = await fetch('/api/tasks/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accessToken,
          title,
          body,
          categories: ['Skill Drill', `Stage ${stage}`],
          customProperties: { skill, stage }
        })
      });
      return response.json();
  }

  async generateReversePrompt(task: string): Promise<any> {
      const prompt = buildReversePromptPrompt(task);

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
      const prompt = buildCritiqueAnswerPrompt(task, userAnswer);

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
      const prompt = buildPersonaResponsePrompt(persona, context);

      const result = await this.callDistributor('QUICK_ANALYSIS', prompt, {
          type: Type.OBJECT,
          properties: {
              text: { type: Type.STRING }
          }
      }, 'NORMAL');

      return { status: 'SUCCESS', ...result };
  }

  async performProjectAnalysis(projectText: string, attachments: any[] = []): Promise<any> {
      const promptText = buildProjectAnalysisPrompt(projectText);

      let promptPayload: any = promptText;
      if (attachments && attachments.length > 0) {
          promptPayload = {
              text: promptText,
              attachments: attachments.map(att => ({
                  name: att.name,
                  mimeType: att.contentType,
                  data: att.contentBytes
              }))
          };
      }

      const result = await this.callDistributor('QUICK_ANALYSIS', promptPayload, {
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
      const prompt = buildOptimizeStrategyPrompt(currentStrategy, damages);

      return this.callDistributor('DEEP_REASONING', prompt, {
          required: ["strategy", "trajectory", "emailStructure"],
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
    const prompt = buildOrchestrateWorkflowPrompt(emailContext, currentAnalysis);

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
