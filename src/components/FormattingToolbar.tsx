import React, { useState } from 'react';
import { WorksheetConfig, FontFamily, FontSizeScale } from '../types/worksheet';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Printer,
  Edit3,
  Undo2,
  Redo2,
  Type,
  Baseline,
  Sigma,
  ChevronDown,
  Download,
  PanelLeftClose,
  PanelLeftOpen,
  FileSpreadsheet,
  Minimize2,
  Maximize2,
  Sparkles,
  BookOpen
} from 'lucide-react';
import { downloadWorksheetAsPdf } from '../utils/pdf-exporter';
import { calculatePageBudget, getFitToTargetRecommendation } from '../utils/print-helpers';

interface Props {
  config: WorksheetConfig;
  onUpdateConfig: (updates: Partial<WorksheetConfig>) => void;
  isEditMode: boolean;
  onToggleEditMode: () => void;
  onPrint: () => void;
  sidebarOpen?: boolean;
  onToggleSidebar?: () => void;
  onOpenAuditModal?: () => void;
  onOpenClozeModal?: () => void;
  measuredPages?: number;
}

export const FormattingToolbar: React.FC<Props> = ({
  config,
  onUpdateConfig,
  isEditMode,
  onToggleEditMode,
  onPrint,
  sidebarOpen,
  onToggleSidebar,
  onOpenAuditModal,
  onOpenClozeModal,
  measuredPages
}) => {
  const currentFont = config.fontFamily || 'lexend';
  const currentScale = config.fontSizeScale || 'base';
  const [showMathMenu, setShowMathMenu] = useState(false);
  const [showLatexMenu, setShowLatexMenu] = useState(false);

  const budget = calculatePageBudget(config);
  const displayPages = measuredPages && measuredPages > 0 ? measuredPages : budget.estimatedPageCount;

  const handleFitTo = (pages: 1 | 2) => {
    const rec = getFitToTargetRecommendation(config.exercises, pages);
    onUpdateConfig({
      spacingDensity: rec.spacing,
      fontSizeScale: rec.fontSize,
      printScale: pages === 1 && displayPages > 1 ? 0.92 : 1,
    });
  };

  const executeCommand = (command: string, value: string | undefined = undefined) => {
    try {
      document.execCommand(command, false, value);
    } catch {
      // ignore execCommand errors in sandboxed environments
    }
  };

  const insertSymbol = (text: string) => {
    try {
      document.execCommand('insertText', false, text);
    } catch {
      // fallback
    }
  };

  const colors = [
    { name: 'Preto Tinta P&B', hex: '#0f172a' },
    { name: 'Azul Escolar', hex: '#1e3a8a' },
    { name: 'Verde Pedagógico', hex: '#15803d' },
    { name: 'Âmbar / Terra', hex: '#b45309' },
    { name: 'Roxo Atenção', hex: '#6b21a8' },
    { name: 'Vermelho Destaque', hex: '#dc2626' }
  ];

  const quickMathSymbols = [
    { symbol: '×', label: 'Multiplicação (×)' },
    { symbol: '÷', label: 'Divisão (÷)' },
    { symbol: '=', label: 'Igual (=)' },
    { symbol: '≠', label: 'Diferente (≠)' },
    { symbol: '≤', label: 'Menor ou igual (≤)' },
    { symbol: '≥', label: 'Maior ou igual (≥)' },
    { symbol: '½', label: 'Metade (½)' },
    { symbol: '¼', label: 'Um quarto (¼)' },
    { symbol: '¾', label: 'Três quartos (¾)' },
    { symbol: '²', label: 'Ao quadrado (²)' },
    { symbol: '³', label: 'Ao cubo (³)' },
    { symbol: 'cm²', label: 'Centímetros quadrados (cm²)' },
    { symbol: 'cm³', label: 'Centímetros cúbicos (cm³)' },
    { symbol: '€', label: 'Euro (€)' },
    { symbol: '°C', label: 'Graus Celsius (°C)' }
  ];

  const latexTemplates = [
    { label: 'Fração: 1/2', latex: '$\\frac{1}{2}$' },
    { label: 'Fração: 3/4', latex: '$\\frac{3}{4}$' },
    { label: 'Multiplicação: a × b', latex: '$12 \\times 5 = 60$' },
    { label: 'Divisão: a ÷ b', latex: '$48 \\div 6 = 8$' },
    { label: 'Raiz quadrada', latex: '$\\sqrt{25} = 5$' },
    { label: 'Potência: 5²', latex: '$5^2 = 25$' },
    { label: 'Fórmula em destaque (centrada)', latex: '$$\\frac{A \\times h}{2}$$' }
  ];

  const isWorksheet = config.evaluationMode === 'none';

  const toggleWorksheetType = () => {
    if (isWorksheet) {
      // Mudar para Ficha de Avaliação (com menção e assinaturas)
      onUpdateConfig({
        evaluationMode: 'qualitative',
        showDuaRubric: true,
        showTeacherSignature: true,
        showGuardianSignature: true
      });
    } else {
      // Mudar para Ficha de Trabalho / Sala / TPC (Cabeçalho limpo sem avaliação nem assinaturas)
      onUpdateConfig({
        evaluationMode: 'none',
        showDuaRubric: false,
        showTeacherSignature: false,
        showGuardianSignature: false,
        selfAssessment: undefined
      });
    }
  };

  return (
    <header className="no-print w-full bg-white border-b border-slate-300 shadow-sm sticky top-0 z-50 flex-shrink-0 transition-all select-none">
      {/* LINHA 1 (DECK 1): NAVEGAÇÃO, ORÇAMENTO A4, MODOS DO DOCUMENTO & IMPRESSÃO */}
      <div className="w-full px-2.5 sm:px-3 py-1.5 bg-slate-50 border-b border-slate-200/90 flex flex-wrap items-center justify-between gap-1.5">
        {/* Esquerda: Alternar Sidebar + Marca + Orçamento de Páginas A4 + Otimizador 1/2 Folhas */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {onToggleSidebar && (
            <button
              onClick={onToggleSidebar}
              title={sidebarOpen ? 'Ocultar barra lateral de anexar ficheiros' : 'Mostrar barra lateral de anexar ficheiros'}
              aria-label={sidebarOpen ? 'Ocultar barra lateral' : 'Mostrar barra lateral'}
              className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:text-[#1E3A8A] hover:border-blue-400 cursor-pointer flex items-center justify-center transition-colors shadow-2xs"
            >
              {sidebarOpen ? <PanelLeftClose className="w-4 h-4 text-[#1E3A8A]" /> : <PanelLeftOpen className="w-4 h-4 text-slate-600" />}
            </button>
          )}

          <div className="flex items-center gap-1.5 pr-2 border-r border-slate-200">
            <span className="p-1 bg-[#1E3A8A] text-white rounded-md flex items-center justify-center">
              <FileSpreadsheet className="w-3.5 h-3.5" />
            </span>
            <div className="leading-none">
              <span className="font-extrabold text-slate-900 text-xs tracking-tight block">
                FichaCriativa
              </span>
              <span className="text-[9px] text-slate-500 font-medium">
                1.º Ciclo • DUA
              </span>
            </div>
          </div>

          {/* Badge de Páginas A4 Reais (WYSIWYG) */}
          <div className="flex items-center gap-1.5 bg-white px-2 py-1 rounded-md border border-slate-200 shadow-2xs" title="Medição em tempo real da altura da folha A4">
            <span className={`w-2 h-2 rounded-full ${displayPages > 2 ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`} />
            <span className="text-[11px] font-bold text-slate-800 uppercase tracking-tight">
              {displayPages === 1 ? '1 Pág. A4 (Real)' : `${displayPages} Págs. A4 (Real)`}
            </span>
          </div>

          {/* Botões de Encaixe Automático */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => handleFitTo(1)}
              title="Compacta automaticamente fonte e espaçamento para caber em 1 folha A4"
              className="flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 bg-white hover:bg-blue-50 text-[11px] font-semibold text-slate-700 hover:text-[#1E3A8A] cursor-pointer shadow-2xs transition-colors"
            >
              <Minimize2 className="w-3 h-3" />
              <span>1 Folha</span>
            </button>
            <button
              type="button"
              onClick={() => handleFitTo(2)}
              title="Espaça com letras maiores para 2 folhas A4 (Frente e Verso)"
              className="flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 bg-white hover:bg-blue-50 text-[11px] font-semibold text-slate-700 hover:text-[#1E3A8A] cursor-pointer shadow-2xs transition-colors"
            >
              <Maximize2 className="w-3 h-3" />
              <span>2 Folhas</span>
            </button>
          </div>
        </div>

        {/* Centro: Modos do Documento (Edição, Ficha/Avaliação, Aluno/Soluções, Eco-Toner) */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            type="button"
            onClick={onToggleEditMode}
            className={`px-2 py-1 rounded-md text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shadow-2xs transition-all ${
              isEditMode
                ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 ring-2 ring-amber-400/50'
                : 'bg-white hover:bg-slate-100 text-slate-800 border border-slate-200'
            }`}
            title="Ativar/desativar modo de edição direta sobre os textos da folha"
          >
            <Edit3 className="w-3 h-3" />
            <span>{isEditMode ? 'Modo Edição ON' : 'Editar Ficha'}</span>
          </button>

          <button
            type="button"
            onClick={toggleWorksheetType}
            className={`px-2 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 cursor-pointer border shadow-2xs transition-colors ${
              isWorksheet
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                : 'bg-indigo-50 text-indigo-900 border-indigo-300 hover:bg-indigo-100'
            }`}
            title="Alternar entre Ficha de Trabalho/TPC (sem avaliação) e Ficha de Avaliação (com menção e assinaturas)"
          >
            <span>{isWorksheet ? '📄 Trabalho / TPC' : '📝 Avaliação'}</span>
          </button>

          <button
            type="button"
            onClick={() => onUpdateConfig({ showSolutions: !config.showSolutions })}
            className={`px-2 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 cursor-pointer border shadow-2xs transition-colors ${
              config.showSolutions
                ? 'bg-amber-100 text-amber-950 border-amber-400 font-extrabold ring-1 ring-amber-400'
                : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
            }`}
            title="Alternar entre Folha em Branco para o Aluno e Folha com Soluções Preenchidas para o Professor"
          >
            <span>{config.showSolutions ? '🔑 Soluções ON' : '🎓 Folha Aluno'}</span>
          </button>

          <button
            type="button"
            onClick={() => onUpdateConfig({ ecoTonerMode: !config.ecoTonerMode, monochromePrintMode: !config.ecoTonerMode })}
            className={`px-2 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 cursor-pointer border shadow-2xs transition-colors ${
              config.ecoTonerMode || config.monochromePrintMode
                ? 'bg-slate-900 text-white border-black font-extrabold'
                : 'bg-teal-50 hover:bg-teal-100 text-teal-900 border-teal-300'
            }`}
            title="Alternar instantaneamente entre Editorial Clean (Cor calma por disciplina) e Fotocópia P&B de alto contraste"
          >
            <span>{config.ecoTonerMode || config.monochromePrintMode ? '🖨️ Fotocópia P&B' : '🎨 Editorial Clean'}</span>
          </button>
        </div>

        {/* Ferramentas AI Studio Integradas */}
        <div className="flex items-center gap-1 flex-shrink-0">
          {onOpenAuditModal && (
            <button
              type="button"
              onClick={onOpenAuditModal}
              className="px-2 py-1 rounded-md text-[11px] font-extrabold flex items-center gap-1 cursor-pointer bg-gradient-to-r from-indigo-50 to-blue-50 text-indigo-900 border border-indigo-300 hover:border-indigo-500 hover:bg-indigo-100 shadow-2xs transition-all"
              title="Auditoria & Crítica Editorial A4 com IA (Orçamento, Quebras, DUA e Tipografia)"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Crítica Editorial A4</span>
            </button>
          )}

          {onOpenClozeModal && (
            <button
              type="button"
              onClick={onOpenClozeModal}
              className="px-2 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 cursor-pointer bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-2xs transition-colors"
              title="Gerar texto lacunar com banco de palavras e glossário PLNM"
            >
              <BookOpen className="w-3 h-3 text-blue-600" />
              <span>Lacunas &amp; PLNM</span>
            </button>
          )}
        </div>

        {/* Direita: Descarregar PDF Direto & Impressão Rápida */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            type="button"
            onClick={() => downloadWorksheetAsPdf('worksheet-printable-area', config.title || 'Ficha_1Ciclo')}
            className="px-2 py-1 bg-[#1E3A8A] hover:bg-blue-900 text-white rounded-md text-[11px] font-bold flex items-center gap-1 cursor-pointer shadow-2xs transition-colors"
            title="Descarregar ficheiro PDF diretamente para o computador (para enviar por email ou Google Classroom)"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Descarregar PDF</span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            className="px-2.5 py-1 bg-[#15803D] hover:bg-emerald-800 text-white rounded-md text-[11px] font-bold flex items-center gap-1 cursor-pointer shadow-2xs transition-colors"
            title="Imprimir folha A4 com corte zero de exercícios"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Imprimir A4</span>
          </button>
        </div>
      </div>

      {/* LINHA 2 (DECK 2): BARRA DE FORMATAÇÃO TIPOGRÁFICA, DIDÁTICA E MATEMÁTICA */}
      <div className="w-full px-3 sm:px-4 py-1 bg-white flex items-center justify-between gap-2 overflow-x-auto no-scrollbar text-xs">
        {/* Esquerda: Tipografia (Fonte, Tamanho, B, I, U, S, Alinhamento, Cores) */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {/* Seletor de Família de Fonte */}
          <div className="flex items-center gap-1 bg-slate-50 px-1.5 py-0.5 rounded-md border border-slate-200">
            <Type className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={currentFont}
              onChange={(e) => onUpdateConfig({ fontFamily: e.target.value as FontFamily })}
              className="text-xs font-semibold py-0.5 px-1 bg-transparent border-0 rounded text-slate-800 focus:ring-0 cursor-pointer"
              title="Tipo de letra"
            >
              <option value="lexend">Lexend (Fluência)</option>
              <option value="andika">Andika SIL (a/g puros)</option>
              <option value="atkinson">Atkinson (b/d puros)</option>
              <option value="handwriting">Caveat (Cursiva)</option>
              <option value="nunito">Nunito (Infantil)</option>
            </select>
          </div>

          {/* Seletor de Tamanho */}
          <div className="flex items-center gap-1 bg-slate-50 px-1.5 py-0.5 rounded-md border border-slate-200">
            <Baseline className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={currentScale}
              onChange={(e) => onUpdateConfig({ fontSizeScale: e.target.value as FontSizeScale })}
              className="text-xs font-semibold py-0.5 px-1 bg-transparent border-0 rounded text-slate-800 focus:ring-0 cursor-pointer"
              title="Tamanho global da letra na folha"
            >
              <option value="sm">12pt (3º/4º Compacto)</option>
              <option value="base">13pt (Padrão 1º Ciclo)</option>
              <option value="lg">15pt (1º/2º Ampliado)</option>
            </select>
          </div>

          <div className="h-4 w-px bg-slate-300 mx-0.5" />

          {/* Botões B, I, U, S */}
          <div className="flex items-center gap-0.5 bg-slate-50 p-0.5 rounded-md border border-slate-200">
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('bold');
              }}
              className="p-1 rounded hover:bg-slate-200 text-slate-700 hover:text-black cursor-pointer font-extrabold"
              title="Negrito (Ctrl+B)"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('italic');
              }}
              className="p-1 rounded hover:bg-slate-200 text-slate-700 hover:text-black cursor-pointer italic"
              title="Itálico (Ctrl+I)"
            >
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('underline');
              }}
              className="p-1 rounded hover:bg-slate-200 text-slate-700 hover:text-black cursor-pointer underline"
              title="Sublinhado (Ctrl+U)"
            >
              <Underline className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('strikeThrough');
              }}
              className="p-1 rounded hover:bg-slate-200 text-slate-700 hover:text-black cursor-pointer line-through"
              title="Riscado"
            >
              <Strikethrough className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-4 w-px bg-slate-300 mx-0.5" />

          {/* Alinhamento */}
          <div className="flex items-center gap-0.5 bg-slate-50 p-0.5 rounded-md border border-slate-200">
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('justifyLeft');
              }}
              className="p-1 rounded hover:bg-slate-200 text-slate-700 hover:text-black cursor-pointer"
              title="Alinhar à Esquerda"
            >
              <AlignLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('justifyCenter');
              }}
              className="p-1 rounded hover:bg-slate-200 text-slate-700 hover:text-black cursor-pointer"
              title="Centrar"
            >
              <AlignCenter className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('justifyRight');
              }}
              className="p-1 rounded hover:bg-slate-200 text-slate-700 hover:text-black cursor-pointer"
              title="Alinhar à Direita"
            >
              <AlignRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('justifyFull');
              }}
              className="p-1 rounded hover:bg-slate-200 text-slate-700 hover:text-black cursor-pointer"
              title="Justificar"
            >
              <AlignJustify className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-4 w-px bg-slate-300 mx-0.5" />

          {/* Cores de Tinta */}
          <div className="flex items-center gap-1 px-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight mr-0.5">Cor:</span>
            {colors.map((c) => (
              <button
                key={c.hex}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  executeCommand('foreColor', c.hex);
                }}
                className="w-4 h-4 rounded-full border border-slate-300 hover:scale-125 transition-transform cursor-pointer"
                style={{ backgroundColor: c.hex }}
                title={`Cor: ${c.name}`}
              />
            ))}
          </div>
        </div>

        {/* Direita: Inserções Rápidas, Símbolos Matemáticos, LaTeX e Desfazer/Refazer */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {/* Pautas Rápidas de Fichas */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                insertSymbol(' ____________ ');
              }}
              className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded text-[11px] font-bold text-slate-700 cursor-pointer"
              title="Inserir linha para resposta do aluno"
            >
              [ ____ ]
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                insertSymbol(' [  ] ');
              }}
              className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded text-[11px] font-bold text-slate-700 cursor-pointer"
              title="Inserir quadradinho para assinalar com X"
            >
              [ ▢ ]
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                insertSymbol(' (   ) ');
              }}
              className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded text-[11px] font-bold text-slate-700 cursor-pointer"
              title="Inserir parênteses para resposta"
            >
              (   )
            </button>
          </div>

          <div className="h-4 w-px bg-slate-300 mx-0.5" />

          {/* Menu Dropdown de Símbolos Matemáticos Rápidos (×, ÷, ½, ², cm²) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowMathMenu(!showMathMenu);
                setShowLatexMenu(false);
              }}
              className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded text-[11px] font-bold text-slate-800 flex items-center gap-1 cursor-pointer"
              title="Símbolos matemáticos de 1 clique (multiplicação, frações, unidades)"
            >
              <span>+ Símbolos</span>
              <ChevronDown className="w-3 h-3 text-slate-500" />
            </button>

            {showMathMenu && (
              <div className="absolute top-full right-0 mt-1 bg-white border border-slate-300 rounded-lg shadow-lg p-2 z-50 w-56 flex flex-wrap gap-1">
                {quickMathSymbols.map((item) => (
                  <button
                    key={item.symbol}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      insertSymbol(` ${item.symbol} `);
                      setShowMathMenu(false);
                    }}
                    className="w-8 h-8 rounded border border-slate-200 hover:bg-blue-50 hover:border-blue-400 font-bold text-sm text-slate-800 flex items-center justify-center cursor-pointer"
                    title={item.label}
                  >
                    {item.symbol}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Menu Dropdown de Fórmulas LaTeX / KaTeX */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowLatexMenu(!showLatexMenu);
                setShowMathMenu(false);
              }}
              className="px-2 py-0.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 rounded text-[11px] font-bold flex items-center gap-1 cursor-pointer"
              title="Inserir expressão ou fórmula matemática em formato LaTeX ($...$)"
            >
              <Sigma className="w-3.5 h-3.5 text-indigo-600" />
              <span>∑ LaTeX</span>
              <ChevronDown className="w-3 h-3 text-indigo-500" />
            </button>

            {showLatexMenu && (
              <div className="absolute top-full right-0 mt-1 bg-white border border-slate-300 rounded-lg shadow-lg p-2 z-50 w-64 space-y-1">
                <div className="text-[10px] font-extrabold uppercase text-slate-500 pb-1 border-b">
                  Modelos de Fórmulas LaTeX:
                </div>
                {latexTemplates.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      insertSymbol(` ${item.latex} `);
                      setShowLatexMenu(false);
                    }}
                    className="w-full text-left px-2 py-1.5 rounded hover:bg-indigo-50 text-xs font-medium text-slate-800 flex items-center justify-between cursor-pointer"
                  >
                    <span>{item.label}</span>
                    <code className="text-[10px] text-indigo-600 font-mono bg-indigo-50/50 px-1 rounded">
                      {item.latex}
                    </code>
                  </button>
                ))}
                <div className="pt-1.5 border-t text-[10px] text-slate-500 italic">
                  * Podes também escrever qualquer fórmula digitando entre dólares: $expressão$
                </div>
              </div>
            )}
          </div>

          <div className="h-4 w-px bg-slate-300 mx-0.5" />

          {/* Desfazer / Refazer */}
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('undo');
              }}
              className="p-1 rounded hover:bg-slate-100 text-slate-600 hover:text-black cursor-pointer"
              title="Desfazer (Ctrl+Z)"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                executeCommand('redo');
              }}
              className="p-1 rounded hover:bg-slate-100 text-slate-600 hover:text-black cursor-pointer"
              title="Refazer (Ctrl+Y)"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
