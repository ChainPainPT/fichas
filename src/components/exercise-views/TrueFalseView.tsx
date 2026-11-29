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

export const TrueFalseView: React.FC<Props> = ({
  exercise,
  fontSizeClass,
  isEditMode = false,
  showSolutions = false,
  onUpdateExercise
}) => {
  const content = exercise?.content || {};
  const statements = Array.isArray(content.statements) ? content.statements : [];

  const handleUpdateContent = (updates: any) => {
    if (!onUpdateExercise) return;
    onUpdateExercise(exercise.id, {
      content: {
        ...content,
        ...updates
      }
    });
  };

  const handleStatementBlur = (idx: number, newText: string) => {
    const updated = [...statements];
    updated[idx] = newText.trim() || updated[idx];
    handleUpdateContent({ statements: updated });
  };

  return (
    <div className="space-y-3">
      {statements.map((stmt, idx) => {
        const stmtStr = typeof stmt === 'string'
          ? stmt
          : typeof stmt === 'object' && stmt !== null
          ? String((stmt as any).statement || (stmt as any).text || '')
          : String(stmt ?? '');
        return (
          <div
            key={idx}
            className="flex items-center justify-between gap-4 p-2.5 rounded-lg border-[1.5px] neuro-surface-box"
          >
            <div className="flex items-start gap-2.5 flex-1">
              <span className="font-bold neuro-accent-text text-xs mt-1 flex-shrink-0">
                {String.fromCharCode(97 + idx)})
              </span>
              <span
                contentEditable={isEditMode}
                suppressContentEditableWarning
                onBlur={(e) => handleStatementBlur(idx, e.currentTarget.innerText)}
                className={`zorzi-typography flex-1 ${fontSizeClass} ${
                  isEditMode ? 'hover:outline hover:outline-1 hover:outline-blue-400 rounded px-1 cursor-text focus:bg-amber-50/50' : ''
                }`}
              >
                {renderFormattedContent(stmtStr, false, isEditMode)}
              </span>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <div
                className={`flex items-center justify-center w-8 h-7 border-[1.5px] rounded-xs font-bold text-xs ${
                  showSolutions && content.trueFalseSolutions?.[idx] === true
                    ? 'border-emerald-600 bg-emerald-600 text-white font-black shadow-xs print:bg-black print:text-white print:border-black'
                    : 'border-slate-700 bg-white text-slate-800'
                }`}
              >
                V
              </div>
              <div
                className={`flex items-center justify-center w-8 h-7 border-[1.5px] rounded-xs font-bold text-xs ${
                  showSolutions && content.trueFalseSolutions?.[idx] === false
                    ? 'border-emerald-600 bg-emerald-600 text-white font-black shadow-xs print:bg-black print:text-white print:border-black'
                    : 'border-slate-700 bg-white text-slate-800'
                }`}
              >
                F
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
