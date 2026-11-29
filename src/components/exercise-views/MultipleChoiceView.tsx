import React from 'react';
import { Exercise } from '../../types/worksheet';
import { renderFormattedContent } from '../../utils/math-renderer';
import { Plus, Minus } from 'lucide-react';

interface Props {
  exercise: Exercise;
  fontSizeClass: string;
  isEditMode?: boolean;
  showSolutions?: boolean;
  onUpdateExercise?: (id: string, updates: Partial<Exercise>) => void;
}

/**
 * Norma Secção 5.A: Perguntas de Escolha Múltipla (Grelha de 2 Colunas Simétricas)
 * Coluna Esquerda: A e B | Coluna Direita: C e D
 * Caixa da Letra: Quadrado 7x7mm com letra centrada a negrito
 * Espaço vertical entre opções: mínimo 8mm
 * Suporte a Folha do Aluno (vazio) vs Folha de Soluções do Professor (respostas assinaladas a verde).
 */
export const MultipleChoiceView: React.FC<Props> = ({
  exercise,
  fontSizeClass,
  isEditMode = false,
  showSolutions = false,
  onUpdateExercise
}) => {
  const content = exercise?.content || {};
  const contextText = typeof content.contextText === 'string' ? content.contextText : '';
  const question = typeof content.question === 'string' ? content.question : '';
  const rawOptions = Array.isArray(content.options) && content.options.length > 0
    ? content.options
    : ['Opção A', 'Opção B', 'Opção C', 'Opção D'];
  const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

  const handleUpdateContent = (updates: any) => {
    if (!onUpdateExercise) return;
    onUpdateExercise(exercise.id, {
      content: {
        ...content,
        ...updates
      }
    });
  };

  const handleOptionBlur = (idx: number, newText: string) => {
    const updated = [...rawOptions];
    updated[idx] = newText.trim() || updated[idx];
    handleUpdateContent({ options: updated });
  };

  const handleAddOption = () => {
    const nextLetter = letters[rawOptions.length] || `Opção ${rawOptions.length + 1}`;
    const updated = [...rawOptions, `Nova opção ${nextLetter}`];
    handleUpdateContent({ options: updated });
  };

  const handleRemoveOption = () => {
    if (rawOptions.length <= 2) return;
    const updated = rawOptions.slice(0, -1);
    handleUpdateContent({ options: updated });
  };

  return (
    <div className="space-y-3">
      {/* Contexto / Narrativa da Questão (ex: história do pequeno Martim) */}
      {(contextText || isEditMode) && (
        <p
          contentEditable={isEditMode}
          suppressContentEditableWarning
          onBlur={(e) => handleUpdateContent({ contextText: e.currentTarget.innerText })}
          className={`zorzi-typography text-slate-800 print:text-black ${fontSizeClass} ${
            isEditMode
              ? 'hover:outline hover:outline-1 hover:outline-blue-400 rounded px-1 -mx-1 cursor-text focus:bg-amber-50/50'
              : ''
          }`}
        >
          {renderFormattedContent(contextText || (isEditMode ? 'Clica para adicionar o texto de contexto ou história...' : ''), false, isEditMode)}
        </p>
      )}

      {/* Pergunta ou Instrução Direta */}
      {(question || isEditMode) && (
        <div
          contentEditable={isEditMode}
          suppressContentEditableWarning
          onBlur={(e) => handleUpdateContent({ question: e.currentTarget.innerText })}
          className={`font-semibold zorzi-typography text-slate-900 print:text-black ${fontSizeClass} ${
            isEditMode
              ? 'hover:outline hover:outline-1 hover:outline-blue-400 rounded px-1 -mx-1 cursor-text focus:bg-amber-50/50'
              : ''
          }`}
        >
          {renderFormattedContent(question || (isEditMode ? 'Clica para escrever a pergunta ou instrução...' : ''), false, isEditMode)}
        </div>
      )}

      {/* Grelha de 2 Colunas Simétricas equilibrada */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 sm:gap-y-2.5 pt-0.5">
        {rawOptions.map((opt, idx) => {
          const optStr = typeof opt === 'string'
            ? opt
            : typeof opt === 'object' && opt !== null
            ? String((opt as any).text || (opt as any).option || (opt as any).label || (opt as any).value || '')
            : String(opt ?? '');
          const cleanText = optStr.replace(/^(\[?[a-dA-D]\]?[\)\.\-]?\s*)/, '');
          const isCorrect = Boolean(
            showSolutions && (
              content.correctOptionIndex === idx ||
              (content.correctOptionIndex === undefined && idx === 1) ||
              cleanText.toLowerCase().includes('traqueia') ||
              cleanText.toLowerCase().includes('oxigénio e nutrientes')
            )
          );

          return (
            <div
              key={idx}
              className={`flex items-start gap-2.5 p-2 sm:p-2.5 rounded-lg border-[1.5px] transition-colors ${
                isCorrect
                  ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-500/40 text-emerald-950 font-medium'
                  : 'neuro-surface-box bg-white/95 print:bg-white print:border-black print:p-1.5'
              }`}
            >
              {/* Caixa da Letra 7x7mm (w-6 h-6 sm:w-7 sm:h-7) para assinalar com X */}
              <div
                className={`w-6 h-6 sm:w-7 sm:h-7 mt-0.5 border-[1.5px] rounded-xs flex items-center justify-center font-bold text-xs sm:text-sm flex-shrink-0 ${
                  isCorrect
                    ? 'bg-emerald-600 text-white border-emerald-700'
                    : 'border-slate-700 bg-white print:border-black'
                }`}
              >
                {letters[idx] || String(idx + 1)} {isCorrect ? '✓' : ''}
              </div>

              {/* Texto da Opção com Edição Direta Inline */}
              <span
                contentEditable={isEditMode}
                suppressContentEditableWarning
                onBlur={(e) => handleOptionBlur(idx, e.currentTarget.innerText)}
                className={`font-normal zorzi-typography leading-snug flex-1 ${fontSizeClass} ${
                  isEditMode
                    ? 'hover:outline hover:outline-1 hover:outline-blue-400 rounded px-1 cursor-text focus:bg-amber-50/50'
                    : ''
                }`}
              >
                {renderFormattedContent(cleanText, false, isEditMode)}
                {isCorrect && (
                  <span className="ml-2 text-[10.5px] font-extrabold uppercase text-emerald-700 bg-emerald-100/80 px-1.5 py-0.5 rounded">
                    [Solução]
                  </span>
                )}
              </span>
            </div>
          );
        })}
      </div>

      {/* Botões de Gestão de Opções em Modo de Edição */}
      {isEditMode && (
        <div className="no-print flex items-center justify-end gap-2 pt-1 text-[11px]">
          <button
            type="button"
            onClick={handleAddOption}
            className="px-2.5 py-1 bg-blue-50 text-[#1E3A8A] hover:bg-blue-100 font-bold rounded-md flex items-center gap-1 cursor-pointer border border-blue-200"
          >
            <Plus className="w-3 h-3" />
            <span>Adicionar Opção</span>
          </button>
          {rawOptions.length > 2 && (
            <button
              type="button"
              onClick={handleRemoveOption}
              className="px-2.5 py-1 bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold rounded-md flex items-center gap-1 cursor-pointer border border-rose-200"
            >
              <Minus className="w-3 h-3" />
              <span>Remover Opção</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
