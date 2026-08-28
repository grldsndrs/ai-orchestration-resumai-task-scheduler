import { GraphUtility } from './graphUtility.js';
import { OPERATIONS_GOVERNOR_COMMS_CONSULTED, OPERATIONS_GOVERNOR_COMMS_INFORMED } from './prompts.js';

export class PersonaRegistryService {
    static cache = new Map();

    static async getPersonaConfig(accessToken, personaName, conversationId = null) {
        let contacts = await GraphUtility.getPersonaContacts(accessToken);
        let contact = contacts.find(c => c.givenName === personaName || c.displayName === personaName);

        if (!contact) {
            await this.bootstrapPersonas(accessToken);
            contacts = await GraphUtility.getPersonaContacts(accessToken);
            contact = contacts.find(c => c.givenName === personaName || c.displayName === personaName);
        }

        let config = {
            instructed: '',
            consultedInstruction: '',
            informedInstruction: '',
            temperature: null,
            configOverrides: []
        };

        if (contact) {
            let isTuningActive = true;
            const overrides = contact.emailAddresses ? contact.emailAddresses.map(e => e.address) : [];
            
            for (const override of overrides) {
                let str = override;
                if (str.includes('@')) str = str.split('@')[0];
                
                const parseDateRobust = (dStr) => {
                    const parsed = new Date(dStr);
                    if (!isNaN(parsed)) return parsed;
                    const parts = dStr.split(/[-/]/);
                    if (parts.length === 3) {
                        const mdy = new Date(`${parts[0]}/${parts[1]}/${parts[2]}`);
                        if (!isNaN(mdy)) return mdy;
                        const dmy = new Date(`${parts[1]}/${parts[0]}/${parts[2]}`);
                        if (!isNaN(dmy)) return dmy;
                    }
                    return null;
                };

                if (str.startsWith('startDate=')) {
                    const dateStr = str.substring('startDate='.length);
                    if (dateStr.toUpperCase() === 'NA') {
                        isTuningActive = false;
                    } else {
                        const startDate = parseDateRobust(dateStr);
                        if (startDate && new Date() < startDate) {
                            isTuningActive = false;
                        }
                    }
                }
                
                if (str.startsWith('endDate=')) {
                    const dateStr = str.substring('endDate='.length);
                    if (dateStr.toUpperCase() !== 'NA') {
                        const endDate = parseDateRobust(dateStr);
                        if (endDate && new Date() > endDate) {
                            isTuningActive = false;
                        }
                    }
                }
                
                if (str.startsWith('PRESENCE_PENALTY=')) {
                    config.presencePenalty = parseFloat(str.substring('PRESENCE_PENALTY='.length));
                }
                if (str.startsWith('FREQUENCY_PENALTY=')) {
                    config.frequencyPenalty = parseFloat(str.substring('FREQUENCY_PENALTY='.length));
                }
            }

            if (isTuningActive) {
                config.instructed = contact.personalNotes || '';
                config.consultedInstruction = contact.businessAddress?.street || '';
                config.informedInstruction = contact.homeAddress?.street || '';
                config.temperature = contact.spouseName ? parseFloat(contact.spouseName) : null;
                config.configOverrides = overrides;
            }
        }

        let preambleContext = '';
        if (conversationId && (config.consultedInstruction || config.informedInstruction)) {
            const rawComms = await GraphUtility.queryPersonaCommsFolder(accessToken, personaName, conversationId);
            if (rawComms && rawComms.length > 0) {
                // Intelligent Filtering Strategy: dynamically slice the context to heavily reduce context bloat
                const recentComms = rawComms.sort((a, b) => new Date(b.receivedDateTime) - new Date(a.receivedDateTime)).slice(0, 5);
                
                let commsText = recentComms.map(c => `[Subject: ${c.subject}]\n${c.bodyPreview}`).join('\n\n');
                
                preambleContext = `\n\n--- REQUIRED CONTEXT FROM COMMS FOLDER ---\n${commsText}\n------------------------------------------`;
            }
        }

        const preamble = this.constructPreamble(personaName, config) + preambleContext;

        return {
            preamble,
            temperature: config.temperature,
            presencePenalty: config.presencePenalty,
            frequencyPenalty: config.frequencyPenalty,
            configOverrides: config.configOverrides
        };
    }

    static constructPreamble(personaName, config) {
        let text = `[PREAMBLE FOR: ${personaName}]\n`;
        if (config.instructed) {
            text += `\n[SUPPLEMENTAL TUNING]:\n${config.instructed}\n`;
        }
        if (config.consultedInstruction) {
            text += `\n[CONSULTED COMMS EXPECTATIONS]:\n${config.consultedInstruction}\n`;
        }
        if (config.informedInstruction) {
            text += `\n[INFORMED COMMS EXPECTATIONS]:\n${config.informedInstruction}\n`;
        }
        return text;
    }

