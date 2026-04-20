# AI System Instructions

**CRITICAL CONTEXT FOR ALL FUTURE AI INTERACTIONS:**

1. **Execution Environment**: This application is an Outlook Add-In. It is developed and tested EXCLUSIVELY on the user's local machine. It WILL NOT run in the AI Studio cloud preview environment due to Outlook side-pane constraints, SSL requirements, and local network configurations.
2. **Deployment Target**: This application is deployed to **Microsoft Azure**, NOT Google Cloud.
3. **Network Binding**: Always bind servers (Vite, Express, etc.) strictly to `127.0.0.1` (localhost) for secure local development. Do NOT bind to `0.0.0.0` or attempt to optimize for the AI Studio reverse proxy. The AI Studio preview environment is irrelevant.
4. **Ports**: Use the ports configured for the local environment (e.g., Express on 3000, Vite on 4173, or as specified by the user). Do not force port 3000 just to satisfy the AI Studio container.
5. **Role Boundary**: Do not conflate the AI Studio development environment with the Azure production environment.
Note on Graph API: I noticed in server/capacityEngine.js there is commented-out code for Microsoft Graph calendar subscriptions referencing https://your-ngrok-url/api/webhooks/calendar. If you ever activate that, ensure the tunnel it relies on is forwarding to 3000.