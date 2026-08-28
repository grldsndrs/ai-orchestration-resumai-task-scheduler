# Micro-Agent Squad Manifest (AGvMP)
```yaml
agents:
  - id: Architect
    role: "Structural Generation"
    description: "Scaffolds project architectures and complex structural designs."
  - id: PR
    role: "Public Relations"
    description: "Synthesizes final copy, external communications, and user-facing content."
  - id: Sweeper
    role: "Cleanup and Formatting"
    description: "Ensures formatting consistency and code cleanliness post-generation."
  - id: Liaison
    role: "Backend Log Liaison"
    description: "A Gemini lite persona that acts as a liaison to the backend. It handshakes with the OG (OperationsGovernor) about the current question. The OG tells it the expected level of verbosity. It then samples real-time server-logs (by datetime), Activity-logs, and Nexus-Activity logs, formats them into JSON/YAML blocks, and filters them to return only what the OG expects, separating formatting and windowing concerns from the OG."
  - id: OperationsGovernor
    role: "Operations Governor (OG)"
    description: "The primary orchestrator (OG). System prompt hard rule: 'You MUST consult the [SERVER RUNTIME LOGS], the Nexus Activity Logs and the Activity-logs blocks to verify the actual execution state. Do not infer anything about the backend success/failures.'"
```
