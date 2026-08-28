export class NexusEnvelope {
    constructor(payload, options = {}) {
        this.id = `env_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
        this.type = options.type || 'STANDARD';
        this.payload = payload;
        
        // Ensure executionPriority enum is enforced
        const validPriorities = ['NORMAL', 'HIGH', 'BACKGROUND', 'CRITICAL'];
        this.executionPriority = validPriorities.includes(options.executionPriority) 
                                 ? options.executionPriority 
                                 : 'NORMAL';
                                 
        this.estimatedTokens = options.estimatedTokens || null;
        this.excludeRoutes = options.excludeRoutes || [];
        this.targetAgent = options.targetAgent || null;
        this.capabilityVector = options.capabilityVector || { minReasoningLevel: 'LOW', maxLatencyMs: 60000, contextWindowSize: 8192 };
        this.timestamp = Date.now();
    }
}
