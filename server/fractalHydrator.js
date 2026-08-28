/**
 * Fractal Hydration Algorithm Engine
 * Handles overlapping split, recursive concurrent hydration, and regex-based splicing.
 */
export class FractalHydrator {
    constructor(options = {}) {
        this.overlapSize = options.overlapSize || 500;
        this.maxDepth = options.maxDepth || 4; // limit recursion to avoid infinite expansion
    }

    /**
     * Splits a text blueprint into N overlapping segments.
     * @param {string} text - The blueprint to split
     * @param {number} numSegments - Number of segments to split into
     * @returns {string[]} Array of segment strings with [OVERLAP_START] and [OVERLAP_END] markers
     */
    splitWithOverlap(text, numSegments) {
        if (numSegments <= 1 || text.length <= this.overlapSize) {
            return [text];
        }

        const segments = [];
        const chunkSize = Math.floor(text.length / numSegments);
        const halfOverlap = Math.floor(this.overlapSize / 2);

        for (let i = 0; i < numSegments; i++) {
            let segment = '';
            
            let startIdx = i === 0 ? 0 : (i * chunkSize) - halfOverlap;
            let endIdx = i === numSegments - 1 ? text.length : ((i + 1) * chunkSize) + halfOverlap;
            
            // If there's a previous chunk, we need the head overlap marker
            if (i > 0) {
                const headOverlapStart = (i * chunkSize) - halfOverlap;
                const headOverlapEnd = Math.min((i * chunkSize) + halfOverlap, text.length);
                segment += "\n[OVERLAP_START]\n" + text.substring(headOverlapStart, headOverlapEnd) + "\n[OVERLAP_END]\n";
                startIdx = headOverlapEnd;
            }

            // Body end index before the tail overlap
            let segmentBodyEnd = endIdx;
            if (i < numSegments - 1) {
                segmentBodyEnd = ((i + 1) * chunkSize) - halfOverlap;
            }
            
            segment += text.substring(startIdx, segmentBodyEnd);

            // If there's a next chunk, we need the tail overlap marker
            if (i < numSegments - 1) {
                const tailOverlapStart = ((i + 1) * chunkSize) - halfOverlap;
                const tailOverlapEnd = Math.min(((i + 1) * chunkSize) + halfOverlap, text.length);
                segment += "\n[OVERLAP_START]\n" + text.substring(tailOverlapStart, tailOverlapEnd) + "\n[OVERLAP_END]\n";
            }

            segments.push(segment);
        }

        return segments;
    }

    /**
     * Merges hydrated segments by stripping overlap markers and concatenating.
     * @param {string[]} segments 
     * @returns {string} The merged text
     */
    mergeSegments(segments) {
        if (!segments || segments.length === 0) return '';
        if (segments.length === 1) return segments[0];

        let merged = '';

        for (let i = 0; i < segments.length; i++) {
            let seg = segments[i];

            // Strip TAIL overlap from all but the last segment
            if (i < segments.length - 1) {
                const tailMatch = seg.lastIndexOf('[OVERLAP_START]');
                if (tailMatch !== -1) {
                    seg = seg.substring(0, tailMatch);
                }
            }

            // Strip HEAD overlap from all but the first segment
            if (i > 0) {
                const headMatch = seg.indexOf('[OVERLAP_END]');
                if (headMatch !== -1) {
                    seg = seg.substring(headMatch + '[OVERLAP_END]'.length);
                } else {
                    // Fallback if the model hallucinated the marker syntax slightly
                    const fallback = seg.indexOf('[OVERLAP_START]');
                    if (fallback !== -1) {
                        const fallbackEnd = seg.indexOf(']', fallback + 15);
                        if (fallbackEnd !== -1) seg = seg.substring(fallbackEnd + 1);
                    }
                }
            }

            merged += seg.trim() + '\n\n';
        }

        return merged.trim();
    }

    /**
     * The core recursive Fractal Hydration loop.
     * @param {string} rawSource - The complete raw HTML/text reference
     * @param {string} blueprint - The current condensed blueprint (seed)
     * @param {function} evaluatorFn - async function(proposedBody): returns 'FAIR', 'UNDER-REACH', 'OVER-REACH'
     * @param {function} hydratorFn - async function(rawSource, blueprintSegment, segmentIndex, numSegments): returns hydrated string
     * @param {number} currentDepth - current recursion level
     * @returns {Promise<string>} The fully hydrated document
     */
    async hydrate(rawSource, blueprint, evaluatorFn, hydratorFn, currentDepth = 0) {
        console.log(`[FractalHydrator] Hydration loop depth ${currentDepth} started.`);
        
        // 1. The Recursion Check (Acceptance)
        const evalResult = await evaluatorFn(blueprint);
        
        if (evalResult === 'HUMAN_INTERVENTION_REQUIRED') {
            throw new Error('HUMAN_INTERVENTION_REQUIRED');
        }
        if (evalResult === 'FAIR' || currentDepth >= this.maxDepth) {
            console.log(`[FractalHydrator] Expansion accepted at depth ${currentDepth} with result: ${evalResult}`);
            return blueprint;
        }
        
        // 2. The Overlapping Split
        // Calculate segments: 2, 4, 8 based on recursion depth
        const numSegments = Math.pow(2, currentDepth + 1);
        console.log(`[FractalHydrator] Evaluation was ${evalResult}. Splitting blueprint into ${numSegments} overlapping segments.`);
        
        const segments = this.splitWithOverlap(blueprint, numSegments);
        
        // 3. Hydration (The Expansion Pass)
        console.log(`[FractalHydrator] Dispatching ${numSegments} concurrent hydration requests.`);
        const hydrationPromises = segments.map((seg, idx) => hydratorFn(rawSource, seg, idx, numSegments));
        const hydratedSegments = await Promise.all(hydrationPromises);
        
        // 4. The Splice
        console.log(`[FractalHydrator] Splicing ${numSegments} hydrated segments.`);
        const mergedBlueprint = this.mergeSegments(hydratedSegments);
        
        // 5. Recursion
        return this.hydrate(rawSource, mergedBlueprint, evaluatorFn, hydratorFn, currentDepth + 1);
    }
}
