import type { ReactNode } from 'react';

/**
 * Render backtick-delimited inline code without using dangerouslySetInnerHTML.
 * Newlines are preserved by the surrounding element's white-space styling.
 */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);

  return (
    <>
      {parts.map((part, index): ReactNode => {
        if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
          return <code key={index}>{part.slice(1, -1)}</code>;
        }
        return <span key={index}>{part}</span>;
      })}
    </>
  );
}
