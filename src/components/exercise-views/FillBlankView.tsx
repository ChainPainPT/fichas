import React from 'react';
import { Exercise } from '../../types/worksheet';
import { renderFormattedContent } from '../../utils/math-renderer';

interface Props {
  exercise: Exercise;
  fontSizeClass: string;
  isEditMode?: boolean;
  showSolutions?: boolean;
  onUpdateExercise?: (id: string, updates: Partial<Exercise>) => void;
}

export const FillBlankView: React.FC<Props> = ({
  exercise,
  fontSizeClass,
  isEditMode = false,
  showSolutions = false,
  onUpdateExercise
}) => {
  const content = exercise?.content || {};
  const wordBank = Array.isArray(content.wordBank) ? content.wordBank : [];
  const sentencesWithBlanks = Array.isArray(content.sentencesWithBlanks) ? content.sentencesWithBlanks : [];

  const handleUpdateContent = (updates: any) => {
    if (!onUpdateExercise) return;
    onUpdateExercise(exercise.id, {
      content: {
        ...content,
        ...updates
      }
    });
  };

  const handleWordBlur = (idx: number, newWord: string) => {
    const updated = [...wordBank];
    updated[idx] = newWord.trim();
    handleUpdateContent({ wordBank: updated });
  };

  const handleSentenceBlur = (idx: number, newSentence: string) => {
    const updated = [...sentencesWithBlanks];
    updated[idx] = newSentence.trim();
    handleUpdateContent({ sentencesWithBlanks: updated });
  };

  return (
    <div className="space-y-3">
      {content.contextText && (
        <p
          contentEditable={isEditMode}
          suppressContentEditableWarning
          onBlur={(e) => handleUpdateContent({ contextText: e.currentTarget.innerText })}
          className={`zorzi-typography text-slate-800 print:text-black ${fontSizeClass} ${
            isEditMode ? 'hover:outline hover:outline-1 hover:outline-blue-400 rounded px-1 cursor-text' : ''
          }`}
        >
          {String(content.contextText)}
        </p>
      )}

      {/* Caixa de Palavras de Apoio Neuro-Acolhedora */}
      {wordBank.length > 0 && (
        <div className="p-3 rounded-xl border-[1.5px] neuro-surface-box print:bg-white print:border-slate-500">
          <div className="text-xs font-extrabold neuro-accent-text uppercase tracking-wider mb-2 text-center print:text-black">
            Caixa de Palavras de Apoio:
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {wordBank.map((word, idx) => {
              const wordStr = typeof word === 'string' ? word : String((word as any)?.text || word || '');
              return (
                <span
                  key={idx}
                  contentEditable={isEditMode}
                  suppressContentEditableWarning
                  onBlur={(e) => handleWordBlur(idx, e.currentTarget.innerText)}
                  className={`px-3 py-1 bg-white border-[1.5px] border-slate-400 rounded-lg font-bold text-xs sm:text-sm text-slate-900 shadow-2xs print:border-black ${
                    isEditMode ? 'hover:bg-amber-100 cursor-text' : ''
                  }`}
                >
                  {wordStr}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Frases com Espaços */}
      <div className="space-y-3 pt-1">
        {sentencesWithBlanks.map((sentence, idx) => {
          const sentenceStr = typeof sentence === 'string'
            ? sentence
            : typeof sentence === 'object' && sentence !== null
            ? String((sentence as any).sentence || (sentence as any).text || '')
            : String(sentence ?? '');
          const hasLetterPrefix = /^[a-z]\)/i.test(sentenceStr.trim());
          const parts = sentenceStr.split(/_{2,}|\.{3,}/g);

          return (
            <div key={idx} className={`leading-[1.9] zorzi-typography ${fontSizeClass}`}>
              {!hasLetterPrefix && (
                <span className="font-extrabold neuro-accent-text mr-1.5 print:text-black">
                  {String.fromCharCode(97 + idx)})
                </span>
              )}
              {isEditMode ? (
                <span
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => handleSentenceBlur(idx, e.currentTarget.innerText)}
                  className="hover:outline hover:outline-1 hover:outline-blue-400 rounded px-1 cursor-text"
                >
                  {sentenceStr}
                </span>
              ) : (
                parts.map((part, pIdx) => (
                  <React.Fragment key={pIdx}>
                    <span>{renderFormattedContent(part, false, isEditMode)}</span>
                    {pIdx < parts.length - 1 && (
                      showSolutions && content.fillSolutions?.[pIdx] ? (
                        <span className="inline-block px-2 text-emerald-800 font-bold border-b-[1.5px] border-emerald-600 bg-emerald-50 rounded-xs mx-1 print:text-black print:bg-white print:border-black">
                          {content.fillSolutions[pIdx]}
                        </span>
                      ) : (
                        <span className="inline-block min-w-[110px] border-b-[1.5px] border-slate-700 mx-1 relative top-[2px] print:border-black" />
                      )
                    )}
                  </React.Fragment>
                ))
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
