import { SecurePipeline } from './securePipeline.js';
import { marked } from 'marked';
marked.use({ breaks: true, gfm: true });

export class GraphUtility {
    /**
     * Persists ETag/changeKey internally to establish the Origin Decision Matrix (AI vs Human edits).
     */
    static logModification(data) {
        if (!global.aiChangeKeys) {
            global.aiChangeKeys = new Map();
        }
        if (data && data.id) {
            const etag = data['@odata.etag'] || data.changeKey;
            if (etag) {
                global.aiChangeKeys.set(data.id, etag);
            }
        }
    }

    /**
     * Retrieves an App-Only Token using the Client Credentials Flow.

     * Required for backend Graph webhooks where user context is absent.
     */
    static async getAppOnlyToken() {
        // "common" is not supported for the Client Credentials flow. It must target a specific tenant.
        const tenantId = process.env.MICROSOFT_TENANT_ID;
        const clientId = process.env.MICROSOFT_CLIENT_ID?.trim();
        const clientSecret = process.env.MICROSOFT_CLIENT_SECRET?.trim();

        if (!clientId || !clientSecret || !tenantId) {
            throw new Error("Missing credentials. MICROSOFT_TENANT_ID, CLIENT_ID, and CLIENT_SECRET are required in .env for App-Only Token flow.");
        }

        const tokenUrl = `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`;
        const params = new URLSearchParams();
        params.append('client_id', clientId);
        params.append('scope', 'https://graph.microsoft.com/.default');
        params.append('client_secret', clientSecret);
        params.append('grant_type', 'client_credentials');

        const response = await fetch(tokenUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: params
        });

        if (!response.ok) {
            const errText = await response.text();
            throw new Error(`Failed to get App-Only Token: ${response.status} ${errText}`);
        }

