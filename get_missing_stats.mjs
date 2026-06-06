import db from './server/db.js';
import gitStorageService from './server/gitStorageService.js';

async function run() {
    const existingIds = db.getAllVectors().map(v => v.id);
    const existingIdsSet = new Set(existingIds);

    const categories = ['github', 'vso', 'stackexchange', 'resume_rag'];
    
    console.log(`Current items in Vector DB: ${existingIds.length}`);
    console.log('Scanning local .nexus Git storage for missing (unprocessed) chunks...\n');

    for (const cat of categories) {
        const branchName = `lineage/${cat}`;
        try {
            const missing = gitStorageService.getUnprocessedComponents(branchName, existingIdsSet, 10000);
            console.log(`Category [${cat}]: ${missing.length} missing items left to process.`);
        } catch (e) {
            console.log(`Category [${cat}]: Error or branch does not exist.`);
        }
    }
}

run();
