import { GoogleGenAI } from '@google/genai';
import { exec } from 'node:child_process';
import util from 'node:util';

const execAsync = util.promisify(exec);

export class LazarusService {
    static async initializeRepository(provider, repoName, description) {
        console.log(`[Lazarus] Initializing repository ${repoName} on ${provider}`);
        let cloneUrl = '';
        
        if (provider === 'github') {
            const token = process.env.GITHUB_TOKEN;
            if (!token) throw new Error('GITHUB_TOKEN missing');
            
            const res = await fetch('https://api.github.com/user/repos', {
                method: 'POST',
                headers: {
                    'Authorization': `token ${token}`,
                    'Accept': 'application/vnd.github.v3+json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: repoName,
                    description: description,
                    private: true,
                    auto_init: true
                })
            });
            
            if (!res.ok) {
                const err = await res.text();
                throw new Error(`GitHub API error: ${err}`);
            }
            const data = await res.json();
            cloneUrl = data.ssh_url;
        } else if (provider === 'ado') {
            const token = process.env.VSO_KEY;
            const org = process.env.ADO_ORG || 'defaultOrg';
            const project = process.env.ADO_PROJECT || 'defaultProject';
            
            if (!token) throw new Error('VSO_KEY missing');
            
            const res = await fetch(`https://dev.azure.com/${org}/${project}/_apis/git/repositories?api-version=7.1`, {
                method: 'POST',
                headers: {
                    'Authorization': `Basic ${Buffer.from(`:${token}`).toString('base64')}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: repoName,
                    project: { id: project }
                })
            });
            
            if (!res.ok) {
                const err = await res.text();
                throw new Error(`ADO API error: ${err}`);
            }
            const data = await res.json();
            cloneUrl = data.sshUrl;
        } else {
            throw new Error(`Unsupported provider: ${provider}`);
        }

        try {
            console.log(`[Lazarus] Cloning repository from ${cloneUrl}`);
            const { stdout, stderr } = await execAsync(`git clone ${cloneUrl} /tmp/${repoName}`, {
                env: {
                    ...process.env,
                    GIT_SSH_COMMAND: "ssh -o StrictHostKeyChecking=no"
                }
            });
            console.log(`[Lazarus] Clone stdout: ${stdout}`);
            if (stderr) console.error(`[Lazarus] Clone stderr: ${stderr}`);
            
            return { success: true, cloneUrl, repoName };
        } catch (error) {
            console.error(`[Lazarus] Git clone failed: ${error.message}`);
            return { success: true, cloneUrl, repoName, warning: "SSH clone failed, repo created on remote." };
        }
    }
}
