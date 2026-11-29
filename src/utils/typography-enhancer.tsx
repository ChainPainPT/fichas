import React from 'react';
import {
  PT_COMMAND_VERBS,
  highlightCommandVerbsInHtml,
  highlightCommandVerbsInMarkdown,
  tokenizeSafeTextForVerbHighlight,
} from './commandVerbHighlighter';

export {
  PT_COMMAND_VERBS,
  highlightCommandVerbsInHtml,
  highlightCommandVerbsInMarkdown,
  tokenizeSafeTextForVerbHighlight,
};

/**
 * Skill better-typography (#50) & iep-dl54-accommodation (#12):
 * Realça automaticamente os verbos de comando/ação nos enunciados originais do professor
 * sem alterar uma única palavra do conteúdo original e protegendo `<svg>`, `.katex` e LaTeX.
 */
export function renderWithHighlightedVerbs(text: string, enabled: boolean = true): React.ReactNode {
  if (!enabled || !text) return text;

  const segments = tokenizeSafeTextForVerbHighlight(text);
  return segments.map((seg, idx) => {
    if (seg.isVerb) {
      return (
        <strong
          key={idx}
          className="cmd-verb-hl font-extrabold neuro-accent-text print:text-black underline decoration-2 underline-offset-3"
        >
          {seg.text}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{seg.text}</React.Fragment>;
  });
}
