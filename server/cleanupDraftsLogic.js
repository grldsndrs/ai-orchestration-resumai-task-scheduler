import { GraphUtility } from './graphUtility.js';

export async function executeDraftsCleanup(accessToken) {
    console.log("Starting Drafts cleanup execution...");
    
    const draftsFolderId = "drafts";
    
    // Get Drafts-DuplicateReview folder or create it
    const duplicateFolderId = await GraphUtility.ensureFolder(accessToken, "Drafts-DuplicateReview");
    
    console.log("Drafts folder ID:", draftsFolderId);
    console.log("DuplicateReview folder ID:", duplicateFolderId);
    
    // Scan Drafts
    let allDrafts = [];
    let nextLink = `https://graph.microsoft.com/v1.0/me/mailFolders/${draftsFolderId}/messages?$top=50&$select=id,subject,createdDateTime`;
    
    while (nextLink) {
        const res = await GraphUtility.fetchWithRetry(nextLink, {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        if (!res.ok) {
            console.error("Failed to fetch drafts page:", res.status);
            break;
        }
        const data = await res.json();
        allDrafts = allDrafts.concat(data.value || []);
        nextLink = data['@odata.nextLink'];
    }
    
    console.log(`Found ${allDrafts.length} items in Drafts folder.`);
    
    // Categorize
    const uniqueDraftsMap = new Map(); // Subject -> msg
    const itemsToMove = [];
    
    for (const msg of allDrafts) {
        const subject = (msg.subject || "").trim();
        if (!subject || subject.toLowerCase() === "no subject" || subject.toLowerCase() === "untitled") {
            itemsToMove.push(msg);
            continue;
        }
        
        // Check for duplicates
        if (uniqueDraftsMap.has(subject)) {
            const existing = uniqueDraftsMap.get(subject);
            // Keep the latest
            const existingDate = new Date(existing.createdDateTime).getTime();
            const newDate = new Date(msg.createdDateTime).getTime();
            
            if (newDate > existingDate) {
                itemsToMove.push(existing);
                uniqueDraftsMap.set(subject, msg);
            } else {
                itemsToMove.push(msg);
            }
        } else {
            uniqueDraftsMap.set(subject, msg);
        }
    }
    
    console.log(`Moving ${itemsToMove.length} duplicate/untitled items to Drafts-DuplicateReview...`);
    
    // Move items
    for (const msg of itemsToMove) {
        try {
            await GraphUtility.moveMessage(accessToken, msg.id, duplicateFolderId);
        } catch(e) {
            console.error(`Failed to move msg ${msg.id}: ${e.message}`);
        }
    }
    
    console.log("Move complete. Now deleting items in Drafts-DuplicateReview...");
    
    // Read Phase (Isolated)
    const duplicateIds = [];
    let dupNextLink = `https://graph.microsoft.com/v1.0/me/mailFolders/${duplicateFolderId}/messages?$top=50&$select=id`;
    while (dupNextLink) {
        const res = await GraphUtility.fetchWithRetry(dupNextLink, {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        if (!res.ok) {
            break;
        }
        const data = await res.json();
        const items = data.value || [];
        for (const item of items) {
            duplicateIds.push(item.id);
        }
        dupNextLink = data['@odata.nextLink'];
    }

    console.log(`Found ${duplicateIds.length} items to delete. Starting Write Phase...`);

    // Write Phase (Isolated)
    for (const id of duplicateIds) {
        try {
            const deleteRes = await GraphUtility.fetchWithRetry(`https://graph.microsoft.com/v1.0/me/messages/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });
            if (!deleteRes.ok && deleteRes.status !== 404) {
                console.error(`Failed to delete msg ${id}: ${deleteRes.status}`);
            }
        } catch(e) {
            console.error(`Failed to delete msg ${id}: ${e.message}`);
        }
    }
    
    console.log("Deletion complete.");
    
    let finalCount = 0;
    nextLink = `https://graph.microsoft.com/v1.0/me/mailFolders/${draftsFolderId}/messages?$top=50&$select=id`;
    while (nextLink) {
        const res = await GraphUtility.fetchWithRetry(nextLink, {
            headers: { 'Authorization': `Bearer ${accessToken}` }
        });
        if (!res.ok) break;
        const data = await res.json();
        finalCount += (data.value || []).length;
        nextLink = data['@odata.nextLink'];
    }
    
    console.log(`Final item count in Drafts: ${finalCount}`);
    
    return {
        initialCount: allDrafts.length,
        movedCount: itemsToMove.length,
        finalCount: finalCount
    };
}
