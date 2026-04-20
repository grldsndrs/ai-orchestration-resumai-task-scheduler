# scripts/nexus-gitops.ps1
# WRAPPER: Executes the Frozen Flow Single Source of Truth

$FrozenFlowPath = Global:Resolve-Automation-Path "frozen-flow.ps1"
if (-not $FrozenFlowPath) { throw "Could not find frozen-flow.ps1 library" }

# Load the library
. $FrozenFlowPath

# Execute the Single Source of Truth
Global:Execute-Frozen-Flow
