import React from 'react';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, className = "" }) => {
  if (!content) return null;

  // PRE-PROCESSOR: Sanitize LaTeX/MathJax artifacts that Gemini sometimes emits
  // Converts $\mathbf{...}$ or $\mathit{...}$ to **...** and fixes escaped underscores
  const sanitizeLatex = (raw: string) => {
      return raw
        .replace(/\$\\mathbf\{(.+?)\}\$/g, '**$1**') // Replace $\mathbf{text}$ with **text**
        .replace(/\$\\math[a-z]+\{(.+?)\}\$/g, '**$1**') // Replace generic \math variants
        .replace(/\\_/g, '_') // Unescape underscores outside of code blocks
        .replace(/\$\$/g, '') // Remove double dollar signs
        .replace(/(?<!`)\$(?!`)/g, ''); // Remove single dollar signs not inside code
  };

  const cleanContent = sanitizeLatex(content);

  const parseInline = (text: string) => {
    // Basic link parsing
    let inline = text;
    const parts = inline.split(/(\[.+?\]\(.+?\))/g);
    return parts.map((part, index) => {
      const linkMatch = part.match(/\[(.+?)\]\((.+?)\)/);
      if (linkMatch) {
         return <a key={index} href={linkMatch[2]} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 underline">{linkMatch[1]}</a>;
      }
      
      // Bold parsing
      const boldParts = part.split(/(\*\*.*?\*\*)/g);
      return boldParts.map((bPart, bIndex) => {
          if (bPart.startsWith('**') && bPart.endsWith('**') && bPart.length >= 4) {
            return <strong key={bIndex} className="font-bold text-white">{bPart.slice(2, -2)}</strong>;
          }
          return <span key={bIndex}>{bPart}</span>;
      });
    });
  };

  const lines = cleanContent.split('\n');
  const renderedElements: React.ReactNode[] = [];
  
  let inCodeBlock = false;
  let codeBuffer: string[] = [];
  let paragraphBuffer: string[] = [];

  const flushParagraph = () => {
    if (paragraphBuffer.length > 0) {
        renderedElements.push(
            <p key={`p-${renderedElements.length}`} className="text-slate-400 mb-3 leading-relaxed">
                {parseInline(paragraphBuffer.join(' '))}
            </p>
        );
        paragraphBuffer = [];
    }
  };

  lines.forEach((line, i) => {
      const trimmed = line.trim();

      // CODE BLOCK HANDLING
      if (trimmed.startsWith('```')) {
          flushParagraph();
          if (inCodeBlock) {
              // End of block
              inCodeBlock = false;
              renderedElements.push(
                  <div key={`code-block-${i}`} className="bg-slate-950 p-3 rounded border border-slate-800 font-mono text-xs text-indigo-300 overflow-x-auto my-3 shadow-inner">
                      <pre>{codeBuffer.join('\n')}</pre>
                  </div>
              );
              codeBuffer = [];
          } else {
              // Start of block
              inCodeBlock = true;
          }
          return;
      }

      if (inCodeBlock) {
          codeBuffer.push(line);
          return;
      }

      // HEADERS
      if (trimmed.startsWith('#')) {
          flushParagraph();
          if (trimmed.startsWith('### ')) {
              renderedElements.push(
                  <h3 key={i} className="text-sm font-bold text-indigo-400 mt-4 mb-2 uppercase tracking-wide">
                      {parseInline(trimmed.replace(/^###\s+/, ''))}
                  </h3>
              );
          } else if (trimmed.startsWith('## ')) {
              renderedElements.push(
                  <h2 key={i} className="text-base font-bold text-white mt-5 mb-3 border-l-4 border-indigo-500 pl-3">
                      {parseInline(trimmed.replace(/^##\s+/, ''))}
                  </h2>
              );
          } else if (trimmed.startsWith('# ')) {
               renderedElements.push(
                  <h1 key={i} className="text-lg font-bold text-white mt-6 mb-4 border-b border-slate-700 pb-2">
                      {parseInline(trimmed.replace(/^#\s+/, ''))}
                  </h1>
              );
          }
          return;
      }

      // LISTS
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          flushParagraph();
          renderedElements.push(
              <div key={i} className="flex gap-2 pl-1 mb-1 group items-start">
                  <span className="text-indigo-500 mt-1.5 flex-shrink-0 opacity-70 group-hover:opacity-100 transition-opacity text-[10px]">•</span>
                  <span className="text-slate-300">{parseInline(trimmed.replace(/^[-*]\s+/, ''))}</span>
              </div>
          );
          return;
      } else if (/^\d+\.\s/.test(trimmed)) {
          flushParagraph();
          const match = trimmed.match(/^(\d+\.)\s+(.*)/);
          if (match) {
              renderedElements.push(
                  <div key={i} className="flex gap-2 pl-1 mb-1 group items-start">
                      <span className="text-emerald-500 font-mono text-xs mt-0.5 flex-shrink-0 opacity-70 group-hover:opacity-100 transition-opacity">{match[1]}</span>
                      <span className="text-slate-300">{parseInline(match[2])}</span>
                  </div>
              );
          }
          return;
      }

      // BLOCKQUOTES
      if (trimmed.startsWith('> ')) {
          flushParagraph();
          renderedElements.push(
              <div key={i} className="pl-4 border-l-2 border-slate-700 text-slate-400 italic my-3 py-1 bg-slate-900/30 rounded-r">
                  {parseInline(trimmed.replace(/^>\s+/, ''))}
              </div>
          );
          return;
      }

      // EMPTY LINES
      if (!trimmed) {
          flushParagraph();
          return;
      }

      // STANDARD TEXT BUFFERING
      paragraphBuffer.push(trimmed);
  });

  // Final flush
  flushParagraph();
  
  if (inCodeBlock && codeBuffer.length > 0) {
      renderedElements.push(
          <div key={`code-block-end`} className="bg-slate-950 p-3 rounded border border-slate-800 font-mono text-xs text-indigo-300 overflow-x-auto my-2">
              <pre>{codeBuffer.join('\n')}</pre>
          </div>
      );
  }

  return (
    <div className={`font-sans text-sm leading-relaxed ${className}`}>
      {renderedElements}
    </div>
  );
};