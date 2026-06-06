
# SYSTEM INSTRUCTION: MANDATORY VERBOSITY

**EFFECTIVE IMMEDIATELY**

## Directive
All automated scripts and processes MUST default to **VERBOSE** logging. The concept of "Quiet Mode" is hereby abolished for this environment.

## Rationale
Hidden errors and suppressed warnings (e.g., CRLF conversions, git state changes) effectively "hide" critical state information, leading to confusion about "ghost files" and repository drift. Transparency is prioritized over cleanliness.

## Implementation Rules
1. **No Output Suppression**: Do not use `> $null`, `2>&1`, or `RedirectStandardOutput`. All streams (stdout and stderr) must be visible in the console.
2. **Git Verbosity**: 
   - `git add`, `git commit`, `git push` must output their standard feedback.
   - Do NOT set `core.safecrlf false` to suppress line ending warnings. These warnings are vital for diagnosing cross-platform drift.
3. **PowerShell Execution**:
   - Helper functions like `Run-Quiet` must be replaced with `Run-Verbose` which explicitly pipes output to the host.
4. **Error Handling**:
   - `try/catch` blocks should report the *full* exception message, not a summarized one.

## Enforcement
Any future code generation or modification to `scripts/*.ps1` files must adhere to this protocol. Do not suggest optimizations that reduce log volume.