        const data = await response.json();
        return data.access_token;
    }

    /**
     * Finds a folder by name under a parent folder (or root if parentId is null) for a specific user.
     * Read-only search.
     */
    static async findFolderAppOnly(accessToken, userId, displayName, parentId = null) {
        const baseUrl = parentId 
            ? `https://graph.microsoft.com/v1.0/users/${userId}/mailFolders/${parentId}/childFolders`
            : `https://graph.microsoft.com/v1.0/users/${userId}/mailFolders`;
        
        const searchUrl = `${baseUrl}?$filter=displayName eq '${encodeURIComponent(displayName)}'`;
        const res = await fetch(searchUrl, {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        
        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Failed to find folder (AppOnly): ${res.status} ${errText}`);
        }

        const data = await res.json();
        return data.value?.find(f => f.displayName === displayName)?.id || null;
    }

    /**
     * Creates a new "Living Document" email in a specific folder for a specific user.
     * Required for server-to-server (App-Only) automation.
     */
    static async createLivingDocumentAppOnly(accessToken, userId, folderId, subject, bodyHtml, categories = []) {
        console.log(`[GraphUtility] (AppOnly) Creating living document: ${subject} for ${userId} in folder: ${folderId}`);
        
        // Ensure bodyHtml is converted from Markdown if it isn't already HTML
        const content = (bodyHtml.includes('<html') || bodyHtml.includes('<div') || bodyHtml.includes('<p>') || bodyHtml.includes('<br>')) ? bodyHtml : marked.parse(bodyHtml);
        
        const payload = {
            subject: subject,
            body: {
                contentType: "html",
                content: content
            },
            categories: categories,
            isRead: false,
            singleValueExtendedProperties: [
                {
                    id: "Integer 0x0E07",
                    value: "8" // 8 = draft
                }
            ]
        };

        const res = await fetch(`https://graph.microsoft.com/v1.0/users/${userId}/mailFolders/${folderId}/messages`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Failed to create living document (AppOnly): ${res.status} ${errText}`);
        }

        const data = await res.json();
        return data;
    }

    /**
     * Exchanges an Office Add-in SSO bootstrap token for a Microsoft Graph Access Token
     * using the On-Behalf-Of (OBO) flow.
     */
    static async getGraphToken(bootstrapToken) {
        if (!bootstrapToken) {
            throw new Error("Missing bootstrap token for OBO exchange.");
        }

        // Fast-path: Check if the token is ALREADY a valid Graph token natively
        // This solves the "Fallback token is an opaque Ew token" issue.
        try {
            // MUST ping a mail-scoped endpoint, not just /me, because unexchanged SSO tokens 
            // might have basic user.read profile access but will fail on mail operations.
            const meRes = await fetch('https://graph.microsoft.com/v1.0/me/mailFolders/inbox?$select=id', {
                headers: { 'Authorization': `Bearer ${bootstrapToken}` }
            });
            if (meRes.ok) {
                console.log(`[GraphUtility] Token works directly with Graph API Mail scopes (status OK). Skipping OBO exchange.`);
                return bootstrapToken;
            } else {
                console.warn(`[GraphUtility] Graph Mail check failed with status: ${meRes.status}`);
            }
        } catch (e) {
            console.warn(`[GraphUtility] Graph check failed, proceeding to OBO analysis:`, e.message);
        }

        // Hard Block for Legacy MSA Identity Tokens (Must be before JWT heuristic)
        if (bootstrapToken.startsWith('Ew')) {
            console.error(`[GraphUtility] OBO blocked: Legacy MSA Identity Token detected (Ew...) and direct Graph ping failed. Token prefix: ${bootstrapToken.substring(0, 20)}`);
            throw new Error('OBO_INCOMPATIBLE_MSA_TOKEN');
        }

        const tenantId = 'common';
        const clientId = process.env.MICROSOFT_CLIENT_ID;
        const clientSecret = process.env.MICROSOFT_CLIENT_SECRET;

        console.log(`[GraphUtility] Starting OBO exchange for tenant: ${tenantId}, client: ${clientId}`);
        console.log(`[GraphUtility] bootstrapToken: ${bootstrapToken.substring(0, 20)}...`);

        // HEURISTIC: Check if the token is already a Graph JWT.
        try {
            const parts = bootstrapToken.split('.');
            if (parts.length === 3) {
                const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString());
                const aud = (payload.aud || payload.appid || '').toLowerCase().trim();
                
                const graphAudiences = [
                    'https://graph.microsoft.com',
                    'https://graph.microsoft.com/',
                    '00000003-0000-0000-c000-000000000000'
                ];

                if (graphAudiences.includes(aud)) {
                    console.log(`[GraphUtility] Token appears to be a direct Graph Access Token (JWT). Skipping OBO exchange.`);
                    return bootstrapToken;
                }
                
                // Personal Account Check: If it's an MSA JWT but NOT for Graph, 
                // we should NOT return it directly (it would fail To-Do). 
                // We'll let it fall through to OBO.
            } else {
                console.log(`[GraphUtility] Token is not a JWT. Proceeding to OBO exchange attempt.`);
            }
        } catch (e) {
            console.warn(`[GraphUtility] Failed to parse token as JWT. Proceeding to OBO:`, e.message);
        }

        if (!clientId || !clientSecret) {
            console.error(`[GraphUtility] OBO Error: Missing Microsoft Graph credentials`);
            throw new Error("Missing Microsoft Graph credentials for OBO Token exchange.");
        }

        const tokenUrl = `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`;
        const params = new URLSearchParams();
        params.append('client_id', clientId);
        params.append('client_secret', clientSecret);
        params.append('grant_type', 'urn:ietf:params:oauth:grant-type:jwt-bearer');
        params.append('assertion', bootstrapToken);
        params.append('requested_token_use', 'on_behalf_of');
        params.append('scope', 'https://graph.microsoft.com/.default');

        try {
            console.log(`[GraphUtility] Fetching OBO token from: ${tokenUrl} for client: ${clientId}`);
            const response = await fetch(tokenUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: params.toString()
            });

            if (!response.ok) {
                const errText = await response.text();
                console.error(`[GraphUtility] OBO Exchange failed: ${response.status} ${errText}`);
                
                // Detailed error parsing for AADSTS9002313
                if (errText.includes('AADSTS9002313')) {
                    console.error(`[GraphUtility] Malformed request detected. This often happens if the Client ID in manifest.xml does not match MICROSOFT_CLIENT_ID in .env, or if the assertion token is invalid.`);
                }
                
                if (errText.includes('invalid_grant') && errText.includes('AADSTS65001')) {
                    throw new Error(`Admin consent required or user has not consented. Please open the taskpane and click 'Bootstrap System' to grant permissions.`);
                }
                
                if (errText.includes('invalid_grant') && errText.includes('AADSTS50013')) {
                    console.warn(`[GraphUtility] OBO rejected with AADSTS50013 (Assertion issuer is invalid/expired). Assuming the token is already a fully scoped direct Graph Access Token. Falling back to direct use.`);
                    return bootstrapToken;
                }
                
                if (errText.includes('AADSTS50027')) {
                    console.error(`[GraphUtility] OBO rejected token as malformed JWT (AADSTS50027). This is an opaque or incompatible token. Throwing OBO_INCOMPATIBLE_MSA_TOKEN.`);
                    throw new Error('OBO_INCOMPATIBLE_MSA_TOKEN');
                }
                
                throw new Error(`401 Unauthorized: Failed to exchange SSO token for Graph token: ${response.status} ${errText}`);
            }

            const data = await response.json();
            console.log(`[GraphUtility] OBO Exchange successful.`);
            return data.access_token;
        } catch (fetchErr) {
            // Mandatory Verbosity: Log full exception instead of summary
            console.error(`[GraphUtility] OBO Fetch Error:`, fetchErr);
            throw fetchErr;
        }
    }

    /**
     * Creates a Living Document by forwarding the original message to create a draft,
     * prepending the AI note, applying a category, and returning the new draft ID.
     */
    static async createLivingDocumentFromForward(accessToken, messageId, aiOutput, category) {
        // 1. Create a forward draft
        const forwardRes = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${messageId}/createForward`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({})
        });
        
        if (!forwardRes.ok) {
            const errText = await forwardRes.text();
            throw new Error(`Failed to create forward draft: ${forwardRes.status} ${errText}`);
        }
        
        const draft = await forwardRes.json();
        const draftId = draft.id;
        const subject = draft.subject;
        const currentBodyHtml = draft.body?.content || '';

        // 2. Format the AI output and create the status block
        const formattedOutput = marked.parse(aiOutput);
        const statusBlock = `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f3f2f1; border-left: 4px solid #0078d4; padding: 12px; margin-bottom: 20px; border-radius: 4px;">
                <h3 style="margin-top: 0; color: #0078d4; font-size: 16px;">Nexus AI Status</h3>
                <div style="font-size: 14px; color: #323130;">
                    ${formattedOutput}
                </div>
            </div>
            <hr style="border: 0; border-top: 1px solid #edebe9; margin-bottom: 20px;" />
        `;

        const newBody = `${statusBlock}${currentBodyHtml}`;

        const payload = {
            body: {
                contentType: "html",
                content: newBody
            },
            categories: [category],
            isRead: false,
            singleValueExtendedProperties: [
                {
                    id: "Integer 0x0E07",
                    value: "0"
                },
                {
                    id: "SystemTime 0x0F02",
                    value: "4500-09-30 00:00:00Z"
                }
            ]
        };
        
        // 3. Update the draft
        const updateRes = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${draftId}`, {
            method: 'PATCH',
            headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        if (!updateRes.ok) {
            const errText = await updateRes.text();
            throw new Error(`Failed to update draft message: ${updateRes.status} ${errText}`);
        }

        // Register the command in the whitelist AFTER creation using the native timestamp
        SecurePipeline.registerCommand(subject, newBody, { 
            categories: [category],
            createdDateTime: draft.createdDateTime,
            title: subject,
            subject: subject
        });

        return draftId; // Return the new Living Document ID
    }

    /**
     * Updates an existing message's properties.
     */
    static async updateMessage(accessToken, messageId, payload, retryCount = 0) {
        if (payload.body && payload.body.contentType === 'html' && payload.body.content) {
            if (!(payload.body.content.includes('<html') || payload.body.content.includes('<div') || payload.body.content.includes('<p>') || payload.body.content.includes('<br>'))) {
                payload.body.content = marked.parse(payload.body.content);
            }
        }
        
        const res = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${messageId}`, {
            method: 'PATCH',
            headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        if (!res.ok) {
            const errText = await res.text();
            if (res.status === 412 && retryCount < 2) {
                console.warn(`[GraphUtility] 412 Conflict on updateMessage. Refetching message to resolve ChangeKey mismatch...`);
                try {
                    const freshItem = await this.getMessage(accessToken, messageId);
                    return await this.updateMessage(accessToken, freshItem.id, payload, retryCount + 1);
                } catch (e) {
                    console.error(`[GraphUtility] Refetch failed: ${e.message}`);
                }
            }
            throw new Error(`Failed to update message: ${res.status} ${errText}`);
        }
        return res.json();
    }

    /**
     * Removes the pin status from a message by deleting the SystemTime 0x0F02 extended property.
     */
    static async removeMessagePin(accessToken, messageId) {
        const res = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${messageId}/singleValueExtendedProperties/SystemTime 0x0F02`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        
        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Failed to remove message pin: ${res.status} ${errText}`);
        }
    }

    /**
     * Moves a message to a destination folder.
     */
    static async moveMessage(accessToken, messageId, destinationFolderId, retryCount = 0) {
        const res = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${messageId}/move`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ destinationId: destinationFolderId })
        });
        
        if (!res.ok) {
            const errText = await res.text();
            if (res.status === 412 && retryCount < 2) {
                console.warn(`[GraphUtility] 412 Conflict on moveMessage. Refetching message to resolve ChangeKey mismatch...`);
                try {
                    const freshItem = await this.getMessage(accessToken, messageId);
                    return await this.moveMessage(accessToken, freshItem.id, destinationFolderId, retryCount + 1);
                } catch (e) {
                    console.error(`[GraphUtility] Refetch failed: ${e.message}`);
                }
            }
            throw new Error(`Failed to move message: ${res.status} ${errText}`);
        }
        return res.json();
    }

    /**
     * Adds an HTML item attachment to a message to act as a Post/Report.
     */
    static async addHtmlItemAttachment(accessToken, messageId, attachmentName, bodyHtml) {
        const content = (bodyHtml.includes('<html') || bodyHtml.includes('<div') || bodyHtml.includes('<p>') || bodyHtml.includes('<br>')) ? bodyHtml : marked.parse(bodyHtml);
        // Outlook file attachment is much safer than itemAttachment
        const base64Content = Buffer.from(content, 'utf8').toString('base64');
        const payload = {
            "@odata.type": "#microsoft.graph.fileAttachment",
            "name": `${attachmentName.replace(/[^a-zA-Z0-9_\-\s]/g, '_')}.html`,
            "contentType": "text/html",
            "contentBytes": base64Content
        };

        const res = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${messageId}/attachments`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Failed to add file attachment: ${res.status} ${errText}`);
        }
        return await res.json();
    }

    /**
     * Creates a draft reply with the AI output.
     */
    static async createDraftReply(accessToken, messageId, htmlContent) {
        // Step 1: Create the draft reply
        const createRes = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${messageId}/createReply`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' }
        });
        
        if (!createRes.ok) {
            const errText = await createRes.text();
            throw new Error(`Failed to create draft: ${createRes.status} ${errText}`);
        }
        
        const draftMessage = await createRes.json();
        
        // Step 2: Patch the draft message with our AI output
        const commentHtml = `${htmlContent}<br/><hr/>`;
        const currentBody = draftMessage.body?.content || '';
        
        const patchRes = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${draftMessage.id}`, {
            method: 'PATCH',
            headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
                body: {
                    contentType: 'html',
                    content: commentHtml + currentBody
                }
            })
        });

        if (!patchRes.ok) {
            const errText = await patchRes.text();
            throw new Error(`Failed to update draft body: ${patchRes.status} ${errText}`);
        }

        return await patchRes.json();
    }

    /**
     * Ensures a folder exists under a parent folder (or root if parentId is null).
     */
    static async ensureFolder(accessToken, displayName, parentId = null) {
        const baseUrl = parentId 
            ? `https://graph.microsoft.com/v1.0/me/mailFolders/${parentId}/childFolders`
            : `https://graph.microsoft.com/v1.0/me/mailFolders`;
        
        console.log(`[GraphUtility] Ensuring folder: ${displayName} (Parent: ${parentId || 'root'})`);
        
        // Use $filter to find the folder directly, avoiding pagination issues
        const searchUrl = `${baseUrl}?$filter=displayName eq '${encodeURIComponent(displayName)}'`;
        const res = await fetch(searchUrl, {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        
        if (!res.ok) {
            const errText = await res.text();
            console.error(`[GraphUtility] Failed to list folders: ${res.status} ${errText}`);
            throw new Error(`Failed to list folders: ${res.status} ${errText}`);
        }

        const data = await res.json();
        const existing = data.value?.find(f => f.displayName === displayName);
        if (existing) {
            console.log(`[GraphUtility] Found existing folder: ${displayName} (${existing.id})`);
            return existing.id;
        }

        console.log(`[GraphUtility] Creating new folder: ${displayName}`);
        const createRes = await fetch(baseUrl, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ displayName, isHidden: false })
        });
        
        if (!createRes.ok) {
            const errText = await createRes.text();
            console.error(`[GraphUtility] Failed to create folder: ${createRes.status} ${errText}`);
            throw new Error(`Failed to create folder: ${createRes.status} ${errText}`);
        }

        const newData = await createRes.json();
        console.log(`[GraphUtility] Created folder: ${displayName} (${newData.id})`);
        return newData.id;
    }

    /**
     * Creates a new "Living Document" email in a specific folder.
     */
    static async createLivingDocument(accessToken, folderId, subject, bodyHtml, categories = [], customExtendedProps = {}, attachments = [], overrideSenderEmail = null) {
        console.log(`[GraphUtility] Creating living document: ${subject} in folder: ${folderId}`);
        
        // Ensure bodyHtml is converted from Markdown if it likely contains it
        const content = (bodyHtml.includes('<html') || bodyHtml.includes('<div') || bodyHtml.includes('<p>') || bodyHtml.includes('<br>')) ? bodyHtml : marked.parse(bodyHtml);
        
        const singleValueExtendedProperties = [
            {
                id: "Integer 0x0E07", // PR_MESSAGE_FLAGS
                value: "8" // 8 = unsent (draft)
            }
        ];

        for (const [key, value] of Object.entries(customExtendedProps)) {
            const strVal = String(value);
            singleValueExtendedProperties.push({
                id: `String {00020329-0000-0000-C000-000000000046} Name ${key}`,
                value: strVal.length > 2000 ? strVal.substring(0, 2000) + '...[TRUNCATED]' : strVal
            });
        }

        // Get user profile to set sender for draft
        let userEmail = "";
        let defaultName = "";
        try {
            const userProfile = await GraphUtility.getUserProfile(accessToken);
            userEmail = userProfile.mail || userProfile.userPrincipalName;
            defaultName = userProfile.displayName || "";
        } catch (e) {
            console.warn("[Graph Utility] Could not get user profile for living document sender", e.message);
        }

        const outEmail = overrideSenderEmail || userEmail;
        let outName = defaultName || undefined;
        if (overrideSenderEmail) {
            const parts = overrideSenderEmail.split('@')[0].split('.');
            outName = parts.length > 1 ? `Nexus ${parts[1].charAt(0).toUpperCase() + parts[1].slice(1)}` : overrideSenderEmail;
        }

        const payload = {
            subject: subject,
            sender: outEmail ? { emailAddress: { address: outEmail, name: outName } } : undefined,
            from: outEmail ? { emailAddress: { address: outEmail, name: outName } } : undefined,
            body: {
                contentType: "html",
                content: content
            },
            categories: categories,
            isRead: false,
            singleValueExtendedProperties: singleValueExtendedProperties,
            attachments: []
        };

        if (Object.keys(customExtendedProps).length > 0) {
            payload.hasAttachments = true;
            payload.attachments.push(
                {
                    "@odata.type": "#microsoft.graph.fileAttachment",
                    "name": "nexus-metadata.json",
                    "contentType": "application/json",
                    "contentBytes": Buffer.from(JSON.stringify(customExtendedProps)).toString('base64')
                }
            );
        }

        if (attachments && attachments.length > 0) {
            payload.hasAttachments = true;
            attachments.forEach(att => {
                payload.attachments.push({
                    "@odata.type": "#microsoft.graph.fileAttachment",
                    "name": att.name,
                    "contentType": att.contentType || 'application/octet-stream',
                    "contentBytes": att.contentBytes
                });
            });
        }

        // 1. Create message in the folder
        const res = await fetch(`https://graph.microsoft.com/v1.0/me/mailFolders/${folderId}/messages`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!res.ok) {
            const errText = await res.text();
            console.error(`[GraphUtility] Failed to create living document: ${res.status} ${errText}`);
            throw new Error(`Failed to create living document: ${res.status} ${errText}`);
        }

        const data = await res.json();
        GraphUtility.logModification(data);
        
        // Register the command in the whitelist AFTER creation using the native timestamp
        SecurePipeline.registerCommand(subject, bodyHtml, { 
            categories: payload.categories, 
            createdDateTime: data.createdDateTime,
            title: subject,
            subject: subject,
            ...customExtendedProps 
        });

        console.log(`[GraphUtility] Living document created: ${data.id}`);
        return data;
    }

    /**
     * Sets a custom extended property on a message.
     */
    static async setExtendedProperty(accessToken, messageId, propertyName, value) {
        const propertyId = `String {00020329-0000-0000-C000-000000000046} Name ${propertyName}`;
        const payload = {
            singleValueExtendedProperties: [
                {
                    id: propertyId,
                    value: value
                }
            ]
        };

        const res = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${messageId}`, {
            method: 'PATCH',
            headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Failed to set extended property ${propertyName}: ${res.status} ${errText}`);
        }
        return res.json();
    }

    /**
     * Finds a Living Document by subject and category.
     */
    static async findLivingDocument(accessToken, subject, category) {
        // Remove prefixes like RE:, FW:, [JAS], etc. to get the base subject
        const baseSubject = subject.replace(/^((re|fw|fwd):\s*|\[jas\]\s*|\[project\]\s*)+/i, '').trim();
        
        // Take the first few alphanumeric words to avoid search issues with long strings/punctuation
        const searchKeywords = baseSubject.split(/\s+/).slice(0, 4).join(' ').replace(/[^a-zA-Z0-9 ]/g, '').trim();
        
        // Search for messages with the matching subject keywords
        const res = await fetch(`https://graph.microsoft.com/v1.0/me/messages?$search="subject:${searchKeywords}"&$select=id,subject,categories`, {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });

        if (!res.ok) {
            const errText = await res.text();
            console.warn(`[GraphUtility] Failed to search for Living Document: ${res.status} ${errText}`);
            if (res.status === 401 || res.status === 403) {
                throw new Error(`Graph Search Failed: 401 Unauthorized - ${errText}`);
            }
            return null;
        }

        const data = await res.json();
        if (data.value && data.value.length > 0) {
            // Find the one with the correct category and where the subject contains our base subject
            // (ignoring case and prefixes)
            const match = data.value.find(msg => {
                if (!msg.categories || !msg.categories.includes(category)) return false;
                const msgBaseSubject = (msg.subject || '').replace(/^((re|fw|fwd):\s*|\[jas\]\s*|\[project\]\s*)+/i, '').trim();
                return msgBaseSubject.toLowerCase() === baseSubject.toLowerCase();
            });
            return match || null;
        }
        return null;
    }

    /**
     * Gets a custom extended property from a message.
     */
    static async getExtendedProperty(accessToken, messageId, propertyName) {
        // Try Attachments first
        try {
            const attRes = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${messageId}/attachments`, {
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            if (attRes.ok) {
                const attData = await attRes.json();
                const metaAtt = attData.value?.find(a => a.name === 'nexus-metadata.json');
                if (metaAtt && metaAtt.contentBytes) {
                    const meta = JSON.parse(Buffer.from(metaAtt.contentBytes, 'base64').toString('utf-8'));
                    if (meta[propertyName]) {
                        return meta[propertyName];
                    }
                }
            }
        } catch (e) {
            console.error(`[GraphUtility] Error checking attachments for ${propertyName}:`, e);
        }

        // Fallback to Extended Properties
        const propertyId = `String {00020329-0000-0000-C000-000000000046} Name ${propertyName}`;
        const filterQuery = `id eq '${propertyId}'`;
        const res = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${messageId}?$expand=singleValueExtendedProperties($filter=${encodeURIComponent(filterQuery)})`, {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });

        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Failed to get extended property ${propertyName}: ${res.status} ${errText}`);
        }

        const data = await res.json();
        return data.singleValueExtendedProperties?.[0]?.value || null;
    }

    /**
     * Gets the default To Do list ID
     */
    static async getDefaultTaskList(accessToken) {
        // Fetch lists and find the default one in memory, as $filter on wellknownListName may not be supported
        console.log(`[GraphUtility] Using token for me/todo/lists. First 20 chars: ${accessToken.substring(0, 20)}. Length: ${accessToken.length}`);
        
        const res = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists`, {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        
        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Failed to get task lists: ${res.status} ${errText}`);
        }
        
        const data = await res.json();
        if (data.value && data.value.length > 0) {
            const defaultList = data.value.find(list => list.wellknownListName === 'defaultList' || list.displayName === 'Tasks');
            if (defaultList) {
                return defaultList.id;
            }
        }
        
        throw new Error("Default task list not found. This is a hard failure.");
    }

    /**
     * Gets the default To Do list ID using App-Only token
     */
    static async getDefaultTaskListAppOnly(appOnlyToken, userId) {
        // Fetch lists and find the default one in memory
        const res = await fetch(`https://graph.microsoft.com/v1.0/users/${userId}/todo/lists`, {
            headers: { 'Authorization': `Bearer ${appOnlyToken}` }
        });
        
        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Failed to get task lists (App-Only): ${res.status} ${errText}`);
        }
        
        const data = await res.json();
        if (data.value && data.value.length > 0) {
            const defaultList = data.value.find(list => list.wellknownListName === 'defaultList' || list.displayName === 'Tasks');
            if (defaultList) {
                return defaultList.id;
            }
        }
        
        throw new Error("Default task list not found (App-Only). This is a hard failure.");
    }

    static async getTask(accessToken, listId, taskId) {
        const res = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists/${listId}/tasks/${taskId}`, {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        if (!res.ok) {
            const err = await res.text();
            throw new Error(`Failed to get task ${taskId}: ${res.status} ${err}`);
        }
        return await res.json();
    }

    static async addChecklistItem(accessToken, listId, taskId, displayName) {
        const payload = {
            displayName
        };
        const res = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists/${listId}/tasks/${taskId}/checklistItems`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });
        if (!res.ok) {
            const err = await res.text();
            throw new Error(`Failed to create checklist item: ${res.status} ${err}`);
        }
        return await res.json();
    }

    /**
     * Creates a task in the specified To Do list
     */
    static async createTask(accessToken, listId, title, bodyContent, categories = [], contentType = "html", customProperties = {}, importance = "normal", breadcrumb = null) {
        // We unconditionally convert Markdown/Text to HTML to ensure rich text support in Outlook/To-Do
        let finalContent = (bodyContent && (bodyContent.includes('<html') || bodyContent.includes('<div') || bodyContent.includes('<p>') || bodyContent.includes('<br>'))) ? bodyContent : marked.parse(bodyContent || '');
        let finalContentType = 'html';

        const payload = {
            title: title,
            importance: importance,
            body: {
                contentType: finalContentType,
                content: finalContent
            },
            categories: categories
        };
        
        if (customProperties && Object.keys(customProperties).length > 0) {
            payload.extensions = [
                {
                    "@odata.type": "microsoft.graph.openTypeExtension",
                    "extensionName": "com.nexus.lineage",
                    ...customProperties
                }
            ];
        }
        if (breadcrumb) {
            if (!payload.extensions) payload.extensions = [];
            payload.extensions.push({
                "@odata.type": "microsoft.graph.openTypeExtension",
                "extensionName": "com.nexus.aistate",
                ...breadcrumb
            });
        }

        let res = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists/${listId}/tasks`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        if (!res.ok) {
            const errText = await res.text();
            console.warn(`[GraphUtility] Failed to create task with categories: ${res.status} ${errText}. Retrying without categories...`);
            
            // Retry without categories
            delete payload.categories;
            res = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists/${listId}/tasks`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            
            if (!res.ok) {
                const errText2 = await res.text();
                throw new Error(`Failed to create task: ${res.status} ${errText2}`);
            }
        }
        
        const data = await res.json();
        GraphUtility.logModification(data);
        
        // Register the command in the whitelist AFTER creation using the native timestamp
        SecurePipeline.registerCommand(title, finalContent, { 
            categories: payload.categories || [],
            createdDateTime: data.createdDateTime,
            title: title,
            subject: title
        });
        
        return data;
    }

    /**
     * Adds a linked resource to a task
     */
    static async addLinkedResource(accessToken, listId, taskId, applicationName, displayName, externalId, webUrl) {
        const payload = {
            applicationName: applicationName,
            displayName: displayName,
            externalId: externalId,
            webUrl: webUrl
        };
        const res = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists/${listId}/tasks/${taskId}/linkedresources`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });
        if (!res.ok) {
            const err = await res.text();
            throw new Error(`Failed to add linked resource: ${res.status} ${err}`);
        }
        return await res.json();
    }

    static async getMessageByInternetId(accessToken, internetMessageId) {
        let cleanId = internetMessageId.replace(/^<|>$/g, ''); // Ensure no wrapping angle brackets explicitly
        const res = await fetch(`https://graph.microsoft.com/v1.0/me/messages?$filter=internetMessageId eq '<${cleanId}>'&$select=id,internetMessageId,subject,parentFolderId,isDraft&$top=1`, {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        if (!res.ok) {
            const err = await res.text();
            throw new Error(`Failed to get message by internetMessageId: ${res.status} ${err}`);
        }
        const data = await res.json();
        if (!data.value || data.value.length === 0) {
            throw new Error('404 Not Found');
        }
        return data.value[0];
    }

    static async getMessage(accessToken, messageId) {
        const res = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${messageId}?$select=id,subject,parentFolderId,isDraft`, {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        if (!res.ok) {
            const err = await res.text();
            throw new Error(`Failed to get message ${messageId}: ${res.status} ${err}`);
        }
        return await res.json();
    }

    /**
     * Accepts a meeting request.
     */
    static async acceptMeetingRequest(accessToken, messageId, comment = '') {
        // Find the event ID for the meeting request
        const eventRes = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${messageId}/microsoft.graph.eventMessage/event?$select=id`, {
            headers: {
                'Authorization': `Bearer ${accessToken}`
            }
        });
        
        if (!eventRes.ok) {
            const err = await eventRes.text();
            throw new Error(`Failed to fetch event for meeting request: ${eventRes.status} ${err}`);
        }
        const eventData = await eventRes.json();
        
        if (!eventData || !eventData.id) {
            throw new Error('Event ID not found on meeting request message.');
        }

        const res = await fetch(`https://graph.microsoft.com/v1.0/me/events/${eventData.id}/accept`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                sendResponse: !!comment,
                comment: comment
            })
        });
        if (!res.ok && res.status !== 202) {
            const err = await res.text();
            throw new Error(`Failed to accept meeting request: ${res.status} ${err}`);
        }
    }

    /**
     * Adds a file attachment string to a task
     */
    static async addTaskAttachment(accessToken, listId, taskId, name, contentType, contentString) {
        const payload = {
            "@odata.type": "#microsoft.graph.taskFileAttachment",
            "name": name,
            "contentType": contentType,
            "contentBytes": Buffer.from(contentString, 'utf8').toString('base64')
        };
        const res = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists/${listId}/tasks/${taskId}/attachments`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });
        if (!res.ok) {
            const err = await res.text();
            throw new Error(`Failed to add task attachment: ${res.status} ${err}`);
        }
        return await res.json();
    }

    /**
     * Gets messages from a specific mail folder.
     */
    static async getMessagesFromFolder(accessToken, folderId) {
        const res = await fetch(`https://graph.microsoft.com/v1.0/me/mailFolders/${folderId}/messages?$top=50&$select=id,internetMessageId,conversationId,subject,body,categories,createdDateTime,isDraft,flag,webLink,singleValueExtendedProperties&$expand=singleValueExtendedProperties($filter=id eq 'SystemTime 0x0F02' or id eq 'String {00020329-0000-0000-C000-000000000046} Name NexusDependencyIds' or id eq 'String {00020329-0000-0000-C000-000000000046} Name NexusOriginalFolderId')`, {
            headers: { 
                'Authorization': `Bearer ${accessToken}`,
                'Cache-Control': 'no-cache, no-store, must-revalidate',
                'Pragma': 'no-cache'
            },
            cache: 'no-store'
        });
        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Failed to get messages from folder ${folderId}: ${res.status} ${errText}`);
        }
        const data = await res.json();
        return data.value;
    }

    /**
     * Gets all messages in a conversation / email thread.
     */
    static async getConversationMessages(accessToken, conversationId) {
        if (!conversationId) return [];
        const filterStr = `conversationId eq '${conversationId}'`;
        const res = await fetch(`https://graph.microsoft.com/v1.0/me/messages?$filter=${encodeURIComponent(filterStr)}&$select=id,internetMessageId,conversationId,subject,body,hasAttachments,createdDateTime`, {
            headers: { 
                'Authorization': `Bearer ${accessToken}`,
                'Cache-Control': 'no-cache, no-store, must-revalidate',
                'Pragma': 'no-cache'
            },
            cache: 'no-store'
        });
        if (!res.ok) {
            console.error(`[GraphUtility] Failed to get conversation messages for ${conversationId}: ${res.status}`);
            return [];
        }
        const data = await res.json();
        const messages = data.value || [];
        // Sort chronologically in JavaScript
        return messages.sort((a, b) => new Date(a.createdDateTime || 0) - new Date(b.createdDateTime || 0));
    }

    static async getNexusDrafts(accessToken) {
        const expandClause = "singleValueExtendedProperties($filter=id eq 'SystemTime 0x0F02' or id eq 'String {00020329-0000-0000-C000-000000000046} Name NexusDependencyIds')";
        
        let nextLink = `https://graph.microsoft.com/v1.0/me/mailFolders/drafts/messages?$top=100&$select=id,internetMessageId,conversationId,subject,body,categories,createdDateTime,isDraft,flag,webLink,singleValueExtendedProperties,hasAttachments&$expand=${encodeURIComponent(expandClause)}&$orderby=createdDateTime desc`;
        let allDrafts = [];

        while (nextLink) {
            const res = await fetch(nextLink, {
                headers: { 
                    'Authorization': `Bearer ${accessToken}`,
                    'Cache-Control': 'no-cache, no-store, must-revalidate',
                    'Pragma': 'no-cache'
                },
                cache: 'no-store'
            });
            
            if (!res.ok) {
                const errText = await res.text();
                throw new Error(`Failed to get Nexus drafts: ${res.status} ${errText}`);
            }
            
            const data = await res.json();
            if (data.value && data.value.length > 0) {
                allDrafts = allDrafts.concat(data.value);
            }
            nextLink = data['@odata.nextLink'] || null;
        }
        
        // Return all drafts as requested by the user, not just those with NexusDependencyIds
        return allDrafts;
    }

    /**
     * Marks a message as unread.
     */
    static async markMessageAsUnread(accessToken, messageId) {
        const res = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${messageId}`, {
            method: 'PATCH',
            headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ isRead: false })
        });
        
        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Failed to mark message as unread: ${res.status} ${errText}`);
        }
        return res.json();
    }

    /**
     * Gets pending tasks from the specified To Do list
     */
    static async getPendingTasks(accessToken, listId) {
        let nextLink = `https://graph.microsoft.com/v1.0/me/todo/lists/${listId}/tasks?$top=100&$filter=status ne 'completed'&$expand=extensions($filter=id eq 'com.nexus.lineage')&$orderby=lastModifiedDateTime desc`;
        let allTasks = [];
        while (nextLink) {
            const res = await fetch(nextLink, {
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            if (!res.ok) {
                const errText = await res.text();
                throw new Error(`Failed to get pending tasks: ${res.status} ${errText}`);
            }
            const data = await res.json();
            if (data.value && data.value.length > 0) {
                allTasks = allTasks.concat(data.value);
            }
            nextLink = data['@odata.nextLink'] || null;
        }
        return allTasks;
    }

    /**
     * Gets pending tasks from the specified To Do list using App-Only token
     */
    static async getPendingTasksAppOnly(appOnlyToken, userId, listId) {
        let nextLink = `https://graph.microsoft.com/v1.0/users/${userId}/todo/lists/${listId}/tasks?$top=100&$filter=status ne 'completed'&$expand=extensions($filter=id eq 'com.nexus.lineage')&$orderby=lastModifiedDateTime desc`;
        let allTasks = [];
        while (nextLink) {
            const res = await fetch(nextLink, {
                headers: { 'Authorization': `Bearer ${appOnlyToken}` }
            });
            if (!res.ok) {
                const errText = await res.text();
                throw new Error(`Failed to get pending tasks (App-Only): ${res.status} ${errText}`);
            }
            const data = await res.json();
            if (data.value && data.value.length > 0) {
                allTasks = allTasks.concat(data.value);
            }
            nextLink = data['@odata.nextLink'] || null;
        }
        return allTasks;
    }

    /**
     * Updates a task in the specified To Do list
     */
    static async patchTaskExtension(accessToken, listId, taskId, extensionName, extensionData) {
        const payload = {
            "@odata.type": "microsoft.graph.openTypeExtension",
            "extensionName": extensionName,
            ...extensionData
        };
        const res = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists/${listId}/tasks/${taskId}/extensions/${extensionName}`, {
            method: 'PATCH',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });
        if (!res.ok) {
            if (res.status === 404) {
                // If the extension does not exist, we POST to create it
                const postRes = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists/${listId}/tasks/${taskId}/extensions`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${accessToken}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });
                if (!postRes.ok) {
                    const postErr = await postRes.text();
                    throw new Error(`Failed to create task extension ${extensionName}: ${postRes.status} ${postErr}`);
                }
                return postRes.json();
            }
            const errText = await res.text();
            throw new Error(`Failed to patch task extension ${extensionName}: ${res.status} ${errText}`);
        }
        if (res.status === 204) return true;
        return res.json();
    }

    /**
     * Updates a task in the specified To Do list
     */
    static async updateTask(accessToken, listId, taskId, updatePayload, breadcrumb = null) {
        if (updatePayload.body && updatePayload.body.contentType === 'html' && updatePayload.body.content) {
            if (!(updatePayload.body.content.includes('<html') || updatePayload.body.content.includes('<div') || updatePayload.body.content.includes('<p>') || updatePayload.body.content.includes('<br>'))) {
                updatePayload.body.content = marked.parse(updatePayload.body.content);
            }
        }
        
        // Remove 'extensions' from the payload to avoid API errors during PATCH
        const patchPayload = { ...updatePayload };
        delete patchPayload.extensions;

        const res = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists/${listId}/tasks/${taskId}`, {
            method: 'PATCH',
            headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(patchPayload)
        });
        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Failed to update task: ${res.status} ${errText}`);
        }
        const data = await res.json();
        
        if (breadcrumb) {
            try {
                await this.patchTaskExtension(accessToken, listId, taskId, "com.nexus.aistate", breadcrumb);
            } catch (extErr) {
                console.error(`[GraphUtility] Warning: Could not patch extension com.nexus.aistate for task ${taskId}:`, extErr.message);
            }
        }
        
        GraphUtility.logModification(data);
        return data;
    }


    /**
     * Updates a task in the specified To Do list using App-Only token
     */
    static async updateTaskAppOnly(appOnlyToken, userId, listId, taskId, updatePayload) {
        if (updatePayload.body && updatePayload.body.contentType === 'html' && updatePayload.body.content) {
            if (!(updatePayload.body.content.includes('<html') || updatePayload.body.content.includes('<div') || updatePayload.body.content.includes('<p>') || updatePayload.body.content.includes('<br>'))) {
                updatePayload.body.content = marked.parse(updatePayload.body.content);
            }
        }
        
        const patchPayload = { ...updatePayload };
        delete patchPayload.extensions;

        const res = await fetch(`https://graph.microsoft.com/v1.0/users/${userId}/todo/lists/${listId}/tasks/${taskId}`, {
            method: 'PATCH',
            headers: { 'Authorization': `Bearer ${appOnlyToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(patchPayload)
        });
        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Failed to update task (App-Only): ${res.status} ${errText}`);
        }
        return res.json();
    }

    /**
     * Gets all active tasks from the global Tasks folder with the schema extension
     */
    static async getTasks(accessToken) {
        const defaultListId = await this.getDefaultTaskList(accessToken);
        let nextLink = `https://graph.microsoft.com/v1.0/me/todo/lists/${defaultListId}/tasks?$top=100&$filter=status ne 'completed'&$expand=extensions($filter=id eq 'com.nexus.TaskExecutionSchema')&$orderby=lastModifiedDateTime desc`;
        let allTasks = [];
        
        while (nextLink) {
            const res = await fetch(nextLink, {
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            if (!res.ok) {
                const errText = await res.text();
                throw new Error(`Failed to get global tasks: ${res.status} ${errText}`);
            }
            const data = await res.json();
            if (data.value && data.value.length > 0) {
                allTasks = allTasks.concat(data.value);
            }
            nextLink = data['@odata.nextLink'] || null;
        }
        
        return { tasks: allTasks, listId: defaultListId };
    }

    /**
     * Gets all active tasks from all Task Lists
     */
    static async getAllTasks(accessToken) {
        const listsRes = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists`, {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        
        if (!listsRes.ok) {
            const errText = await listsRes.text();
            throw new Error(`Failed to get task lists: ${listsRes.status} ${errText}`);
        }
        
        const listsData = await listsRes.json();
        let allTasks = [];
        
        try {
            // Explicitly fetch flaggedEmails and assignedToMe lists because graph API may not return them by default
            const extraLists = ['flaggedEmails', 'assignedToMe'];
            for (const listName of extraLists) {
                const extraRes = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists/${listName}`, {
                    headers: { 'Authorization': `Bearer ${accessToken}` }
                });
                if (extraRes.ok) {
                    const extraList = await extraRes.json();
                    if (extraList && listsData.value && !listsData.value.some(l => l.id === extraList.id)) {
                        listsData.value.push(extraList);
                    }
                }
            }
        } catch(e) {
            console.log("[GraphUtility] Notice: Could not fetch extra well-known lists (flaggedEmails/assignedToMe)");
        }
        
        if (listsData.value && listsData.value.length > 0) {
            for (const list of listsData.value) {
                try {
                    let nextLink = `https://graph.microsoft.com/v1.0/me/todo/lists/${list.id}/tasks?$top=100&$expand=extensions($filter=id eq 'com.nexus.TaskExecutionSchema')&$orderby=lastModifiedDateTime desc`;
                    while (nextLink) {
                        const tasksRes = await fetch(nextLink, {
                            headers: { 'Authorization': `Bearer ${accessToken}` }
                        });
                        
                        if (!tasksRes.ok) {
                            console.error(`[GraphUtility] Failed to fetch tasks paginated for list ${list.id}: ${tasksRes.status}`);
                            break;
                        }
                        
                        const tasksData = await tasksRes.json();
                        if (tasksData.value && tasksData.value.length > 0) {
                            allTasks = allTasks.concat(tasksData.value.map(t => ({ ...t, listId: list.id })));
                        }
                        nextLink = tasksData['@odata.nextLink'] || null;
                    }
                } catch(e) {
                    console.error(`[GraphUtility] Failed to fetch tasks for list ${list.id}`, e);
                }
            }
        }
        
        return { tasks: allTasks };
    }

    /**
     * Gets a specific task with the execution schema extension
     */
    static async getTaskWithSchema(accessToken, listId, taskId) {
        const res = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists/${listId}/tasks/${taskId}?$expand=extensions($filter=id eq 'com.nexus.TaskExecutionSchema')`, {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Failed to get task with schema: ${res.status} ${errText}`);
        }
        return await res.json();
    }

    /**
     * Sets the execution schema extension on a task (POST - creates it)
     */
    static async setTaskSchema(accessToken, listId, taskId, schemaObj) {
        const payload = {
            "@odata.type": "microsoft.graph.openTypeExtension",
            "extensionName": "com.nexus.TaskExecutionSchema",
            ...schemaObj
        };
        const res = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists/${listId}/tasks/${taskId}/extensions`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });
        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Failed to set task schema: ${res.status} ${errText}`);
        }
        return res.json();
    }

    /**
     * Patches the execution schema extension on a task (PATCH - updates it)
     */
    static async patchTaskSchema(accessToken, listId, taskId, schemaObj) {
        const payload = {
            ...schemaObj
        };
        const res = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists/${listId}/tasks/${taskId}/extensions/com.nexus.TaskExecutionSchema`, {
            method: 'PATCH',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });
        if (!res.ok) {
            const errText = await res.text();
            // If it doesn't exist, we fallback to creating it
            if (res.status === 404) {
                return await this.setTaskSchema(accessToken, listId, taskId, schemaObj);
            }
            throw new Error(`Failed to patch task schema: ${res.status} ${errText}`);
        }
        if (res.status === 204) return true;
        return res.json();
    }

    /**
     * Sends an email using an app-only token. 
     * Useful for backend services (like Quota Manager) to notify users.
     */
    static async sendAppMail(toAddress, subject, bodyHtml) {
        const accessToken = await this.getAppOnlyToken();
        const content = (bodyHtml.includes('<html') || bodyHtml.includes('<div') || bodyHtml.includes('<p>') || bodyHtml.includes('<br>')) ? bodyHtml : marked.parse(bodyHtml);
        const payload = {
            message: {
                subject: subject,
                body: {
                    contentType: "html",
                    content: content
                },
                toRecipients: [
                    { emailAddress: { address: toAddress } }
                ]
            },
            saveToSentItems: false
        };

        // For App-Only tokens, /me is not valid. We use the recipient's mailbox to send the email to themselves.
        const res = await fetch(`https://graph.microsoft.com/v1.0/users/${toAddress}/sendMail`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!res.ok) {
            const errText = await res.text();
            console.error(`[GraphUtility] Failed to send app mail: ${res.status} ${errText}`);
            throw new Error(`Failed to send app mail: ${res.status} ${errText}`);
        }
        
        console.log(`[GraphUtility] Sent app mail to: ${toAddress} with subject: ${subject}`);
        return true;
    }

    /**
     * Gets the authenticated user's profile.
     */
    static async getUserProfile(accessToken) {
        const res = await fetch('https://graph.microsoft.com/v1.0/me', {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Failed to get user profile: ${res.status} ${errText}`);
        }
        return await res.json();
    }

    /**
     * Sends an email.
     */
    static async sendMail(accessToken, toAddress, subject, bodyHtml, attachments = []) {
        const content = (bodyHtml.includes('<html') || bodyHtml.includes('<div') || bodyHtml.includes('<p>') || bodyHtml.includes('<br>')) ? bodyHtml : marked.parse(bodyHtml);

        // Register the command in the whitelist before sending
        SecurePipeline.registerCommand(subject, content, { 
            toAddress,
            title: subject,
            subject: subject
        });

        const payload = {
            message: {
                subject: subject,
                body: {
                    contentType: "html",
                    content: content
                },
                toRecipients: [
                    { emailAddress: { address: toAddress } }
                ]
            },
            saveToSentItems: true
        };
        
        if (attachments && attachments.length > 0) {
            payload.message.hasAttachments = true;
            payload.message.attachments = attachments.map(att => ({
                "@odata.type": "#microsoft.graph.fileAttachment",
                "name": att.name,
                "contentType": att.contentType || 'text/plain',
                "contentBytes": Buffer.from(att.content).toString('base64')
            }));
        }

        try {
            const res = await fetch(`https://graph.microsoft.com/v1.0/me/sendMail`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!res.ok) {
                const errText = await res.text();
                console.error(`[GraphUtility] sendMail Failed: ${res.status} ${errText}`);
                if (res.status === 403) {
                    console.warn('[GraphUtility] 403 Forbidden may indicate missing "Mail.Send" scope or MSA token sync issue.');
                }
                throw new Error(`Failed to send mail: ${res.status} ${errText}`);
            }
            
            console.log(`[GraphUtility] Sent mail and registered command hash for: ${subject}`);
            return true;
        } catch (error) {
            console.error('[GraphUtility] sendMail Error:', error);
            throw error;
        }
    }

    /**
     * Gets future calendar events
     */
    static async getCalendarEvents(accessToken, startDateStr, endDateStr) {
        let start = new Date().toISOString();
        let end = new Date();
        end.setDate(end.getDate() + 30);
        end = end.toISOString();

        if (startDateStr) {
            try { start = new Date(startDateStr).toISOString(); } catch(e) {}
        }
        if (endDateStr) {
            try { 
                const d = new Date(endDateStr);
                // To ensure the end date is inclusive if they pass just YYYY-MM-DD
                if (endDateStr.length <= 10) d.setHours(23, 59, 59, 999);
                end = d.toISOString(); 
            } catch(e) {}
        }

        const res = await fetch(`https://graph.microsoft.com/v1.0/me/calendarView?startDateTime=${start}&endDateTime=${end}&$select=subject,start,end,bodyPreview&$top=50`, {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Failed to get calendar events: ${res.status} ${errText}`);
        }
        const data = await res.json();
        return data.value;
    }

    /**
     * Gets events from the Nexus Activity Log calendar
     */
    static async getActivityLogEvents(accessToken, startDateStr, endDateStr) {
        let calendarId;
        try {
            calendarId = await GraphUtility.getActivityLogCalendarId(accessToken);
        } catch (e) {
            console.error("Could not get Activity Log calendar.", e);
            return [];
        }

        let start = new Date();
        start.setDate(start.getDate() - 7); // Default lookback 7 days
        start = start.toISOString();
        let end = new Date();
        end.setDate(end.getDate() + 1);
        end = end.toISOString();

        if (startDateStr) {
            try { start = new Date(startDateStr).toISOString(); } catch(e) {}
        }
        if (endDateStr) {
            try { 
                const d = new Date(endDateStr);
                if (endDateStr.length <= 10) d.setHours(23, 59, 59, 999);
                end = d.toISOString(); 
            } catch(e) {}
        }

        const res = await fetch(`https://graph.microsoft.com/v1.0/me/calendars/${calendarId}/calendarView?startDateTime=${start}&endDateTime=${end}&$select=subject,start,end,bodyPreview,categories&$top=100`, {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        
        if (!res.ok) {
            console.warn(`Activity Log calendar view failed: ${res.status}`);
            return [];
        }
        const data = await res.json();
        return data.value;
    }

    static async getActivityLogCalendarId(accessToken) {
        if (global.nexusActivityCalendarId) return global.nexusActivityCalendarId;

        // Fetch user's calendars
        let res = await fetch('https://graph.microsoft.com/v1.0/me/calendars', {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        if (!res.ok) throw new Error(`Failed to fetch calendars: ${res.status}`);
        let data = await res.json();
        let logCalendar = data.value.find(c => c.name === "Nexus Activity Log");
        
        if (!logCalendar) {
            // Create it
            res = await fetch('https://graph.microsoft.com/v1.0/me/calendars', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: 'Nexus Activity Log' })
            });
            if (!res.ok) throw new Error(`Failed to create Nexus Activity Log calendar: ${res.status}`);
            logCalendar = await res.json();
        }

        global.nexusActivityCalendarId = logCalendar.id;
        return logCalendar.id;
    }

    /**
     * Writes an event to a specialized Ledger Calendar for Event-Sourcing
     */
    static async createActivityLogEvent(accessToken, calendarId, subject, bodyHtml, categories = [], breadcrumb = null) {
        const startDate = new Date();
        const endDate = new Date(startDate.getTime() + 15 * 60000); // 15 min block

        const payload = {
            subject: subject,
            body: {
                contentType: "html",
                content: marked.parse(bodyHtml || "")
            },
            start: { dateTime: startDate.toISOString(), timeZone: "UTC" },
            end: { dateTime: endDate.toISOString(), timeZone: "UTC" },
            categories: categories
        };

        if (breadcrumb) {
            payload.extensions = [{
                "@odata.type": "microsoft.graph.openTypeExtension",
                "extensionName": "com.nexus.aistate",
                ...breadcrumb
            }];
        }

        const res = await fetch(`https://graph.microsoft.com/v1.0/me/calendars/${calendarId}/events`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Failed to create ledger event: ${res.status} ${errText}`);
        }
        
        const data = await res.json();
        GraphUtility.logModification(data);
        return data;
    }
}
