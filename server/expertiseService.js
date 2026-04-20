import fs from 'fs';
import path from 'path';
import * as gitStorageService from './gitStorageService.js';

export async function appendExpertise(skillNode) {
    const { id, type, label, aliases, description, tags, attributes, evidenceSnippet, persona, sourceFile, sourceType, contentHash, chunkMetadata } = skillNode;
    
    // 1. Fetch existing node from Git (if it exists)
    let existingData = {
        id,
        type: type || 'skill',
        label,
        aliases: aliases || [],
        description,
        tags: tags || [],
        attributes: attributes || {},
        evidence: [],
        related_skills: [],
        provenance: {
            created_at: new Date().toISOString(),
            created_by: 'extractor_v1',
            last_updated_at: new Date().toISOString()
        }
    };
    
    const branchName = 'lineage/expertise';
    const filename = `${id}.json`;
    
    const existingContent = gitStorageService.getFileContent(branchName, filename);
    if (existingContent) {
        try {
            const parsed = JSON.parse(existingContent);
            // Merge aliases, tags, attributes
            existingData = {
                ...parsed,
                aliases: [...new Set([...(parsed.aliases || []), ...(aliases || [])])],
                tags: [...new Set([...(parsed.tags || []), ...(tags || [])])],
                provenance: {
                    ...parsed.provenance,
                    last_updated_at: new Date().toISOString()
                }
            };
            // Ensure evidence array exists
            if (!existingData.evidence) existingData.evidence = [];
        } catch (e) {
            console.warn(`[ExpertiseService] Failed to parse existing skill node ${id}. Starting fresh.`);
        }
    }
    
    // 2. Append the new evidence
    existingData.evidence.push({
        evidence_id: `ev_${Date.now()}_${Math.random().toString(36).substring(7)}`,
        source_file: sourceFile,
        source_type: sourceType,
        content_hash: contentHash,
        snippet: evidenceSnippet,
        persona: persona,
        timestamp: new Date().toISOString(),
        extraction_method: 'llm_triage',
        chunk_metadata: chunkMetadata
    });
    
    // 3. Store back using gitStorageService
    const commitHash = gitStorageService.storeComponent('expertise', id, existingData);
    
    return {
        success: true,
        commitHash,
        id,
        node: existingData
    };
}

export async function appendExpertiseBatch(nodes) {
    if (!Array.isArray(nodes) || nodes.length === 0) return { success: true, count: 0 };
    
    const results = [];
    const gitBatch = [];
    const branchName = 'lineage/expertise';

    for (const skillNode of nodes) {
        const { id, type, label, aliases, description, tags, attributes, evidenceSnippet, persona, sourceFile, sourceType, contentHash, chunkMetadata } = skillNode;
        
        let nodeData = {
            id,
            type: type || 'skill',
            label,
            aliases: aliases || [],
            description,
            tags: tags || [],
            attributes: attributes || {},
            evidence: [],
            related_skills: [],
            provenance: {
                created_at: new Date().toISOString(),
                created_by: 'extractor_v1',
                last_updated_at: new Date().toISOString()
            }
        };

        const filename = `${id}.json`;
        const existingContent = gitStorageService.getFileContent(branchName, filename);
        
        if (existingContent) {
            try {
                const parsed = JSON.parse(existingContent);
                nodeData = {
                    ...parsed,
                    aliases: [...new Set([...(parsed.aliases || []), ...(aliases || [])])],
                    tags: [...new Set([...(parsed.tags || []), ...(tags || [])])],
                    provenance: {
                        ...parsed.provenance,
                        last_updated_at: new Date().toISOString()
                    }
                };
                if (!nodeData.evidence) nodeData.evidence = [];
            } catch (e) {}
        }

        nodeData.evidence.push({
            evidence_id: `ev_${Date.now()}_${Math.random().toString(36).substring(7)}`,
            source_file: sourceFile,
            source_type: sourceType,
            content_hash: contentHash,
            snippet: evidenceSnippet,
            persona: persona,
            timestamp: new Date().toISOString(),
            extraction_method: 'llm_triage_batch',
            chunk_metadata: chunkMetadata
        });

        gitBatch.push({ id, data: nodeData });
        results.push({ id, node: nodeData });
    }

    const commitHash = gitStorageService.storeComponentsBatch('expertise', gitBatch, `data: Batch update ${nodes.length} expertise nodes`);

    return {
        success: true,
        commitHash,
        count: nodes.length,
        results
    };
}
