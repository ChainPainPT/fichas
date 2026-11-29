import React, { useState, useRef, useEffect } from 'react';
import { WorksheetConfig, Exercise, VisualDiagramType } from '../types/worksheet';
import { WorksheetHeader } from './WorksheetHeader';
import { WorksheetFooter } from './WorksheetFooter';
import { ExerciseRenderer } from './exercise-views/ExerciseRenderer';
import { SelectionBubbleToolbar } from './SelectionBubbleToolbar';
import { calculatePageBudget } from '../utils/print-helpers';
import { getAlternatingPalette, getNeuroPalette } from '../utils/neuro-palettes';
import { getDisciplineCleanTheme } from '../utils/editorial-clean';
import { Compass, CheckCircle2 } from 'lucide-react';

interface Props {
  config: WorksheetConfig;
  isEditMode?: boolean;
  onUpdateConfig?: (updates: Partial<WorksheetConfig>) => void;
  showVariantExplanation?: boolean;
  teacherKeyMode?: boolean;
  onApplyVariant?: (exerciseId: string, updated: Exercise) => void;
  onOpenCropModal?: (exercise: Exercise) => void;
  onFocusInClassroom?: (index: number) => void;
  onEditExercise?: (exercise: Exercise) => void;
  onDeleteExercise?: (id: string) => void;
  onMoveUpExercise?: (index: number) => void;
  onMoveDownExercise?: (index: number) => void;
  onTogglePageBreak?: (id: string) => void;
  onChangeDiagram?: (id: string, diagram: VisualDiagramType) => void;
  onDifferentiateDua?: (exercise: Exercise) => void;
  onMeasuredPagesChange?: (pages: number, heightPx: number) => void;
}

