import React from 'react';
import { Exercise } from '../../types/worksheet';
import { renderFormattedContent } from '../../utils/math-renderer';

interface Props {
  exercise: Exercise;
  fontSizeClass: string;
  isEditMode?: boolean;
  onUpdateExercise?: (id: string, updates: Partial<Exercise>) => void;
}

export const MathProblemView: React.FC<Props> = ({
  exercise,
  fontSizeClass,
  isEditMode = false,
  onUpdateExercise
}) => {
  const content = exercise?.content || {};
  const problemPrompt = typeof content.problemPrompt === 'string' ? content.problemPrompt : '';
  const givenDataPrompt = typeof content.givenDataPrompt === 'string' ? content.givenDataPrompt : 'Dados / Esquema C.R.A.';
  const operationPrompt = typeof content.operationPrompt === 'string' ? content.operationPrompt : 'Operação / Cálculo (Grelha)';
  const answerPrompt = typeof content.answerPrompt === 'string' ? content.answerPrompt : 'Resposta completa';

  const handleUpdateContent = (updates: any) => {
    if (!onUpdateExercise) return;
    onUpdateExercise(exercise.id, {
      content: {
        ...content,
        ...updates
      }
    });
  };

  return (
    <div className="space-y-3.5 tabular-math">
      {(problemPrompt || isEditMode) && (
        <div
          contentEditable={isEditMode}
          suppressContentEditableWarning
          onBlur={(e) => handleUpdateContent({ problemPrompt: e.currentTarget.innerText })}
          className={`font-medium zorzi-typography neuro-surface-box p-3 rounded-lg border-[1.5px] ${fontSizeClass} ${
            isEditMode ? 'hover:outline hover:outline-1 hover:outline-blue-400 rounded cursor-text focus:bg-amber-50/50' : ''
          }`}
        >
          {renderFormattedContent(problemPrompt || (isEditMode ? 'Clica para escrever o enunciado do problema matemático...' : ''), false, isEditMode)}
        </div>
      )}

      {/* Caixa Dupla: Dados & Esquema C.R.A. vs Espaço de Cálculos Pontilhado Clean */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 min-h-[120px] pt-1">
        {/* Caixa Dados / Esquema Pictórico */}
        <div className="work-grid-box flex flex-col">
          <span
            contentEditable={isEditMode}
            suppressContentEditableWarning
            onBlur={(e) => handleUpdateContent({ givenDataPrompt: e.currentTarget.innerText })}
            className={`work-grid-legend uppercase tracking-wider ${
              isEditMode ? 'hover:outline hover:outline-1 hover:outline-blue-400 cursor-text' : ''
            }`}
          >
            {givenDataPrompt}
          </span>
          <div className="flex-1 min-h-[82px]" />
        </div>

        {/* Caixa Operações com Malha de Pontos Clean */}
        <div className="work-grid-box flex flex-col">
          <span
            contentEditable={isEditMode}
            suppressContentEditableWarning
            onBlur={(e) => handleUpdateContent({ operationPrompt: e.currentTarget.innerText })}
            className={`work-grid-legend uppercase tracking-wider ${
              isEditMode ? 'hover:outline hover:outline-1 hover:outline-blue-400 cursor-text' : ''
            }`}
          >
            {operationPrompt}
          </span>
          <div className="flex-1 min-h-[82px]" />
        </div>
      </div>

      {/* Linha de Resposta Completa com altura muscular de 10-12mm e fio #475569 */}
      <div className="pt-1 flex items-baseline gap-2.5">
        <span className="font-bold text-sm whitespace-nowrap flex items-center gap-1">
          <span>R.:</span>
          <span
            contentEditable={isEditMode}
            suppressContentEditableWarning
            onBlur={(e) => handleUpdateContent({ answerPrompt: e.currentTarget.innerText })}
            className={`text-xs text-slate-600 font-medium ${
              isEditMode ? 'hover:outline hover:outline-1 hover:outline-blue-400 cursor-text' : ''
            }`}
          >
            ({answerPrompt})
          </span>
        </span>
        <div className="flex-1 border-b-[1.5px] border-slate-600 h-9 print-ink-line" />
      </div>
    </div>
  );
};
