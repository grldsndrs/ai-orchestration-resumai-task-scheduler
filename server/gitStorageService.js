import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const isAzure = !!process.env.WEBSITE_SITE_NAME;
const REPO_DIR = isAzure ? '/home/data/.nexus' : path.join(__dirname, '..', 'data', '.nexus');

// Check if Git is available
let gitAvailable = false;

// Append common Git paths to process.env.PATH for Windows
if (process.platform === 'win32') {
    const gitPaths = [
        'C:\\Program Files\\Git\\cmd',
        'C:\\Program Files\\Git\\bin',
        'C:\\Program Files\\Git\\usr\\bin'
    ];
    
    const currentPath = process.env.PATH || '';
    const pathsToAdd = gitPaths.filter(p => fs.existsSync(p) && !currentPath.toLowerCase().includes(p.toLowerCase()));
    
    if (pathsToAdd.length > 0) {
        process.env.PATH = `${currentPath};${pathsToAdd.join(';')}`;
        console.log(`[GitStorage] Appended Git paths to process.env.PATH: ${pathsToAdd.join(';')}`);
    }
}

try {
    execSync('git --version', { stdio: 'ignore' });
    gitAvailable = true;
} catch (e) {
    console.warn('[GitStorage] Git is not installed or not found in PATH. Git storage features will be disabled.');
}

// Ensure repo directory exists
if (!fs.existsSync(REPO_DIR)) {
    fs.mkdirSync(REPO_DIR, { recursive: true });
}

// Helper: Run Git Command with Mandatory Verbosity
function runGitCmd(cmd, options = {}) {
    if (!gitAvailable) return null;
    
    const opts = {
        cwd: REPO_DIR,
        stdio: 'inherit', // Mandatory verbosity protocol
        maxBuffer: 50 * 1024 * 1024, // 50MB
        ...options
    };
    try {
        console.log(`[GitStorage] Executing: git ${cmd}`);
        // If we need the output, we can't use 'inherit' for stdout, but we should still log it.
        if (opts.captureOutput) {
            opts.stdio = ['pipe', 'pipe', 'inherit'];
            const output = execSync(`git ${cmd}`, opts).toString().trim();
            // Reign in raw data dumps: truncate logs exceeding 500 chars while keeping full execution paths visible
            const logOutput = output.length > 500 
                ? output.substring(0, 500) + `\n... [Logging Truncated: +${output.length - 500} additional bytes of data payload]`
                : output;
            console.log(`[GitStorage] Output:\n${logOutput}`);
            return output;
        } else {
            execSync(`git ${cmd}`, opts);
            return true;
        }
    } catch (error) {
        if (!opts.allowNonZeroExit) {
            console.error(`[GitStorage] Git command failed: git ${cmd}`);
            if (error.stdout) console.error(error.stdout.toString());
            if (error.stderr) console.error(error.stderr.toString());
            throw error;
        }
        return '';
    }
}

// Initialize Git Repository if it doesn't exist
export function initRepo() {
    if (!gitAvailable) {
        console.log(`[GitStorage] Skipping repository initialization (Git not available)`);
        return;
    }
    
    if (!fs.existsSync(path.join(REPO_DIR, '.git'))) {
        console.log(`[GitStorage] Initializing new Git repository at ${REPO_DIR}`);
        runGitCmd('init');
        runGitCmd('config user.name "Nexus RAG Engine"');
        runGitCmd('config user.email "nexus@system.local"');
        
        // Create an initial empty commit to establish the trunk (main branch)
        fs.writeFileSync(path.join(REPO_DIR, '.gitignore'), 'node_modules\n');
        runGitCmd('add .gitignore');
        runGitCmd('commit -m "chore: Initial repository setup"');
        
        // Ensure the default branch is named 'main' (handles older git versions defaulting to 'master')
        try {
            runGitCmd('branch -M main');
        } catch (e) {
            console.warn('[GitStorage] Could not rename branch to main, it might already be main.');
        }
    } else {
        console.log(`[GitStorage] Git repository already exists at ${REPO_DIR}`);
        // If it already exists, ensure we are on main or rename master to main
        try {
            const currentBranch = runGitCmd('rev-parse --abbrev-ref HEAD', { captureOutput: true });
            if (currentBranch === 'master') {
                runGitCmd('branch -M main');
            }
        } catch (e) {
            // Ignore errors here
        }
    }
}

