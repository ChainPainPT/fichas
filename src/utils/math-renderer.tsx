import React from 'react';
import katex from 'katex';
import { renderWithHighlightedVerbs } from './typography-enhancer';

/**
 * Renderiza texto com suporte a:
 * 1. Expressões LaTeX ($...$ inline ou $$...$$ display)
 * 2. Realce neurocognitivo de verbos de comando no 1.º Ciclo (DL 54/2018)
 * 3. Preservação de texto puro durante o modo de edição direta
 */
export function renderFormattedContent(
  text: string,
  highlightVerbs: boolean = true,
  isEditMode: boolean = false
): React.ReactNode {
  if (!text) return text;

  // Durante a edição ativa no ecrã, o contentEditable precisa de texto direto para o cursor e a escrita funcionarem perfeitamente
  if (isEditMode) {
    return text;
  }

  // Se não tiver delimitadores LaTeX ($), aplica apenas o realce de verbos pedagógicos
  if (!text.includes('$')) {
    return highlightVerbs ? renderWithHighlightedVerbs(text, highlightVerbs) : text;
  }

  // Deteta e processa fórmulas matemáticas LaTeX
  const parts = text.split(/(\$\$[\s\S]*?\$\$|\$[^\$]+?\$)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('$$') && part.endsWith('$$') && part.length > 4) {
          const math = part.slice(2, -2).trim();
          try {
            const html = katex.renderToString(math, { displayMode: true, throwOnError: false });
            return (
              <span
                key={idx}
                className="block my-2 text-center select-none"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            );
          } catch {
            return <span key={idx}>{part}</span>;
          }
        } else if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
          const math = part.slice(1, -1).trim();
          try {
            const html = katex.renderToString(math, { displayMode: false, throwOnError: false });
            return (
              <span
                key={idx}
                className="inline-block mx-0.5 align-middle select-none"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            );
          } catch {
            return <span key={idx}>{part}</span>;
          }
        } else {
          return (
            <React.Fragment key={idx}>
              {highlightVerbs ? renderWithHighlightedVerbs(part, highlightVerbs) : part}
            </React.Fragment>
          );
        }
      })}
    </>
  );
}
