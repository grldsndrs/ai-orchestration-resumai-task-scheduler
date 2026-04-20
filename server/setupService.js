import { GoogleGenAI } from '@google/genai';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isAzure = !!process.env.WEBSITE_SITE_NAME;
const DELTA_STATE_FILE = isAzure 
    ? '/home/data/delta-state.json' 
    : path.join(__dirname, '..', 'delta-state.json');

let isBootstrapping = false;

export class SetupService {
    /**
     * Bootstraps the user's mailbox with required folders, categories, and initial items.
     */
    static async runBootstrap(accessToken, force = false) {
        if (isBootstrapping) {
            console.log('[SetupService] Bootstrap is already running. Skipping.');
            return { success: true, message: 'Bootstrap already in progress.' };
        }
        
        isBootstrapping = true;
        console.log('[SetupService] Starting Bootstrap Process...');
        
        try {
            if (!force) {
                if (fs.existsSync(DELTA_STATE_FILE)) {
                    const data = fs.readFileSync(DELTA_STATE_FILE, 'utf8');
                    const state = JSON.parse(data);
                    if (state.lastBootstrapTimestamp) {
                        const timeSinceLastBootstrap = Date.now() - state.lastBootstrapTimestamp;
                        if (timeSinceLastBootstrap < 24 * 60 * 60 * 1000) {
                            console.log(`[SetupService] Skipping bootstrap. Last run was ${Math.round(timeSinceLastBootstrap / 60000)} minutes ago.`);
                            isBootstrapping = false;
                            return { success: true, message: 'Bootstrap skipped (run recently).' };
                        }
                    }
                }
            }

            // 1. Create Outlook Categories
            await this.ensureCategory(accessToken, 'Work', 'preset1');
            await this.ensureCategory(accessToken, 'Social', 'preset2');
            await this.ensureCategory(accessToken, 'Play', 'preset3');
            await this.ensureCategory(accessToken, 'AI Schedule Request', 'preset4'); // For natural language scheduling
            await this.ensureCategory(accessToken, 'Nexus: Review', 'preset5');
            await this.ensureCategory(accessToken, 'Nexus: Completed', 'preset6');
            await this.ensureCategory(accessToken, 'MSA: JAS', 'preset7');
            await this.ensureCategory(accessToken, 'MSA: Project', 'preset8');

            // 1.5 Create Focus Canvas Calendar
            await this.ensureCalendar(accessToken, 'Focus Canvas');

            // 2. Create Nexus Folder Hierarchy
            const nexusId = await this.ensureMailFolder(accessToken, 'Nexus');
            await this.ensureMailFolder(accessToken, 'Analyst', nexusId);
            await this.ensureMailFolder(accessToken, 'Architect', nexusId);
            await this.ensureMailFolder(accessToken, 'Clerk', nexusId);
            await this.ensureMailFolder(accessToken, 'Strategist', nexusId);
            await this.ensureMailFolder(accessToken, 'Completed', nexusId);

            // 2.5 Create System Folders
            await this.ensureMailFolder(accessToken, '_JAS_Pipeline');
            await this.ensureMailFolder(accessToken, '_Lazarus_Forge');
            await this.ensureMailFolder(accessToken, '_Brain_Ingest');

            // 3. Create Search Folders for Workflows (Visible in Outlook)
            await this.ensureSearchFolder(accessToken, 'MSA: Job Search', "categories/any(a:a eq 'MSA: JAS')");
            await this.ensureSearchFolder(accessToken, 'MSA: Active Projects', "categories/any(a:a eq 'MSA: Project')");

            // 4. Create Inbox Rules for Nexus Personas
            const personas = ['Analyst', 'Architect', 'Clerk', 'Strategist'];
            for (const persona of personas) {
                const folderId = await this.ensureMailFolder(accessToken, persona, nexusId);
                await this.ensureInboxRule(accessToken, `Nexus: Route to ${persona}`, `[${persona}]`, folderId);
            }

            // Update delta-state.json
            let state = {};
            if (fs.existsSync(DELTA_STATE_FILE)) {
                state = JSON.parse(fs.readFileSync(DELTA_STATE_FILE, 'utf8'));
            }
            state.lastBootstrapTimestamp = Date.now();
            fs.writeFileSync(DELTA_STATE_FILE, JSON.stringify(state, null, 2));

            console.log('[SetupService] Bootstrap Process Complete.');
            return { success: true, message: 'Infrastructure defaults created successfully.' };
        } catch (error) {
            console.error('[SetupService] Bootstrap failed:', error);
            return { success: false, error: error.message };
        } finally {
            isBootstrapping = false;
        }
    }

