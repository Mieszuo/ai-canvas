'use client';

import React from 'react';
import katex from 'katex';

export interface KatexRendererProps {
  content: string;
  className?: string;
}

export const KatexRenderer: React.FC<KatexRendererProps> = ({ content, className = '' }) => {
  if (!content) return null;

  // Pre-process content: normalize LaTeX delimiters and unescaped math expressions
  const normalizeMath = (input: string) => {
    return input
      // Convert \[ ... \] to $$ ... $$
      .replace(/\\\[([\s\S]+?)\\\]/g, '$$$$$1$$$$')
      // Convert \( ... \) to $ ... $
      .replace(/\\\(([\s\S]+?)\\\)/g, '$$$1$$');
  };

  const normalized = normalizeMath(content);

  // Split text by display math ($$...$$) and inline math ($...$)
  const mathRegex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;
  const parts = normalized.split(mathRegex);

  const renderInlineMathOrText = (text: string, key: string) => {
    // If text contains unescaped LaTeX symbols (e.g. \alpha, \frac, v_{0x}, \cdot, \Delta, etc.)
    const containsLatex = /\\[a-zA-Z]+|[a-zA-Z]_[a-zA-Z0-9{]|[a-zA-Z]\^[0-9{]/.test(text);

    if (containsLatex) {
      try {
        const html = katex.renderToString(text.trim(), { displayMode: false, throwOnError: false });
        return (
          <span
            key={key}
            className="inline-block px-0.5 font-medium align-baseline"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      } catch {
        // Fallback to text
      }
    }

    return <span key={key}>{text}</span>;
  };

  const formatTextWithMarkdown = (text: string, baseKey: number | string) => {
    // Split text by lines to preserve paragraphs and linebreaks
    const lines = text.split('\n');

    return lines.map((line, lineIdx) => {
      // Process bold (**text**), italic (*text*), and inline code (`text`)
      const inlineRegex = /(\*\*[\s\S]+?\*\*|\*[^*\n]+?\*|`[^`]+?`)/g;
      const subParts = line.split(inlineRegex);

      const renderedLine = subParts.map((subPart, subIdx) => {
        const key = `${baseKey}-${lineIdx}-${subIdx}`;

        if (subPart.startsWith('**') && subPart.endsWith('**') && subPart.length >= 4) {
          const inner = subPart.slice(2, -2);
          return (
            <strong key={key} className="font-bold text-slate-900">
              {renderInlineMathOrText(inner, `${key}-inner`)}
            </strong>
          );
        }
        if (subPart.startsWith('*') && subPart.endsWith('*') && subPart.length >= 2) {
          const inner = subPart.slice(1, -1);
          return (
            <em key={key} className="italic text-slate-700">
              {renderInlineMathOrText(inner, `${key}-inner`)}
            </em>
          );
        }
        if (subPart.startsWith('`') && subPart.endsWith('`') && subPart.length >= 2) {
          return (
            <code key={key} className="px-1 py-0.5 bg-slate-200/70 text-slate-800 rounded font-mono text-[11px]">
              {subPart.slice(1, -1)}
            </code>
          );
        }

        return renderInlineMathOrText(subPart, key);
      });

      return (
        <React.Fragment key={`${baseKey}-line-${lineIdx}`}>
          {renderedLine}
          {lineIdx < lines.length - 1 && <br />}
        </React.Fragment>
      );
    });
  };

  const renderContent = () => {
    return parts.map((part, index) => {
      if (!part) return null;

      // 1. Display math: $$...$$
      if (part.startsWith('$$') && part.endsWith('$$') && part.length >= 4) {
        const math = part.slice(2, -2).trim();
        try {
          const html = katex.renderToString(math, { displayMode: true, throwOnError: false });
          return (
            <div
              key={`math-disp-${index}`}
              className="my-2 overflow-x-auto py-1 text-center font-medium"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        } catch {
          return <code key={`math-disp-err-${index}`}>{part}</code>;
        }
      }

      // 2. Inline math: $...$
      if (part.startsWith('$') && part.endsWith('$') && part.length >= 2) {
        const math = part.slice(1, -1).trim();
        try {
          const html = katex.renderToString(math, { displayMode: false, throwOnError: false });
          return (
            <span
              key={`math-inline-${index}`}
              className="inline-block px-0.5 font-medium align-baseline"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        } catch {
          return <code key={`math-inline-err-${index}`}>{part}</code>;
        }
      }

      // 3. Regular text with markdown formatting & fallback LaTeX detection
      return (
        <span key={`text-${index}`}>
          {formatTextWithMarkdown(part, index)}
        </span>
      );
    });
  };

  return <div className={`text-xs leading-relaxed space-y-1 ${className}`}>{renderContent()}</div>;
};
