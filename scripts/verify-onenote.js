
async function verify() {
    console.log("🔍 Verifying OneNote Integration Endpoints...");

    const baseUrl = 'http://127.0.0.1:3000';

    try {
        // 1. Check Auth URL Endpoint
        console.log("Checking GET /api/auth/microsoft/url...");
        const authRes = await fetch(`${baseUrl}/api/auth/microsoft/url?redirect_uri=http://127.0.0.1:3000/callback`);
        
        if (authRes.status === 200) {
            const data = await authRes.json();
            if (data.url && data.url.includes('login.microsoftonline.com')) {
                console.log("✅ Auth URL endpoint is working correctly.");
            } else {
                console.error("❌ Auth URL endpoint returned unexpected data:", data);
            }
        } else if (authRes.status === 500) {
            const err = await authRes.json();
            if (err.error && err.error.includes('Missing MICROSOFT_CLIENT_ID')) {
                console.log("✅ Auth URL endpoint is reachable (returned expected 500 for missing env var).");
            } else {
                console.error("❌ Auth URL endpoint returned unexpected 500:", err);
            }
        } else {
            console.error(`❌ Auth URL endpoint returned status ${authRes.status}`);
        }

        // 2. Check Proxy Endpoint (should fail with 401 if no token)
        console.log("Checking POST /api/onenote/pages...");
        const proxyRes = await fetch(`${baseUrl}/api/onenote/pages`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ accessToken: '', content: 'test' })
        });

        if (proxyRes.status === 401) {
            console.log("✅ OneNote Proxy endpoint is reachable and correctly rejected missing token.");
        } else {
            console.error(`❌ OneNote Proxy endpoint returned status ${proxyRes.status}`);
        }

    } catch (e) {
        console.error("❌ Verification failed:", e.message);
        console.log("Note: The server must be running for this test to pass.");
    }
}

verify();
