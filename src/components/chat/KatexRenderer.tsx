'use client';

import React from 'react';
import katex from 'katex';

export interface KatexRendererProps {
  content: string;
  className?: string;
}

export const KatexRenderer: React.FC<KatexRendererProps> = ({ content, className = '' }) => {
  // Parse inline $...$ or display $$...$$ math
  const renderFormattedText = (text: string) => {
    // Split by $$...$$ for display math, then $...$ for inline math
    const parts = text.split(/(\$\$[\s\S]+?\$\$|\$.+?\$)/g);

    return parts.map((part, index) => {
      if (part.startsWith('$$') && part.endsWith('$$')) {
        const math = part.slice(2, -2);
        try {
          const html = katex.renderToString(math, { displayMode: true, throwOnError: false });
          return (
            <span
              key={index}
              className="my-2 block overflow-x-auto"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        } catch {
          return <code key={index}>{part}</code>;
        }
      } else if (part.startsWith('$') && part.endsWith('$')) {
        const math = part.slice(1, -1);
        try {
          const html = katex.renderToString(math, { displayMode: false, throwOnError: false });
          return (
            <span
              key={index}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        } catch {
          return <code key={index}>{part}</code>;
        }
      }

      return <span key={index}>{part}</span>;
    });
  };

  return <div className={`prose-sm leading-relaxed ${className}`}>{renderFormattedText(content)}</div>;
};
