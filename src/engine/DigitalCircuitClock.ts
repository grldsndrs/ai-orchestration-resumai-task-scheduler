export type ClockEdgeCallback = (pointer: number, state: number) => void;
export interface ClockOptions {
  frequencyHz?: number;
  dutyCycle?: number;
  phaseOffset?: number;
  onRisingEdge?: ClockEdgeCallback | null;
  onFallingEdge?: ClockEdgeCallback | null;
}

export class DigitalCircuitClock {
  constructor(options: ClockOptions = {}) {
    // Redacted for public release
  }
  start() { /* Redacted */ }
  stop() { /* Redacted */ }
  reset() { /* Redacted */ }
  getStatus() { return { state: "REDACTED" }; }
}