// Store an atomic JSON component
export function storeComponent(componentType, componentId, data, creationDate = new Date()) {
    // 1. Ensure branch exists for this component type (Lineage)
    const branchName = `lineage/${componentType}`;
    
    let branchExists = false;
    try {
        runGitCmd(`rev-parse --verify ${branchName}`, { captureOutput: true, allowNonZeroExit: true });
        branchExists = true;
    } catch (e) {
        branchExists = false;
    }

    // Clean up any untracked files or uncommitted changes from previous failed runs
    try {
        runGitCmd('reset --hard', { allowNonZeroExit: true });
        runGitCmd('clean -fd', { allowNonZeroExit: true });
    } catch (e) {
        // Ignore
    }

    if (branchExists) {
        runGitCmd(`checkout ${branchName}`);
    } else {
        console.log(`[GitStorage] Creating new lineage branch: ${branchName}`);
        runGitCmd(`checkout main`);
        runGitCmd(`checkout -b ${branchName}`);
    }

    // 2. Write the atomic JSON file
    const filePath = path.join(REPO_DIR, `${componentId}.json`);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');

    // 3. Stage the file
    runGitCmd(`add "${componentId}.json"`);

    // 4. Check if there are changes to commit
    try {
        runGitCmd('diff --cached --quiet', { captureOutput: true, allowNonZeroExit: true });
        console.log(`[GitStorage] No changes detected for ${componentId}. Skipping commit.`);
        return null; // No changes
    } catch (e) {
        // Changes exist, proceed to commit
    }

    // 5. Commit with Chronological Ordering (GIT_AUTHOR_DATE)
    const dateStr = creationDate.toISOString();
    const commitMsg = `data: Update component ${componentId}`;
    
    console.log(`[GitStorage] Committing ${componentId} with date ${dateStr}`);
    const env = { ...process.env, GIT_AUTHOR_DATE: dateStr, GIT_COMMITTER_DATE: dateStr };
    
    runGitCmd(`commit -m "${commitMsg}"`, { env });

    // Return the new commit hash
    const commitHash = runGitCmd('rev-parse HEAD', { captureOutput: true });
    
    // Return to main branch
    runGitCmd(`checkout main`);
    
    return commitHash;
}

// Store a binary file
export function storeBinary(componentType, filename, buffer, creationDate = new Date()) {
    // 1. Ensure branch exists for this component type (Lineage)
    const branchName = `lineage/${componentType}`;
    
    let branchExists = false;
    try {
        runGitCmd(`rev-parse --verify ${branchName}`, { captureOutput: true, allowNonZeroExit: true });
        branchExists = true;
    } catch (e) {
        branchExists = false;
    }

    // Clean up any untracked files or uncommitted changes from previous failed runs
    try {
        runGitCmd('reset --hard', { allowNonZeroExit: true });
        runGitCmd('clean -fd', { allowNonZeroExit: true });
    } catch (e) {
        // Ignore
    }

    if (branchExists) {
        runGitCmd(`checkout ${branchName}`);
    } else {
        console.log(`[GitStorage] Creating new lineage branch: ${branchName}`);
        runGitCmd(`checkout main`);
        runGitCmd(`checkout -b ${branchName}`);
    }

    // 2. Write the binary file
    const filePath = path.join(REPO_DIR, filename);
    fs.writeFileSync(filePath, buffer);

    // 3. Stage the file
    runGitCmd(`add "${filename}"`);

    // 4. Check if there are changes to commit
    try {
        runGitCmd('diff --cached --quiet', { captureOutput: true, allowNonZeroExit: true });
        console.log(`[GitStorage] No changes detected for ${filename}. Skipping commit.`);
        return null; // No changes
    } catch (e) {
        // Changes exist, proceed to commit
    }

    // 5. Commit with Chronological Ordering (GIT_AUTHOR_DATE)
    const dateStr = creationDate.toISOString();
    const commitMsg = `data: Add binary asset ${filename}`;
    
    console.log(`[GitStorage] Committing ${filename} with date ${dateStr}`);
    const env = { ...process.env, GIT_AUTHOR_DATE: dateStr, GIT_COMMITTER_DATE: dateStr };
    
    runGitCmd(`commit -m "${commitMsg}"`, { env });

    // Return the new commit hash
    const commitHash = runGitCmd('rev-parse HEAD', { captureOutput: true });
    
    // Return to main branch
    runGitCmd(`checkout main`);
    
    return commitHash;
}

