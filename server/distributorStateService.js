import fs from 'fs';
import path from 'path';

const STATE_FILE = path.join(process.cwd(), 'distributor-state.json');

export class DistributorStateService {
    static readState() {
        try {
            if (fs.existsSync(STATE_FILE)) {
                const data = fs.readFileSync(STATE_FILE, 'utf8');
                if (data && data.trim()) { return JSON.parse(data); }
            }
        } catch (error) {
            console.error('[DistributorStateService] Failed to read state:', error);
        }
        return { frontendLastTick: 0, backendLastTick: 0, status: 'IDLE', capacity: { routes: {} }, queue: [], interactionState: {} };
    }

    static writeState(state) {
        try {
            fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
        } catch (error) {
            console.error('[DistributorStateService] Failed to write state:', error);
        }
    }
}
