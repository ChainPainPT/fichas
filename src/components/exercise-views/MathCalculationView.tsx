import React from 'react';
import { Exercise } from '../../types/worksheet';

interface Props {
  exercise: Exercise;
  fontSizeClass: string;
  grade?: string;
}

/**
 * Norma Secção 2.A.3 & 5.C:
 * - Tabular Figures (font-variant-numeric: tabular-nums) para alinhar C-D-U
 * - Grelha quadriculada de 5x5mm (3º/4º ano) ou 7x7mm (1º/2º ano) com contorno cinzento escuro (#475569)
 */
export const MathCalculationView: React.FC<Props> = ({ exercise, fontSizeClass, grade }) => {
  const content = exercise?.content || {};
  const calculations = Array.isArray(content.calculations) ? content.calculations : [];
  const cols = exercise?.layoutCols || 3;
  const isEarlyYears = grade === '1º Ano' || grade === '2º Ano';

  const gridColsClass = 
    cols === 1 ? 'grid-cols-1' :
    cols === 2 ? 'grid-cols-2' : 'grid-cols-3';

  return (
    <div className={`grid ${gridColsClass} gap-3 sm:gap-4 tabular-math`}>
      {calculations.map((calc, idx) => {
        const isVertical = calc?.vertical !== false;
        const showGrid = calc?.showGrid !== false;
        const op = String(calc?.operator || '+').trim();
        const isDiv = op === '÷' || op === ':' || op === '/';
        const isMult = op === '×' || op.toLowerCase() === 'x';
        const opDisplay = op === '*' || op.toLowerCase() === 'x' ? '×' : op === ':' || op === '/' ? '÷' : op;

        return (
          <div key={idx} className="algo-grid-card" data-no-break="true">
            <div className="w-full flex items-center justify-between text-xs font-bold" style={{ color: 'var(--ink, #1e293b)' }}>
              <span className="px-2 py-0.5 rounded-full border text-[11px]" style={{ borderColor: 'var(--accent-border, #5eead4)', backgroundColor: 'var(--accent-soft, #f0fdfa)', color: 'var(--accent, #0d9488)' }}>
                {String.fromCharCode(97 + idx)}) {calc.term1 && calc.term2 ? `${calc.term1} ${opDisplay} ${calc.term2}` : calc.operation || ''}
              </span>
              {!isDiv && <span className="text-[10px] font-mono text-slate-500">{isEarlyYears ? 'C · D · U' : 'UM · C · D · U'}</span>}
            </div>

            {isVertical && showGrid ? (
              isDiv ? (
                /* Divisão em Chave Portuguesa sobre Malha 19px */
                <div className="algo-grid">
                  <svg viewBox="0 0 152 114" width="152" height="114" role="img" aria-label={`Divisão ${calc.term1 || ''} ÷ ${calc.term2 || ''}`}>
                    <rect x="0" y="0" width="152" height="114" fill="#ffffff" />
                    {Array.from({ length: 9 }).map((_, c) => (
                      <line key={`dc-${c}`} x1={c * 19} y1="0" x2={c * 19} y2="114" stroke="#cbd5e1" strokeWidth="1" />
                    ))}
                    {Array.from({ length: 7 }).map((_, r) => (
                      <line key={`dr-${r}`} x1="0" y1={r * 19} x2="152" y2={r * 19} stroke="#cbd5e1" strokeWidth="1" />
                    ))}
                    <line x1="76" y1="19" x2="76" y2="38" stroke="#1e293b" strokeWidth="2" />
                    <line x1="76" y1="38" x2="133" y2="38" stroke="#1e293b" strokeWidth="2" />
                    <text x="57" y="33" textAnchor="end" fontSize="12" fontWeight="800" fill="#1e293b">{calc.term1 || '84'}</text>
                    <text x="95" y="33" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e293b">{calc.term2 || '4'}</text>
                  </svg>
                </div>
              ) : (
                /* Quadrícula Posicional Clean (Adição/Subtração com Vai-Um ou Multiplicação em escada) */
                <div className="algo-grid">
                  <svg viewBox={isMult ? '0 0 133 114' : '0 0 114 95'} width={isMult ? 133 : 114} height={isMult ? 114 : 95} role="img" aria-label={`Algoritmo na quadrícula`}>
                    <rect x="0" y="0" width={isMult ? 133 : 114} height={isMult ? 114 : 95} fill="#ffffff" />
                    {!isMult && <rect x="0" y="0" width="114" height="19" fill="#f8fafc" />}
                    {Array.from({ length: isMult ? 8 : 7 }).map((_, c) => (
                      <line key={`mc-${c}`} x1={c * 19} y1="0" x2={c * 19} y2={isMult ? 114 : 95} stroke="#cbd5e1" strokeWidth="1" />
                    ))}
                    {Array.from({ length: isMult ? 7 : 6 }).map((_, r) => (
                      <line key={`mr-${r}`} x1="0" y1={r * 19} x2={isMult ? 133 : 114} y2={r * 19} stroke="#cbd5e1" strokeWidth="1" />
                    ))}
                    <text x="10" y="52" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1e293b">{opDisplay}</text>
                    <line x1="0" y1="57" x2={isMult ? 133 : 114} y2="57" stroke="#1e293b" strokeWidth="2" />
                    {isMult && <line x1="0" y1="95" x2="133" y2="95" stroke="#1e293b" strokeWidth="2" />}
                  </svg>
                </div>
              )
            ) : isVertical ? (
              <div className="w-28 bg-white px-2.5 py-1.5 rounded border border-slate-300 tabular-math text-right text-lg font-bold text-slate-900">
                <div className="tracking-[0.22em]">{calc.term1 || '45'}</div>
                <div className="flex items-center justify-between border-b-2 border-slate-900 pb-0.5 tracking-[0.22em]">
                  <span className="text-base font-extrabold pl-0.5">{opDisplay}</span>
                  <span>{calc.term2 || '23'}</span>
                </div>
                <div className="h-8 pt-1 text-transparent select-none">___</div>
              </div>
            ) : (
              <div className={`w-full flex items-center justify-center gap-2 py-2 bg-white rounded tabular-math font-bold text-slate-900 ${fontSizeClass}`}>
                <span>{calc.operation || `${calc.term1 || '20'} ${opDisplay} ${calc.term2 || '15'} =`}</span>
              </div>
            )}

            <div className="flex items-center gap-1.5 text-xs font-bold">
              <span>R:</span>
              <span className="answer-pill" />
            </div>
          </div>
        );
      })}
    </div>
  );
};
