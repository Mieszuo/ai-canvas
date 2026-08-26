'use client';

import React from 'react';
import katex from 'katex';

export interface KatexRendererProps {
  content: string;
  className?: string;
  asInline?: boolean;
}

export const KatexRenderer: React.FC<KatexRendererProps> = ({
  content,
  className = '',
  asInline = false,
}) => {
  if (!content) return null;

  // Pre-process content: normalize LaTeX delimiters
  const normalizeMath = (input: string) => {
    return input
      .replace(/\\\[([\s\S]+?)\\\]/g, '$$$$$1$$$$')
      .replace(/\\\(([\s\S]+?)\\\)/g, '$$$1$$');
  };

  const normalized = normalizeMath(content);

  const renderInnerMathAndText = (text: string, prefix: string): React.ReactNode => {
    // Check if text has inline math $...$
    const mathRegex = /(\$[^$\n]+?\$)/g;
    const parts = text.split(mathRegex);

    return parts.map((part, idx) => {
      const key = `${prefix}-sub-${idx}`;
      if (!part) return null;

      if (part.startsWith('$') && part.endsWith('$') && part.length >= 2) {
        const math = part.slice(1, -1).trim();
        try {
          const html = katex.renderToString(math, { displayMode: false, throwOnError: false });
          return (
            <span
              key={key}
              className="inline-block font-medium select-text whitespace-nowrap"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        } catch {
          return <span key={key}>{part}</span>;
        }
      }

      // Auto-detect unescaped LaTeX symbols (e.g. \alpha, \frac, v_{0x}, \cdot, etc.)
      const containsLatex = /\\[a-zA-Z]+|[a-zA-Z]_[a-zA-Z0-9{]|[a-zA-Z]\^[0-9{]/.test(part);
      if (containsLatex) {
        try {
          const html = katex.renderToString(part.trim(), { displayMode: false, throwOnError: false });
          return (
            <span
              key={key}
              className="inline-block font-medium select-text whitespace-nowrap"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        } catch {
          // Fallback to text
        }
      }

      return <span key={key}>{part}</span>;
    });
  };

  const renderTokens = (inputText: string, prefix: string = 'root') => {
    const lines = inputText.split('\n');

    return lines.map((line, lineIdx) => {
      const masterRegex = /(\$\$[\s\S]+?\$\$|\*\*[\s\S]+?\*\*|`[^`]+?`|\$[^$\n]+?\$|\*[^*\n]+?\*)/g;
      const parts = line.split(masterRegex);

      const renderedParts = parts.map((part, partIdx) => {
        const key = `${prefix}-${lineIdx}-${partIdx}`;
        if (!part) return null;

        // 1. Display Math: $$...$$
        if (part.startsWith('$$') && part.endsWith('$$') && part.length >= 4) {
          const math = part.slice(2, -2).trim();
          try {
            const html = katex.renderToString(math, { displayMode: true, throwOnError: false });
            return (
              <div
                key={key}
                className="my-2.5 overflow-x-auto py-1 text-center font-medium select-text"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            );
          } catch {
            return <code key={key}>{part}</code>;
          }
        }

        // 2. Bold: **...** (can contain inline math like $C$ or formulas)
        if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
          const inner = part.slice(2, -2);
          return (
            <strong key={key} className="font-bold text-slate-900">
              {renderInnerMathAndText(inner, `${key}-bold`)}
            </strong>
          );
        }

        // 3. Italic: *...* (can contain inline math)
        if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) {
          const inner = part.slice(1, -1);
          return (
            <em key={key} className="italic text-slate-700">
              {renderInnerMathAndText(inner, `${key}-italic`)}
            </em>
          );
        }

        // 4. Inline Code: `...`
        if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
          return (
            <code
              key={key}
              className="px-1 py-0.5 bg-slate-200/70 text-slate-800 rounded font-mono text-[11px]"
            >
              {part.slice(1, -1)}
            </code>
          );
        }

        // 5. Inline Math: $...$
        if (part.startsWith('$') && part.endsWith('$') && part.length >= 2) {
          const math = part.slice(1, -1).trim();
          try {
            const html = katex.renderToString(math, { displayMode: false, throwOnError: false });
            return (
              <span
                key={key}
                className="inline-block font-medium select-text whitespace-nowrap"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            );
          } catch {
            return <code key={key}>{part}</code>;
          }
        }

        // 6. Regular plain text / unescaped symbols
        return renderInnerMathAndText(part, key);
      });

      return (
        <React.Fragment key={`${prefix}-line-${lineIdx}`}>
          {renderedParts}
          {lineIdx < lines.length - 1 && <br />}
        </React.Fragment>
      );
    });
  };

  if (asInline) {
    return (
      <span className={`inline-flex items-center text-xs whitespace-nowrap ${className}`}>
        {renderTokens(normalized)}
      </span>
    );
  }

  return (
    <div className={`text-xs leading-relaxed space-y-1 ${className}`}>
      {renderTokens(normalized)}
    </div>
  );
};
