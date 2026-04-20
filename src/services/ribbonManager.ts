export type JasWorkflowPhase = 'initial' | 'forensics_done' | 'strategy_done';

export const ribbonManager = {
    setJasWorkflowState: async (phase: JasWorkflowPhase) => {
        try {
            const isForensicsDone = phase === 'forensics_done' || phase === 'strategy_done';
            const isStrategyDone = phase === 'strategy_done';

            const ribbonState = {
                tabs: [
                    {
                        id: "TabDefault",
                        groups: [
                            {
                                id: "jasWorkflowGroup",
                                controls: [
                                    {
                                        id: "btnRunForensics",
                                        enabled: true
                                    },
                                    {
                                        id: "btnDebateStrategy",
                                        enabled: isForensicsDone
                                    },
                                    {
                                        id: "btnGenerateDrills",
                                        enabled: isStrategyDone
                                    },
                                    {
                                        id: "btnCommitToADO",
                                        enabled: isStrategyDone
                                    }
                                ]
                            }
                        ]
                    }
                ]
            };

            // @ts-ignore - Office.ribbon is available in the runtime
            if (typeof Office !== 'undefined' && Office.ribbon && Office.ribbon.requestUpdate) {
                // @ts-ignore
                await Office.ribbon.requestUpdate(ribbonState);
                console.log(`[RibbonManager] Updated JAS workflow state to: ${phase}`);
            } else {
                console.warn('[RibbonManager] Office.ribbon.requestUpdate is not available in this context.');
            }
        } catch (error) {
            console.error('[RibbonManager] Failed to update ribbon state:', error);
        }
    }
};
