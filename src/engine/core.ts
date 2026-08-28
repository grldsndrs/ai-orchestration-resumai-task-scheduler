import { 
    BusBar, 
    BusState, 
    IBusRepository, 
    SlotIndex, 
    AllocationResult,
    AllocationStatus,
    SlotRequest,
    AuditLog
} from './types';
import { 
    BUS_SIZE, 
    SLOT_DURATION_MINUTES 
} from './constants';

import { getAccessToken as globalGetAccessToken } from '../commands/commands';

export const toUtcDateString = (date: Date): string => {
    return date.toISOString().split('T')[0];
};

export class TransactionContext {
    timestamp: number;
    id: string;
    constructor() {
        this.timestamp = Date.now();
        this.id = Math.random().toString(36).substr(2, 9);
    }
}

export class SchedulingEngine {
    static assertBus(bus: BusBar) {
        if (!bus || bus.length !== BUS_SIZE) {
            throw new Error(`Invalid Bus Size. Expected ${BUS_SIZE}, got ${bus?.length}`);
        }
    }
    
    static findStrategicSlot(bus: BusBar, durationSlots: number, graduation: any, startSlot: number): number {
        // Gravity dictates where the task wants to 'settle' via softStart.
        const preferredStart = graduation?.softStart !== undefined ? Math.max(startSlot, graduation.softStart) : startSlot;
        return this.findGap(bus, preferredStart, durationSlots);
    }

    static findGap(bus: BusBar, startSlot: number, duration: number): number {
        for (let i = startSlot; i <= bus.length - duration; i++) {
            let clear = true;
            for (let j = 0; j < duration; j++) {
                if (bus[i + j] !== null) {
                    clear = false;
                    break;
                }
            }
            if (clear) return i;
        }
        return -1;
    }

    static allocate(bus: BusBar, request: any, ctx: TransactionContext): { bus: BusBar, audit: any } {
        const newBus = [...bus];
        for (let i = request.startSlot; i < request.endSlot; i++) {
            // @ts-ignore
            newBus[i] = request.userId;
        }
        return { bus: newBus, audit: { action: 'ALLOCATE', timestamp: ctx.timestamp, userId: request.userId, affectedSlots: [] } };
    }
}

export class MsaGraphClient implements IBusRepository {
  private store: Map<string, BusState> = new Map();

  constructor() {
      this.hydrateFromStorage();
  }

  private hydrateFromStorage() {
      try {
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('msa_bus_')) {
                const date = key.replace('msa_bus_', '');
                try {
                    const data = JSON.parse(localStorage.getItem(key) || '{}');
                    this.store.set(date, data);
                } catch (e) {
                    console.warn(`Failed to hydrate bus for ${date}`, e);
                }
            }
        }
      } catch (e) {
          console.warn("Storage hydration restricted or failed", e);
      }
  }

  private fallbackToken?: string;

  public setFallbackToken(token: string) {
      this.fallbackToken = token;
      try {
          localStorage.setItem('msa_fallback_token', token);
      } catch (e) {
          console.warn("Failed to save fallback token to localStorage", e);
      }
      
      try {
          if (typeof Office !== 'undefined' && Office.context && Office.context.roamingSettings) {
              Office.context.roamingSettings.set('nexus_microsoft_token', token);
              Office.context.roamingSettings.saveAsync((result) => {
                  if (result.status === Office.AsyncResultStatus.Failed) {
                      console.warn("Failed to save token to roamingSettings", result.error);
                  } else {
                      console.log("Successfully saved token to roamingSettings");
                  }
              });
          }
      } catch (e) {
          console.warn("Failed to initiate roamingSettings save", e);
      }
  }

  public async getAccessToken(silent: boolean = false): Promise<string> {
    try {
        const forceDialog = localStorage.getItem('force_dialog_auth');
        if (forceDialog === 'true') {
            console.warn("[Core] force_dialog_auth flag is set. Bypassing cached tokens.");
            return await globalGetAccessToken(silent);
        }
    } catch (e) { console.warn("[Core] Error getting force_dialog_auth flag:", e); }

    if (this.fallbackToken && this.fallbackToken !== 'null' && this.fallbackToken !== 'undefined') {
        if (this.fallbackToken.startsWith('Ew')) {
             this.fallbackToken = undefined;
        } else {
             return this.fallbackToken;
        }
    }
    
    try {
        if (typeof Office !== 'undefined' && Office.context && Office.context.roamingSettings) {
            const roamingToken = Office.context.roamingSettings.get('nexus_microsoft_token');
            if (roamingToken && roamingToken !== 'null' && roamingToken !== 'undefined') {
                if (typeof roamingToken === 'string' && roamingToken.startsWith('Ew')) {
                     Office.context.roamingSettings.remove('nexus_microsoft_token');
                     Office.context.roamingSettings.saveAsync();
                } else {
                     this.fallbackToken = roamingToken as string;
                     return this.fallbackToken;
                }
            }
        }
    } catch (e) {
        console.warn("[Core] Error in getAccessToken (roaming/local):", e);
    }
    
    try {
        const storedToken = localStorage.getItem('msa_fallback_token') || localStorage.getItem('nexus_microsoft_token') || localStorage.getItem('msa_microsoft_token');
        if (storedToken && storedToken !== 'null' && storedToken !== 'undefined') {
            if (storedToken.startsWith('Ew')) {
                 localStorage.removeItem('msa_fallback_token');
                 localStorage.removeItem('nexus_microsoft_token');
                 localStorage.removeItem('msa_microsoft_token');
            } else {
                 this.fallbackToken = storedToken;
                 return storedToken;
            }
        }
    } catch (e) {
        console.warn("[Core] Error in getAccessToken (roaming/local):", e);
    }
    
    return await globalGetAccessToken(silent);
  }

  public async getBusForDate(dateStr: string): Promise<BusState> {
      if (this.store.has(dateStr)) {
          return this.store.get(dateStr)!;
      }
      
      const stored = localStorage.getItem(`msa_bus_${dateStr}`);
      if (stored) {
          const state = JSON.parse(stored);
          this.store.set(dateStr, state);
          return state;
      }

      return {
          bus: Array(BUS_SIZE).fill(null),
          version: 1,
          fingerprint: 'INITIAL'
      };
  }
  
  public async saveBusWithRetry(dateStr: string, applyChanges: (currentBus: BusBar) => BusBar, maxRetries?: number): Promise<{ version: number, retriesUsed: number }> {
      const state = await this.getBusForDate(dateStr);
      const newBus = applyChanges(state.bus);
      await this.saveBusForDate(dateStr, newBus, state.version);
      return { version: state.version + 1, retriesUsed: 0 };
  }

  public invalidateCache(dateStr?: string): void {
      if (dateStr) {
          this.store.delete(dateStr);
      } else {
          this.store.clear();
      }
      this.hydrateFromStorage();
  }

  public clearStorage(): void {
      this.store.clear();
      
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith('msa_bus_')) {
              keysToRemove.push(key);
          }
      }
      
      keysToRemove.forEach(k => localStorage.removeItem(k));
  }

  public async saveBusForDate(dateStr: string, bus: BusBar, expectedVersion: number, context?: any): Promise<number> {
    SchedulingEngine.assertBus(bus);
    const currentState = await this.getBusForDate(dateStr);
    
    const newState: BusState = {
        bus: bus,
        version: currentState.version + 1,
        fingerprint: Date.now().toString()
    };
    
    this.store.set(dateStr, newState);
    localStorage.setItem(`msa_bus_${dateStr}`, JSON.stringify(newState));
    
    return newState.version;
  }
}