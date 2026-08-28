import fetch from 'node-fetch';
import { GraphUtility } from './graphUtility.js';

/**
 * Phase 7: Workflow State Registry (Unify Truth Sources)
 * ENFORCEMENT RULE: `activity-log.json` serves ONLY the server runtime context and diagnostic traces.
 * Native Outlook Flags and Calendar items MUST serve as the primary operational state registry.
 * Do not duplicate authoritative workflow status into standalone JSON databases.
 */

export class ObserverDaemon {
    static deltaLinks = new Map(); // siloId -> deltaLink
    static activeBootstrapToken = null;
    static pollingInterval = null;
    static _isPinning = false;

    static async startPolling(bootstrapToken, intervalMs = 30000) {
        if (this.pollingInterval) {
            clearInterval(this.pollingInterval);
            this.pollingInterval = null;
        }

        if (!bootstrapToken) {
            console.error("[ObserverDaemon] No token provided. Cannot start polling.");
            return;
        }

        this.activeBootstrapToken = bootstrapToken;
        console.log("[ObserverDaemon] Starting Delta query daemon...");
        
        let initialAccessToken;
        try {
            initialAccessToken = await GraphUtility.getGraphToken(this.activeBootstrapToken);
        } catch (e) {
            console.error("[ObserverDaemon] Failed to get initial graph token:", e.message);
            return;
        }

        // Initial setup for the 5 main silos: Calendar, Tasks, Mail Drafts, Inbox, Contacts
        const defaultTaskListId = await GraphUtility.getDefaultTaskList(initialAccessToken);
        const timeFilterStr = new Date().toISOString();
        const silos = [
            { id: 'calendar', url: 'https://graph.microsoft.com/v1.0/me/events/delta?$select=id,subject,start,end,bodyPreview,isCancelled,hasAttachments' },
            { id: 'tasks', url: `https://graph.microsoft.com/v1.0/me/todo/lists/${defaultTaskListId}/tasks/delta` },
            { id: 'drafts', url: 'https://graph.microsoft.com/v1.0/me/mailFolders/drafts/messages/delta?$select=id,conversationId,subject,uniqueBody,bodyPreview,isDraft,flag,hasAttachments,createdDateTime,categories,webLink,singleValueExtendedProperties' },
            { id: 'inbox', url: `https://graph.microsoft.com/v1.0/me/mailFolders/inbox/messages/delta?$filter=receivedDateTime ge ${timeFilterStr}&$select=id,conversationId,subject,uniqueBody,bodyPreview,isDraft,flag,hasAttachments,createdDateTime,categories,webLink,singleValueExtendedProperties` },
            { id: 'contacts', url: 'https://graph.microsoft.com/v1.0/me/contacts/delta?$select=id,displayName,givenName,jobTitle,personalNotes,businessAddress,homeAddress,spouseName,emailAddresses' }
        ];

        // Perform initial baseline sync to catch up to the present
        for (const silo of silos) {
            try {
                await this._syncSilo(initialAccessToken, silo, true);
            } catch(e) {
                console.error(`[ObserverDaemon] Baseline sync failed for ${silo.id}:`, e.message);
            }
        }

        this.pollingInterval = setInterval(async () => {
            if (this.isPolling) {
                console.warn("[ObserverDaemon] Previous poll still running. Skipping this tick to prevent overlap.");
                return;
            }
            this.isPolling = true;

            let loopAccessToken;
            try {
                loopAccessToken = await GraphUtility.getGraphToken(this.activeBootstrapToken);
            } catch (e) {
                console.warn("[ObserverDaemon] Failed to refresh token in daemon loop:", e.message);
                this.isPolling = false;
                return;
            }

            try {
                for (const silo of silos) {
                    try {
                        await this._syncSilo(loopAccessToken, silo, false);
                    } catch (e) {
                        const isAuthError = GraphUtility.isAuthError(e);
                        if (isAuthError) {
                            console.error(`[ObserverDaemon] Auth/Network failure polling ${silo.id}. Pausing current polling tick to await new token.`);
                            break;
                        }
                        console.error(`[ObserverDaemon] Error polling silo ${silo.id}:`, e.message);
                    }
                }
            } finally {
                this.isPolling = false; // Release lock
            }
        }, intervalMs);
    }

    stopPolling() {
        this.isRunning = false;
        if (this.pollingInterval) clearInterval(this.pollingInterval);
    }

