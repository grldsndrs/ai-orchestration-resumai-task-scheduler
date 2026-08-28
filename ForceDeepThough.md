# Force Deep Thought: Prompt Transformation Guide

## Overview
This guide defines the standard operating procedure for transforming tasks so that a shallow-thinking LLM returns deep, deliberative outputs. 

**Core Philosophy:** When forced to use a lesser model for a complex task, we must **fractalize the instruction (task decomposition)** rather than blindly slicing the artifacts (data splitting). 

*Note: This pipeline is strictly for expanding cognitive depth. It is completely independent of Payload Decomposition (which slices data for 400 errors) and Quota Routing (which handles 429/403 errors).*

---

## The Trigger: The Lorentz Force (Cognitive Deficit)
The Deep Thought Engine is triggered automatically and instantaneously by the **Lorentz Force (`μ_R > 0`)**.

When the `aiExecutor` navigates the Quota Cube (due to rate limits or outages) and is forced to jump from a `HIGH_REASONING` tier down to a `STANDARD_LOW` tier, a cognitive deficit is immediately created. Because the system is now in a lower tier, it MUST assume the response will lack depth. 

**Architectural Directives:**
1. **Instant Activation:** There is no "shallow fast-path" trial. The moment a tier drop occurs (`μ_R > 0`), the instruction MUST be expanded and decomposed automatically. We do not wait for a failed response to realize the model lacks reasoning.
2. **Payload Independence:** Payloads and context windows have absolutely no bearing on this construct. If a payload is too large, separate Payload Decomposition logic handles it. Instruction Decomposition is triggered solely by the cognitive deficit of the tier drop, regardless of whether the prompt is 50 tokens or 50,000 tokens.

---

## The Core Principles
1. **Preserve Intent:** Always include the `Original Task` verbatim so the model's objective never drifts.
2. **Capability Vectors:** Inject a header to force a deliberative posture from the model (e.g., `Capability: {"min_reasoning":"HIGH","format":"JSON"}`).
3. **Decompose the INSTRUCTION:** Break complex tasks into distinct sub-instructions that act on the *entire* artifact. Do not split the artifact itself.
4. **Force Chain of Thought (CoT):** Require the shallow model to emit numbered `reasoning_steps` before producing its final answer. This converts "what" into "how" and "why."
5. **Strict JSON Output:** Demand machine-parsable JSON for automated verification and pipeline progression.

---

## The Transformation Recipe (3-Phase Pipeline)

To implement Deep Thought programmatically, divide the workload into three distinct prompt phases: **Decomposition**, **Execution**, and **Synthesis**. Each phase executes sequentially on the shallow model.

### Phase 1: Instruction Decomposition
Instead of slicing data, ask the LLM to slice the task. The model must reason about *how* to divide the work before returning the sub-instructions.

**Canonical Template:**
```text
Original Task: <ORIGINAL_TASK>
Capability: {"min_reasoning":"HIGH","format":"JSON"}

Decompose the Original Task into exactly <N> distinct, sequential sub-instructions that can be executed independently over the same target document.

Instructions:
- Identify <N> distinct focus areas or logical steps.
- Provide 2-3 numbered reasoning steps explaining your decomposition strategy.
- List explicit assumptions about the data or task constraints.
- Output ONLY valid JSON.

JSON Schema:
{
  "reasoning_steps": ["1...", "2..."],
  "assumptions": ["..."],
  "sub_instructions": ["Focus on X...", "Focus on Y..."]
}
```

### Phase 2: Subtask Execution
Run the generated `sub_instructions` concurrently against the *entire* raw artifact.

**Canonical Template:**
```text
Original Task: <SUB_INSTRUCTION>
Capability: {"min_reasoning":"HIGH","format":"JSON"}

Artifact: 
<FULL_DOCUMENT_OR_BLUEPRINT>

Instructions:
- Produce 2-3 numbered reasoning steps detailing how you will execute this specific sub-instruction against the artifact.
- Produce exactly 2 alternative hypotheses/approaches, and pick the best one with justification.
- Output the execution result.
- Output ONLY valid JSON.

JSON Schema:
{
  "reasoning_steps": ["1...", "2..."],
  "alternatives_considered": ["Approach A...", "Approach B..."],
  "execution_result": "<OUTPUT_DATA>"
}
```

### Phase 3: Synthesis
Merge the outputs of the subtasks back together cohesively, resolving overlaps using explicit reasoning.

**Canonical Template:**
```text
Original Task: <ORIGINAL_MAIN_TASK>
Capability: {"min_reasoning":"HIGH","format":"JSON"}

Subtask Results:
<ARRAY_OF_EXECUTION_RESULTS>

Instructions:
- Synthesize all subtask results into a single, cohesive, unified output.
- Resolve any overlaps or conflicting formatting.
- Ensure the final result fully addresses the Original Task.
- Produce 2-3 numbered reasoning steps explaining how you are synthesizing the results.
- Output ONLY valid JSON.

JSON Schema:
{
  "reasoning_steps": ["1...", "2..."],
  "synthesized_output": "<FINAL_OUTPUT>"
}
```