export const WorksheetPreview: React.FC<Props> = ({
  config,
  isEditMode: propEditMode,
  onUpdateConfig,
  showVariantExplanation = false,
  teacherKeyMode = false,
  onApplyVariant,
  onOpenCropModal,
  onFocusInClassroom,
  onEditExercise,
  onDeleteExercise,
  onMoveUpExercise,
  onMoveDownExercise,
  onTogglePageBreak,
  onChangeDiagram,
  onDifferentiateDua,
  onMeasuredPagesChange
}) => {
  const isEditMode = propEditMode !== undefined ? propEditMode : true;
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const [measuredPages, setMeasuredPages] = useState<number>(1);

  const {
    exercises = [],
    spacingDensity = 'normal',
    fontSizeScale = 'base',
    themeColor = 'blue',
    neuroPalette = 'creme_aveia',
    alternatingPalette = 'none',
    keepSoftTintOnPrint = false,
    fontFamily = 'lexend',
    monochromePrintMode = false,
    showHolePunchGuide = true,
    accommodationProfile = 'standard',
    highlightActionVerbs = true,
    cardStyle = 'tabbed',
    schoolName = 'Escola Básica da Lejana',
    subject = 'Português',
    title = 'Ficha de Trabalho',
    grade = '2º Ano',
    introBanner,
    documentPages = []
  } = config || ({} as WorksheetConfig);

  const palette = getNeuroPalette(neuroPalette);

  const fontClass =
    fontFamily === 'andika' ? 'font-andika' :
    fontFamily === 'atkinson' ? 'font-atkinson' :
    fontFamily === 'nunito' ? 'font-nunito' :
    fontFamily === 'handwriting' ? 'font-handwriting' : 'font-lexend';

  const spacingClass =
    spacingDensity === 'compact' ? 'space-y-3' :
    spacingDensity === 'relaxed' || accommodationProfile === 'adhd_pea' ? 'space-y-5 sm:space-y-6' : 'space-y-4';

  const dyslexiaClass = accommodationProfile === 'dyslexia' ? 'tracking-wider leading-loose' : '';

  const activeTheme = monochromePrintMode ? 'mono' : themeColor;
  const budget = calculatePageBudget(config);
  const safeExercises = Array.isArray(exercises) ? exercises : [];

  const handleUpdateExercise = (exerciseId: string, updates: Partial<Exercise>) => {
    if (!onUpdateConfig) return;
    const newExercises = safeExercises.map((ex) => {
      if (ex.id === exerciseId) {
        return {
          ...ex,
          ...updates,
          content: {
            ...(ex.content || {}),
            ...(updates.content || {})
          }
        };
      }
      return ex;
    });
    onUpdateConfig({ exercises: newExercises });
  };

  const isEco = Boolean(config.ecoTonerMode);
  const isCleanMode = config.editorialCleanMode !== false;
  const cleanTheme = getDisciplineCleanTheme(subject);
  const altSpec = getAlternatingPalette(alternatingPalette);

  useEffect(() => {
    const el = sheetRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const A4_CONTENT_PX = 1030;
    const measure = () => {
      const h = el.scrollHeight || 0;
      const forcedBreaks = el.querySelectorAll('.force-page-break').length;
      const pages = Math.max(1 + forcedBreaks, Math.ceil(h / A4_CONTENT_PX));
      setMeasuredPages(pages);
      onMeasuredPagesChange?.(pages, h);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [safeExercises, fontSizeScale, spacingDensity, config.printScale, config.showSolutions, isCleanMode]);

  const neuroVars = {
    ...(cleanTheme.cssVars as Record<string, string>),
    ...(altSpec && !isEco && !monochromePrintMode
      ? {
          '--accent': altSpec.anchor.accent,
          '--accent-soft': altSpec.anchor.soft,
          '--accent-border': altSpec.anchor.border,
          '--accent-tint': altSpec.anchor.tint,
        }
      : {}),
    '--neuro-paper-bg':
      isEco || monochromePrintMode
        ? '#FFFFFF'
        : altSpec && altSpec.paperBg !== '#ffffff'
        ? altSpec.paperBg
        : isCleanMode
        ? '#FFFFFF'
        : palette.paperBg,
    '--neuro-card-bg': isCleanMode ? '#FFFFFF' : (isEco || monochromePrintMode ? '#FFFFFF' : palette.cardBg),
    '--neuro-surface-tint':
      isEco
        ? '#FFFFFF'
        : monochromePrintMode
        ? '#F8FAFC'
        : altSpec
        ? altSpec.anchor.soft
        : isCleanMode
        ? cleanTheme.accentSoft
        : palette.surfaceTint,
    '--neuro-border':
      isEco
        ? '#000000'
        : monochromePrintMode
        ? '#1E293B'
        : altSpec
        ? altSpec.anchor.border
        : isCleanMode
        ? cleanTheme.accentBorder
        : palette.borderCalm,
    '--neuro-accent':
      isEco
        ? '#000000'
        : monochromePrintMode
        ? '#0F172A'
        : altSpec
        ? altSpec.anchor.accent
        : isCleanMode
        ? cleanTheme.accent
        : palette.accentCalm,
    '--neuro-accent-soft':
      isEco
        ? '#FFFFFF'
        : monochromePrintMode
        ? '#F1F5F9'
        : altSpec
        ? altSpec.anchor.soft
        : isCleanMode
        ? cleanTheme.accentSoft
        : palette.accentSoftBg,
    '--neuro-text': '#1E293B',
    minHeight: '297mm',
    width: '100%',
    maxWidth: '210mm',
    ...(config.printScale && config.printScale !== 1 ? { zoom: config.printScale } : {}),
  } as React.CSSProperties;

  return (
    <div className="flex flex-col items-center justify-start w-full overflow-x-auto relative">
      {/* Balão Flutuante de Formatação Direta na Seleção do Rato (Medium/Notion style) */}
      <SelectionBubbleToolbar isEditMode={isEditMode} />

      {/* Folha A4 Real com Paleta Editorial Clean / Neuro-Acolhedora */}
      <div className="py-4 sm:py-6 flex justify-center w-full">
        <div
          ref={sheetRef}
          id="worksheet-printable-area"
          data-neuro-palette={palette.id}
          className={`a4-sheet relative shadow-xl border border-slate-300 rounded-xs ${fontClass} ${dyslexiaClass} ${
            isCleanMode ? 'editorial-clean-sheet ' : ''
          }${
            keepSoftTintOnPrint ? 'keep-neuro-tint-print ' : ''
          }${isEco || monochromePrintMode ? 'photocopy-pb grayscale contrast-125' : ''} transition-all duration-200`}
          style={neuroVars}
        >
          {/* Guias visuais reais (WYSIWYG) das quebras de página A4 */}
          {measuredPages > 1 && (
            <div className="no-print pointer-events-none">
              {Array.from({ length: Math.min(measuredPages - 1, 5) }).map((_, pIdx) => (
                <div
                  key={`cut-${pIdx}`}
                  style={{ top: `${(pIdx + 1) * 297}mm` }}
                  className="absolute left-0 right-0 z-20 flex items-center gap-2 px-3"
                >
                  <div className="flex-1 border-t-2 border-dashed border-rose-400/70" />
                  <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold shadow-xs">
                    Corte Real Página {pIdx + 1} → {pIdx + 2} (A4)
                  </span>
                  <div className="flex-1 border-t-2 border-dashed border-rose-400/70" />
                </div>
              ))}
            </div>
          )}
          {/* Guia Visual da Zona de Segurança de Furação (19mm Esquerda - 2/4 Argolas) - Oculto na Impressão */}
          {showHolePunchGuide && (
            <div
              className="no-print absolute top-0 bottom-0 left-0 w-[18mm] border-r border-dashed border-amber-500/40 bg-amber-50/20 pointer-events-none flex flex-col items-center justify-around py-24"
              title="Zona de Segurança para Furação de Dossiê (19mm Margem Esquerda)"
            >
              <div className="w-3.5 h-3.5 rounded-full border-2 border-slate-400/50 bg-slate-200/60" />
              <div className="writing-vertical text-[9px] font-mono uppercase tracking-widest text-slate-400 -rotate-90 whitespace-nowrap">
                Margem Furação (19mm)
              </div>
              <div className="w-3.5 h-3.5 rounded-full border-2 border-slate-400/50 bg-slate-200/60" />
            </div>
          )}

          {/* Cabeçalho Escolar Oficial (DGE / IAVE / EB da Lejana) */}
          <WorksheetHeader
            config={{ ...config, themeColor: activeTheme }}
            onUpdateConfig={onUpdateConfig}
            isEditMode={isEditMode}
          />

          {/* Banner Oficial do Guia de Correção do Professor (quando ativo) */}
          {teacherKeyMode && (
            <div className="my-3 p-3 rounded-xl bg-emerald-900 text-white border-2 border-emerald-500 flex flex-wrap items-center justify-between gap-2 print:bg-white print:text-black print:border-slate-900">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-300 print:text-black" />
                <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wider">
                  Guia de Correção do Professor • Soluções &amp; Critérios de Classificação
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-700 text-emerald-50 text-xs font-extrabold print:bg-slate-900 print:text-white">
                Cotação Total: 100 Pontos (100%)
              </span>
            </div>
          )}

          {/* Banner de Folha de Soluções / Guia do Professor para Projeção & Autocorreção */}
          {config.showSolutions && (
            <div className="my-2 p-2.5 bg-amber-50 border-2 border-amber-600 rounded-lg flex items-center justify-between text-xs font-bold text-amber-950 print:border-black print:text-black">
              <span className="flex items-center gap-1.5 uppercase tracking-wide">
                <span>🔑 GUIA DE SOLUÇÕES &amp; CORREÇÃO • FOLHA DO PROFESSOR</span>
              </span>
              <span className="text-[10px] text-amber-900 font-bold bg-amber-200/80 px-2 py-0.5 rounded">
                Projeção no Quadro Interativo / Autocorreção
              </span>
            </div>
          )}

          {/* Caixa Introdutória / Motivacional do Documento (ex: "Olá, pequenos exploradores!...") */}
          {introBanner && (
            <div className="my-2 p-2.5 rounded-lg border-[1.5px] neuro-surface-box flex items-start gap-2.5 print:bg-white print:border-slate-800 print:my-1.5 print:p-2">
              <div className="w-5 h-5 rounded neuro-badge-accent flex items-center justify-center flex-shrink-0 mt-0.5 print:bg-slate-900 print:text-white">
                <Compass className="w-3.5 h-3.5" />
              </div>
              <p
                contentEditable={isEditMode}
                suppressContentEditableWarning
                onBlur={(e) => onUpdateConfig && onUpdateConfig({ introBanner: e.currentTarget.innerText })}
                className={`text-[13px] leading-relaxed zorzi-typography text-slate-800 print:text-black ${
                  isEditMode ? 'hover:outline hover:outline-1 hover:outline-blue-400 rounded px-1 -mx-1 cursor-text' : ''
                }`}
              >
                {introBanner}
              </p>
            </div>
          )}

          {/* Lista de Exercícios Adaptativos */}
          <main className={`worksheet-exercises ${spacingClass} my-3`}>
            {safeExercises.length === 0 ? (
              <div className="text-center py-16 border-2 border-dashed border-slate-400 rounded-xl my-6 bg-white/80">
                <span className="text-4xl block mb-2">📎</span>
                <h3 className="font-bold text-slate-800 text-lg">Estúdio Pronto para Formatar o Teu Documento</h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto mt-1">
                  Anexa um ficheiro (PDF, Word .docx, Markdown ou Imagem) ou cola o texto para aplicar o layout e paginação A4!
                </p>
              </div>
            ) : (
              safeExercises.map((exercise, idx) => {
                const exBudget = budget.exerciseHeights[idx];
                const prevBudget = idx > 0 ? budget.exerciseHeights[idx - 1] : null;
                const isStartOfNewPage =
                  exercise?.forcePageBreakBefore ||
                  (exBudget && prevBudget && exBudget.startsAtPage > prevBudget.startsAtPage);
                const pageNumber = exBudget?.startsAtPage || 2;

                return (
                  <React.Fragment key={exercise?.id || `ex-${idx}`}>
                    {/* Divisor Visual de Limite de Página A4 no Ecrã (Frente -> Verso) */}
                    {isStartOfNewPage && idx > 0 && (
                      <div className="no-print my-6 pt-2 flex items-center justify-center gap-3 w-full">
                        <div className="flex-1 border-b-2 border-dashed border-indigo-400" />
                        <span className="px-3.5 py-1 bg-indigo-900 text-white text-[11px] font-extrabold rounded-full uppercase tracking-wider shadow-sm flex items-center gap-1.5">
                          📄 Limite da Página {pageNumber - 1} (Frente) • Início da Página {pageNumber} (Verso)
                        </span>
                        <div className="flex-1 border-b-2 border-dashed border-indigo-400" />
                      </div>
                    )}

                    {/* Norma Secção 7.2: Barra de Continuação de 10mm na Página 2+ */}
                    {isStartOfNewPage && idx > 0 && (
                      <div
                        className={`continuation-header mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold ${
                          cardStyle === 'tabbed'
                            ? 'continuation-pill-bar'
                            : 'pt-2 pb-1.5 border-b-2 border-slate-700'
                        } ${
                          exercise?.forcePageBreakBefore ? 'force-page-break' : ''
                        }`}
                      >
                        <span className="truncate max-w-[260px]">
                          {cardStyle === 'tabbed'
                            ? `${title} · ${subject} · ${grade}`
                            : String(schoolName || '').split('—')[0]?.trim() || 'Escola Básica da Lejana'}
                        </span>
                        <span className="flex-1 flex items-baseline gap-1.5 min-w-[150px] max-w-xs mx-2">
                          <span>Nome:</span>
                          <span className="flex-1 border-b-[1.5px] border-slate-700 h-3.5 inline-block" />
                        </span>
                        <span>
                          Pág. {pageNumber}/{budget.estimatedPageCount}
                        </span>
                      </div>
                    )}

                    <ExerciseRenderer
                      exercise={{
                        ...exercise,
                        forcePageBreakBefore: isStartOfNewPage && idx > 0 ? false : exercise?.forcePageBreakBefore
                      }}
                      index={idx}
                      totalExercises={safeExercises.length}
                      fontSizeScale={fontSizeScale}
                      themeColor={activeTheme}
                      alternatingTone={
                        altSpec && !isEco && !monochromePrintMode
                          ? idx % 2 === 0
                            ? altSpec.toneA
                            : altSpec.toneB
                          : undefined
                      }
                      grade={grade}
                      accommodationProfile={accommodationProfile}
                      highlightActionVerbs={highlightActionVerbs}
                      cardStyle={cardStyle}
                      documentPages={documentPages}
                      isEditMode={isEditMode}
                      showSolutions={Boolean(config.showSolutions)}
                      showVariantExplanation={showVariantExplanation}
                      teacherKeyMode={teacherKeyMode}
                      onApplyVariant={onApplyVariant}
                      onOpenCropModal={onOpenCropModal}
                      onFocusInClassroom={onFocusInClassroom}
                      onUpdateExercise={handleUpdateExercise}
                      onEdit={onEditExercise}
                      onDelete={onDeleteExercise}
                      onMoveUp={onMoveUpExercise}
                      onMoveDown={onMoveDownExercise}
                      onTogglePageBreak={onTogglePageBreak}
                      onChangeDiagram={onChangeDiagram}
                      onDifferentiateDua={onDifferentiateDua}
                    />
                  </React.Fragment>
                );
              })
            )}
          </main>

          {/* Rodapé com Autoavaliação, Assinaturas e Mensagem */}
          <WorksheetFooter config={config} cardStyle={cardStyle} />
        </div>
      </div>
    </div>
  );
};
