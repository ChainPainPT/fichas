import React from 'react';
import { Exercise } from '../../types/worksheet';
import { Plus, Minus } from 'lucide-react';

interface Props {
  exercise: Exercise;
  fontSizeClass: string;
  isEditMode?: boolean;
  showSolutions?: boolean;
  onUpdateExercise?: (id: string, updates: Partial<Exercise>) => void;
}

/**
 * Renderiza atividades de Tabelas Estruturadas, Legendas de Códigos ([1..4], [A..E])
 * e Caixas de Respostas (ex: Questão 3 e Grupo I da Ficha de Estudo do Meio).
 * Mantém a legenda e a tabela unidas na mesma folha A4 (break-inside: avoid).
 */
export const TableActivityView: React.FC<Props> = ({
  exercise,
  fontSizeClass,
  isEditMode = false,
  showSolutions = false,
  onUpdateExercise
}) => {
  const content = exercise?.content || {};
  const legendBox = content.legendBox;
  const table = content.structuredTable || {
    headers: ['Órgão / Elemento', 'Função', 'Sistema'],
    rows: [
      ['Pulmões', '', ''],
      ['Boca', '', ''],
      ['Esófago', '', ''],
      ['Estômago', '', ''],
      ['Coração', '', '']
    ]
  };
  const answerCards = Array.isArray(content.answerCards) ? content.answerCards : [];
  const sideBySide = Boolean(content.sideBySideLegendAndTable && legendBox);

  const handleUpdateContent = (updates: any) => {
    if (!onUpdateExercise) return;
    onUpdateExercise(exercise.id, {
      content: {
        ...content,
        ...updates
      }
    });
  };

  const handleHeaderBlur = (idx: number, newText: string) => {
    const newHeaders = [...(table.headers || [])];
    newHeaders[idx] = newText.trim() || newHeaders[idx];
    handleUpdateContent({
      structuredTable: {
        ...table,
        headers: newHeaders
      }
    });
  };

  const handleCellBlur = (rIdx: number, cIdx: number, newText: string) => {
    const newRows = (table.rows || []).map((row, r) => {
      const rowArr = Array.isArray(row) ? [...row] : [String(row)];
      if (r === rIdx) {
        rowArr[cIdx] = newText.trim();
      }
      return rowArr;
    });
    handleUpdateContent({
      structuredTable: {
        ...table,
        rows: newRows
      }
    });
  };

  const handleAddRow = () => {
    const emptyRow = (table.headers || []).map((_, i) => (i === 0 ? 'Novo Item' : ''));
    const newRows = [...(table.rows || []), emptyRow];
    handleUpdateContent({
      structuredTable: {
        ...table,
        rows: newRows
      }
    });
  };

  const handleRemoveRow = () => {
    if ((table.rows || []).length <= 1) return;
    const newRows = (table.rows || []).slice(0, -1);
    handleUpdateContent({
      structuredTable: {
        ...table,
        rows: newRows
      }
    });
  };

  const renderLegendBox = () => {
    if (!legendBox) return null;
    const hasItems = Array.isArray(legendBox.items) && legendBox.items.length > 0;
    const hasBadges = Array.isArray(legendBox.badges) && legendBox.badges.length > 0;
    if (!hasItems && !hasBadges) return null;

    return (
      <div className="rounded-xl border-[1.5px] neuro-surface-box p-3.5 space-y-2.5 print:bg-white print:border-slate-800">
        {legendBox.title && (
          <div
            contentEditable={isEditMode}
            suppressContentEditableWarning
            onBlur={(e) => {
              handleUpdateContent({
                legendBox: { ...legendBox, title: e.currentTarget.innerText }
              });
            }}
            className={`text-xs font-extrabold uppercase tracking-wider neuro-accent-text border-b pb-1.5 print:text-black print:border-slate-400 ${
              isEditMode ? 'hover:outline hover:outline-1 hover:outline-blue-400 rounded cursor-text' : ''
            }`}
          >
            📌 {legendBox.title}
          </div>
        )}

        {hasItems && (
          <ul className="space-y-1.5 text-[13.5px] leading-snug">
            {legendBox.items!.map((item, idx) => (
              <li
                key={idx}
                contentEditable={isEditMode}
                suppressContentEditableWarning
                onBlur={(e) => {
                  const newItems = [...legendBox.items!];
                  newItems[idx] = e.currentTarget.innerText;
                  handleUpdateContent({
                    legendBox: { ...legendBox, items: newItems }
                  });
                }}
                className={`font-medium text-slate-800 print:text-black ${
                  isEditMode ? 'hover:outline hover:outline-1 hover:outline-blue-400 rounded px-1 cursor-text' : ''
                }`}
              >
                {String(item)}
              </li>
            ))}
          </ul>
        )}

        {hasBadges && (
          <div className={hasItems ? 'pt-2 border-t border-slate-300/70 space-y-2' : 'space-y-2'}>
            {legendBox.badgeTitle && (
              <div className="text-xs font-extrabold uppercase tracking-wider neuro-accent-text print:text-black">
                🏷️ {legendBox.badgeTitle}
              </div>
            )}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {legendBox.badges!.map((badge, bIdx) => (
                <span
                  key={bIdx}
                  contentEditable={isEditMode}
                  suppressContentEditableWarning
                  onBlur={(e) => {
                    const newBadges = [...legendBox.badges!];
                    newBadges[bIdx] = e.currentTarget.innerText;
                    handleUpdateContent({
                      legendBox: { ...legendBox, badges: newBadges }
                    });
                  }}
                  className={`px-3 py-1 rounded-lg border-[1.5px] font-bold text-xs neuro-soft-chip print:bg-white print:border-slate-800 print:text-black ${
                    isEditMode ? 'hover:outline hover:outline-1 hover:outline-blue-400 cursor-text' : ''
                  }`}
                >
                  {String(badge)}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderTable = () => (
    <div className="table-activity-container overflow-hidden shadow-2xs">
      <table className="pill-table table-fixed border-collapse text-left" style={{ tableLayout: 'fixed', width: '100%' }}>
        {/* CRÍTICO: Definição Estrita de Largura de Colunas via colgroup (Indestrutível na Impressão) */}
        <colgroup>
          {(table.headers || []).length === 3 ? (
            <>
              <col style={{ width: '38%' }} />
              <col style={{ width: '31%' }} />
              <col style={{ width: '31%' }} />
            </>
          ) : (
            (table.headers || []).map((_, i) => (
              <col key={i} style={{ width: `${100 / Math.max(table.headers.length, 1)}%` }} />
            ))
          )}
        </colgroup>

        <thead>
          <tr>
            {(table.headers || []).map((hdr, hIdx) => (
              <th
                key={hIdx}
                contentEditable={isEditMode}
                suppressContentEditableWarning
                onBlur={(e) => handleHeaderBlur(hIdx, e.currentTarget.innerText)}
                className={`py-2 px-2.5 font-extrabold text-[12.5px] sm:text-[13px] ${
                  hIdx > 0 ? 'text-center' : ''
                } ${isEditMode ? 'hover:opacity-90 cursor-text' : ''}`}
              >
                {String(hdr)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {(table.rows || []).map((row, rIdx) => (
            <tr key={rIdx}>
              {(Array.isArray(row) ? row : [String(row)]).map((cell, cIdx) => {
                const cellText = String(cell ?? '').trim();
                const isBlankCell = !cellText;

                // Solução do professor quando showSolutions está ativo
                let solutionText = '';
                if (content.tableSolutions && content.tableSolutions[rIdx] && content.tableSolutions[rIdx][cIdx]) {
                  solutionText = content.tableSolutions[rIdx][cIdx];
                }

                return (
                  <td
                    key={cIdx}
                    contentEditable={isEditMode}
                    suppressContentEditableWarning
                    onBlur={(e) => handleCellBlur(rIdx, cIdx, e.currentTarget.innerText)}
                    className={`py-2 px-2.5 align-middle ${fontSizeClass} ${
                      cIdx === 0 ? 'font-bold text-slate-900' : 'text-slate-800'
                    } ${cIdx > 0 ? 'text-center' : ''} ${isEditMode ? 'hover:bg-amber-50/70 cursor-text' : ''}`}
                  >
                    {isBlankCell && !isEditMode ? (
                      showSolutions && solutionText ? (
                        <div className="flex items-center justify-center py-0.5">
                          <span className="inline-block px-2.5 py-0.5 rounded font-black text-sm text-emerald-800 bg-emerald-100 border border-emerald-400 print:text-black print:bg-white print:border-black">
                            {solutionText}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center py-0.5">
                          <span className="answer-pill" />
                        </div>
                      )
                    ) : (
                      cellText
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Botões de Controlo de Linhas no Modo Edição */}
      {isEditMode && (
        <div className="no-print p-1.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2 text-[11px]">
          <button
            type="button"
            onClick={handleAddRow}
            className="px-2 py-0.5 bg-blue-50 text-[#1E3A8A] hover:bg-blue-100 font-bold rounded flex items-center gap-1 cursor-pointer border border-blue-200"
          >
            <Plus className="w-3 h-3" />
            <span>Adicionar Linha</span>
          </button>
          <button
            type="button"
            onClick={handleRemoveRow}
            className="px-2 py-0.5 bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold rounded flex items-center gap-1 cursor-pointer border border-rose-200"
          >
            <Minus className="w-3 h-3" />
            <span>Remover Linha</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-3.5">
      {/* Contexto / Narrativa da Questão se existir */}
      {content.contextText && (
        <p
          contentEditable={isEditMode}
          suppressContentEditableWarning
          onBlur={(e) => handleUpdateContent({ contextText: e.currentTarget.innerText })}
          className={`zorzi-typography text-slate-800 print:text-black ${fontSizeClass} ${
            isEditMode ? 'hover:outline hover:outline-1 hover:outline-blue-400 rounded px-1 -mx-1 cursor-text' : ''
          }`}
        >
          {String(content.contextText)}
        </p>
      )}

      {/* Layout Lado-a-Lado (Preservado rigorosamente no ecrã E NA IMPRESSÃO print:grid-cols-12) */}
      {sideBySide ? (
        <div className="grid grid-cols-1 sm:grid-cols-12 print:grid-cols-12 gap-3.5 items-stretch">
          <div className="sm:col-span-6 print:col-span-6 flex flex-col justify-between">{renderLegendBox()}</div>
          <div className="sm:col-span-6 print:col-span-6">{renderTable()}</div>
        </div>
      ) : (
        <div className="space-y-3">
          {renderLegendBox()}
          {renderTable()}
        </div>
      )}

      {/* Caixa de Respostas Estruturada (ex: Grupo I - 5 Cartões com Função [ ] e Sistema [ ]) */}
      {answerCards.length > 0 && (
        <div className="rounded-xl border-[1.5px] neuro-surface-box p-3.5 space-y-2.5 print:bg-white print:border-slate-900">
          <div className="text-xs font-extrabold text-center uppercase tracking-wider neuro-accent-text print:text-black">
            📦 Caixa de Respostas (Indica o N.º da Função e a Letra do Sistema):
          </div>
          <div
            className="grid gap-2.5"
            style={{
              gridTemplateColumns: `repeat(${Math.min(answerCards.length, 5)}, minmax(0, 1fr))`
            }}
          >
            {answerCards.map((card, cIdx) => (
              <div
                key={cIdx}
                className="p-2.5 rounded-lg border border-slate-300 bg-white/95 print:bg-white print:border-slate-800 flex flex-col items-center space-y-2"
              >
                <div className="font-extrabold text-xs text-slate-900 text-center">
                  {String(card.title)}
                </div>
                {(card.fields || ['Função:', 'Sistema:']).map((fieldLabel, fIdx) => (
                  <div
                    key={fIdx}
                    className="w-full flex items-center justify-between gap-1.5 text-xs font-semibold text-slate-700"
                  >
                    <span>{String(fieldLabel)}</span>
                    <span className="w-8 h-6 rounded border-[1.5px] border-slate-600 bg-white inline-block flex-shrink-0 print:border-black" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
