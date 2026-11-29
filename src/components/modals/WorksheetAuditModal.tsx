import React, { useState, useEffect } from 'react';
import { WorksheetConfig } from '../../types/worksheet';
import { auditWorksheetWithAI, AuditResult } from '../../services/ai-studio-service';
import {
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Printer,
  X,
  FileText,
  Minimize2,
  RefreshCw,
  Zap,
  Info
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  config: WorksheetConfig;
  onUpdateConfig: (updates: Partial<WorksheetConfig>) => void;
  onTogglePageBreak: (id: string) => void;
}

export const WorksheetAuditModal: React.FC<Props> = ({
  isOpen,
  onClose,
  config,
  onUpdateConfig,
  onTogglePageBreak
}) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AuditResult | null>(null);

  const runAudit = async () => {
    setLoading(true);
    try {
      const data = await auditWorksheetWithAI(config);
      setResult(data);
    } catch (err) {
      console.error('Audit error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      runAudit();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Cabeçalho */}
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-gradient-to-r from-blue-50 to-indigo-50/50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#1E3A8A] text-white rounded-xl shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 leading-tight">
                Auditoria &amp; Crítica Editorial A4
              </h2>
              <p className="text-xs text-slate-600 font-medium">
                Análise em tempo real de orçamento de página, tipografia e norma anti-orfandade
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Conteúdo */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 text-xs sm:text-sm">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
              <RefreshCw className="w-8 h-8 text-[#1E3A8A] animate-spin" />
              <p className="font-bold text-slate-800">
                A IA está a auditar o layout editorial e a acessibilidade DUA...
              </p>
              <p className="text-xs text-slate-500 max-w-xs">
                A calcular altura física em milímetros, regras de quebra e densidade tipográfica.
              </p>
            </div>
          ) : result ? (
            <>
              {/* Card de Veredito */}
              <div
                className={`p-4 rounded-xl border flex items-start gap-3 ${
                  result.pageFitVerdict === 'fits_1_page'
                    ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950'
                    : result.pageFitVerdict === 'fits_2_pages'
                    ? 'bg-blue-50/80 border-blue-300 text-blue-950'
                    : 'bg-amber-50/80 border-amber-300 text-amber-950'
                }`}
              >
                {result.pageFitVerdict === 'fits_1_page' || result.pageFitVerdict === 'fits_2_pages' ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm sm:text-base">
                      {result.verdictTitle}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-white rounded-full border shadow-2xs">
                      {result.estimatedPages === 1 ? '1 Folha' : `${result.estimatedPages} Folhas`}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed opacity-90">
                    {result.summary}
                  </p>
                </div>
              </div>

              {/* Métricas de Ocupação da Folha A4 */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span>Densidade de Ocupação da Folha:</span>
                  <span>{result.spaceOccupiedPercent}% do orçamento A4</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 rounded-full ${
                      result.spaceOccupiedPercent > 95
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(100, result.spaceOccupiedPercent)}%` }}
                  />
                </div>
              </div>

              {/* Riscos de Orfandade (Tabelas ou exercícios que podem ser partidos) */}
              <div className="space-y-2">
                <h3 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#15803D]" />
                  <span>Proteção Anti-Orfandade (Zero Exercícios Cortados):</span>
                </h3>
                {result.orphanRisks.length === 0 ? (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>Nenhum exercício ou tabela corre risco de corte na transição entre páginas.</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {result.orphanRisks.map((risk, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-amber-50/60 border border-amber-200 text-xs text-amber-950 space-y-1"
                      >
                        <div className="font-bold flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                          <span>Questão {risk.exerciseNumber || ''}: {risk.issue}</span>
                        </div>
                        <p className="text-[11px] text-amber-800 pl-5">
                          👉 {risk.recommendation}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Dicas de Tipografia e Fotocópia Escolar */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="font-extrabold text-xs text-slate-800 flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-blue-600" />
                    <span>Tipografia &amp; DUA:</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {result.typographyNotes}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="font-extrabold text-xs text-slate-800 flex items-center gap-1.5">
                    <Printer className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Economia de Fotocopiadora:</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {result.tonerOptimizationTips || 'Margens de 19 mm asseguram que os furos do dossiê não cortam as respostas das crianças.'}
                  </p>
                </div>
              </div>
            </>
          ) : null}
        </div>

        {/* Rodapé com Ações de 1 Clique */}
        <div className="p-3 sm:p-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={runAudit}
            disabled={loading}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Reavaliar Folha</span>
          </button>

          <div className="flex items-center gap-2">
            {!config.ecoTonerMode && (
              <button
                onClick={() => {
                  onUpdateConfig({ ecoTonerMode: true, monochromePrintMode: true });
                  onClose();
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:bg-black shadow-xs"
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>Ativar Eco-Toner</span>
              </button>
            )}

            <button
              onClick={() => {
                onUpdateConfig({ spacingDensity: 'compact', fontSizeScale: 'sm' });
                onClose();
              }}
              className="px-3 py-1.5 rounded-lg bg-[#1E3A8A] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:bg-blue-900 shadow-xs"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              <span>Otimizar para 1 Folha</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
