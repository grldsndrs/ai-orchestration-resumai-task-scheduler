export function extractJsonKeys(data) {
    if (Array.isArray(data)) {
        if (data.length === 0) return [];
        return [extractJsonKeys(data[0])];
    } else if (data !== null && typeof data === 'object') {
        const schema = {};
        for (const key of Object.keys(data)) {
            schema[key] = extractJsonKeys(data[key]);
        }
        return schema;
    }
    return typeof data;
}

export function extractDocumentSkeleton(payloadStr) {
    if (!payloadStr || typeof payloadStr !== 'string') return '';

    // 1. Try JSON First
    try {
        const trimmed = payloadStr.trim();
        if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
            const parsed = JSON.parse(trimmed);
            return JSON.stringify(extractJsonKeys(parsed), null, 2);
        }
    } catch (e) { /* Fall through */ }

    // 2. Structural Parsing for HTML/Markdown
    const isLikelyMarkup = payloadStr.includes('<h') || payloadStr.includes('<p>') || payloadStr.includes('\n#') || payloadStr.startsWith('#');

    if (isLikelyMarkup) {
        const headingRegex = /^(<h[1-6][^>]*>.*?<\/h[1-6]>|#{1,6}\s+.*$)/i;
        const splitRegex = /(<h[1-6][^>]*>.*?<\/h[1-6]>|^#{1,6}\s+.*$|<\/p>|\n\n)/gmi;
        const blocks = payloadStr.split(splitRegex).filter(b => b && b.trim().length > 0);

        const skeletonParts = [];
        for (const block of blocks) {
            const trimmedBlock = block.trim();
            if (headingRegex.test(trimmedBlock)) {
                const cleanHeading = trimmedBlock.replace(/<[^>]*>/g, '').replace(/^#{1,6}\s*/, '').trim();
                if (cleanHeading) {
                    skeletonParts.push(`\n[HEADING] ${cleanHeading}`);
                }
            } else {
                const cleanText = trimmedBlock.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
                if (cleanText.length > 50) {
                    const sentences = cleanText.match(/[^.!?]+[.!?]+/g) || [cleanText];
                    if (sentences.length > 0) {
                        const firstSentence = sentences[0].trim();
                        skeletonParts.push(`[PARA START] ${firstSentence}`);
                        if (sentences.length > 1) {
                            const lastSentence = sentences[sentences.length - 1].trim();
                            skeletonParts.push(`[PARA END] ${lastSentence}`);
                        }
                    }
                }
            }
        }

        const structuralSkeleton = skeletonParts.join('\n');
        if (structuralSkeleton && structuralSkeleton.length < 15000) {
            return structuralSkeleton;
        }
    }

    // 3. Generalized Topographical Sampler (For unknown formats or minified blobs)
    const totalLength = payloadStr.length;
    if (totalLength < 10000) return payloadStr; // Small enough to send as-is

    const sampleWindowSize = 1000; // Grab 1000 chars per anchor

    const anchors = [
        0,                                                      // Top (Start)
        Math.floor(totalLength * 0.25),                         // 25% (Middle-Top)
        Math.floor(totalLength * 0.5) - (sampleWindowSize / 2), // 50% (Exact Center)
        Math.floor(totalLength * 0.75),                         // 75% (Middle-Bottom)
        totalLength - sampleWindowSize                          // Bottom (End)
    ];

    const skeleton = ["[DOCUMENT TOPOLOGY SAMPLES]"];

    anchors.forEach((startIdx, i) => {
        let safeStart = Math.max(0, startIdx);
        let safeEnd = Math.min(totalLength, safeStart + sampleWindowSize);

        // Find natural breaks (spaces or newlines) so we don't cut words in half
        if (safeStart > 0) {
            const nextSpace = payloadStr.indexOf(' ', safeStart);
            if (nextSpace !== -1 && nextSpace < safeEnd) safeStart = nextSpace;
        }
        if (safeEnd < totalLength) {
            const lastSpace = payloadStr.lastIndexOf(' ', safeEnd);
            if (lastSpace > safeStart) safeEnd = lastSpace;
        }

        skeleton.push(`\n--- [ANCHOR ${i + 1}: ${Math.floor((safeStart / totalLength) * 100)}% MARK] ---`);
        skeleton.push(payloadStr.substring(safeStart, safeEnd).trim());
    });

    skeleton.push(`\n--- [END OF TOPOLOGY SAMPLES - TOTAL LENGTH: ${totalLength} chars] ---`);

    return skeleton.join('\n');
}

export class ChunkingUtility {
    static chunkText(text, maxChars = 30000) {
        
        const chunks = [];
        let currentIdx = 0;
        
        while (currentIdx < text.length) {
            let endIdx = currentIdx + maxChars;
            if (endIdx >= text.length) {
                chunks.push(text.substring(currentIdx));
                break;
            }
            
            // Try to find a logical boundary (newline or paragraph)
            let logicalEnd = text.lastIndexOf('\n\n', endIdx);
            if (logicalEnd <= currentIdx) {
                logicalEnd = text.lastIndexOf('\n', endIdx);
            }
            if (logicalEnd <= currentIdx) {
                logicalEnd = text.lastIndexOf('. ', endIdx);
            }
            
            if (logicalEnd > currentIdx) {
                endIdx = logicalEnd + 1; // Include the boundary character
            }
            
            chunks.push(text.substring(currentIdx, endIdx).trim());
            currentIdx = endIdx;
        }
        
        return chunks;
    }

    static chunkArray(arr, pageSize = 50) {
        if (!Array.isArray(arr)) return [];
        const chunks = [];
        for (let i = 0; i < arr.length; i += pageSize) {
            chunks.push(arr.slice(i, i + pageSize));
        }
        return chunks;
    }
}
