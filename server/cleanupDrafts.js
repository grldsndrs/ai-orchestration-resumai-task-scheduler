import { executeDraftsCleanup } from './cleanupDraftsLogic.js';

export default function applyCleanupRoute(app, workerService) {
    app.post('/api/drafts/cleanup', async (req, res) => {
        try {
            const token = req.body.accessToken || workerService.activeBootstrapToken || global.activeBootstrapToken;
            if (!token) return res.status(401).json({ error: "No token" });
            const result = await executeDraftsCleanup(token);
            res.json(result);
        } catch (e) {
            console.error(e);
            res.status(500).json({ error: e.message });
        }
    });
}
