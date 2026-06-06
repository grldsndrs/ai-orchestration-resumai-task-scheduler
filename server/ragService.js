import * as gitStorageService from './gitStorageService.js';

export class RAGService {
    // Phase 1: Knowledge Layer Hardening (Data Lineage)
    static MetadataFactory(sourceType, usageContext, source, additionalParams = {}, overrides = {}) {
        return {
            source,
            sourceType,
            usageContext,
            ...additionalParams,
            ...overrides
        };
    }

    // Phase 2: Task 2.4 - Micro-Ingestion (Assimilate)
    static async assimilateText(chunks, itemId, metadataProps = {}) {
        console.log(`[RAG] Assimilating ${chunks.length} chunks from item ${itemId}`);
        const { sourceType = 'DOCUMENT', usageContext = 'learning' } = metadataProps;
        
        const enrichedChunks = chunks.map((ch, i) => ({
            id: `doc_${itemId}_${i}`,
            text: ch,
            metadata: this.MetadataFactory(sourceType, usageContext, 'Document', {
                itemId,
                chunkIndex: i
            })
        }));
        
        // 3. Push to vector DB (mocked for now)
        console.log(`[RAG] Pushed ${enrichedChunks.length} chunks to vector DB.`);
        return { success: true, chunksIndexed: enrichedChunks.length };
    }

    // Phase 2: Task 2.2 - Stack Exchange Deep Context Extraction
    static async syncStackExchange(userId, site = 'stackoverflow', additionalMetadata = {}) {
        console.log(`[RAG] Deep sync StackExchange for user ${userId}`);
        // 1. Fetch user's answers
        const url = `https://api.stackexchange.com/2.3/users/${userId}/answers?order=desc&sort=votes&site=${site}&filter=!9_bDDxJY5`;
        const response = await fetch(url);
        if (!response.ok) throw new Error(`SE API Error: ${response.status}`);
        const data = await response.json();

        let totalChunks = 0;
        let chunksArr = [];
        // 2. For each answer, fetch parent question and thread context
        for (const answer of data.items || []) {
            const threadUrl = `https://api.stackexchange.com/2.3/questions/${answer.question_id}?site=${site}&filter=withbody`;
            const threadResp = await fetch(threadUrl);
            if (threadResp.ok) {
                const threadData = await threadResp.json();
                const questionBody = threadData.items?.[0]?.body_markdown || '';
                // Chunk and embed thread context
                const chunks = this.chunkText(questionBody + '\n\n' + answer.body_markdown, 1500);
                for (let i=0; i<chunks.length; i++) {
                    const ch = chunks[i];
                    chunksArr.push({
                        id: `se_${answer.question_id}_${i}`,
                        text: ch,
                        metadata: this.MetadataFactory('STACK_EXCHANGE', 'applied', 'StackExchange', {
                            threadId: answer.question_id, 
                            chunkIndex: i
                        }, additionalMetadata)
                    });
                }
                totalChunks += chunks.length;
            }
        }
        
        if (chunksArr.length > 0) {
            try {
                gitStorageService.storeComponentsBatch('stackexchange', chunksArr, `data: Batch add SE chunks for user ${userId}`);
            } catch (err) {
                console.error(`[RAG] Failed to store SE components in git:`, err.message);
            }
        }

        return {
            source: 'StackExchange',
            timestamp: new Date().toISOString(),
            chunksIndexed: totalChunks,
            chunks: chunksArr,
            filtersUsed: { site, userId },
            failures: []
        };
    }

