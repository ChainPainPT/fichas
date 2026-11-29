import React from 'react';
import { Exercise } from '../../types/worksheet';
import { renderFormattedContent } from '../../utils/math-renderer';

interface Props {
  exercise: Exercise;
  fontSizeClass: string;
  isEditMode?: boolean;
  onUpdateExercise?: (id: string, updates: Partial<Exercise>) => void;
}

export const FreeResponseView: React.FC<Props> = ({
  exercise,
  fontSizeClass,
  isEditMode = false,
  onUpdateExercise
}) => {
  const content = exercise?.content || {};
  const questionPrompt = typeof content.questionPrompt === 'string' ? content.questionPrompt : '';
  const responseLinesCount = Number(content.responseLinesCount) || 3;
  const lines = Array.from({ length: Math.max(Math.min(responseLinesCount, 10), 2) });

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
    <div className="space-y-3">
      {(questionPrompt || isEditMode) && (
        <div
          contentEditable={isEditMode}
          suppressContentEditableWarning
          onBlur={(e) => handleUpdateContent({ questionPrompt: e.currentTarget.innerText })}
          className={`font-medium zorzi-typography ${fontSizeClass} ${
            isEditMode ? 'hover:outline hover:outline-1 hover:outline-blue-400 rounded px-1 cursor-text focus:bg-amber-50/50' : ''
          }`}
        >
          {renderFormattedContent(questionPrompt || (isEditMode ? 'Clica para escrever a pergunta ou desafio de resposta livre...' : ''), false, isEditMode)}
        </div>
      )}

      {/* Linhas de Resposta Muscular (10mm a 12mm de altura, cor #475569 / 1.5px) */}
      <div className="space-y-1 pt-1">
        {lines.map((_, idx) => (
          <div
            key={idx}
            className="border-b-[1.5px] border-slate-600 print-ink-line h-9 w-full"
          />
        ))}
      </div>
    </div>
  );
};
