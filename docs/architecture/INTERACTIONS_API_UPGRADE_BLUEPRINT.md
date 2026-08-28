# Interactions API Upgrade Blueprint

This document outlines the architectural changes required to upgrade from the legacy `models.generateContent` API to the new `interactions.create` API in the `@google/genai` SDK, specifically targeting `server/aiExecutor.js`.

## 1. Primary API Method Replacement

**Current Implementation:**
```javascript
const callPromise = ai.models.generateContent({
    model: modelName,
    contents: contents,
    config: safeConfig
});
```

**New Implementation:**
```javascript
const callPromise = ai.interactions.create({
    model: modelName,
    input: contents, // The conversation history or prompt
    store: false, // For stateless mode, similar to previous behavior
    system_instruction: safeConfig.systemInstruction,
    tools: safeConfig.tools,
    response_format: resolveResponseFormat(safeConfig)
});
```

## 2. Configuration Parameter Mapping & Deprecations

The Interactions API flattens the request structure and strictly deprecates legacy sampling parameters.

*   **Deprecated Parameters to Remove:**
    *   `temperature`
    *   `topP` (or `top_p`)
    *   `topK` (or `top_k`)
    *   *Note: Passing these will result in an HTTP 400 error. The `adaptiveTopP` logic in `aiExecutor.js` must be replaced with `adaptiveDeterminismDirective` logic.*
*   **Thinking Level:**
    *   Replace `thinkingConfig` (or `thinking_budget`) with `thinking_level: "medium"` or `"high"` inside a `generation_config` object:
    ```javascript
    generation_config: {
        thinking_level: "medium"
    }
    ```
*   **Response Format Mapping:**
    *   The legacy `responseSchema` and `responseMimeType` need to be restructured into the `response_format` object:
    ```javascript
    response_format: {
        type: "text",
        mime_type: safeConfig.responseMimeType || "application/json",
        schema: safeConfig.responseSchema // Ensure this matches JSON schema spec
    }
    ```

## 3. Response Parsing

The structure of the returned response is different.

**Current Parsing:**
```javascript
let responseText = (typeof response.text === 'function' ? response.text() : response.text) || (response.result && response.result.text) || (response.candidates && response.candidates[0]?.content?.parts?.[0]?.text) || "";
```

**New Parsing:**
The Interactions API returns the text directly on the interaction object.
```javascript
let responseText = response.output_text || "";
```
*Note: For step-by-step processing (e.g., function calls), you iterate over `response.steps`.*

## 4. History and Turn Validation

If operating in stateless mode (`store: false`), the `input` array must conform to strict turn validation rules:
*   **No Prefilled Model Turns:** The `input` array cannot end with a `model` role turn.
*   **Strict Step Preservation:** If re-sending history, all previously returned steps (including `thought` and `function_call` steps) must be preserved and appended exactly as they were received.

## 5. Recursive Load Splitting / Continuation

For the `followUpContents` logic used for handling incomplete responses:
*   Instead of calling `generateContent` again, make another call to `interactions.create`.
*   If using stateful mode (`previous_interaction_id`), simply pass the new prompt and the `id` of the previous interaction.
*   If using stateless mode, append the model's previous output to the history and send the new prompt.

## Summary of Action Items for `server/aiExecutor.js`

1.  Locate `ai.models.generateContent` calls (around line 949 and 1018).
2.  Update the payload to use `ai.interactions.create` with the flattened structure.
3.  Add a sanitization step to actively `delete safeConfig.temperature`, `delete safeConfig.topP`, and `delete safeConfig.topK` before making the API call.
4.  Update the `responseText` extraction logic to read `response.output_text`.
5.  Validate that the `contents` array provided to `input` complies with the new Turn Validation rules (no trailing model turns).

## 6. Strategic Improvements based on GeminiBrain_001.md
1. **Removing Deprecated Sampling Parameters**: `temperature`, `top_p`, and `top_k` must be completely removed from API requests to prevent future HTTP 400 errors. Determinism should be enforced via explicit system instructions.
2. **Adopting Server-Side State Management**: Transition from manually tracking conversation history client-side to using `previous_interaction_id` for stateful interactions, optimizing caching and reducing bandwidth.
3. **Removing Prefilled Model Turns**: Ensure no prefilled `model` role turns are appended at the end of requests, as new validation rules strictly disallow this.
4. **Upgrading Models and Thinking Levels**: Evaluate migrating to `gemini-3.6-flash` (for complex workflows) or `gemini-3.5-flash-lite` (for high-volume parsing). Replace `thinking_budget` with the `thinking_level` string enum ("minimal", "medium", or "high").
5. **Standardizing on the Interactions API Endpoint**: Ensure all SDK and REST implementations point to the unified `interactions.create` boundary instead of the legacy `generateContent` method.

## 7. Step-by-Step Implementation Plan

**Step 1: Configuration Sanitization & Preparation**
*   Modify the `safeConfig` setup in `server/aiExecutor.js` to unconditionally delete deprecated sampling parameters (`temperature`, `topP`, `top_p`, `topK`, `top_k`).
*   Map any existing `thinkingConfig` or `thinking_budget` logic to the new `thinking_level` string enum inside a `generation_config` object in the final payload.
*   Build a helper utility `resolveResponseFormat(safeConfig)` to map legacy `responseSchema` and `responseMimeType` into the unified `response_format` structure.

**Step 2: API Call Replacement (Initial Generation)**
*   Locate the initial `ai.models.generateContent` call.
*   Replace it with `ai.interactions.create`.
*   Map `contents` to `input`, and inject `system_instruction` and `tools` directly into the payload object, flattening them out of the old `config` wrapper.
*   Set `store: false` to maintain existing stateless behavior for now, or investigate injecting a `previous_interaction_id` if state management refactoring is desired.

**Step 3: Response Parsing & Error Handling Refactor**
*   Update the logic extracting the generated text. Replace the legacy nested candidate checking with the simpler `response.output_text`.
*   Ensure fallback parsing gracefully handles empty or errored responses using the new `interaction` object schema.

**Step 4: Recursive Load Splitting / Continuation Logic Updates**
*   Locate the recursive fallback logic (where it dispatches continuation requests for incomplete documents).
*   Replace the `ai.models.generateContent` call within the loop to use `ai.interactions.create`.
*   Ensure the `followUpContents` array adheres to the strict Turn Validation rules (e.g. no trailing `model` role turns).

**Step 5: Model Registry Updates (Optional but Recommended)**
*   Update `server/modelRegistry.js` and `server/modelInventory.json` to default to the latest models (`gemini-3.6-flash`, `gemini-3.5-flash-lite`) to fully leverage the Interactions API capabilities.

**Step 6: Testing & Validation**
*   Run the development server and trigger standard AI generation paths (e.g., triage, extraction).
*   Verify no HTTP 400 errors occur related to sampling parameters.
*   Verify response payloads are properly parsed and passed back to the frontend.