// Store multiple binary files in a single commit
export function storeBinariesBatch(componentType, files, creationDate = new Date()) {
    if (!files || files.length === 0) return null;

    // 1. Ensure branch exists for this component type (Lineage)
    const branchName = `lineage/${componentType}`;
    
    let branchExists = false;
    try {
        runGitCmd(`rev-parse --verify ${branchName}`, { captureOutput: true, allowNonZeroExit: true });
        branchExists = true;
    } catch (e) {
        branchExists = false;
    }

    // Clean up any untracked files or uncommitted changes from previous failed runs
    try {
        runGitCmd('reset --hard', { allowNonZeroExit: true });
        runGitCmd('clean -fd', { allowNonZeroExit: true });
    } catch (e) {
        // Ignore
    }

    if (branchExists) {
        runGitCmd(`checkout ${branchName}`);
    } else {
        console.log(`[GitStorage] Creating new lineage branch: ${branchName}`);
        runGitCmd(`checkout main`);
        runGitCmd(`checkout -b ${branchName}`);
    }

    // 2. Write all binary files
    for (const file of files) {
        const filePath = path.join(REPO_DIR, file.filename);
        fs.writeFileSync(filePath, file.buffer);
        // 3. Stage the file
        runGitCmd(`add "${file.filename}"`);
    }

    // 4. Check if there are changes to commit
    try {
        runGitCmd('diff --cached --quiet', { captureOutput: true, allowNonZeroExit: true });
        console.log(`[GitStorage] No changes detected for batch. Skipping commit.`);
        runGitCmd(`checkout main`);
        return null; // No changes
    } catch (e) {
        // Changes exist, proceed to commit
    }

    // 5. Commit with Chronological Ordering (GIT_AUTHOR_DATE)
    const dateStr = creationDate.toISOString();
    const commitMsg = `data: Add ${files.length} binary assets`;
    
    console.log(`[GitStorage] Committing ${files.length} files with date ${dateStr}`);
    const env = { ...process.env, GIT_AUTHOR_DATE: dateStr, GIT_COMMITTER_DATE: dateStr };
    
    runGitCmd(`commit -m "${commitMsg}"`, { env });

    // Return the new commit hash
    const commitHash = runGitCmd('rev-parse HEAD', { captureOutput: true });
    
    // Return to main branch
    runGitCmd(`checkout main`);
    
    return commitHash;
}

