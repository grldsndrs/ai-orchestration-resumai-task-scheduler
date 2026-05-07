import { SecurePipeline } from './securePipeline.js';

export class GraphUtility {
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
        
        const payload = {
            subject: subject,
            body: {
                contentType: "html",
                content: bodyHtml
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
            const meRes = await fetch('https://graph.microsoft.com/v1.0/me?$select=id', {
                headers: { 'Authorization': `Bearer ${bootstrapToken}` }
            });
            if (meRes.ok) {
                console.log(`[GraphUtility] Token works directly with Graph API (status OK). Skipping OBO exchange.`);
                return bootstrapToken;
            }
        } catch (e) {
            console.warn(`[GraphUtility] Graph check failed, proceeding to OBO analysis:`, e.message);
        }

        // Hard Block for Legacy MSA Identity Tokens (Must be before JWT heuristic)
        if (bootstrapToken.startsWith('Ew')) {
            console.error(`[GraphUtility] OBO blocked: Legacy MSA Identity Token detected (Ew...) and direct Graph ping failed.`);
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
        const formattedOutput = aiOutput.replace(/\n/g, '<br/>');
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
    static async updateMessage(accessToken, messageId, payload) {
        const res = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${messageId}`, {
            method: 'PATCH',
            headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        if (!res.ok) {
            const errText = await res.text();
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
    static async moveMessage(accessToken, messageId, destinationFolderId) {
        const res = await fetch(`https://graph.microsoft.com/v1.0/me/messages/${messageId}/move`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ destinationId: destinationFolderId })
        });
        
        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Failed to move message: ${res.status} ${errText}`);
        }
        return res.json();
    }

    /**
     * Adds an HTML item attachment to a message to act as a Post/Report.
     */
    static async addHtmlItemAttachment(accessToken, messageId, attachmentName, bodyHtml) {
        // Outlook file attachment is much safer than itemAttachment
        const base64Content = Buffer.from(bodyHtml, 'utf8').toString('base64');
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
    static async createDraftReply(accessToken, messageId, aiOutput) {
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
        // Convert the text output to simple HTML by replacing newlines with <br/>
        const commentHtml = `<div><strong>[Nexus Draft]</strong><br/><br/>${aiOutput.replace(/\n/g, '<br/>')}</div><br/><hr/>`;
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
                content: bodyHtml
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

    /**
     * Creates a task in the specified To Do list
     */
    static async createTask(accessToken, listId, title, bodyContent, categories = [], contentType = "text") {
        const payload = {
            title: title,
            body: {
                contentType: contentType,
                content: bodyContent
            },
            categories: categories
        };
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
        
        // Register the command in the whitelist AFTER creation using the native timestamp
        SecurePipeline.registerCommand(title, bodyContent, { 
            categories: payload.categories || [],
            createdDateTime: data.createdDateTime,
            title: title,
            subject: title
        });
        
        return data;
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
     * Gets messages from a specific mail folder.
     */
    static async getMessagesFromFolder(accessToken, folderId) {
        const res = await fetch(`https://graph.microsoft.com/v1.0/me/mailFolders/${folderId}/messages?$top=50&$select=id,subject,body,categories,createdDateTime,isDraft,singleValueExtendedProperties&$expand=singleValueExtendedProperties($filter=id eq 'SystemTime 0x0F02' or id eq 'String {00020329-0000-0000-C000-000000000046} Name NexusDependencyIds')`, {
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
        const res = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists/${listId}/tasks?$filter=status ne 'completed'`, {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Failed to get pending tasks: ${res.status} ${errText}`);
        }
        const data = await res.json();
        return data.value;
    }

    /**
     * Gets pending tasks from the specified To Do list using App-Only token
     */
    static async getPendingTasksAppOnly(appOnlyToken, userId, listId) {
        const res = await fetch(`https://graph.microsoft.com/v1.0/users/${userId}/todo/lists/${listId}/tasks?$filter=status ne 'completed'`, {
            headers: { 'Authorization': `Bearer ${appOnlyToken}` }
        });
        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Failed to get pending tasks (App-Only): ${res.status} ${errText}`);
        }
        const data = await res.json();
        return data.value;
    }

    /**
     * Updates a task in the specified To Do list
     */
    static async updateTask(accessToken, listId, taskId, updatePayload) {
        const res = await fetch(`https://graph.microsoft.com/v1.0/me/todo/lists/${listId}/tasks/${taskId}`, {
            method: 'PATCH',
            headers: { 'Authorization': `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(updatePayload)
        });
        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Failed to update task: ${res.status} ${errText}`);
        }
        return res.json();
    }

    /**
     * Updates a task in the specified To Do list using App-Only token
     */
    static async updateTaskAppOnly(appOnlyToken, userId, listId, taskId, updatePayload) {
        const res = await fetch(`https://graph.microsoft.com/v1.0/users/${userId}/todo/lists/${listId}/tasks/${taskId}`, {
            method: 'PATCH',
            headers: { 'Authorization': `Bearer ${appOnlyToken}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(updatePayload)
        });
        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Failed to update task (App-Only): ${res.status} ${errText}`);
        }
        return res.json();
    }

    /**
     * Sends an email using an app-only token. 
     * Useful for backend services (like Quota Manager) to notify users.
     */
    static async sendAppMail(toAddress, subject, bodyHtml) {
        const accessToken = await this.getAppOnlyToken();
        const payload = {
            message: {
                subject: subject,
                body: {
                    contentType: "html",
                    content: bodyHtml
                },
                toRecipients: [
                    { emailAddress: { address: toAddress } }
                ]
            },
            saveToSentItems: "false"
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
    static async sendMail(accessToken, toAddress, subject, bodyHtml) {
        // Register the command in the whitelist before sending
        SecurePipeline.registerCommand(subject, bodyHtml, { 
            toAddress,
            title: subject,
            subject: subject
        });

        const payload = {
            message: {
                subject: subject,
                body: {
                    contentType: "html",
                    content: bodyHtml
                },
                toRecipients: [
                    { emailAddress: { address: toAddress } }
                ]
            },
            saveToSentItems: "true"
        };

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
}