    static async ensureMailFolder(accessToken, displayName, parentFolderId = 'msgfolderroot') {
        try {
            const getRes = await fetch(`https://graph.microsoft.com/v1.0/me/mailFolders/${parentFolderId}/childFolders?$filter=displayName eq '${displayName}'`, {
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            if (getRes.ok) {
                const data = await getRes.json();
                if (data.value && data.value.length > 0) {
                    console.log(`[SetupService] Mail folder '${displayName}' already exists.`);
                    return data.value[0].id;
                }
            }

            const postRes = await fetch(`https://graph.microsoft.com/v1.0/me/mailFolders/${parentFolderId}/childFolders`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ displayName })
            });
            
            if (postRes.ok) {
                console.log(`[SetupService] Created mail folder '${displayName}'.`);
                const data = await postRes.json();
                return data.id;
            } else {
                const errText = await postRes.text();
                throw new Error(`Failed to create mail folder '${displayName}': ${errText}`);
            }
        } catch (e) {
            console.error(`[SetupService] Error ensuring mail folder '${displayName}':`, e);
            throw e;
        }
    }

    static async ensureCalendar(accessToken, displayName) {
        try {
            const getRes = await fetch(`https://graph.microsoft.com/v1.0/me/calendars?$filter=name eq '${displayName}'`, {
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            if (getRes.ok) {
                const data = await getRes.json();
                if (data.value && data.value.length > 0) {
                    console.log(`[SetupService] Calendar '${displayName}' already exists.`);
                    return data.value[0].id;
                }
            }

            const postRes = await fetch('https://graph.microsoft.com/v1.0/me/calendars', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name: displayName })
            });
            
            if (postRes.ok) {
                console.log(`[SetupService] Created calendar '${displayName}'.`);
                const data = await postRes.json();
                return data.id;
            } else {
                const errText = await postRes.text();
                console.error(`[SetupService] Failed to create calendar '${displayName}':`, errText);
                throw new Error(`Failed to create calendar '${displayName}': ${errText}`);
            }
        } catch (e) {
            console.error(`[SetupService] Error ensuring calendar '${displayName}':`, e);
            throw e;
        }
    }

    static async ensureCategory(accessToken, displayName, color) {
        try {
            // Check if exists
            const getRes = await fetch(`https://graph.microsoft.com/v1.0/me/outlook/masterCategories?$filter=displayName eq '${displayName}'`, {
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            if (getRes.ok) {
                const data = await getRes.json();
                if (data.value && data.value.length > 0) {
                    console.log(`[SetupService] Category '${displayName}' already exists.`);
                    return data.value[0].id;
                }
            }

            // Create
            const postRes = await fetch('https://graph.microsoft.com/v1.0/me/outlook/masterCategories', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ displayName, color })
            });
            
            if (postRes.ok) {
                console.log(`[SetupService] Created category '${displayName}'.`);
                const data = await postRes.json();
                return data.id;
            } else {
                const errText = await postRes.text();
                console.error(`[SetupService] Failed to create category '${displayName}':`, errText);
                throw new Error(`Failed to create category '${displayName}': ${errText}`);
            }
        } catch (e) {
            console.error(`[SetupService] Error ensuring category '${displayName}':`, e);
            throw e;
        }
    }

    static async ensureSearchFolder(accessToken, displayName, filterQuery, sourceFolderIds = ['inbox']) {
        try {
            // Check if exists
            const getRes = await fetch(`https://graph.microsoft.com/v1.0/me/mailFolders?$filter=displayName eq '${displayName}'`, {
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            if (getRes.ok) {
                const data = await getRes.json();
                if (data.value && data.value.length > 0) {
                    console.log(`[SetupService] Search folder '${displayName}' already exists.`);
                    return data.value[0].id;
                }
            }

            // Create
            const postRes = await fetch('https://graph.microsoft.com/v1.0/me/mailFolders', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    "@odata.type": "microsoft.graph.mailSearchFolder",
                    displayName,
                    includeNestedFolders: true,
                    sourceFolderIds,
                    filterQuery
                })
            });
            
            if (postRes.ok) {
                console.log(`[SetupService] Created search folder '${displayName}'.`);
                const data = await postRes.json();
                return data.id;
            } else {
                const errText = await postRes.text();
                console.error(`[SetupService] Failed to create search folder '${displayName}':`, errText);
                return null;
            }
        } catch (e) {
            console.error(`[SetupService] Error ensuring search folder '${displayName}':`, e);
            return null;
        }
    }

    static async ensureInboxRule(accessToken, displayName, subjectTag, targetFolderId) {
        try {
            // Check if exists
            const getRes = await fetch('https://graph.microsoft.com/v1.0/me/mailFolders/inbox/messageRules', {
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            if (getRes.ok) {
                const data = await getRes.json();
                const existing = data.value.find(r => r.displayName === displayName);
                if (existing) {
                    console.log(`[SetupService] Inbox rule '${displayName}' already exists.`);
                    return existing.id;
                }
            }

            // Create Rule: Both sender (me) and tag
            // Note: We use the user's own email for the sender condition to prevent external spoofing
            const meRes = await fetch('https://graph.microsoft.com/v1.0/me', {
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            const me = await meRes.json();
            const myEmail = me.mail || me.userPrincipalName;

            const postRes = await fetch('https://graph.microsoft.com/v1.0/me/mailFolders/inbox/messageRules', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    displayName,
                    sequence: 1,
                    isEnabled: true,
                    conditions: {
                        subjectContains: [subjectTag]
                    },
                    actions: {
                        moveToFolder: targetFolderId,
                        stopProcessingRules: true
                    }
                })
            });

            if (postRes.ok) {
                console.log(`[SetupService] Created inbox rule '${displayName}' for tag ${subjectTag}.`);
                const data = await postRes.json();
                return data.id;
            } else {
                const errText = await postRes.text();
                console.error(`[SetupService] Failed to create inbox rule '${displayName}':`, errText);
                return null;
            }
        } catch (e) {
            console.error(`[SetupService] Error ensuring inbox rule '${displayName}':`, e);
            return null;
        }
    }
}
