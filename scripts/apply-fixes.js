
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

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
        console.log(`[ApplyFixes] Appended Git paths to process.env.PATH: ${pathsToAdd.join(';')}`);
    }
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

console.log("🛠️  MSA Control Plane: Applying Critical File Fixes...");

// 1. Handle .gitattributes (gat.txt -> .gitattributes)
const gatSrc = path.join(rootDir, 'gat.txt');
const gatDest = path.join(rootDir, '.gitattributes');
if (fs.existsSync(gatSrc)) {
    try {
        const content = fs.readFileSync(gatSrc, 'utf-8');
        fs.writeFileSync(gatDest, content, 'utf-8');
        console.log(`✅ Restored .gitattributes from gat.txt`);
    } catch (e) {
        console.error(`❌ Failed to write .gitattributes:`, e.message);
    }
} else {
    console.warn(`⚠️  Source file gat.txt not found. Skipping.`);
}

// 2. Handle index.html sanitization
const indexHtmlPath = path.join(rootDir, 'index.html');

if (fs.existsSync(indexHtmlPath)) {
    try {
        let content = fs.readFileSync(indexHtmlPath, 'utf-8');
        
        // Remove importmaps if present (multiline safe)
        const regex = /<script type="importmap">[\s\S]*?<\/script>/gi;
        
        if (regex.test(content)) {
            content = content.replace(regex, '');
            fs.writeFileSync(indexHtmlPath, content, 'utf-8');
            console.log(`✅ Sanitized index.html (Removed importmaps)`);
        } else {
            console.log(`ℹ️  index.html is clean (No importmaps found)`);
        }
    } catch (e) {
        console.error(`❌ Failed to process index.html:`, e.message);
    }
} else {
    console.error(`❌ index.html not found at ${indexHtmlPath}`);
}

// 3. Apply pristine binary patches from ai-import-patches
// Removed: Icons are present and accounted for. No patching required.
// 3. Apply pristine binary patches from ai-import-patches
console.log("\n🔍 Checking for 'ai-import-patches' branch for pristine assets and favicon...");
let hasPatchBranch = false;
try {
    // Check if the branch exists locally
    execSync('git show-ref --verify --quiet refs/heads/ai-import-patches', { cwd: rootDir, stdio: 'pipe' });
    hasPatchBranch = true;
    console.log("✅ Found 'ai-import-patches' branch. Applying pristine public/assets and public/favicon.ico...");
} catch (e) {
    console.log("ℹ️ Patch branch 'ai-import-patches' not found locally. Skipping asset patch.");
}

if (hasPatchBranch) {
    try {
        // Checkout the assets
        console.log("Executing: git checkout ai-import-patches -- public/assets public/favicon.ico");
        execSync('git checkout ai-import-patches -- public/assets public/favicon.ico', { cwd: rootDir, stdio: 'inherit' });
        
        // Stage the assets
        console.log("Executing: git add public/assets public/favicon.ico");
        execSync('git add public/assets public/favicon.ico', { cwd: rootDir, stdio: 'inherit' });
        
        console.log("✅ Successfully staged pristine assets and favicon from patch branch.");
    } catch (e) {
        console.error("❌ Failed to apply or stage pristine assets:");
        console.error(e.message);
        process.exit(1); // Fail loudly so frozen-flow catches it
    }
}
