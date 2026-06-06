# AI Studio Preview Environment Irrelevance

**CRITICAL INSTRUCTION FOR AI ASSISTANT:**

The AI Studio preview environment (e.g., URLs ending in `.run.app`) is **strictly irrelevant** to this project and must **NOT** be used, referenced, or prioritized in any way during the development process. 

This project is an Outlook add-in. The nature of Office add-ins requires specific local setups and Office host integrations that fundamentally clash with the AI Studio preview environment. 

**Mandatory Rules:**
1. **Never** use, suggest, or configure `.run.app` URLs in any files (including manifests, CORS configurations, API endpoints, or frontend code).
2. **Always** prioritize the local development environment (`http://127.0.0.1:3000` or `https://127.0.0.1:3000`) for all previewing, testing, and debugging.
3. **Production URLs** (e.g., Azure App Service `*.azurewebsites.net`) should only be used where explicitly required for production builds or configurations.
4. If an error occurs that seems related to the AI Studio preview environment failing to load or function, **ignore it**. Do not attempt to "fix" the app to make it work in the AI Studio preview environment.