// Store multiple JSON components in a single commit
export function storeComponentsBatch(componentType, components, commitMsg = "data: Batch update components", creationDate = new Date()) {
    if (!components || components.length === 0) return null;

    // 1. Ensure branch exists for this component type (Lineage)
    const branchName = `lineage/${componentType}`;
    
    let branchExists = false;
    try {
        runGitCmd(`rev-parse --verify ${branchName}`, { captureOutput: true, allowNonZeroExit: true });
        branchExists = true;
    } catch (e) {
        branchExists = false;
    }

    // Clean up any untracked files or uncommitted changes from previous failed runs
    try {
        runGitCmd('reset --hard', { allowNonZeroExit: true });
        runGitCmd('clean -fd', { allowNonZeroExit: true });
    } catch (e) {
        // Ignore
    }

    if (branchExists) {
        runGitCmd(`checkout ${branchName}`);
    } else {
        console.log(`[GitStorage] Creating new lineage branch: ${branchName}`);
        runGitCmd(`checkout main`);
        runGitCmd(`checkout -b ${branchName}`);
    }

    // 2. Write all JSON files and stage them
    for (const comp of components) {
        const filePath = path.join(REPO_DIR, `${comp.id}.json`);
        fs.writeFileSync(filePath, JSON.stringify(comp.data, null, 2), 'utf-8');
        runGitCmd(`add "${comp.id}.json"`);
    }

    // 4. Check if there are changes to commit
    try {
        runGitCmd('diff --cached --quiet', { captureOutput: true, allowNonZeroExit: true });
        console.log(`[GitStorage] No changes detected for batch. Skipping commit.`);
        runGitCmd(`checkout main`);
        return null; // No changes
    } catch (e) {
        // Changes exist, proceed to commit
    }

    // 5. Commit with Chronological Ordering (GIT_AUTHOR_DATE)
    const dateStr = creationDate.toISOString();
    
    console.log(`[GitStorage] Committing batch of ${components.length} components with date ${dateStr}`);
    const env = { ...process.env, GIT_AUTHOR_DATE: dateStr, GIT_COMMITTER_DATE: dateStr };
    
    runGitCmd(`commit -m "${commitMsg}"`, { env });

    // Return the new commit hash
    const commitHash = runGitCmd('rev-parse HEAD', { captureOutput: true });
    
    // Return to main branch
    runGitCmd(`checkout main`);
    
    return commitHash;
}

// Get the diff for a specific commit
export function getCommitDiff(commitHash) {
    try {
        // Get the diff of this commit against its parent
        const diff = runGitCmd(`show --format="" ${commitHash}`, { captureOutput: true });
        return diff;
    } catch (e) {
        console.error(`[GitStorage] Failed to get diff for ${commitHash}`);
        return null;
    }
}

// Get the current HEAD hash of a branch
export function getBranchHead(branchName) {
    try {
        return runGitCmd(`rev-parse ${branchName}`, { captureOutput: true });
    } catch (e) {
        return null;
    }
}

// Get all commits for a branch
export function getBranchCommits(branchName) {
    const cleanBranch = branchName.replace(/[^a-zA-Z0-9_\-\/]/g, '');
    try {
        const output = runGitCmd(`log ${cleanBranch} --format="%H|%aI|%s"`, { captureOutput: true, allowNonZeroExit: true });
        if (!output) return [];
        return output.split('\n').map(line => {
            const [hash, date, message] = line.split('|');
            return { hash, date, message };
        });
    } catch (e) {
        return [];
    }
}

// Get the latest commit for a branch
export function getBranchLastCommit(branchName) {
    const cleanBranch = branchName.replace(/[^a-zA-Z0-9_\-\/]/g, '');
    try {
        const output = runGitCmd(`log -1 ${cleanBranch} --format="%H|%aI|%s"`, { captureOutput: true, allowNonZeroExit: true });
        if (!output) return null;
        const [hash, date, message] = output.split('|');
        return { hash: hash?.substring(0, 7) || '', fullHash: hash || '', date: date || '', message: message || '' };
    } catch (e) {
        return null;
    }
}

// Get list of JSON filenames on a branch quickly without reading contents
export function getBranchFileNames(branchName) {
    const cleanBranch = branchName.replace(/[^a-zA-Z0-9_\-\/]/g, '');
    try {
        const output = runGitCmd(`ls-tree -r --name-only ${cleanBranch}`, { captureOutput: true, allowNonZeroExit: true });
        if (!output) return [];
        return output.split('\n').map(f => f.trim()).filter(f => f && f.endsWith('.json'));
    } catch (e) {
        return [];
    }
}

// Get file content buffered from a specific branch
export function getFileBuffer(branchName, filename) {
    const cleanFilename = filename.includes(':') ? filename.split(':').pop() : filename;
    try {
        if (!gitAvailable) return null;
        console.log(`[GitStorage] Executing: git show "${branchName}:${cleanFilename}" (Buffer)`);
        const output = execSync(`git show "${branchName}:${cleanFilename}"`, { cwd: REPO_DIR });
        return output; // returns Buffer
    } catch (e) {
        return null;
    }
}

