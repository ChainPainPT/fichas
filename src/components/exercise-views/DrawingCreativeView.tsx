import React from 'react';
import { Exercise } from '../../types/worksheet';
import { renderFormattedContent } from '../../utils/math-renderer';

interface Props {
  exercise: Exercise;
  fontSizeClass: string;
  isEditMode?: boolean;
  onUpdateExercise?: (id: string, updates: Partial<Exercise>) => void;
}

export const DrawingCreativeView: React.FC<Props> = ({
  exercise,
  fontSizeClass,
  isEditMode = false,
  onUpdateExercise
}) => {
  const content = exercise?.content || {};
  const drawingPrompt = typeof content.drawingPrompt === 'string' ? content.drawingPrompt : '';
  const boxHeight = content.boxHeight || 'normal';

  const heightClass = 
    boxHeight === 'compact' ? 'h-32' :
    boxHeight === 'large' ? 'h-56' : 'h-44';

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
    <div className="space-y-2">
      {(drawingPrompt || isEditMode) && (
        <div
          contentEditable={isEditMode}
          suppressContentEditableWarning
          onBlur={(e) => handleUpdateContent({ drawingPrompt: e.currentTarget.innerText.replace(/^✏️\s*/, '') })}
          className={`italic font-medium ${fontSizeClass} ${
            isEditMode ? 'hover:outline hover:outline-1 hover:outline-blue-400 rounded px-1 cursor-text' : ''
          }`}
        >
          ✏️ {renderFormattedContent(drawingPrompt || (isEditMode ? 'Clica para escrever a instrução de desenho...' : ''), false, isEditMode)}
        </div>
      )}

      {/* Moldura de Desenho */}
      <div
        className={`w-full ${heightClass} border-2 border-dashed border-slate-400 rounded-xl neuro-surface-box print:bg-white print:border-slate-400 flex flex-col items-center justify-center relative p-3`}
      >
        <span className="text-xs text-slate-500 font-medium no-print">
          [ Espaço reservado para o desenho e pintura do aluno ]
        </span>
        {/* Cantos decorativos sutis */}
        <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-slate-400" />
        <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-slate-400" />
        <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-slate-400" />
        <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-slate-400" />
      </div>
    </div>
  );
};
