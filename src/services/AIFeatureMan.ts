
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
          let textForSystem = typeof prompt === 'string' ? prompt : (prompt.text || '');
          
          if (textForSystem && action !== 'EMBEDDING' && action !== 'CODE') {
              const systemInstructions = await RoutingService.getSystemInstructions('GEMINI');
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
  
  async performNetworkingForensics(targetProfile: string): Promise<any> {
      const ragContext = await RoutingService.getRagContext(targetProfile);
      const prompt = `
      [SYSTEM: CLINICAL_JSON_ONLY]: You are strictly forbidden from "thinking out loud" or echoing internal reasoning into the output. You MUST output ONLY valid JSON.
      ROLE: Expert Strategic Networker.
      TASK: Analyze this target profile, invite message, or chat transcript and draw connections to the user's documented background (eRAG).
      
      REQUIREMENTS:
      1. Analyze what the target person is trying to achieve based on their profile or messages.
      2. If this is a chat transcript, identify any direct questions asked of the user.
      3. Draw concrete connections between the user's documented skills/background and the target's needs or questions.
      4. Identify potential pain points the target might be facing.
      5. Analyze their writing style (tone, vocabulary, complexity) and assess their likely skill level/seniority.
      
      TARGET DATA:
      ${targetProfile.substring(0, 5000)}
      `;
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
      const prompt = `
      [SYSTEM: CLINICAL_JSON_ONLY]: You are strictly forbidden from "thinking out loud" or echoing internal reasoning into the output. You MUST output ONLY valid JSON.
      ROLE: Expert Communications Analyzer.
      TASK: Analyze this chat transcript, extract key questions and topics, and build a glossary of jargon, ideas, and concepts found in the chat.
      
      REQUIREMENTS:
      1. Identify the core topics discussed in the transcript.
      2. Extract any direct questions or implied needs directed at the user.
      3. Determine the tone and sentiment of the conversation.
      4. Provide a brief summary of the state of the conversation.
      5. Analyze their writing style (tone, vocabulary, complexity) and assess their likely skill level/seniority.
      6. Create a Glossary of any technical jargon, concepts, or ideas mentioned in the chat.
         Explain these in layman's terms AND apply analogies grounded in the provided eRAG context (e.g. theory or tech the user already knows).
      
      CHAT TRANSCRIPT:
      ${transcript.substring(0, 5000)}
      `;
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
      
      const prompt = `
      [SYSTEM: CLINICAL_JSON_ONLY]: You are strictly forbidden from "thinking out loud" or echoing internal reasoning into the output. You MUST output ONLY valid JSON.
      ROLE: Strategic Communications Ghostwriter.
      TASK: Generate a precise, context-aware reply to an ongoing chat transcript.
      
      REQUIREMENTS:
      1. Use the "user directives" to guide the response (e.g. answers to questions, key points to make).
      2. Match the conversational tone analyzed from the transcript, but HEAVILY reference the RAG context to adopt the user's exact writing styles, persona, and skill level.
      3. Ensure the drafts match the 'Skill Level' (e.g., Junior vs Senior) identified in forensics.
      4. Structure the draft naturally for a chat medium (Slack, Teams, LinkedIn message) - short, direct, no formal email signatures.
      5. Create 2-3 different draft options (e.g. one concise/direct, one more detailed, one deferring).
      6. Include a "Copilot Brief" if the user wants to use Copilot to further refine the chat response.
      7. STRICT GROUNDING: Ensure any claims or answers are grounded in the user's RAG context if applicable. Use the generated glossary concepts if appropriate.
      
      CHAT TRANSCRIPT: ${transcript.substring(0, 3000)}
      FORENSICS / GLOSSARY: ${JSON.stringify(forensics).substring(0, 2500)}
      USER DIRECTIVES: ${userDirectives}
      
      OUTPUT: JSON Schema.
      `;
      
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
      const ragContext = await RoutingService.getRagContext(queryContext, actionType === 'field_response');
      
      let modeSpecificReq = "";
      if (actionType === 'invite_someone') {
          modeSpecificReq = "2. Draft a short, snappy, irresistible cold outreach message (for LinkedIn or Email), leading with value or a shared pain point.";
      } else if (actionType === 'field_response') {
          modeSpecificReq = "2. Draft a precise, context-aware reply to the ongoing chat transcript. Address any questions directly using the provided eRAG background knowledge. Match the conversational tone.";
      } else {
          modeSpecificReq = "2. Disguise this pitch within a concise response thanking the inviter and inquiring what prompted the invite (e.g., projects or questions).";
      }

      const prompt = `
      [SYSTEM: CLINICAL_JSON_ONLY]: You are strictly forbidden from "thinking out loud" or echoing internal reasoning into the output. You MUST output ONLY valid JSON.
      ROLE: Elite Career Spin Doctor and Strategic Communicator.
      TASK: Generate a narrative strategy and professional outreach/response for networking.
      
      REQUIREMENTS:
      1. Refine the user's "layman terms" idea into a compelling, professionally appealing description.
      ${modeSpecificReq}
      3. Structure the output EXACTLY like the Debate Strategy (SpinResult), providing the same narrative angles and Copilot Brief for easy pasting into LinkedIn or Email.
      
      TARGET PROFILE: ${targetProfile.substring(0, 3000)}
      FORENSICS / PAIN POINTS: ${JSON.stringify(forensics).substring(0, 1500)}
      USER'S IDEA (Layman Terms): ${userIdea}
      
      OUTPUT: JSON Schema (SpinResult format).
      `;
      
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
      const ragContext = await RoutingService.getRagContext(jobDescription);
      const prompt = `
      [SYSTEM: CLINICAL_JSON_ONLY]: You are strictly forbidden from "thinking out loud" or echoing internal reasoning into the output. You MUST output ONLY valid JSON.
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
      8. STRICT GROUNDING: Any suggested drafts, prompts, or briefs must draw EXCLUSIVELY from the user's documented skill set and pre-skill evidence (eRAG). The user must be able to explain all references on the spot using fundamental concepts they have personally mapped. Do not hallucinate experience.
      
      CONTENT:
      ${jobDescription.substring(0, 10000)}
      `;
      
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
- Available Repositories (GitHub & VSO): ${repos.substring(0, 1500)}
- Available StackExchange Answers: ${answers.substring(0, 1000)}
- Modernization Strategy: ${typeof projectContext.modernizationStrategy === 'string' ? projectContext.modernizationStrategy : JSON.stringify(projectContext.modernizationStrategy)}
          `.trim();
      }
      
      const prompt = `
      [SYSTEM: CLINICAL_JSON_ONLY]: You are strictly forbidden from "thinking out loud" or echoing internal reasoning into the output. You MUST output ONLY valid JSON.
      ROLE: Elite Career Spin Doctor and Product Strategist.
      TASK: Generate a narrative strategy to bridge the candidate's history with the target JD.
      REQUIREMENTS:
      1. Create a structured email response broken into specific psychological components.
      2. Create 3 distinct "OneNote" page drafts representing different angles/personas.
      3. The PROJECT CONTEXT describes an existing, simple, useful project from the user's RAG context that demonstrates their skills. Do not invent new projects.
      4. Clearly articulate the *pain point* this project addressed.
      5. Weave a narrative showing how the candidate's past atomic skills (from their actual GitHub/VSO repos and StackExchange answers) uniquely qualify them for the employer.
      6. NEW: Generate a "Copilot Brief" for the final drafting stage.
         - Include a high-fidelity prompt for Copilot to draft the final email or response based on this strategy.
         - The prompt should be written so that the user can paste it into Copilot to get a near-perfect draft.
         - List key narrative hooks and key facts to emphasize.
         - Suggest 2 specific draft titles.
      7. STRICT GROUNDING: Every nuance and adjustment in the narrative must be exclusively based on the user's actual skill set and pre-skill evidence (eRAG). Reference fundamental concepts and theories the user has personally compiled. Do not add unexplainable details. The user must be able to confidently answer questions purely from their existing knowledge map.
      
      JOB DESCRIPTION:
      ${jobDescription.substring(0, 3000)}
      
      MARKET ANALYSIS:
      ${JSON.stringify(analysis).substring(0, 1500)}
      
      ${contextStr}
      
      OUTPUT: JSON Schema (SpinResult).
      `;
      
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

  async performProjectAnalysis(projectText: string, attachments: any[] = []): Promise<any> {
      const promptText = `
      [SYSTEM: CLINICAL_JSON_ONLY]: You are strictly forbidden from "thinking out loud" or echoing internal reasoning into the output. You MUST output ONLY valid JSON.
      ROLE: Expert Project Manager and Technical Lead.
      TASK: Analyze this project/task and provide a high-level execution plan.
      
      REQUIREMENTS:
      1. Provide a high-level execution plan.
      2. STRICT GROUNDING: Explain the execution plan strictly in terms of the pre-skills and related materials in the user's RAG and eRAG context. The user must be able to inherently understand and explain the nuances of the plan based on their factual skill set and fundamental maps.
      
      PROJECT TEXT:
      ${projectText.substring(0, 5000)}
      
      OUTPUT: JSON Schema.
      `;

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
      5. STRICT GROUNDING: Maintain absolute grounding in the user's actual documented skill set and pre-skill evidence (eRAG). Do not include any claims or technical references that the user cannot explain on the spot using their mapped fundamental concepts.
      
      [TAG: OPTIMIZE_STRATEGY]
      `;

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