// Get file content from a specific branch
export function getFileContent(branchName, filename) {
    const cleanFilename = filename.includes(':') ? filename.split(':').pop() : filename;
    try {
        const output = runGitCmd(`show "${branchName}:${cleanFilename}"`, { captureOutput: true, allowNonZeroExit: true });
        return output;
    } catch (e) {
        return null;
    }
}

// List all components (JSON files) on a branch
export function listComponents(branchName) {
    try {
        const output = runGitCmd(`ls-tree -r -z ${branchName}`, { captureOutput: true, allowNonZeroExit: true });
        if (!output) return [];
        
        const files = [];
        const entries = output.split('\0');
        for (const entry of entries) {
            if (!entry) continue;
            // Format: <mode> SP <type> SP <object> TAB <file>
            const [meta, filename] = entry.split('\t');
            if (meta && filename) {
                if (filename.endsWith('.json')) {
                    const content = getFileContent(branchName, filename);
                    if (content) {
                        try {
                            const parsed = JSON.parse(content);
                            parsed.id = filename.replace('.json', '');
                            files.push(parsed);
                        } catch (e) {
                            // ignore parse error
                        }
                    }
                }
            }
        }
        return files;
    } catch (e) {
        return [];
    }
}

// Get non-processed components efficiently without reading all files
export function getUnprocessedComponents(branchName, existingIdsSet, limit = 5) {
    try {
        const output = runGitCmd(`ls-tree -r -z ${branchName}`, { captureOutput: true, allowNonZeroExit: true });
        if (!output) return [];
        
        const files = [];
        const entries = output.split('\0');
        for (const entry of entries) {
            if (!entry) continue;
            const [meta, filename] = entry.split('\t');
            if (meta && filename) {
                if (filename.endsWith('.json')) {
                    const id = filename.replace('.json', '');
                    if (!existingIdsSet.has(id)) {
                        const content = getFileContent(branchName, filename);
                        if (content) {
                            try {
                                const parsed = JSON.parse(content);
                                parsed.id = id;
                                files.push(parsed);
                                if (files.length >= limit) {
                                    return files;
                                }
                            } catch (e) {}
                        }
                    }
                }
            }
        }
        return files;
    } catch (e) {
        return [];
    }
}

