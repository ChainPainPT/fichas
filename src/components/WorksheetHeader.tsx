import React from 'react';
import { WorksheetConfig } from '../types/worksheet';
import { getCurrentPortugueseSchoolPeriod } from '../utils/a4-space-balancer';

interface Props {
  config: WorksheetConfig;
  onUpdateConfig?: (updates: Partial<WorksheetConfig>) => void;
  isEditMode?: boolean;
}

/**
 * Norma Secção 4: O Cabeçalho Oficial Standard (DGE / IAVE / EB da Lejana)
 * Compacto (32mm a 35mm), funcional, largura total A4, com Menção Qualitativa + Rúbrica DUA
 */
export const WorksheetHeader: React.FC<Props> = ({ config, onUpdateConfig, isEditMode = false }) => {
  const {
    schoolName,
    subject,
    grade,
    term,
    title,
    subtitle,
    studentFields,
    evaluationMode = 'qualitative',
    showDuaRubric = true,
    showTeacherSignature = true,
    showGuardianSignature = true
  } = config || ({} as WorksheetConfig);

  const fields = studentFields || {
    showName: true,
    showDate: true,
    showGradeTurma: true,
    showNumber: true
  };

  const cleanTermText = (val?: string) => {
    const now = new Date();
    const fallbackYear =
      now.getMonth() >= 8
        ? `${now.getFullYear()}/${now.getFullYear() + 1}`
        : `${now.getFullYear() - 1}/${now.getFullYear()}`;
    const base =
      (val || `Ano Letivo ${fallbackYear}`)
        .replace(/^(?:\s*1\.º\s*Ciclo\s*do\s*Ensino\s*Básico\s*[•·\-–—|]\s*)+/i, '')
        .trim() || `Ano Letivo ${fallbackYear}`;
    if (/(?:per[ií]odo|semestre)/i.test(base)) return base;
    return `${base} · ${getCurrentPortugueseSchoolPeriod(now)}`;
  };

  const isGrade1 = /^1(?:\.?º|\s|$)/i.test((grade || '').trim());
  const isQuestaoAula = /quest[ãa]o\s+de\s+aula/i.test(`${title || ''} ${subtitle || ''}`);
  const nomeLabel = isGrade1 ? 'NOME:' : 'Nome:';
  const numeroLabel = isGrade1 ? 'N.º:' : 'N.º:';
  const turmaLabel = isGrade1 ? 'TURMA:' : 'Turma:';
  const dataLabel = isGrade1 ? 'DATA:' : 'Data:';

  return (
    <div className="worksheet-header mb-2.5 space-y-1.5">
      {/* Cabeçalho Escolar Clean / DGE / IAVE */}
      <header className="clean-header bg-white overflow-hidden shadow-2xs">
        {/* Topo: Escola, Ano Letivo, Disciplina e Ano */}
        <div
          className="flex flex-wrap items-center justify-between gap-1.5 px-3 py-1.5 border-b"
          style={{ backgroundColor: 'var(--accent-soft, #f0fdfa)', borderColor: 'var(--accent-border, #5eead4)' }}
        >
          <div>
            <div
              contentEditable={isEditMode}
              suppressContentEditableWarning
              onBlur={(e) => onUpdateConfig && onUpdateConfig({ schoolName: e.currentTarget.innerText })}
              className={`font-extrabold text-xs sm:text-[13px] uppercase tracking-wider ${
                isEditMode ? 'hover:outline hover:outline-1 hover:outline-blue-400 rounded px-1 cursor-text' : ''
              }`}
            >
              {schoolName || 'ESCOLA BÁSICA DA LEJANA — FARO'}
            </div>
            <div
              contentEditable={isEditMode}
              suppressContentEditableWarning
              onBlur={(e) => onUpdateConfig && onUpdateConfig({ term: cleanTermText(e.currentTarget.innerText) })}
              className={`text-[10.5px] font-medium text-slate-600 ${
                isEditMode ? 'hover:outline hover:outline-1 hover:outline-blue-400 rounded px-1 cursor-text' : ''
              }`}
            >
              1.º Ciclo do Ensino Básico • {cleanTermText(term)}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span
              className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full border bg-white"
              style={{ borderColor: 'var(--accent-border, #5eead4)', color: 'var(--accent, #0d9488)' }}
            >
              {subject || 'Português'}
            </span>
            <span
              className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full text-white"
              style={{ backgroundColor: 'var(--accent, #0d9488)' }}
            >
              {grade || '2º Ano'}
            </span>
          </div>
        </div>

        {/* Corpo Dividido: Identificação do Aluno (Esquerda) | Menção Qualitativa & Rúbrica DUA (Direita) */}
        <div className={evaluationMode !== 'none' ? 'grid grid-cols-1 sm:grid-cols-12 divide-y sm:divide-y-0 sm:divide-x-[1.5px] divide-slate-600' : 'p-2'}>
          {/* Coluna Esquerda: Identificação do Aluno */}
          <div className={`${evaluationMode !== 'none' ? 'sm:col-span-8 p-2' : 'w-full'} space-y-1.5 text-xs font-semibold`}>
            {evaluationMode === 'none' && !showTeacherSignature && !showGuardianSignature ? (
              /* Layout Compacto de 1 Linha para Fichas de Trabalho / Sala / TPC */
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2 py-0.5">
                {fields.showName && (
                  <div className="flex-1 flex items-baseline gap-1.5 min-w-[220px]">
                    <span className="font-bold">{nomeLabel}</span>
                    <div className={`flex-1 border-b-[1.5px] border-slate-600 ${isGrade1 ? 'h-5' : 'h-4'} print-ink-line`} />
                  </div>
                )}

                {fields.showNumber && (
                  <div className="flex items-baseline gap-1">
                    <span className="font-bold">{numeroLabel}</span>
                    <span className={`inline-block w-8 border-[1.5px] border-slate-600 rounded-xs ${isGrade1 ? 'h-5' : 'h-4'} bg-white`} />
                  </div>
                )}

                {fields.showGradeTurma && (
                  <div className="flex items-baseline gap-1">
                    <span className="font-bold">{turmaLabel}</span>
                    <span className={`inline-block w-12 border-[1.5px] border-slate-600 rounded-xs ${isGrade1 ? 'h-5' : 'h-4'} bg-white`} />
                  </div>
                )}

                {fields.showDate && (
                  <div className="flex items-baseline gap-1 min-w-[130px]">
                    <span className="font-bold">{dataLabel}</span>
                    <div className={`border-b-[1.5px] border-slate-600 ${isGrade1 ? 'h-5' : 'h-4'} px-2 text-center font-normal text-slate-600 text-[11px]`}>
                      ____ / ____ / 202___
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Layout Expandido quando houver assinaturas ou avaliação */
              <>
                {fields.showName && (
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-bold">{nomeLabel}</span>
                    <div className={`flex-1 border-b-[1.5px] border-slate-600 ${isGrade1 ? 'h-5' : 'h-4'} print-ink-line`} />
                  </div>
                )}

                <div className="flex flex-wrap items-baseline justify-between gap-2 pt-0.5">
                  {fields.showNumber && (
                    <div className="flex items-baseline gap-1">
                      <span className="font-bold">{numeroLabel}</span>
                      <span className={`inline-block w-8 border-[1.5px] border-slate-600 rounded-xs ${isGrade1 ? 'h-5' : 'h-4'} bg-white`} />
                    </div>
                  )}

                  {fields.showGradeTurma && (
                    <div className="flex items-baseline gap-1">
                      <span className="font-bold">{turmaLabel}</span>
                      <span className={`inline-block w-12 border-[1.5px] border-slate-600 rounded-xs ${isGrade1 ? 'h-5' : 'h-4'} bg-white`} />
                    </div>
                  )}

                  {fields.showDate && (
                    <div className="flex items-baseline gap-1 flex-1 min-w-[120px]">
                      <span className="font-bold">{dataLabel}</span>
                      <div className={`flex-1 border-b-[1.5px] border-slate-600 ${isGrade1 ? 'h-5' : 'h-4'} text-center font-normal text-slate-600 text-[11px]`}>
                        ____ / ____ / 202___
                      </div>
                    </div>
                  )}
                </div>

                {(showTeacherSignature || showGuardianSignature) && (
                  <div className="grid grid-cols-2 gap-2 pt-0.5 text-[11px]">
                    {showTeacherSignature && (
                      <div className="flex items-baseline gap-1">
                        <span className="font-bold whitespace-nowrap">Prof.:</span>
                        <div className="flex-1 border-b-[1.5px] border-slate-600 h-3.5 print-ink-line" />
                      </div>
                    )}
                    {showGuardianSignature && (
                      <div className="flex items-baseline gap-1">
                        <span className="font-bold whitespace-nowrap">E.E.:</span>
                        <div className="flex-1 border-b-[1.5px] border-slate-600 h-3.5 print-ink-line" />
                      </div>
                    )}
                  </div>
                )}

                {evaluationMode !== 'none' && !isQuestaoAula && (
                  <div className="flex items-baseline gap-1.5 pt-0.5 text-[11px]">
                    <span className="font-bold whitespace-nowrap">Observações:</span>
                    <div className="flex-1 border-b-[1.5px] border-slate-600 h-3.5 print-ink-line" />
                  </div>
                )}
              </>
            )}
          </div>

          {/* Coluna Direita (4 cols): Menção Qualitativa & Rúbrica DUA */}
          {evaluationMode !== 'none' && (
            <div className="sm:col-span-4 p-2 neuro-surface-box flex flex-col justify-between">
              <div>
                <div className="text-[9.5px] font-extrabold uppercase tracking-wider mb-1 border-b border-slate-300 pb-0.5">
                  Menção Qualitativa
                </div>

                {evaluationMode === 'faces' && (
                  <div className="grid grid-cols-3 gap-1 text-[10.5px] font-semibold py-0.5">
                    <span className="flex items-center gap-1">
                      <span className="w-3 h-3 border-[1.5px] border-slate-700 inline-block bg-white" /> 😊 M.B.
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-3 h-3 border-[1.5px] border-slate-700 inline-block bg-white" /> 🙂 Bom
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-3 h-3 border-[1.5px] border-slate-700 inline-block bg-white" /> 😐 Suf.
                    </span>
                  </div>
                )}

                {evaluationMode === 'qualitative' && (
                  <div className="grid grid-cols-2 gap-x-1.5 gap-y-1 text-[10.5px] font-semibold">
                    <span className="flex items-center gap-1">
                      <span className="w-3 h-3 border-[1.5px] border-slate-700 rounded-xs inline-block bg-white" /> Insuf.
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-3 h-3 border-[1.5px] border-slate-700 rounded-xs inline-block bg-white" /> Suf.
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-3 h-3 border-[1.5px] border-slate-700 rounded-xs inline-block bg-white" /> Bom
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-3 h-3 border-[1.5px] border-slate-700 rounded-xs inline-block bg-white" /> Muito Bom
                    </span>
                  </div>
                )}

                {(evaluationMode === 'percentage' || evaluationMode === 'points') && (
                  <div className="flex items-center justify-between text-[11px] font-bold py-0.5">
                    <span>Classificação:</span>
                    <span className="inline-block w-12 border-b-[1.5px] border-slate-700 text-center">___</span>
                    <span>{evaluationMode === 'percentage' ? '%' : 'pts'}</span>
                  </div>
                )}
              </div>

              {/* Rúbrica DUA (Decreto-Lei n.º 54/2018) */}
              {showDuaRubric && (
                <div className="mt-1 pt-1 border-t border-slate-300 flex items-center justify-between text-[9.5px] font-bold">
                  <span>Rúbrica DUA:</span>
                  <div className="flex items-center gap-1.5">
                    <span className="flex items-center gap-0.5">
                      N1 <span className="w-2.5 h-2.5 border-[1.5px] border-slate-700 inline-block bg-white" />
                    </span>
                    <span className="flex items-center gap-0.5">
                      N2 <span className="w-2.5 h-2.5 border-[1.5px] border-slate-700 inline-block bg-white" />
                    </span>
                    <span className="flex items-center gap-0.5">
                      N3 <span className="w-2.5 h-2.5 border-[1.5px] border-slate-700 inline-block bg-white" />
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Título Principal do Recurso */}
      <div className="pt-0.5 pb-0">
        <h1
          contentEditable={isEditMode}
          suppressContentEditableWarning
          onBlur={(e) => onUpdateConfig && onUpdateConfig({ title: e.currentTarget.innerText })}
          className={`text-lg sm:text-xl font-extrabold neuro-accent-text print:text-black leading-tight tracking-tight ${
            isEditMode ? 'hover:outline hover:outline-1 hover:outline-blue-400 rounded px-1 -mx-1 cursor-text' : ''
          }`}
        >
          {title || 'Ficha de Trabalho e Consolidação'}
        </h1>
        {subtitle && (
          <p
            contentEditable={isEditMode}
            suppressContentEditableWarning
            onBlur={(e) => onUpdateConfig && onUpdateConfig({ subtitle: e.currentTarget.innerText })}
            className={`text-[11.5px] sm:text-xs text-slate-600 font-medium ${
              isEditMode ? 'hover:outline hover:outline-1 hover:outline-blue-400 rounded px-1 -mx-1 cursor-text' : ''
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
};
