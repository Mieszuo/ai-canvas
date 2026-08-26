'use client';

import React from 'react';
import katex from 'katex';

export interface KatexRendererProps {
  content: string;
  className?: string;
}

export const KatexRenderer: React.FC<KatexRendererProps> = ({ content, className = '' }) => {
  if (!content) return null;

  // Split text by display math ($$...$$ or \[...\]) and inline math ($...$ or \(...\))
  const mathRegex = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\$[^$\n]+?\$|\\\([\s\S]+?\\\))/g;
  const parts = content.split(mathRegex);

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
          return <strong key={key} className="font-bold text-slate-900">{subPart.slice(2, -2)}</strong>;
        }
        if (subPart.startsWith('*') && subPart.endsWith('*') && subPart.length >= 2) {
          return <em key={key} className="italic text-slate-700">{subPart.slice(1, -1)}</em>;
        }
        if (subPart.startsWith('`') && subPart.endsWith('`') && subPart.length >= 2) {
          return (
            <code key={key} className="px-1 py-0.5 bg-slate-200/70 text-slate-800 rounded font-mono text-[11px]">
              {subPart.slice(1, -1)}
            </code>
          );
        }

        return <span key={key}>{subPart}</span>;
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

      // 1. Display math: $$...$$ or \[...\]
      if (
        (part.startsWith('$$') && part.endsWith('$$') && part.length >= 4) ||
        (part.startsWith('\\[') && part.endsWith('\\]') && part.length >= 4)
      ) {
        const math = part.startsWith('$$') ? part.slice(2, -2) : part.slice(2, -2);
        try {
          const html = katex.renderToString(math, { displayMode: true, throwOnError: false });
          return (
            <div
              key={`math-disp-${index}`}
              className="my-2.5 overflow-x-auto py-1 text-center font-medium"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        } catch {
          return <code key={`math-disp-err-${index}`}>{part}</code>;
        }
      }

      // 2. Inline math: $...$ or \(...\)
      if (
        (part.startsWith('$') && part.endsWith('$') && part.length >= 2) ||
        (part.startsWith('\\(') && part.endsWith('\\)') && part.length >= 4)
      ) {
        const math = part.startsWith('$') ? part.slice(1, -1) : part.slice(2, -2);
        try {
          const html = katex.renderToString(math, { displayMode: false, throwOnError: false });
          return (
            <span
              key={`math-inline-${index}`}
              className="inline-block px-0.5 font-medium"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        } catch {
          return <code key={`math-inline-err-${index}`}>{part}</code>;
        }
      }

      // 3. Regular text with markdown formatting (bold, italic, code, line breaks)
      return (
        <span key={`text-${index}`}>
          {formatTextWithMarkdown(part, index)}
        </span>
      );
    });
  };

  return <div className={`text-xs leading-relaxed space-y-1 ${className}`}>{renderContent()}</div>;
};
