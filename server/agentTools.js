import fetch from 'node-fetch';

export const agentTools = {
  scan_github: async ({ count = 100 }) => { // INCREASED TO 100 TO CAPTURE ALL REPOS
    if (!process.env.GITHUB_TOKEN) return JSON.stringify({ error: "MISSING_GITHUB_TOKEN", details: "Agent cannot see repos." });
    try {
      const userResp = await fetch('https://api.github.com/user', {
        headers: { 'Authorization': `Bearer ${process.env.GITHUB_TOKEN}`, 'User-Agent': 'Lazarus-Agent' }
      });
      if (!userResp.ok) return JSON.stringify({ error: `GITHUB_API_ERROR_${userResp.status}`, details: await userResp.text() });
      const userData = await userResp.json();
      const url = `https://api.github.com/user/repos?sort=updated&direction=desc&per_page=${count}`;
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${process.env.GITHUB_TOKEN}`, 'Accept': 'application/vnd.github.v3+json', 'User-Agent': 'Lazarus-Agent-v1' }
      });
      if (!response.ok) return JSON.stringify({ error: `GITHUB_REPO_ERROR_${response.status}` });
      const repos = await response.json();
      return JSON.stringify({
        authenticated_user: userData.login,
        source: 'GitHub',
        candidates: repos.map(r => ({ name: r.name, full_name: r.full_name, last_updated: r.updated_at, url: r.html_url, description: r.description }))
      }, null, 2);
    } catch (e) {
      return JSON.stringify({ error: "NETWORK_ERROR", details: e.message });
    }
  },
  scan_stackexchange: async ({ userId, site = 'stackoverflow' }) => {
    if (!userId) return JSON.stringify({ error: "MISSING_USER_ID", details: "StackExchange User ID is required." });
    try {
      // Fetch user's top answers
      const url = `https://api.stackexchange.com/2.3/users/${userId}/answers?order=desc&sort=votes&site=${site}&filter=!9_bDDxJY5`;
      const response = await fetch(url);
      if (!response.ok) return JSON.stringify({ error: `STACKEXCHANGE_API_ERROR_${response.status}` });
      const data = await response.json();
      
      return JSON.stringify({
        source: 'StackExchange',
        site: site,
        user_id: userId,
        top_answers: data.items ? data.items.map(a => ({
          answer_id: a.answer_id,
          score: a.score,
          is_accepted: a.is_accepted,
          question_id: a.question_id,
          link: a.link
        })).slice(0, 10) : [] // Limit to top 10 for context size
      }, null, 2);
    } catch (e) {
      return JSON.stringify({ error: "NETWORK_ERROR", details: e.message });
    }
  },
  scan_vso: async () => {
    const organization = process.env.VSO_ORG || 'redacted-org';
    const pat = process.env.VSO_KEY;
    if (!pat) return JSON.stringify({ error: "MISSING_VSO_KEY", details: "Agent cannot see VSO repos." });
    
    const authHeader = `Basic ${Buffer.from(`:${pat}`).toString('base64')}`;
    const headers = {
      'Authorization': authHeader,
      'Accept': 'application/json'
    };

    try {
      const projRes = await fetch(`https://dev.azure.com/${organization}/_apis/projects?api-version=7.1`, { headers });
      if (!projRes.ok) return JSON.stringify({ error: `VSO_PROJECT_ERROR_${projRes.status}` });
      const projData = await projRes.json();
      
      let allRepos = [];
      for (const project of projData.value) {
        const repoRes = await fetch(`https://dev.azure.com/${organization}/${project.id}/_apis/git/repositories?api-version=7.1`, { headers });
        if (!repoRes.ok) continue;
        const repoData = await repoRes.json();
        const mappedRepos = repoData.value.map(r => ({
          name: r.name,
          full_name: `${project.name}/${r.name}`,
          url: r.webUrl,
          project: project.name,
          defaultBranch: r.defaultBranch
        }));
        allRepos = allRepos.concat(mappedRepos);
      }
      
      return JSON.stringify({
        organization,
        source: 'Azure DevOps (VSO)',
        candidates: allRepos
      }, null, 2);
    } catch (e) {
      return JSON.stringify({ error: "NETWORK_ERROR_VSO", details: e.message });
    }
  }
};
