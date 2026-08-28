# Project System Instructions & Notes

## Port Occupancy Notice
- Ports **3000** and **3001** are actively occupied by the user environment processes. Take this into account during local execution and binding configurations.

## Architecture Notes
- The Quota Architect uses `adaptiveDeterminismDirective` instead of numerical `adaptiveTopP` parameters to guide model creativity and determinism via natural language.
- Interactions API tool configurations require proper object formatting (`type: "function"`, name, description, parameters).