    static async _syncSilo(accessToken, silo, isBaseline) {
        let currentUrl = this.deltaLinks.get(silo.id) || silo.url;
        let finalDeltaLink = null;
        let changes = [];
        let lastPayloadStr = "";
        let identicalPayloadCount = 0;

        while (currentUrl) {
            // Surgical interceptor: Microsoft Graph occasionally bleeds $select queries (like bodyPreview) across deltaLinks. todoTasks explicitly reject bodyPreview.
            if (silo.id === 'tasks' && (currentUrl.includes('bodyPreview') || currentUrl.includes('bodyPreview%2C') || currentUrl.includes('%2CbodyPreview'))) {
                currentUrl = currentUrl.replace(/bodyPreview%2C/g, '')
                                       .replace(/%2CbodyPreview/g, '')
                                       .replace(/bodyPreview,/g, '')
                                       .replace(/,bodyPreview/g, '')
                                       .replace(/bodyPreview/g, '');
                console.log(`[ObserverDaemon] Surgically sanitized rogue bodyPreview from tasks deltaLink.`);
            }

            console.log(`[ObserverDaemon] Fetching URL: ${currentUrl}`);
            const res = await fetch(currentUrl, {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Prefer': 'odata.maxpagesize=100, outlook.body-content-type="text"'
                }
            });

            if (!res.ok) {
                if (res.status === 410) {
                    // Delta token expired or schema changed, restart from the beginning
                    console.warn(`[ObserverDaemon] Delta token expired for ${silo.id}, restarting sync.`);
                    this.deltaLinks.delete(silo.id);
                    await this._syncSilo(accessToken, silo, true);
                    return;
                }
                const err = await res.text();
                throw new Error(`Graph API error: ${res.status} ${err}`);
            }

            const data = await res.json();
            
            const currentPayloadStr = JSON.stringify(data.value || []);
            if (currentPayloadStr === lastPayloadStr && data.value && data.value.length > 0) {
                identicalPayloadCount++;
                if (identicalPayloadCount >= 2) {
                    console.warn(`[ObserverDaemon] Detected infinite pagination loop for silo ${silo.id}. Aborting current sync.`);
                    break;
                }
            } else {
                identicalPayloadCount = 0;
                lastPayloadStr = currentPayloadStr;
            }

            if (data.value && data.value.length > 0) {
                changes = changes.concat(data.value);
            }

            if (data['@odata.nextLink']) {
                currentUrl = data['@odata.nextLink'];
            } else if (data['@odata.deltaLink']) {
                finalDeltaLink = data['@odata.deltaLink'];
                currentUrl = null;
            } else {
                currentUrl = null;
            }
        }

        if (finalDeltaLink) {
            this.deltaLinks.set(silo.id, finalDeltaLink);
        }

