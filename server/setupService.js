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
            await this.ensureCategory(accessToken, 'WORK', 'preset1');
            await this.ensureCategory(accessToken, 'SOCIAL', 'preset2');
            await this.ensureCategory(accessToken, 'PLAY', 'preset3');
            await this.ensureCategory(accessToken, 'Learn', 'preset4');
            await this.ensureCategory(accessToken, 'Needs Intervention', 'preset5');
            await this.ensureCategory(accessToken, 'Nexus: Analyst', 'preset6');
            await this.ensureCategory(accessToken, 'Nexus: Architect', 'preset7');
            await this.ensureCategory(accessToken, 'Nexus: Clerk', 'preset8');
            await this.ensureCategory(accessToken, 'Nexus: Strategist', 'preset9');
            await this.ensureCategory(accessToken, 'Nexus: Route M', 'preset11');
            await this.ensureCategory(accessToken, 'Nexus: Reviewed', 'preset12');

            // 1.5 Create Focus Canvas Calendar
            await this.ensureCalendar(accessToken, 'Focus Canvas');

            // 2. Create Nexus Folder Hierarchy
            const nexusId = await this.ensureMailFolder(accessToken, 'Nexus');
            await this.ensureMailFolder(accessToken, 'Analyst', nexusId);
            await this.ensureMailFolder(accessToken, 'Architect', nexusId);
            await this.ensureMailFolder(accessToken, 'Clerk', nexusId);
            await this.ensureMailFolder(accessToken, 'Strategist', nexusId);
            await this.ensureMailFolder(accessToken, 'PublicRelations', nexusId);
            await this.ensureMailFolder(accessToken, 'Completed', nexusId);
            await this.ensureMailFolder(accessToken, 'Quarantine', nexusId);

            // 2.5 Create System Folders
            await this.ensureMailFolder(accessToken, '_JAS_Pipeline');
            await this.ensureMailFolder(accessToken, '_JAS_Scheduled');
            await this.ensureMailFolder(accessToken, '_Lazarus_Forge');
            await this.ensureMailFolder(accessToken, '_Brain_Ingest');
            const needsInterventionId = await this.ensureMailFolder(accessToken, 'Needs Intervention', nexusId);

            // 3. Create Search Folders
            // In Progress (<Persona>) search folders that dynamically query categories
            const personas = ['Analyst', 'Architect', 'Clerk', 'OperationsGovernor', 'Strategist', 'PublicRelations'];
            for (const persona of personas) {
                await this.ensureSearchFolder(
                    accessToken,
                    `In Progress (${persona})`,
                    `categories/any(a:a eq 'Nexus: ${persona}')`,
                    [needsInterventionId]
                );
            }
            
            // 4. Create Inbox Rules for Nexus Personas
            for (const persona of personas) {
                const folderId = await this.ensureMailFolder(accessToken, persona, nexusId);
                // Rule 1: Subject based routing
                await this.ensureInboxRule(accessToken, `Nexus: Route to ${persona} (Subject)`, { subjectContains: [`[${persona}]`] }, folderId);
                // Rule 2: Alias based routing (e.g. nexus.clerk@<domain>)
                await this.ensureInboxRule(accessToken, `Nexus: Route to ${persona} (Email)`, { recipientContains: [`nexus.${persona.toLowerCase()}`] }, folderId);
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
            const getRes = await fetch(`https://graph.microsoft.com/v1.0/me/mailFolders/searchfoldersview/childFolders?$filter=displayName eq '${displayName}'`, {
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            if (getRes.ok) {
                const data = await getRes.json();
                if (data.value && data.value.length > 0) {
                    console.log(`[SetupService] Search folder '${displayName}' already exists in SearchFoldersView.`);
                    return data.value[0].id;
                }
            }

            // Create
            const postRes = await fetch('https://graph.microsoft.com/v1.0/me/mailFolders/searchfoldersview/childFolders', {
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

    static async ensureInboxRule(accessToken, displayName, conditions, targetFolderId) {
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
                    conditions: conditions,
                    actions: {
                        moveToFolder: targetFolderId,
                        stopProcessingRules: true
                    }
                })
            });

            if (postRes.ok) {
                console.log(`[SetupService] Created inbox rule '${displayName}'.`);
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
