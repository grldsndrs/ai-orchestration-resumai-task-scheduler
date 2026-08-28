import { supportsThinkingLevel, CoordinateResolver, markBucketExhausted, markBucketHardExhausted, isBucketExhausted, getExhaustedBuckets, clearExhaustedBuckets, advanceKeyIndex, getCurrentKeyIndex } from './modelRegistry.js';

export { CoordinateResolver, markBucketExhausted, markBucketHardExhausted, isBucketExhausted, getExhaustedBuckets, clearExhaustedBuckets, advanceKeyIndex, getCurrentKeyIndex };

export class MatrixStateTracker {
    constructor() {
        this.coordinates = new Map(); // key -> { id, provider, class, identity, region, family, version, cooledDownAt }
        this.initialized = false;
    }

    initializeCoordinates() {
        this.coordinates.clear();
        this.initialized = true;
        
        // Initialize Google Coordinates
        const geminiKeys = [
            process.env.GEMINI_API_KEY, process.env.GEMINI_API_KEY_2, process.env.GEMINI_API_KEY_3, process.env.API_KEY
        ].filter(k => k && k.length >= 10 && !k.includes("MOCK") && !k.includes("YOUR_"));

        geminiKeys.forEach((key, index) => {
            const identity = `Google_Key_${index}`;
            ['HIGH', 'FAST', 'EFFICIENT'].forEach(modelClass => {
                const id = `Google:${identity}:${modelClass}`;
                this.coordinates.set(id, {
                    id, provider: 'Google', identity, modelClass, 
                    cooledDownAt: 0, status: 'AVAILABLE', key
                });
            });
        });

        // Initialize Foundry Coordinates
        const foundryKey = process.env.MICROSOFT_FOUNDRY_KEY;
        if (foundryKey && foundryKey.length >= 10 && !foundryKey.includes("MICROSOFT_FOUNDRY_KEY")) {
            const identity = `Foundry_Key_0`;
            ['EastUS', 'WestUS2', 'SwedenCentral'].forEach(region => {
                ['HIGH', 'FAST', 'EFFICIENT'].forEach(modelClass => {
                    const id = `Foundry:${identity}:${region}:${modelClass}`;
                    this.coordinates.set(id, {
                        id, provider: 'Foundry', identity, region, modelClass, 
                        cooledDownAt: 0, status: 'AVAILABLE', key: foundryKey
                    });
                });
            });
        }
    }

    getAvailableCoordinates(capabilityVector) {
        if (!this.initialized || this.coordinates.size === 0) {
            this.initializeCoordinates();
        }
        const now = Date.now();
        const available = [];
        
        for (const [id, coord] of this.coordinates.entries()) {
            if (coord.status === 'DEAD') continue;
            if (coord.cooledDownAt > now) continue;

            // Simple matching for now based on capability vector
            let matches = true;
            if (capabilityVector && capabilityVector.minReasoningLevel === 'HIGH') {
                if (coord.modelClass !== 'HIGH') matches = false;
            }

            if (matches) {
                available.push(coord);
            }
        }
        
        return available;
    }

    markTransientExhaustion(id, retryAfterMs = 60000) {
        const coord = this.coordinates.get(id);
        if (coord) {
            coord.cooledDownAt = Date.now() + retryAfterMs;
            console.log(`[Matrix] Marked ${id} as TRANSIENT_EXHAUSTED until ${new Date(coord.cooledDownAt).toISOString()}`);
        }
    }

    
    updateCoordinateStatus(id, newStatus) {
        const coord = this.coordinates.get(id);
        if (coord) {
            coord.status = newStatus;
            if (newStatus === 'AVAILABLE') coord.cooledDownAt = 0;
            console.log(`[Matrix] Manually updated ${id} to ${newStatus}`);
        }
    }

    markHardExhaustion(id) {
        const coord = this.coordinates.get(id);
        if (coord) {
            coord.status = 'DEAD';
            console.log(`[Matrix] Marked ${id} as DEAD`);
        }
    }
}

export const matrixTracker = new MatrixStateTracker();
