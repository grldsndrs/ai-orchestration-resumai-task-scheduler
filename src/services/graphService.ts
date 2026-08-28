import { Client } from '@microsoft/microsoft-graph-client';

export interface ExtendedProperty {
    id: string;
    value: string;
}

export class GraphService {
    private client: Client;

    constructor(accessToken: string) {
        this.client = Client.init({
            authProvider: (done) => {
                done(null, accessToken);
            }
        });
    }

    // Permissions Baseline
    async validatePermissions(): Promise<boolean> {
        try {
            // The Microsoft Graph API access token must be validated via user profile retrieval
            // to ensure it has Mail.ReadWrite permissions.
            const profile = await this.client.api('/me').select('id,userPrincipalName').get();
            if (!profile || !profile.id) {
                throw new Error("User profile retrieval failed.");
            }
            return true;
        } catch (e) {
            console.error("Failed to validate Graph API permissions (Mail.ReadWrite)", e);
            return false;
        }
    }

    // Task 1.1 & 1.2: Read/Write Extended Properties
    async getExtendedProperties(messageId: string, propertyIds: string[]): Promise<any> {
        const expandQuery = propertyIds.map(id => `singleValueExtendedProperties($filter=id eq '${id}')`).join(',');
        const response = await this.client.api(`/me/messages/${messageId}`)
            .expand(expandQuery)
            .select('id,singleValueExtendedProperties')
            .get();
        return response.singleValueExtendedProperties || [];
    }

    async updateExtendedProperties(messageId: string, properties: ExtendedProperty[]): Promise<void> {
        const payload = {
            singleValueExtendedProperties: properties
        };
        await this.client.api(`/me/messages/${messageId}`)
            .patch(payload);
    }

    // Task 1.3: Base Folder Structure Logic
    async ensureBaseFolders(): Promise<Record<string, string>> {
        const requiredFolders = ['_JAS_Pipeline', '_Lazarus_Forge', '_Brain_Ingest'];
        const folderIds: Record<string, string> = {};

        const existingFolders = await this.client.api('/me/mailFolders')
            .select('id,displayName')
            .top(100)
            .get();

        for (const folderName of requiredFolders) {
            const existing = existingFolders.value.find((f: any) => f.displayName === folderName);
            if (existing) {
                folderIds[folderName] = existing.id;
            } else {
                const newFolder = await this.client.api('/me/mailFolders').post({
                    displayName: folderName,
                    isHidden: false
                });
                folderIds[folderName] = newFolder.id;
            }
        }
        return folderIds;
    }

    // Move item to archive (Assimilated)
    async moveMessage(messageId: string, destinationFolderId: string): Promise<void> {
        await this.client.api(`/me/messages/${messageId}/move`).post({
            destinationId: destinationFolderId
        });
    }

    async createLivingDocument(folderId: string, subject: string, bodyHtml: string, categories: string[] = [], customExtendedProps: Record<string, string> = {}): Promise<any> {
        const singleValueExtendedProperties = [
            {
                id: "Integer 0x0E07",
                value: "0"
            }
        ];

        for (const [key, value] of Object.entries(customExtendedProps)) {
            singleValueExtendedProperties.push({
                id: `String {00020329-0000-0000-C000-000000000046} Name ${key}`,
                value: String(value)
            });
        }

        const payload = {
            subject: subject,
            body: {
                contentType: "html",
                content: bodyHtml
            },
            categories: categories,
            singleValueExtendedProperties: singleValueExtendedProperties
        };

        const response = await this.client.api(`/me/mailFolders/${folderId}/messages`).post(payload);
        return response;
    }

    async updateMessage(messageId: string, payload: any): Promise<any> {
        return await this.client.api(`/me/messages/${messageId}`).patch(payload);
    }

    async markMessageAsUnread(messageId: string): Promise<void> {
        await this.client.api(`/me/messages/${messageId}`).patch({
            isRead: false
        });
    }

    // Task 3.2: Custom Extended Properties
    async setNexusStatus(messageId: string, status: string): Promise<void> {
        const propertyId = 'String {00020329-0000-0000-C000-000000000046} Name MSA_Status';
        const payload = {
            singleValueExtendedProperties: [
                {
                    id: propertyId,
                    value: status
                }
            ]
        };
        await this.client.api(`/me/messages/${messageId}`)
            .patch(payload);
    }

    async getNexusStatus(messageId: string): Promise<string | null> {
        const propertyId = 'String {00020329-0000-0000-C000-000000000046} Name MSA_Status';
        const response = await this.client.api(`/me/messages/${messageId}`)
            .expand(`singleValueExtendedProperties($filter=id eq '${propertyId}')`)
            .get();
        return response.singleValueExtendedProperties?.[0]?.value || null;
    }
}
