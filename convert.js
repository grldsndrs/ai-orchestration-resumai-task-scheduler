function convertSchemaForOpenAI(schema) {
    if (!schema) return schema;
    if (typeof schema !== 'object') return schema;
    
    if (Array.isArray(schema)) {
        return schema.map(convertSchemaForOpenAI);
    }
    
    const newSchema = {};
    for (const [key, value] of Object.entries(schema)) {
        if (key === 'type' && typeof value === 'string') {
            newSchema[key] = value.toLowerCase();
        } else {
            newSchema[key] = convertSchemaForOpenAI(value);
        }
    }
    // OpenAI doesn't support 'additionalProperties' by default unless strict is true, but just lowercase type is enough.
    return newSchema;
}
const testSchema = {
    type: "OBJECT",
    properties: {
        skills: { type: "ARRAY", items: { type: "STRING" } }
    }
};
console.log(JSON.stringify(convertSchemaForOpenAI(testSchema), null, 2));
