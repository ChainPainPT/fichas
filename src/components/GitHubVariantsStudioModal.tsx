import React, { useState } from 'react';
import type { Exercise, WorksheetConfig } from '../types/worksheet.ts';
import {
  getVariantsForExercise,
  GLOBAL_WORKSHEET_PRESETS,
  GITHUB_REPO_ARCHITECTURE,
  generateGitHubRepoMarkdown,
  type ExerciseVariantOption
} from '../utils/layout-variants-catalog.ts';
import {
  X,
  Layers,
  GitBranch,
  Code2,
  Download,
  Copy,
  Check,
  BookOpen,
  Cpu,
  FileCode2,
  CheckCircle2,
  Sliders
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  config: WorksheetConfig;
  onApplyExerciseVariant: (exerciseId: string, updatedExercise: Exercise) => void;
  onApplyGlobalPreset: (variantIndex: 0 | 1 | 2) => void;
  showVariantAnnotationsOnSheet: boolean;
  onToggleVariantAnnotationsOnSheet: (show: boolean) => void;
}

export const GitHubVariantsStudioModal: React.FC<Props> = ({
  isOpen,
  onClose,
  config,
  onApplyExerciseVariant,
  onApplyGlobalPreset,
  showVariantAnnotationsOnSheet,
  onToggleVariantAnnotationsOnSheet
}) => {
  const [activeSection, setActiveSection] = useState<'variants' | 'stack' | 'repo'>('variants');
  const [selectedExIndex, setSelectedExIndex] = useState<number>(2); // Default to Questão 3 (Tabela) or first available
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeGlobalPreset, setActiveGlobalPreset] = useState<number | null>(null);

  if (!isOpen) return null;

  const safeIndex = Math.min(selectedExIndex, Math.max(0, config.exercises.length - 1));
  const currentExercise = config.exercises[safeIndex];
  const currentVariants = currentExercise ? getVariantsForExercise(currentExercise) : [];

  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownloadMarkdown = () => {
    const md = generateGitHubRepoMarkdown(config.exercises);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'README_GITHUB_FICHACRIATIVA_ENGINE.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadVariantsJson = () => {
    const catalogPayload = {
      repository: 'fichacriativa-layout-engine-1ciclo',
      version: '1.0.0',
      standard: 'DUA DL 54/2018 • 1.º Ciclo Portugal',
      worksheetTitle: config.title,
      globalPresets: GLOBAL_WORKSHEET_PRESETS,
      exercisesWithVariants: config.exercises.map((ex) => {
        const variants = getVariantsForExercise(ex);
        return {
          exerciseId: ex.id,
          number: ex.groupLabel || ex.number,
          title: ex.title,
          activeType: ex.type,
          variants: variants.map((v) => ({
            id: v.id,
            badge: v.badge,
            title: v.title,
            targetType: v.targetType,
            visualDiagram: v.visualDiagram,
            pedagogicalReason: v.pedagogicalReason,
            graphicDesignRules: v.graphicDesignRules,
            recommendedFor: v.recommendedFor,
            transformedExerciseSample: v.applyToExercise(ex)
          }))
        };
      })
    };

    const blob = new Blob([JSON.stringify(catalogPayload, null, 2)], {
      type: 'application/json;charset=utf-8'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fichacriativa-variants-catalog.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const isVariantActive = (ex: Exercise, v: ExerciseVariantOption): boolean => {
    if (ex.type !== v.targetType) return false;
    if ((ex.visualDiagram || 'none') !== (v.visualDiagram || 'none')) return false;
    if (v.id === 'q3-var-a') return Boolean(ex.content.sideBySideLegendAndTable);
    if (v.id === 'q3-var-b') return Boolean(ex.content.answerCards?.length && !ex.content.structuredTable);
    return true;
  };

  return (
    <div className="no-print fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Cabeçalho do Estúdio de Variantes & Repositório GitHub */}
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Catálogo de Variantes de Layout &amp; Kit GitHub para App de Docentes
            </h2>
            <p className="text-xs text-slate-600">
              Alterna cada exercício entre 3 variantes visuais DUA com explicação pedagógica e exporta a arquitetura para o teu repositório GitHub.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={showVariantAnnotationsOnSheet}
                onChange={(e) => onToggleVariantAnnotationsOnSheet(e.target.checked)}
                className="rounded text-[#1E3A8A]"
              />
              <span>Mostrar Explicação de Cada Variante na Folha A4</span>
            </label>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar catálogo de variantes e GitHub"
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navegação entre as 3 Secções */}
        <div className="px-5 py-2.5 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveSection('variants')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activeSection === 'variants'
                  ? 'bg-white text-[#1E3A8A] shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>1. Variantes dos Exercícios &amp; Explicação ({config.exercises.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('stack')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activeSection === 'stack'
                  ? 'bg-white text-[#1E3A8A] shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>2. O que usar na App para Professores (Stack &amp; Motor)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('repo')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activeSection === 'repo'
                  ? 'bg-white text-[#1E3A8A] shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>3. Estrutura do Repositório GitHub &amp; Código</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadVariantsJson}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 cursor-pointer whitespace-nowrap"
            >
              <FileCode2 className="w-3.5 h-3.5 text-[#1E3A8A]" />
              <span>Exportar JSON Variantes</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1E3A8A] hover:bg-blue-900 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Descarregar README.md GitHub</span>
            </button>
          </div>
        </div>

        {/* Corpo Principal */}
        <div className="flex-1 overflow-y-auto p-5 bg-slate-50/60">
          {/* SECÇÃO 1: VARIANTES DOS EXERCÍCIOS COM EXPLICAÇÃO DETALHADA */}
          {activeSection === 'variants' && (
            <div className="space-y-5">
              {/* Presets Globais (Mudar toda a ficha de uma vez) */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Presets Globais: Transformar Toda a Ficha num Estilo de Layout
                    </h3>
                    <p className="text-xs text-slate-600">
                      Clica num dos 3 perfis abaixo para mudar todos os {config.exercises.length} exercícios da ficha simultaneamente:
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {GLOBAL_WORKSHEET_PRESETS.map((preset) => {
                    const isSelected = activeGlobalPreset === preset.targetVariantIndex;
                    return (
                      <div
                        key={preset.id}
                        className={`rounded-xl border p-3.5 flex flex-col justify-between gap-3 transition-all ${
                          isSelected
                            ? 'border-[#1E3A8A] bg-blue-50/40'
                            : 'border-slate-200 bg-slate-50/60 hover:border-slate-300'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="text-xs font-bold text-[#1E3A8A]">
                            {preset.name}
                          </div>
                          <div className="text-[11px] font-semibold text-slate-700">
                            {preset.subtitle}
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {preset.description}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setActiveGlobalPreset(preset.targetVariantIndex);
                            onApplyGlobalPreset(preset.targetVariantIndex);
                          }}
                          className={`w-full py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#15803D] text-white'
                              : 'bg-[#1E3A8A] hover:bg-blue-900 text-white'
                          }`}
                        >
                          {isSelected
                            ? '✓ Variante Global Aplicada à Ficha'
                            : `Aplicar Variante Global ${preset.targetVariantIndex + 1} a Todos`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Seletor de Exercício + 3 Variantes Explicadas Lado a Lado */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Coluna Esquerda: Lista dos Exercícios da Ficha */}
                <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-3 space-y-2 h-fit">
                  <div className="text-xs font-bold text-slate-700 px-1 pb-1 border-b border-slate-200">
                    Seleciona um Exercício para ver as 3 Variantes:
                  </div>
                  <div className="space-y-1.5 max-h-[440px] overflow-y-auto pr-1">
                    {config.exercises.map((ex, idx) => {
                      const active = idx === safeIndex;
                      return (
                        <button
                          key={ex.id}
                          type="button"
                          onClick={() => setSelectedExIndex(idx)}
                          className={`w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                            active
                              ? 'border-[#1E3A8A] bg-blue-50/70 text-slate-900'
                              : 'border-slate-200/80 hover:border-slate-300 bg-white text-slate-700'
                          }`}
                        >
                          <span className="px-2 py-0.5 rounded bg-[#1E3A8A] text-white font-bold text-[11px] shrink-0">
                            {ex.groupLabel || ex.number}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold truncate">{ex.title}</div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              Layout atual: <strong className="text-slate-700">{ex.type}</strong>
                              {ex.visualDiagram && ex.visualDiagram !== 'none' ? ` + ${ex.visualDiagram}` : ''}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Coluna Direita: As 3 Variantes do Exercício Selecionado com Explicação Pedagógica e Gráfica */}
                <div className="lg:col-span-8 space-y-3">
                  {currentExercise && (
                    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                        <div>
                          <div className="text-xs font-semibold text-slate-500">
                            {currentExercise.groupLabel || `Questão ${currentExercise.number}`} · {currentExercise.domainTag || '1.º Ciclo'}
                          </div>
                          <h3 className="text-base font-bold text-slate-900">
                            {currentExercise.title}
                          </h3>
                        </div>
                        <span className="text-xs font-semibold text-slate-600">
                          3 Variantes de Layout Disponíveis
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-3.5">
                        {currentVariants.map((variant) => {
                          const active = isVariantActive(currentExercise, variant);
                          const sampleTransformed = variant.applyToExercise(currentExercise);

                          return (
                            <div
                              key={variant.id}
                              className={`rounded-xl border p-4 space-y-3 transition-all ${
                                active
                                  ? 'border-[#15803D] bg-emerald-50/30'
                                  : 'border-slate-200 bg-white hover:border-slate-300'
                              }`}
                            >
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2 text-xs font-bold text-[#1E3A8A]">
                                    <span>{variant.badge}</span>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-mono text-[11px] text-slate-600">
                                      type: &quot;{variant.targetType}&quot;
                                      {variant.visualDiagram && variant.visualDiagram !== 'none'
                                        ? ` + svg: "${variant.visualDiagram}"`
                                        : ''}
                                    </span>
                                  </div>
                                  <h4 className="text-sm font-bold text-slate-900">
                                    {variant.title}
                                  </h4>
                                </div>

                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopyText(
                                        variant.id,
                                        JSON.stringify(sampleTransformed, null, 2)
                                      )
                                    }
                                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                                  >
                                    {copiedId === variant.id ? (
                                      <>
                                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                                        <span>JSON Copiado</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-3.5 h-3.5" />
                                        <span>Copiar JSON</span>
                                      </>
                                    )}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      onApplyExerciseVariant(currentExercise.id, sampleTransformed)
                                    }
                                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                                      active
                                        ? 'bg-[#15803D] text-white'
                                        : 'bg-[#1E3A8A] hover:bg-blue-900 text-white'
                                    }`}
                                  >
                                    {active ? (
                                      <>
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                        <span>Ativa na Folha A4</span>
                                      </>
                                    ) : (
                                      <>
                                        <Sliders className="w-3.5 h-3.5" />
                                        <span>Ativar este Layout na Folha</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>

                              {/* Explicação Pedagógica e Cognitiva */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
                                  <div className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                                    <BookOpen className="w-3.5 h-3.5 text-[#1E3A8A]" />
                                    <span>Fundamentação Pedagógica &amp; Cognitiva (DUA):</span>
                                  </div>
                                  <p className="text-xs text-slate-700 leading-relaxed">
                                    {variant.pedagogicalReason}
                                  </p>
                                  <div className="pt-1 text-[11px] text-slate-600">
                                    <strong className="text-slate-800">Quando usar:</strong>{' '}
                                    {variant.recommendedFor}
                                  </div>
                                </div>

                                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1.5">
                                  <div className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                                    <Code2 className="w-3.5 h-3.5 text-emerald-700" />
                                    <span>Regras Gráficas &amp; Engenharia CSS A4:</span>
                                  </div>
                                  <ul className="space-y-1 text-xs text-slate-700 list-disc list-inside">
                                    {variant.graphicDesignRules.map((rule, rIdx) => (
                                      <li key={rIdx} className="leading-snug">
                                        {rule}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SECÇÃO 2: O QUE USAR NA TUA APP PARA PROFESSORES (STACK & ARQUITETURA) */}
          {activeSection === 'stack' && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    O que deves usar para implementar este motor na tua App para Professores?
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Arquitetura de 4 camadas testada para preservar 100% do conteúdo do docente (incluindo PDFs sem fontes de texto, tabelas e ilustrações) e garantir impressão A4 sem exercícios partidos.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                    <div className="text-xs font-bold text-[#1E3A8A]">
                      01. Pipeline de Ingestão Multimodal (PDF / DOCX / Imagem)
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      Muitos professores enviam PDFs exportados por <em>Microsoft Print to PDF</em> ou digitalizações onde o texto foi convertido em curvas. Nunca uses apenas leitores de texto simples (como <code>pdf-parse</code> isolado).
                    </p>
                    <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
                      <li>
                        <strong>Rasterização de Páginas</strong>: Usa <code>Ghostscript</code> no backend Node.js (<code>-sDEVICE=png16m -r150</code>) ou <code>pdfjs-dist</code> no frontend para gerar um PNG de cada página.
                      </li>
                      <li>
                        <strong>Extração Multimodal Estruturada</strong>: Envia o PDF ao <code>gemini-3.1-flash-lite</code> com <code>responseMimeType: &quot;application/json&quot;</code> pedindo tabelas (<code>headers</code>, <code>rows</code>) e coordenadas <code>box2d: [ymin, xmin, ymax, xmax]</code> (escala 0..1000) de qualquer esquema ou desenho.
                      </li>
                      <li>
                        <strong>Word (.docx)</strong>: Usa <code>mammoth</code> para extrair texto e tabelas antes de passar pelo normalizador.
                      </li>
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                    <div className="text-xs font-bold text-[#1E3A8A]">
                      02. Recorte Automático de Desenhos Originais (Canvas 2D Crop)
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      Para não perderes as ilustrações científicas da ficha original (como o esquema da Faringe e Epiglote na Questão 4):
                    </p>
                    <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
                      <li>
                        O componente <code>&lt;CroppedPdfFigure /&gt;</code> recebe <code>pageIndex</code> e <code>box2d: [ymin, xmin, ymax, xmax]</code>.
                      </li>
                      <li>
                        Carrega a imagem PNG da página correspondente num <code>&lt;canvas&gt;</code> HTML5 e recorta exatamente a região da ilustração original.
                      </li>
                      <li>
                        Para conceitos matemáticos padronizados (Barras C.R.A., Blocos MAB C-D-U, Mapas Mentais), usa o catálogo SVG vetorial (<code>&lt;PedagogicalSvgDiagrams /&gt;</code>).
                      </li>
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                    <div className="text-xs font-bold text-[#1E3A8A]">
                      03. Motor de Variantes DUA (1 Exercício JSON → 3 Layouts Visuais)
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      Em vez de pedir à IA para reescrever a ficha quando um professor quer adaptar para alunos com Necessidades Educativas Específicas (DL 54/2018), usa transformadores determinísticos em TypeScript (<code>layout-variants-catalog.ts</code>):
                    </p>
                    <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
                      <li>
                        <strong>Variante A (Compacta/Tabular)</strong>: Legenda e Tabela lado a lado (<code>md:col-span-6</code>) + Escolha Múltipla em grelha 2×2.
                      </li>
                      <li>
                        <strong>Variante B (Neuro-Inclusiva DUA)</strong>: Converte tabelas de dupla entrada em Cartões de Resposta individuais (Discalculia) e lacunas de cópia em Pares Inline <code>[A / B]</code> (Disgrafia).
                      </li>
                      <li>
                        <strong>Variante C (Dual-Coding)</strong>: Adiciona Mapas de Fluxo/Árvore SVG e Colunas de Ligação com <code>50mm</code> de corredor central.
                      </li>
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                    <div className="text-xs font-bold text-[#1E3A8A]">
                      04. Paginação A4 Anti-Corte &amp; Paletas Neuro-Acolhedoras
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      Garante que nenhum exercício ou tabela fica partido a meio na impressora da escola:
                    </p>
                    <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
                      <li>
                        <strong>Blindagem CSS</strong>: Cada exercício tem <code>break-inside: avoid; page-break-inside: avoid;</code> em <code>@media print</code>.
                      </li>
                      <li>
                        <strong>Estimador em Milímetros</strong>: <code>calculatePageBudget()</code> soma a altura real estimada de cada componente face aos <code>257mm</code> úteis da folha A4 e insere cabeçalhos de continuação automáticos na Página 2 e 3.
                      </li>
                      <li>
                        <strong>Tokens CSS Neuro-Acolhedores</strong>: 6 paletas de baixo deslumbramento (Sálvia Zen, Creme Aveia, Areia Duna, etc.) com contraste WCAG AAA.
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECÇÃO 3: ESTRUTURA DO REPOSITÓRIO GITHUB & FICHEIROS ESSENCIAIS */}
          {activeSection === 'repo' && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      O que deve estar no teu Repositório do GitHub?
                    </h3>
                    <p className="text-xs text-slate-600">
                      Estes são os 5 módulos nucleares já implementados neste projeto e prontos a copiar/exportar para o teu repositório GitHub:
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {GITHUB_REPO_ARCHITECTURE.map((mod) => (
                    <div
                      key={mod.path}
                      className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold text-[#1E3A8A]">
                            {mod.role}
                          </div>
                          <div className="font-mono text-xs font-semibold text-slate-800">
                            {mod.path}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-500">
                            {mod.techStack}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyText(mod.path, mod.codeSnippet)}
                            className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1 cursor-pointer"
                          >
                            {copiedId === mod.path ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-700" />
                                <span>Copiado</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copiar Excerto</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-slate-700 leading-relaxed">
                        {mod.description}
                      </p>

                      <pre className="p-3 rounded-lg bg-slate-900 text-slate-100 font-mono text-[11px] overflow-x-auto leading-relaxed">
                        <code>{mod.codeSnippet}</code>
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
