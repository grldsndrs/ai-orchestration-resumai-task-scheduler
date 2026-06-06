import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import cloud from 'd3-cloud';

export interface Keyword {
    term: string;
    count: number;
    category?: string;
}

interface WordCloudProps {
    words: Keyword[];
    width?: number;
    height?: number;
}

export default function WordCloud({ words, width = 500, height = 300 }: WordCloudProps) {
    const svgRef = useRef<SVGSVGElement>(null);

    useEffect(() => {
        if (!svgRef.current || !words || words.length === 0) return;

        // Clear previous render
        d3.select(svgRef.current).selectAll("*").remove();

        const maxCount = Math.max(...words.map(w => w.count), 1);

        const layout = cloud()
            .size([width, height])
            .words(words.map(d => ({ 
                text: d.term, 
                size: 14 + (d.count / maxCount) * 36, // Normalize size between 14 and 50
                category: d.category 
            })))
            .padding(4)
            .rotate(() => (~~(Math.random() * 2)) * 90) // either 0 or 90
            .font("Inter")
            .fontSize((d: any) => d.size)
            .on("end", draw);

        layout.start();

        function draw(completedWords: any[]) {
            const svg = d3.select(svgRef.current!)
                .attr("width", layout.size()[0])
                .attr("height", layout.size()[1])
                .append("g")
                .attr("transform", `translate(${layout.size()[0] / 2},${layout.size()[1] / 2})`);

            svg.selectAll("text")
                .data(completedWords)
                .enter().append("text")
                .style("font-size", d => `${d.size}px`)
                .style("font-family", "Inter, sans-serif")
                .style("font-weight", "600")
                .style("fill", (d: any) => {
                    if (d.category === 'HARD_SKILL') return '#4338ca'; // indigo-700
                    if (d.category === 'SOFT_SKILL') return '#047857'; // emerald-700
                    return '#475569'; // slate-600
                })
                .attr("text-anchor", "middle")
                .attr("transform", d => `translate(${[d.x, d.y]})rotate(${d.rotate})`)
                .text(d => d.text)
                // Add a subtle transition for enter
                .style("opacity", 0)
                .transition()
                .duration(600)
                .style("opacity", 1);
        }
    }, [words, width, height]);

    return (
        <div className="flex justify-center items-center w-full bg-slate-50 border border-slate-100 rounded-lg p-2 overflow-hidden overflow-x-auto min-h-[300px]">
            {words && words.length > 0 ? (
                <svg ref={svgRef}></svg>
            ) : (
                <span className="text-sm text-slate-400 italic">No keywords to render.</span>
            )}
        </div>
    );
}