    static async bootstrapPersonas(accessToken) {
        const defaults = [
            {
                givenName: 'Analyst',
                instructed: "Use this Contact field for lightweight, durable user preferences (e.g. 'Always use SI units'). Defaults to core prompt if empty.",
                consulted: "Retrieve your Consulted Comms posts from your individualized Nexus/Analyst/Comms folder to inform and landmark your unique perspective. These represent you saying 'I told this persona this analytical decision/schema in that context at this time.' Contextualize this past guidance against the current task at hand.",
                informed: "Monitor your individualized Nexus/Analyst/Comms folder to understand your unique situational awareness. These posts state a thing happened (e.g., a system state change) that may or may not affect your analytical modeling. Contextualize this information with the task at hand.",
                temperature: "0.1",
                configOverrides: ["MANUAL_GATE_ALLOW=true@config.local"]
            },
            {
                givenName: 'PublicRelations',
                instructed: "Use this Contact field for lightweight, durable user preferences (e.g. 'Always use AP style'). Defaults to core prompt if empty.",
                consulted: "Retrieve your Consulted Comms posts from your individualized Nexus/PublicRelations/Comms folder to inform and landmark your unique perspective. These represent you saying 'I told this persona this narrative framing or toning decision in that context at this time.' Contextualize these past directions with the current drafting task at hand.",
                informed: "Monitor your individualized Nexus/PublicRelations/Comms folder to understand your unique situational awareness. These posts state a thing happened (e.g., a market shift or vocabulary update) that may or may not affect your external messaging. Contextualize this information with the task at hand.",
                temperature: "0.15",
                configOverrides: ["MANUAL_GATE_ALLOW=true@config.local"]
            },
            {
                givenName: 'Architect',
                instructed: "Use this Contact field for lightweight, durable user preferences (e.g. 'Prefer absolute paths'). Defaults to core prompt if empty.",
                consulted: "Retrieve your Consulted Comms posts from your individualized Nexus/Architect/Comms folder to inform and landmark your unique perspective. These represent you saying 'I told this persona this architectural boundary or constraint in that context at this time.' Contextualize these past mandates with the current scripting task at hand.",
                informed: "Monitor your individualized Nexus/Architect/Comms folder to understand your unique situational awareness. These posts state a thing happened (e.g., an API deprecation or security upgrade) that may or may not affect your infrastructure planning. Contextualize this information with the task at hand.",
                temperature: "0.4",
                configOverrides: ["MANUAL_GATE_ALLOW=true@config.local"]
            },
            {
                givenName: 'Printer Finalizer',
                instructed: "Use this Contact field for lightweight, durable user preferences. Defaults to core prompt if empty.",
                consulted: "Retrieve your Consulted Comms posts from your individualized Nexus/Printer Finalizer/Comms folder to inform and landmark your unique perspective. These represent you saying 'I told this persona this finalizer handoff rule or print layout parameter in that context at this time.' Contextualize these past packaging decisions with the current printing task at hand.",
                informed: "Monitor your individualized Nexus/Printer Finalizer/Comms folder to understand your unique situational awareness. These posts state a thing happened (e.g., a passive layout constraint changed) that may or may not affect your final refinement. Contextualize this information with the task at hand.",
                temperature: "0.15",
                configOverrides: ["MANUAL_GATE_ALLOW=true@config.local"]
            },
            {
                givenName: 'Strategist',
                instructed: "Use this Contact field for lightweight, durable user preferences (e.g. 'Focus on high leverage'). Defaults to core prompt if empty.",
                consulted: "Retrieve your Consulted Comms posts from your individualized Nexus/Strategist/Comms folder to inform and landmark your unique perspective. These represent you saying 'I told this persona this strategic priority or risk mapping in that context at this time.' Contextualize these past decisions with the current tactical planning at hand.",
                informed: "Monitor your individualized Nexus/Strategist/Comms folder to understand your unique situational awareness. These posts state a thing happened (e.g., a condition changed or a timeline shifted) that may or may not affect your strategic orientation. Contextualize this information with the task at hand.",
                temperature: "0.7",
                configOverrides: ["MANUAL_GATE_ALLOW=true@config.local"]
            },
            {
                givenName: 'Clerk',
                instructed: "Use this Contact field for lightweight, durable user preferences. Defaults to core prompt if empty.",
                consulted: "Retrieve your Consulted Comms posts from your individualized Nexus/Clerk/Comms folder to inform and landmark your unique perspective. These represent you saying 'I told this persona this dependency clarification or ingestion preference in that context at this time.' Contextualize these past directions with the current inventory task at hand.",
                informed: "Monitor your individualized Nexus/Clerk/Comms folder to understand your unique situational awareness. These posts state a thing happened (e.g., a BOM item arrived or a blocker was reported) that may or may not affect your task unblocking process. Contextualize this information with the task at hand.",
                temperature: "0.1",
                configOverrides: ["MANUAL_GATE_ALLOW=true@config.local"]
            },
            {
                givenName: 'OperationsGovernor',
                instructed: "Use this Contact field for lightweight, durable user preferences. Defaults to core prompt if empty.",
                consulted: OPERATIONS_GOVERNOR_COMMS_CONSULTED,
                informed: OPERATIONS_GOVERNOR_COMMS_INFORMED,
                temperature: "0.1",
                configOverrides: ["MANUAL_GATE_ALLOW=true@config.local"]
            }
        ];

        for (const p of defaults) {
            try {
                await GraphUtility.safeCreateOrUpdatePersonaContact(accessToken, p);
            } catch (e) {
                console.warn(`Failed to bootstrap ${p.givenName}:`, e);
            }
        }
    }
}