    // Phase 2: Task 2.3 - GitHub/ADO Macro-Ingestion
    static async syncGitHub(repoName, token, additionalMetadata = {}) {
        console.log(`[RAG] Syncing GitHub repo ${repoName}`);
        // Scan/clone/query, chunk, embed
        let files = [];
        let chunks = [];
        try {
            // Extract owner and repo from name (e.g., owner/repo)
            const parts = repoName.split('/');
            if (parts.length === 2) {
                const owner = parts[0];
                const repo = parts[1];
                
                // Fetch root directory contents
                const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents`, {
                    headers: {
                        'Authorization': `token ${token}`,
                        'Accept': 'application/vnd.github.v3+json'
                    }
                });
                
                if (response.ok) {
                    const contents = await response.json();
                    // Filter for files (ignoring directories for this simple skeleton)
                    files = contents.filter(item => item.type === 'file').map(file => ({
                        name: file.name,
                        path: file.path,
                        download_url: file.download_url
                    }));
                    console.log(`[RAG] Found ${files.length} files in root of ${repoName}`);
                    
                    // Fetch actual file content and chunk
                    for (const file of files) {
                        if (file.download_url) {
                            try {
                                const contentResp = await fetch(file.download_url, {
                                    headers: { 'Authorization': `token ${token}` }
                                });
                                if (contentResp.ok) {
                                    const text = await contentResp.text();
                                    const fileChunks = this.chunkText(text, 1500);
                                    for (let i = 0; i < fileChunks.length; i++) {
                                        chunks.push({
                                            id: `github_${repoName.replace(/\//g, '_')}_${file.name}_${i}`,
                                            text: fileChunks[i],
                                            metadata: this.MetadataFactory('REPOSITORY', 'execution', 'GitHub', {
                                                repo: repoName, 
                                                file: file.name, 
                                                chunkIndex: i
                                            }, additionalMetadata)
                                        });
                                    }
                                }
                            } catch (err) {
                                console.warn(`[RAG] Failed to fetch content for ${file.name}: ${err.message}`);
                            }
                        }
                    }
                } else {
                    console.error(`[RAG] GitHub API error: ${response.statusText}`);
                }
            }
        } catch (error) {
            console.error(`[RAG] Error fetching GitHub repo: ${error.message}`);
        }

        if (chunks.length > 0) {
            try {
                gitStorageService.storeComponentsBatch('github', chunks, `data: Batch add ${repoName} github chunks`);
            } catch (err) {
                console.error(`[RAG] Failed to store github components in git:`, err.message);
            }
        }

        return {
            source: 'GitHub',
            timestamp: new Date().toISOString(),
            chunksIndexed: chunks.length,
            chunks: chunks,
            filtersUsed: { repoName },
            failures: []
        };
    }

    static async syncADO(projectName, token, additionalMetadata = {}) {
        console.log(`[RAG] Syncing ADO project ${projectName}`);
        // 1. Fetch project contents using Azure DevOps REST API
        let items = [];
        let chunks = [];
        try {
            let org = process.env.VSO_ORG;
            let project = projectName;
            
            // Extract org and project from URL (e.g., org/project) if provided
            const parts = projectName.split('/');
            if (parts.length === 2) {
                org = parts[0];
                project = parts[1];
            } else if (process.env.ADO_ORG_URL) {
                // Extract org from ADO_ORG_URL (e.g., https://dev.azure.com/org)
                const match = process.env.ADO_ORG_URL.match(/dev\.azure\.com\/([^\/]+)/);
                if (match) org = match[1];
            }

            if (!org) {
                throw new Error("ADO Organization is missing. Please set VSO_ORG or ADO_ORG_URL.");
            }
            
            // Fetch repository items (assuming default repo name matches project name)
            const response = await fetch(`https://dev.azure.com/${org}/${project}/_apis/git/repositories/${project}/items?api-version=6.0`, {
                headers: {
                    'Authorization': 'Basic ' + Buffer.from(':' + token).toString('base64'),
                    'Accept': 'application/json'
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                items = data.value || [];
                console.log(`[RAG] Found ${items.length} items in ADO repo ${project}`);
                
                // Fetch actual file content and chunk
                for (const item of items) {
                    if (!item.isFolder && item.url) {
                        try {
                            const contentResp = await fetch(item.url, {
                                headers: {
                                    'Authorization': 'Basic ' + Buffer.from(':' + token).toString('base64'),
                                    'Accept': 'text/plain'
                                }
                            });
                            if (contentResp.ok) {
                                const text = await contentResp.text();
                                const fileChunks = this.chunkText(text, 1500);
                                for (let i = 0; i < fileChunks.length; i++) {
                                    chunks.push({
                                        id: `ado_${project}_${item.path.replace(/[^a-zA-Z0-9]/g, '_')}_${i}`,
                                        text: fileChunks[i],
                                        metadata: this.MetadataFactory('REPOSITORY', 'execution', 'ADO', {
                                            project: project, 
                                            file: item.path, 
                                            chunkIndex: i
                                        }, additionalMetadata)
                                    });
                                }
                            }
                        } catch (err) {
                            console.warn(`[RAG] Failed to fetch content for ${item.path}: ${err.message}`);
                        }
                    }
                }
            } else {
                console.error(`[RAG] ADO API error: ${response.statusText}`);
            }
        } catch (error) {
            console.error(`[RAG] Error fetching ADO repo: ${error.message}`);
        }

        if (chunks.length > 0) {
            try {
                gitStorageService.storeComponentsBatch('vso', chunks, `data: Batch add ${projectName} ADO chunks`);
            } catch (err) {
                console.error(`[RAG] Failed to store ADO components in git:`, err.message);
            }
        }

        return {
            source: 'ADO',
            timestamp: new Date().toISOString(),
            chunksIndexed: chunks.length,
            chunks: chunks,
            filtersUsed: { projectName },
            failures: []
        };
    }

    // Helpers
    static chunkText(text, maxChars = 1500) {
        if (!text) return [];
        const paragraphs = text.split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
        const chunks = [];
        let buffer = '';
        for (const p of paragraphs) {
            if ((buffer + '\n\n' + p).length > maxChars) {
                if (buffer) {
                    chunks.push(buffer.trim());
                    buffer = p;
                } else {
                    chunks.push(p.substring(0, maxChars));
                    buffer = '';
                }
            } else {
                buffer = buffer ? (buffer + '\n\n' + p) : p;
            }
        }
        if (buffer) chunks.push(buffer.trim());
        return chunks;
    }
}