// Fetch a file or document chunks across lineage branches
export function fetchGitFile(filename) {
    if (!gitAvailable) return null;
    
    // Sanitize filename to prevent AI hallucinatory branch namespace prefixing (e.g. "lineage/expertise:file.json")
    const cleanName = filename.includes(':') ? filename.split(':').pop() : filename;
    const searchLower = cleanName.toLowerCase();
    
    try {
        const branchesOut = runGitCmd('branch --list "lineage/*" --format="%(refname:short)"', { captureOutput: true, allowNonZeroExit: true });
        if (!branchesOut) return null;

        const branches = branchesOut.split('\n').map(b => b.trim()).filter(b => b);
        if (branches.length === 0) return null;

        let fileChunks = [];
        let foundBranch = null;
        let directContent = null;

        // --- STEP 1: FAST PATH - FILENAME-BASED SEARCH ---
        // Look for any file whose filename matches cleanName case-insensitively
        for (const branch of branches) {
            const filesOut = runGitCmd(`ls-tree -r --name-only ${branch}`, { captureOutput: true, allowNonZeroExit: true });
            if (!filesOut) continue;
            
            const files = filesOut.split('\n').map(f => f.trim()).filter(f => f);
            
            for (const file of files) {
                if (file === '.git' || file === '.gitignore') continue;
                
                const fileLower = file.toLowerCase();
                // Check if the filename itself contains or equals our cleanName
                if (fileLower.includes(searchLower)) {
                    if (file.endsWith('.json')) {
                        try {
                            const content = runGitCmd(`show ${branch}:"${file}"`, { captureOutput: true, allowNonZeroExit: true });
                            if (content) {
                                const parsed = JSON.parse(content);
                                // If it is a chunk component
                                if (parsed.metadata && (
                                    parsed.metadata.filename?.toLowerCase().includes(searchLower) || 
                                    parsed.metadata.path?.toLowerCase().includes(searchLower) ||
                                    parsed.metadata.title?.toLowerCase().includes(searchLower)
                                )) {
                                    fileChunks.push(parsed);
                                    foundBranch = branch;
                                } else {
                                    // If no specific metadata, but the file matches the ID/filename, treat as matched chunk
                                    fileChunks.push(parsed);
                                    foundBranch = branch;
                                }
                            }
                        } catch (e) {
                            console.warn(`[GitStorage] Failed to parse JSON file match ${file} on ${branch}`);
                        }
                    } else {
                        // Directly match non-json files (text, docs, source code, pdf etc.)
                        try {
                            const content = runGitCmd(`show ${branch}:"${file}"`, { captureOutput: true, allowNonZeroExit: true });
                            if (content) {
                                directContent = content;
                                foundBranch = branch;
                                break;
                            }
                        } catch (e) {
                            console.warn(`[GitStorage] Failed to show direct match ${file} on ${branch}`);
                        }
                    }
                }
            }
            if (directContent || fileChunks.length > 0) break;
        }

        // --- STEP 2: SLOW PATH FALLBACK - GIT GREP ---
        // Only run git grep inside file content if filename-based fast path yielded absolutely nothing
        if (fileChunks.length === 0 && !directContent) {
            console.log(`[GitStorage] Fast-path filename search missed. Falling back to content search via grep for "${cleanName}"...`);
            const grepCmd = `grep -l -i "${cleanName.replace(/"/g, '\\"')}" ${branches.join(' ')}`;
            const grepOut = runGitCmd(grepCmd, { captureOutput: true, allowNonZeroExit: true });
            
            if (grepOut) {
                const lines = grepOut.split('\n').map(l => l.trim()).filter(l => l);
                for (const line of lines) {
                    const parts = line.split(':');
                    if (parts.length >= 2) {
                        const branch = parts[0];
                        const file = parts.slice(1).join(':');
                        
                        if (file === '.git' || file === '.gitignore') continue;
                        
                        if (file.endsWith('.json')) {
                            try {
                                const content = runGitCmd(`show ${branch}:"${file}"`, { captureOutput: true, allowNonZeroExit: true });
                                if (content) {
                                    const parsed = JSON.parse(content);
                                    if (parsed.metadata && (
                                        parsed.metadata.filename === cleanName || 
                                        parsed.metadata.path === cleanName || 
                                        (parsed.metadata.path && parsed.metadata.path.endsWith(cleanName)) ||
                                        (parsed.metadata.title && parsed.metadata.title.includes(cleanName))
                                    )) {
                                        fileChunks.push(parsed);
                                        foundBranch = branch;
                                    }
                                }
                            } catch (e) {}
                        } else if (file === cleanName || file.toLowerCase().includes(searchLower)) {
                            try {
                                directContent = runGitCmd(`show ${branch}:"${file}"`, { captureOutput: true, allowNonZeroExit: true });
                                foundBranch = branch;
                            } catch (e) {}
                        }
                    }
                }
            }
        }
        
        if (fileChunks.length > 0) {
            fileChunks.sort((a, b) => {
                const idxA = a.metadata?.chunkIndex || 0;
                const idxB = b.metadata?.chunkIndex || 0;
                return idxA - idxB;
            });
            const contentToProcess = fileChunks.map(c => c.text || JSON.stringify(c.data || c)).join('\n\n');
            return {
                filename: cleanName,
                branch: foundBranch,
                content: contentToProcess
            };
        } else if (directContent) {
            return {
                filename: cleanName,
                branch: foundBranch,
                content: directContent
            };
        }
        
        return null;
    } catch (e) {
        console.error(`[GitStorage] fetchGitFile error: ${e.message}`);
        return null;
    }
}

// Initialize on load
initRepo();

export default {
    initRepo,
    storeComponent,
    storeComponentsBatch,
    storeBinary,
    storeBinariesBatch,
    getCommitDiff,
    getBranchHead,
    getBranchCommits,
    getBranchLastCommit,
    getBranchFileNames,
    listComponents,
    getUnprocessedComponents,
    fetchGitFile
};
