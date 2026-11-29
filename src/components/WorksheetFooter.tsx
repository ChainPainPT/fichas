import React from 'react';
import { WorksheetConfig } from '../types/worksheet';

interface Props {
  config: WorksheetConfig;
  cardStyle?: 'classic' | 'tabbed';
}

export const WorksheetFooter: React.FC<Props> = ({ config, cardStyle = 'tabbed' }) => {
  const { showTeacherSignature, showGuardianSignature, selfAssessment } = config;
  const hasAssessment = Boolean(selfAssessment && selfAssessment.title);
  const hasSignatures = Boolean(showTeacherSignature || showGuardianSignature);
  const isTabbed = (cardStyle || config.cardStyle || 'tabbed') === 'tabbed';

  if (!hasAssessment && !hasSignatures) {
    return null;
  }

  return (
    <footer className="worksheet-footer mt-5 space-y-4 print:mt-4">
      {/* Barra de Autoavaliação do Aluno */}
      {hasAssessment && isTabbed ? (
        <div
          data-no-break="true"
          className="exercise-card exercise-card-tabbed exercise-avoid-break p-3.5 print:p-3 print:bg-white print:border-slate-800"
        >
          <div className="exercise-tab-pill text-xs sm:text-[13px]">
            Como correu? Autoavaliação
          </div>
          <p className="text-xs font-semibold text-slate-700 mb-2 print:text-black">
            Assinala com X a opção que corresponde ao que sentes:
          </p>
          <table className="w-full border-collapse text-xs border-[1.5px] border-slate-700 print:border-black">
            <thead>
              <tr className="bg-slate-900 text-white print:bg-slate-900 print:text-white">
                <th className="p-1.5 text-left font-bold">Autoavaliação</th>
                {(selfAssessment!.options || []).map((opt, idx) => (
                  <th key={idx} className="p-1.5 text-center font-bold">
                    {String(opt)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="bg-slate-50/70 print:bg-white">
                <td className="p-2 font-bold text-slate-800 print:text-black">
                  {selfAssessment!.title}
                </td>
                {(selfAssessment!.options || []).map((_opt, idx) => (
                  <td key={idx} className="p-2 text-center">
                    <span className="w-4 h-4 rounded-xs border-[1.5px] border-slate-800 bg-white inline-block align-middle print:border-black" />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      ) : hasAssessment ? (
        <div
          data-no-break="true"
          className="exercise-avoid-break rounded-xl border-[1.5px] neuro-surface-box p-3.5 flex flex-wrap items-center justify-between gap-4 print:bg-white print:border-slate-800"
        >
          <div className="font-extrabold text-xs sm:text-sm text-slate-900 print:text-black">
            🧭 {selfAssessment!.title}
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm font-bold text-slate-800 print:text-black">
            {(selfAssessment!.options || []).map((opt, idx) => (
              <span key={idx} className="inline-flex items-center gap-1.5">
                <span>{String(opt)}</span>
                <span className="w-5 h-5 rounded border-[1.5px] border-slate-700 bg-white inline-block print:border-black" />
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {hasSignatures && (
        <div className="pt-3 border-t border-slate-300 text-xs text-slate-600 print:pt-2">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Assinatura do Professor */}
            {showTeacherSignature && (
              <div className="flex items-baseline gap-2 flex-1 min-w-[180px]">
                <span className="font-semibold text-slate-700 whitespace-nowrap">
                  O(A) Professor(a):
                </span>
                <div className="flex-1 border-b border-dotted border-slate-400 h-4" />
              </div>
            )}

            {/* Mensagem motivacional para 1º Ciclo */}
            <div className="text-center font-medium italic text-slate-500 text-[11px] px-2">
              Bom trabalho! Faz com atenção e capricho. ✨
            </div>

            {/* Assinatura do Encarregado de Educação */}
            {showGuardianSignature && (
              <div className="flex items-baseline gap-2 flex-1 min-w-[200px]">
                <span className="font-semibold text-slate-700 whitespace-nowrap">
                  O(A) Enc. de Educação:
                </span>
                <div className="flex-1 border-b border-dotted border-slate-400 h-4" />
              </div>
            )}
          </div>
        </div>
      )}
    </footer>
  );
};
