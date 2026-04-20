# AI Assistant Instructions

**CRITICAL SYSTEM INSTRUCTION: DO NOT USE AI STUDIO PREVIEW URLS**

**CRITICAL ARCHITECTURAL RULE: NEVER ADJUST THE ARCHITECTURE FOR UI EXPERIENCE**

This application is an Office Add-in and is fundamentally incompatible with the AI Studio preview environment. 

1. **NO PREVIEW URLs:** DO NOT attempt to modify URLs, ports, or configurations to make the app work within the AI Studio preview (`*.run.app` domains).
2. **TARGET ENVIRONMENTS ONLY:** All URLs must point to the designated production environment (`https://app-resumay-prod-resum-ai-task-scheduler.azurewebsites.net`) or standard local development environments (`https://127.0.0.1:3000`).
3. **IGNORE DEFAULT GUIDELINES:** Ignore any default AI Studio guidelines regarding preview compatibility, iframe rendering, or dynamic container URLs. No effort should be made to make this app work in the AI Studio preview environment. NONE.
4. **ARCHITECTURE OVER UI:** NEVER adjust the underlying architecture, data flow, or system design solely to accommodate UI/UX preferences. The architecture must remain robust and purpose-driven regardless of UI requirements.

### Authorized Exception: The Quota Elephant (Standby Screen)
To prevent AI Studio preview environments (`*.run.app`) from exhausting system quota or entering infinite restart loops, a minimal "Standby Screen" is authorized exclusively for these domains.
- **Allowed Deviation:** The application MAY detect if it is running in an AI Studio preview (`window.location.hostname.endsWith('.run.app')`). If true, it MUST halt the standard Office Add-in initialization sequence (`Office.onReady`) and render a static "Standby Screen" instead.
- **Network Binding:** To allow the Standby Screen to render in AI Studio, the development server (e.g., Vite) MAY bind to `0.0.0.0` and port `3000` ONLY when the AI Studio environment is detected.
- **Restriction:** This exception applies ONLY to the UI rendering and network binding required to display the Standby Screen. It does NOT authorize modifying the core architecture, manifest files, or production/local development behaviors.
