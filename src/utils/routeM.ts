import Distributor from '../services/Distributor';

export async function showManualActionDialog(prompt: string | string[]): Promise<string> {
    return new Promise((resolve, reject) => {
        const id = `manual_${Date.now()}`;
        
        // This makes Distributor aware of the manual task expectation, so when resolveManual is called, it resolves this promise.
        Distributor.getInstance().manualDelegations.set(id, { resolve: (res: any) => resolve(res.text || res), reject });
        
        // Dispatch event that ManualDelegationPanel.tsx listens to
        window.dispatchEvent(new CustomEvent('AI_TASK_DELEGATED', { 
            detail: { id, prompt } 
        }));
    });
}


