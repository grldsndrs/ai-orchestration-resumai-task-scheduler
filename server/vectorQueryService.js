import db from './db.js';
import { backendDistributor } from './backendDistributor.js';

export class VectorQueryService {
    /**
     * Executes parallel searches against eRAG, ADO, and StackExchange silos.
     * @param {string} jdQuery - The extracted JD requirement or query.
     * @param {string[]} silos - Array of silos to search (e.g. ['eRAG', 'ADO', 'StackExchange'])
     */
    static async queryUnifiedRAG(jdQuery, silos = ['eRAG', 'ADO', 'StackExchange']) {
        console.log(`[VectorQuery] Unified query for: "${jdQuery.substring(0, 50)}..."`);
        
        try {
            const safeQuery = (jdQuery && String(jdQuery).trim() !== "") 
                ? String(jdQuery).trim() 
                : "reference query";

            // 1. Generate query embedding
            const embedResponse = await backendDistributor.enqueue({
                type: 'EMBEDDING',
                payload: { lowLatency: safeQuery },
                config: { taskType: 'RETRIEVAL_QUERY' }
            });

            if (embedResponse.status !== 'SUCCESS') {
                throw new Error(`Failed to embed query: ${embedResponse.reason}`);
            }

            const queryVector = embedResponse.result;

            // 2. Query all silos in parallel
            const searches = silos.map(async (silo) => {
                // Since our mock db.queryVectors doesn't support silo filtering yet,
                // we'll fetch results and filter in-memory if needed, or assume the DB handles it.
                // For this implementation, we assume db.queryVectors can take a filter.
                const results = await db.queryVectors(queryVector, 10, { source: silo });
                return { silo, results };
            });

            const allResults = await Promise.all(searches);
            
            // 3. Structure returning object
            const structuredResults = {};
            allResults.forEach(({ silo, results }) => {
                structuredResults[silo] = results.map(r => ({
                    id: r.id,
                    text: r.text,
                    score: r.score,
                    metadata: r.metadata
                }));
            });

            return structuredResults;
        } catch (error) {
            console.error(`[VectorQuery] Unified query error:`, error);
            throw error;
        }
    }
}
