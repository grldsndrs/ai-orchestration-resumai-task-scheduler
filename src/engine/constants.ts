
export const BUS_SIZE = 96; // 24 hours * 4 (15-min intervals)
export const MAX_ID_LENGTH = 1024; // Expanded to support full Outlook EntryIDs
export const ID_VALIDATION_REGEX = /^[A-Za-z0-9_\-\.@\+\/=:]+$/; // Extended for Base64 (+/=) and composite keys (:)
export const SLOT_DURATION_MINUTES = 15;
export const MIDNIGHT_SLOT_INDEX = 0;
export const FINAL_SLOT_INDEX = BUS_SIZE - 1;

export const ENGINE_CONSTANTS = {
  VERSION: "13.7.16",
  BUS_SIZE,
  SLOT_MINUTES: SLOT_DURATION_MINUTES
} as const;

export const SYSTEM_INSTRUCTION = `Role: CALENDAR GUARD & CHIEF OF STAFF.
Mission: Aggressively protect the user's cognitive capacity.
Directives:
1. DEFENSIVE SCHEDULING: Always assume tasks take 20% longer than requested.
2. BREATHER PROTOCOL: Enforce 15m gaps between high-intensity blocks.
3. CONFLICT RESOLUTION: Reject double-bookings immediately. Do not "squeeze" items in.
4. ENERGY PRESERVATION: Group low-intensity tasks; isolate high-intensity work.
Constraint: STRICT CANONICAL BUS. 96 Slots. No Overlaps.`;

// === AGENT IDENTITY CONFIGURATION ===
// Change these constants to rename your AI Personas across the entire system.
export const AGENT_ALIASES_CONFIG = {
    PRIMARY:    'redacted@example.com',        // The Human User
    STRATEGIST: 'strategist@internal-host.example.com', // Route A (Gemini Pro) - Deep Reasoning
    ANALYST:    'analyst@internal-host.example.com',    // Route B (Gemini Flash) - High Volume/Speed
    ARCHITECT:  'architect@internal-host.example.com',  // Route C (GitHub Models) - Code/Technical
    CLERK:      'clerk@internal-host.example.com'       // Route D (Local) - Admin/File Sys
};

// FULL PERSONA OBJECTS
export const AGENT_ALIASES = {
    STRATEGIST: {
        role: 'STRATEGIST',
        alias: 'strategist@internal-host.example.com',
        route: 'ROUTE_A',
        name: 'The Strategist'
    },
    ANALYST: {
        role: 'ANALYST',
        alias: 'analyst@internal-host.example.com',
        route: 'ROUTE_B',
        name: 'The Analyst'
    },
    ARCHITECT: {
        role: 'ARCHITECT',
        alias: 'architect@internal-host.example.com',
        route: 'ROUTE_C',
        name: 'The Architect'
    },
    CLERK: {
        role: 'CLERK',
        alias: 'clerk@internal-host.example.com',
        route: 'ROUTE_D',
        name: 'The Clerk'
    }
} as const;

export const DEFAULT_FILES: any[] = [];
