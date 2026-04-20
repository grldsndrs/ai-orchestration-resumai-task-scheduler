const fs = require("fs");
let content = fs.readFileSync("server/aiExecutor.js", "utf8");

const target = `                    if (envelope.type === 'TRIAGE') {
                        // Extract text and parse/format it to match Route C's output structure
                        let text = output.text || (output.candidates && output.candidates[0]?.content?.parts[0]?.text) || "[]";
                        text = extractJson(text);
                        output = { text };
                    }
                }

                if (output && output.usageMetadata) {
                    Dispatcher.recordTokenUsage(route, output.usageMetadata);
                } else if (output.response && output.response.usageMetadata) {
                    Dispatcher.recordTokenUsage(route, output.response.usageMetadata);
                }`;

const replacement = `                    let responseText = output.text || (output.candidates && output.candidates[0]?.content?.parts[0]?.text) || "";
                    if (envelope.type === 'TRIAGE') {
                        responseText = extractJson(responseText);
                    }
                    const usage = output.usageMetadata || (output.response && output.response.usageMetadata);
                    output = { text: responseText, usageMetadata: usage };
                }

                if (output && output.usageMetadata) {
                    Dispatcher.recordTokenUsage(route, output.usageMetadata);
                }`;

if (content.includes(target)) {
    content = content.replace(target, replacement);
    fs.writeFileSync("server/aiExecutor.js", content);
    console.log("Route A/B fixed");
} else {
    console.log("Target not found");
}
