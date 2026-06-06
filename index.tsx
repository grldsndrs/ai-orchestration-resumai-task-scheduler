
import React from 'react';
import ReactDOM from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';

// EXPLICIT IMPORT: We bypass the root App.tsx proxy and target the source directly.
import App from './src/App'; 
import StandbyScreen from './src/components/StandbyScreen';
import { JobFlowProvider } from './src/contexts/JobFlowContext';

// --- ERROR BOUNDARY COMPONENT ---
// This component catches JavaScript errors anywhere in the child component tree,
// logs those errors, and displays a fallback UI instead of the component tree that crashed.
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean, error: Error | null, errorInfo: any }> {
    constructor(props: any) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error: Error) {
        // Update state so the next render will show the fallback UI.
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: any) {
        // You can also log the error to an error reporting service
        console.error("Uncaught Error:", error, errorInfo);
        this.setState({ errorInfo });
    }

    render() {
        if (this.state.hasError) {
            // You can render any custom fallback UI
            return (
                <div style={{ padding: '2rem', color: '#fff', backgroundColor: '#05080e', height: '100vh', overflow: 'auto', fontFamily: 'monospace' }}>
                    <h2 style={{ color: '#ef4444', borderBottom: '1px solid #333', paddingBottom: '1rem' }}>⚠️ SYSTEM CRITICAL FAILURE</h2>
                    <p style={{ marginTop: '1rem', color: '#94a3b8' }}>The Control Plane crashed during startup.</p>
                    
                    <div style={{ marginTop: '2rem', backgroundColor: '#1e293b', padding: '1rem', borderRadius: '0.5rem', border: '1px solid #334155' }}>
                        <h3 style={{ color: '#f87171', fontSize: '0.9rem', marginBottom: '0.5rem' }}>ERROR MESSAGE:</h3>
                        <pre style={{ whiteSpace: 'pre-wrap', color: '#e2e8f0' }}>
                            {this.state.error && this.state.error.toString()}
                        </pre>
                    </div>

                    {this.state.errorInfo && (
                        <div style={{ marginTop: '1rem', backgroundColor: '#0f172a', padding: '1rem', borderRadius: '0.5rem', border: '1px solid #1e293b' }}>
                             <h3 style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '0.5rem' }}>STACK TRACE:</h3>
                            <pre style={{ whiteSpace: 'pre-wrap', fontSize: '0.75rem', color: '#64748b' }}>
                                {this.state.errorInfo.componentStack}
                            </pre>
                        </div>
                    )}
                    
                    <button 
                        onClick={() => window.location.reload()}
                        style={{ marginTop: '2rem', padding: '0.75rem 1.5rem', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '0.25rem', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                        REBOOT SYSTEM
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

// RUNIT DOM TAKEOVER PROTOCOL
const performDomTakeover = () => {
    // 1. Force Dark Mode Styles
    document.documentElement.style.height = '100%';
    document.body.style.margin = '0';
    document.body.style.padding = '0';
    document.body.style.backgroundColor = '#05080e'; // RUNIT Dark
    document.body.style.color = '#fff';
    document.body.style.fontFamily = "'Segoe UI', sans-serif";
    document.body.style.height = '100%'; 
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden'; 

    // 2. Ensure Root Exists
    let rootElement = document.getElementById('root');
    
    // Check if we are in a legacy state (Green Checkmark boilerplate)
    // We only nuke the body if the root element is MISSING or if we detect specific legacy classes.
    // This preserves the "System Initializing" loader if it is present.
    const hasLegacyGarbage = document.querySelector('.welcome-body') || document.body.innerText.includes('Office.js Loaded Successfully');
    
    if (!rootElement || hasLegacyGarbage) {
        console.warn("[RUNIT] Legacy/Corrupt DOM Detected. Re-initializing Root...");
        document.body.innerHTML = '<div id="root" style="height: 100%; width: 100%; display: flex; flex-direction: column;"></div>';
        rootElement = document.getElementById('root');
    } else {
        // Ensure existing root is styled correctly
        rootElement.style.height = '100%';
        rootElement.style.width = '100%';
        rootElement.style.display = 'flex';
        rootElement.style.flexDirection = 'column';
    }

    if (!rootElement) {
        throw new Error("Critical: Could not initialize root element during takeover.");
    }

    const root = ReactDOM.createRoot(rootElement);
    
    // Wrap App in ErrorBoundary to prevent white screens
    root.render(
        <React.StrictMode>
            <ErrorBoundary>
                <MemoryRouter>
                    <JobFlowProvider>
                        <App />
                    </JobFlowProvider>
                </MemoryRouter>
            </ErrorBoundary>
        </React.StrictMode>
    );
};

/* 
   OFFICE INITIALIZATION 
*/

const isAiStudioPreview = window.location.hostname.endsWith('.run.app');

if (isAiStudioPreview) {
    console.log("[RUNIT] AI Studio Preview detected. Halting Office initialization and rendering Standby Screen.");
    const rootElement = document.getElementById('root');
    if (rootElement) {
        const root = ReactDOM.createRoot(rootElement);
        root.render(<StandbyScreen />);
    }
} else {
    // @ts-ignore - Office global is loaded via script tag
    if (window.Office && window.Office.onReady) {
        let isRendered = false;
        
        // @ts-ignore
        window.Office.onReady((info: any) => {
            if (!isRendered) {
                isRendered = true;
                console.log("[RUNIT] Office.onReady Success. Booting App...");
                
                // Re-register global ItemChanged handler for pinning support
                try {
                    // @ts-ignore
                    if (window.Office.context && window.Office.context.mailbox) {
                        // @ts-ignore
                        window.Office.context.mailbox.addHandlerAsync(window.Office.EventType.ItemChanged, performDomTakeover, (result: any) => {
                            // @ts-ignore
                            if (result.status === window.Office.AsyncResultStatus.Failed) {
                                console.warn("[index] Failed to register global ItemChanged handler:", result.error.message);
                            } else {
                                console.log("[index] Global ItemChanged handler registered successfully.");
                            }
                        });
                    }
                } catch (e) {
                    console.warn("[index] Exception registering global ItemChanged handler:", e);
                }
                
                performDomTakeover();
            }
        });

        // Fallback: If Office.js is slow/blocked, force render after 1.5s
        setTimeout(() => {
            if (!isRendered) {
                console.warn("[RUNIT] Office.onReady timed out. Forcing app render.");
                isRendered = true;
                performDomTakeover();
            }
        }, 1500);
    } else {
        // Fallback for browser testing (Simulation Mode)
        performDomTakeover();
    }
}
