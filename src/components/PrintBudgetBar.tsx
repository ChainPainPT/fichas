import React from 'react';
import { WorksheetConfig } from '../types/worksheet';
import { calculatePageBudget, getFitToTargetRecommendation } from '../utils/print-helpers';
import {
  Printer,
  Minimize2,
  Maximize2,
  ShieldCheck,
  Copy,
  PanelLeftClose,
  PanelLeftOpen,
  FileSpreadsheet,
  GitBranch,
  BookOpen,
  CheckCircle2,
  Monitor,
  FileDown
} from 'lucide-react';

interface Props {
  config: WorksheetConfig;
  onUpdateConfig: (updates: Partial<WorksheetConfig>) => void;
  onPrint: () => void;
  onExportDocx?: () => void;
  sidebarOpen?: boolean;
  onToggleSidebar?: () => void;
  onOpenGitHubStudio?: () => void;
  showVariantExplanation?: boolean;
  onToggleVariantExplanation?: () => void;
  teacherKeyMode?: boolean;
  onToggleTeacherKeyMode?: () => void;
  onOpenClassroomFocus?: () => void;
}

export const PrintBudgetBar: React.FC<Props> = ({
  config,
  onUpdateConfig,
  onPrint,
  onExportDocx,
  sidebarOpen,
  onToggleSidebar,
  onOpenGitHubStudio,
  showVariantExplanation = false,
  onToggleVariantExplanation,
  teacherKeyMode = false,
  onToggleTeacherKeyMode,
  onOpenClassroomFocus
}) => {
  const budget = calculatePageBudget(config);

  const handleFitTo = (pages: 1 | 2) => {
    const rec = getFitToTargetRecommendation(config.exercises, pages);
    onUpdateConfig({
      spacingDensity: rec.spacing,
      fontSizeScale: rec.fontSize
    });
  };

  return (
    <div className="no-print bg-white border-b border-slate-200 px-3 sm:px-4 py-2 shadow-2xs sticky top-0 z-30">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        {/* Marca da Aplicação & Status de Paginação */}
        <div className="flex items-center gap-2.5">
          {onToggleSidebar && (
            <button
              onClick={onToggleSidebar}
              title={sidebarOpen ? 'Ocultar barra lateral' : 'Mostrar barra lateral'}
              aria-label={sidebarOpen ? 'Ocultar barra lateral' : 'Mostrar barra lateral'}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer flex items-center justify-center"
            >
              {sidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
            </button>
          )}

          <div className="flex items-center gap-2 pr-2.5 border-r border-slate-200">
            <span className="p-1.5 bg-[#1E3A8A] text-white rounded-lg flex items-center justify-center">
              <FileSpreadsheet className="w-4 h-4" />
            </span>
            <div className="hidden sm:block leading-none">
              <span className="font-bold text-slate-900 text-sm tracking-tight block">
                FichaCriativa
              </span>
              <span className="text-[10px] text-slate-500 font-medium">
                Norma DUA • 1º Ciclo
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
            <span>
              {budget.estimatedPageCount === 1 ? '1 Página A4' : `${budget.estimatedPageCount} Páginas A4`}
            </span>
          </div>

          <div className="hidden 2xl:flex items-center gap-1.5 text-xs text-slate-500 border-l border-slate-200 pl-2.5">
            <ShieldCheck className="w-4 h-4 text-[#15803D] flex-shrink-0" />
            <span className="font-semibold text-slate-700">Anti-Corte Ativo</span>
          </div>
        </div>

        {/* Ferramentas de Variantes, Guia Professor, Quadro Interativo, Word (.docx) & PDF */}
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Interruptor: Versão do Aluno <-> Guia de Correção do Professor */}
          {onToggleTeacherKeyMode && (
            <button
              type="button"
              onClick={onToggleTeacherKeyMode}
              title="Alterna entre a Ficha limpa para o Aluno e o Guia de Correção do Professor com respostas e cotações"
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                teacherKeyMode
                  ? 'border-emerald-700 bg-emerald-700 text-white shadow-2xs'
                  : 'border-emerald-300 bg-emerald-50/70 text-emerald-900 hover:bg-emerald-100'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{teacherKeyMode ? 'Guia Professor: ON' : 'Guia Professor'}</span>
            </button>
          )}

          {/* Botão: Modo Quadro Interativo / Foco de Aula (PHDA) */}
          {onOpenClassroomFocus && (
            <button
              type="button"
              onClick={onOpenClassroomFocus}
              title="Projeta 1 exercício de cada vez em ecrã inteiro com Régua de Leitura DUA e Revelação de Correção"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-950 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Monitor className="w-3.5 h-3.5 text-indigo-700" />
              <span>Modo Quadro</span>
            </button>
          )}

          {onToggleVariantExplanation && (
            <button
              type="button"
              onClick={onToggleVariantExplanation}
              title="Mostra ou oculta a explicação pedagógica e regras gráficas em todos os exercícios da folha A4"
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                showVariantExplanation
                  ? 'border-[#1E3A8A] bg-blue-50 text-[#1E3A8A]'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{showVariantExplanation ? 'Ocultar Explicações' : 'Explicar Layouts'}</span>
            </button>
          )}

          {onOpenGitHubStudio && (
            <button
              type="button"
              onClick={onOpenGitHubStudio}
              title="Abrir Catálogo de Variantes dos Exercícios e Arquitetura para Repositório GitHub"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-emerald-700 bg-emerald-50 hover:bg-emerald-100 text-emerald-950 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <GitBranch className="w-3.5 h-3.5 text-[#15803D]" />
              <span>Variantes &amp; Kit GitHub</span>
            </button>
          )}

          {/* Botão Otimizar para 1 Página */}
          <button
            onClick={() => handleFitTo(1)}
            title="Compacta automaticamente fonte e espaçamento para caber em 1 folha A4"
            className="hidden xl:flex items-center gap-1 px-2 py-1.5 rounded-lg border border-slate-200 hover:border-blue-400 bg-slate-50 hover:bg-blue-50/50 text-xs font-medium text-slate-700 hover:text-blue-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            <span>1 Folha</span>
          </button>

          {/* Botão Expandir para 2 Páginas */}
          <button
            onClick={() => handleFitTo(2)}
            title="Espaça generosamente com letras maiores para 2 folhas A4"
            className="hidden xl:flex items-center gap-1 px-2 py-1.5 rounded-lg border border-slate-200 hover:border-blue-400 bg-slate-50 hover:bg-blue-50/50 text-xs font-medium text-slate-700 hover:text-blue-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>2 Folhas</span>
          </button>

          {/* Modo Fotocopiadora P&B */}
          <button
            onClick={() => onUpdateConfig({ monochromePrintMode: !config.monochromePrintMode })}
            title="Ativa o modo preto e branco de alto contraste (#475569 / #000) para fotocopiadoras escolares"
            className={`hidden lg:flex items-center gap-1 px-2 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              config.monochromePrintMode
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{config.monochromePrintMode ? 'P&B Ativo' : 'P&B'}</span>
          </button>

          {/* Botão Exportar Word (.docx) Editável */}
          {onExportDocx && (
            <button
              type="button"
              onClick={onExportDocx}
              title="Descarregar a ficha formatada (ou o Guia de Correção do Professor) em formato Microsoft Word (.docx) editável"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-700 hover:bg-sky-800 text-white rounded-lg text-xs font-bold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Word (.docx)</span>
            </button>
          )}

          {/* Botão Principal: Imprimir / Exportar PDF */}
          <button
            onClick={onPrint}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1E3A8A] hover:bg-blue-900 text-white rounded-lg text-xs font-bold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Imprimir / PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
};