        if (!isBaseline && changes.length > 0) {
            this.processChanges(accessToken, silo.id, changes);
        }
    }

    static async processChanges(accessToken, siloId, changes) {
        console.log(`[ObserverDaemon] Captured ${changes.length} delta events in silo "${siloId}"`);
        
        for (const item of changes) {
            // Collection-level events filtering (e.g. read/unread toggle or pure sync folder events)
            if (item['@removed']) {
                console.log(`[ObserverDaemon] Item ${item.id} was removed/deleted.`);
                continue;
            }

            if (siloId === 'contacts') {
                if (item.jobTitle === 'AI Persona') {
                    console.log(`[ObserverDaemon] Detected modification to Persona Contact: ${item.givenName || item.displayName}`);
                    try {
                        const { PersonaRegistryService } = await import('./personaRegistryService.js');
                        PersonaRegistryService.cache.delete(item.givenName);
                        PersonaRegistryService.cache.delete(item.displayName);
                    } catch (e) {
                        console.error(`[ObserverDaemon] Failed to flush Persona cache:`, e.message);
                    }
                }
                continue; // Do not process contacts further
            }

            // Origin Decision Matrix (ETag validation)
            const incomingETag = item['@odata.etag'] || item.changeKey;
            const aiProcessedETag = global.aiChangeKeys ? global.aiChangeKeys.get(item.id) : null;
            
            let modifierOrigin = "HUMAN";
            let persona = "Human User";

            if (aiProcessedETag && aiProcessedETag === incomingETag) {
                // Perfect ETag match. This is simply the echo of the AI's own destructive action syncing back asynchronously.
                modifierOrigin = "AI";
                persona = "Nexus AutoAgent";
                console.log(`[ObserverDaemon] Ignored echoed AI modification for ${item.id} (ETag matched).`);
                continue; // Optionally continue, or log it to the graph without repeating events.
            } else if (aiProcessedETag && aiProcessedETag !== incomingETag) {
                // The item's ChangeKey mutated PAST the universally logged AI ETag.
                console.log(`[ObserverDaemon] HUMAN OVERRIDE detected on ${item.id}. ETag shifted from ${aiProcessedETag} to ${incomingETag}`);
                modifierOrigin = "HUMAN"; 
            } else {
                console.log(`[ObserverDaemon] Native Human interaction detected on ${item.id} (No AI ETag present).`);
                modifierOrigin = "HUMAN";
            }

            if (siloId === 'drafts' && item.isDraft === true) {
                const isHumanCompleted = item.status === 'completed' || (item.flag && item.flag.flagStatus === 'complete');
                const isHumanInProgress = item.status === 'inProgress' || (item.flag && item.flag.flagStatus === 'flagged');
                if (!isHumanCompleted && !isHumanInProgress) {
                    console.log(`[ObserverDaemon] Silo Guard triggered: Ignored system-generated draft ${item.id}.`);
                    continue;
                }
            }

            // If we detected a Human override or native human action on a Hot Silo, write to the Ledger
            if (modifierOrigin === "HUMAN") {
                const isCompleted = item.status === 'completed' || (item.flag && item.flag.flagStatus === 'complete');
                const isInProgress = item.status === 'inProgress' || (item.flag && item.flag.flagStatus === 'flagged');
                
                // Do not spam the Ledger with every incoming new message in Inbox unless they have been flagged/completed by a human
                const isSilentNewInboxEvent = siloId === 'inbox' && !isCompleted && !isInProgress && !aiProcessedETag;
                
                if (!isSilentNewInboxEvent) {
                    await this._writeToMaterializedLedger(accessToken, siloId, item);
                }
                
                // Dissemination Check: if marked complete, in progress, or flagged, send to Clerk to process artifacts.
                if (isCompleted || isInProgress) {
                    console.log(`[ObserverDaemon] Detected state change (Completed/InProgress) by HUMAN on ${item.id}. Triggering Clerk processing for artifact dissemination...`);
                    try {
                        const workerService = (await import('./workerService.js')).default;
                        
                        let fullItem = null;
                        let itemType = 'task'; // Default
                        if (siloId === 'tasks') {
                            const defaultTaskListId = await GraphUtility.getDefaultTaskList(accessToken);
                            fullItem = await GraphUtility.getTask(accessToken, defaultTaskListId, item.id);
                            itemType = 'task';
                            if (fullItem) fullItem.listId = defaultTaskListId; // Ensure listId is present for attachment fetching
                        } else if (siloId === 'calendar') {
                            fullItem = await GraphUtility.getEvent(accessToken, item.id);
                            itemType = 'event';
                        } else if (siloId === 'drafts' || siloId === 'messages' || siloId === 'inbox') { 
                            
                            if (!fullItem) {
                                fullItem = await GraphUtility.getMessage(accessToken, item.id);
                            }
                            itemType = 'email';
                        }
                        
                        if (fullItem) {
                            console.log(`[ObserverDaemon] Forwarding full item "${fullItem.subject || fullItem.title}" to Clerk.`);
                            workerService.processItem(accessToken, fullItem, itemType, 'Clerk', false, false, true).catch(err => {
                                console.error(`[ObserverDaemon] Async Clerk processing failed for "${item.id}":`, err.message);
                            });
                        }
                    } catch (fetchErr) {
                        console.error(`[ObserverDaemon] Failed to fetch full item for Clerk processing:`, fetchErr.message);
                    }
                }

                if (aiProcessedETag) {
                    // Fire high-priority context event for active AI planning sessions if this was a human bounding an AI task
                    console.log(`[ObserverDaemon] 🚀 Human Override Interruption on previously AI-touched item ${item.id}`);
                    try {
                        const title = item.subject || item.title || "(No Subject)";
                        await fetch('http://127.0.0.1:3000/api/context/interrupt', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ message: `A Human-driven override was just detected on artifact ${item.id} ("${title}"). The human has constrained or updated the playing field.` })
                        });
                    } catch (e) {
                        console.error("[ObserverDaemon] Failed to notify Context Ingestion Bus:", e.message);
                    }
                }
            }
        }
    }

    static async _writeToMaterializedLedger(accessToken, siloId, item) {
        try {
            // Implement Phase 3: Writing to Nexus Activity Log calendar or Git markdown log
            const title = item.subject || item.title || "(No Subject)";
            const verb = siloId === 'tasks' && item.status === 'completed' ? 'Completed' : 'Modified';
            const activityLogTitle = `[${siloId.toUpperCase()}] Human ${verb}: "${title}"`;
            console.log(`[ObserverDaemon] LEDGER ACTION: ${activityLogTitle}`);
            
            const calendarId = await GraphUtility.getActivityLogCalendarId(accessToken);
            
            // Build the body, optionally including item.webLink or artifact IDs to maintain referential lineage
            const referentialLineage = `
            <div>
                <p><strong>Artifact ID:</strong> ${item.id}</p>
                <p><strong>Silo:</strong> ${siloId.toUpperCase()}</p>
                ${item.webLink ? `<p><strong>Link:</strong> <a href="${item.webLink}">Open Source Item</a></p>` : ''}
            </div>
            `;
            
            const cats = ["[HUMAN_OVERRIDE]", `[${siloId.toUpperCase()}]`];
            const { SetupService } = await import('./setupService.js');
            for (const cat of cats) {
                try { await SetupService.ensureCategory(accessToken, cat); } catch (e) {}
            }
            
            // Note: We use breadcrumb on the daemon action itself, identifying it as the daemon logging a Human action!
            await GraphUtility.createActivityLogEvent(
                accessToken, 
                calendarId, 
                activityLogTitle, 
                referentialLineage, 
                cats,
                { executionId: "daemon-" + Date.now(), lastModifier: "Observer Daemon / Ledger Sync", targetArtifactId: item.id }
            );
        } catch (e) {
            console.error("[ObserverDaemon] Failed to write to Materialized Ledger:", e);
        }
    }
}
