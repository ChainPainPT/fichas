import React, { useState, useEffect, useRef } from 'react';
import { Exercise, ExerciseType, VisualDiagramType } from '../types/worksheet';
import { DIAGRAM_OPTIONS } from './svg-diagrams/PedagogicalSvgDiagrams';
import { getVariantsForExercise, isVariantActive } from '../utils/layout-variants-catalog';
import { X, Check, Layers, Sparkles, Image as ImageIcon, Upload, Trash2, Loader2, Wand2 } from 'lucide-react';

interface Props {
  exercise: Exercise | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updated: Exercise) => void;
}

export const ExerciseEditorModal: React.FC<Props> = ({
  exercise,
  isOpen,
  onClose,
  onSave
}) => {
  const [formData, setFormData] = useState<Exercise | null>(null);

  // Estados para geração de nova imagem com IA ou upload
  const [activeMediaSection, setActiveMediaSection] = useState<'diagram' | 'ai_image' | 'upload'>('diagram');
  const [imagePrompt, setImagePrompt] = useState('');
  const [imageStyle, setImageStyle] = useState<'coloring_bw' | 'storybook' | 'scientific' | 'cartoon'>('coloring_bw');
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [imageGenError, setImageGenError] = useState<string | null>(null);
  const [generatedPreviewUrl, setGeneratedPreviewUrl] = useState<string | null>(null);
  const fileUploadInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (exercise) {
      setFormData({
        ...exercise,
        content: { ...(exercise.content || {}) }
      });
      setImagePrompt(exercise.title || '');
      setGeneratedPreviewUrl(null);
      setImageGenError(null);
    }
  }, [exercise]);

  if (!isOpen || !exercise || !formData) return null;

  const availableVariants = getVariantsForExercise(formData);
  const activeVariant =
    availableVariants.find((v) => isVariantActive(formData, v)) || availableVariants[0];

  const exerciseTypes: { id: ExerciseType; label: string }[] = [
    { id: 'table_activity', label: '📊 Tabela Estruturada + Legenda / Caixa de Respostas' },
    { id: 'visual_observation', label: '🖼️ Ilustração / Esquema Visual + Explicação Científica' },
    { id: 'word_discrimination', label: '✏️ Discriminação de Conceitos [opção1 / opção2]' },
    { id: 'code_matching', label: '🗂️ Associação de Códigos com Quadrícula [ ]' },
    { id: 'multiple_choice', label: '🔠 Escolha Múltipla [A/B/C/D]' },
    { id: 'fill_blank', label: '✏️ Preencher Espaços + Caixa de Palavras' },
    { id: 'text_comprehension', label: '📖 Leitura & Interpretação (Caixa Zorzi)' },
    { id: 'math_problem', label: '🧮 Problema Matemático (Esquema C.R.A. / Grelha)' },
    { id: 'math_calculation', label: '➕ Operações / Contas Armadas Tabulares' },
    { id: 'matching', label: '🔗 Ligar Colunas (Correspondência 50mm)' },
    { id: 'true_false', label: '✅ Verdadeiro ou Falso [V/F]' },
    { id: 'calligraphy', label: '✍️ Caligrafia na Pauta Tripla (Céu · Relva · Terra)' },
    { id: 'drawing_creative', label: '🎨 Moldura de Desenho & Esquema' },
    { id: 'free_response', label: '📝 Resposta Livre com Linhas Guiadas' }
  ];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  // Gerar imagem com IA via Pollinations
  const handleGenerateAiImage = async () => {
    if (!imagePrompt.trim()) return;
    setIsGeneratingImage(true);
    setImageGenError(null);

    try {
      const res = await fetch('/api/ai/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: imagePrompt, style: imageStyle })
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || 'Erro ao gerar imagem.');
      }

      const data = await res.json();
      if (data.imageUrl) {
        setGeneratedPreviewUrl(data.imageUrl);
      } else {
        throw new Error('A resposta não contém uma imagem válida.');
      }
    } catch (err: any) {
      setImageGenError(err?.message || 'Falha na comunicação com o gerador de imagens.');
    } finally {
      setIsGeneratingImage(false);
    }
  };

  // Aplicar imagem gerada ao exercício
  const handleApplyGeneratedImage = () => {
    if (!generatedPreviewUrl) return;
    setFormData({
      ...formData,
      content: {
        ...formData.content,
        figureCrop: {
          imageUrl: generatedPreviewUrl
        }
      }
    });
    setGeneratedPreviewUrl(null);
  };

  // Carregar imagem própria do computador
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setFormData({
        ...formData,
        content: {
          ...formData.content,
          figureCrop: {
            imageUrl: dataUrl
          }
        }
      });
    };
    reader.readAsDataURL(file);
  };

  // Remover imagem / ilustração existente
  const handleRemoveExistingImage = () => {
    const { figureCrop, ...restContent } = formData.content;
    setFormData({
      ...formData,
      content: restContent
    });
  };

  const currentFigureUrl = formData.content?.figureCrop?.imageUrl;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs no-print">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Ajustar Layout do Bloco {formData.groupLabel || formData.number}
            </h2>
            <p className="text-xs text-slate-500">
              Alterna entre as 3 Variantes Pedagógicas DUA ou configura o tipo de exercício, imagens, esquemas SVG e quebras de página
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Fechar editor de exercício"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-4 text-sm">
          {/* Seletor Rápido das 3 Variantes Pedagógicas DUA com Explicação */}
          <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-900 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-600" />
                Variantes de Layout DUA para este Exercício (1-Clique):
              </span>
              <span className="text-[11px] font-bold text-indigo-700 bg-white px-2 py-0.5 rounded-md border border-indigo-200">
                {activeVariant.recommendedFor}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {availableVariants.map((variant) => {
                const active = activeVariant.id === variant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setFormData(variant.applyToExercise(formData))}
                    className={`text-left p-2.5 rounded-lg border transition-all cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
                        : 'bg-white text-slate-700 border-indigo-200 hover:bg-indigo-100/60'
                    }`}
                  >
                    <div className="text-[11px] font-extrabold leading-tight">
                      {variant.badge}
                    </div>
                    <div
                      className={`text-[10px] mt-1 line-clamp-2 ${
                        active ? 'text-indigo-100' : 'text-slate-500'
                      }`}
                    >
                      {variant.title}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="text-xs text-slate-700 bg-white/90 p-2.5 rounded-lg border border-indigo-100 leading-relaxed">
              <strong className="text-indigo-900">Explicação Pedagógica & Gráfica:</strong>{' '}
              {activeVariant.pedagogicalReason}
            </div>
          </div>

          {/* Tipo de Componente Visual */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Componente de Layout Visual:
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as ExerciseType })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-xs font-semibold"
            >
              {exerciseTypes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          {/* PAINEL DE ILUSTRAÇÕES, DESENHOS & ESQUEMAS VISUAIS */}
          <div className="border border-slate-200 rounded-xl p-3.5 bg-slate-50/70 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-[#1E3A8A]" />
                <span>Ilustração, Esquema Visual ou Desenho</span>
              </span>
              <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setActiveMediaSection('diagram')}
                  className={`px-2.5 py-1 rounded cursor-pointer ${
                    activeMediaSection === 'diagram' ? 'bg-[#1E3A8A] text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Esquema SVG
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMediaSection('ai_image')}
                  className={`px-2.5 py-1 rounded cursor-pointer flex items-center gap-1 ${
                    activeMediaSection === 'ai_image' ? 'bg-[#15803D] text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Gerar com IA</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMediaSection('upload')}
                  className={`px-2.5 py-1 rounded cursor-pointer ${
                    activeMediaSection === 'upload' ? 'bg-slate-800 text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Ficheiro Próprio
                </button>
              </div>
            </div>

            {/* Imagem Atual Anexada */}
            {currentFigureUrl && (
              <div className="p-2.5 rounded-lg border border-slate-200 bg-white flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={currentFigureUrl}
                    alt="Ilustração atual"
                    className="w-14 h-14 object-contain rounded border border-slate-200 bg-slate-50 flex-shrink-0"
                  />
                  <div className="min-w-0 text-xs">
                    <p className="font-bold text-slate-800 truncate">Imagem Ativa no Exercício</p>
                    <p className="text-[11px] text-slate-500">Pronta para impressão em folha A4</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveExistingImage}
                  className="px-2.5 py-1.5 rounded-lg border border-rose-200 text-rose-700 bg-rose-50 hover:bg-rose-100 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remover Imagem</span>
                </button>
              </div>
            )}

            {/* Sub-painel 1: Esquema SVG */}
            {activeMediaSection === 'diagram' && (
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wide mb-1">
                  Selecionar Esquema Vetorial SVG (Alta Definição para Fotocópia):
                </label>
                <select
                  value={formData.visualDiagram || 'none'}
                  onChange={(e) => setFormData({ ...formData, visualDiagram: e.target.value as VisualDiagramType })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white text-xs font-semibold cursor-pointer"
                >
                  {DIAGRAM_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Sub-painel 2: Gerador de Imagens com IA */}
            {activeMediaSection === 'ai_image' && (
              <div className="space-y-2.5 bg-white p-3 rounded-lg border border-slate-200">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                    Gerar Nova Imagem com Inteligência Artificial:
                  </label>
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                    Pollinations Flux
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      value={imagePrompt}
                      onChange={(e) => setImagePrompt(e.target.value)}
                      placeholder="Ex: Pulmões humanos e traqueia, coração a bater, flor com raiz..."
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <select
                      value={imageStyle}
                      onChange={(e) => setImageStyle(e.target.value as any)}
                      className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg bg-white font-semibold cursor-pointer"
                    >
                      <option value="coloring_bw">Contorno P&B (Fotocópia)</option>
                      <option value="storybook">Livro Escolar Infantil</option>
                      <option value="scientific">Esquema Científico</option>
                      <option value="cartoon">Boneco / Cartoon Amigável</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleGenerateAiImage}
                    disabled={isGeneratingImage || !imagePrompt.trim()}
                    className="px-3.5 py-1.5 bg-[#15803D] hover:bg-[#166534] disabled:opacity-50 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    {isGeneratingImage ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>A desenhar com IA...</span>
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-3.5 h-3.5" />
                        <span>Gerar Ilustração</span>
                      </>
                    )}
                  </button>
                  {imageGenError && (
                    <span className="text-xs text-rose-600 font-medium truncate">{imageGenError}</span>
                  )}
                </div>

                {/* Pré-visualização da Imagem Gerada */}
                {generatedPreviewUrl && (
                  <div className="p-2.5 border border-emerald-300 bg-emerald-50/60 rounded-lg flex items-center justify-between gap-3 animate-in fade-in">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={generatedPreviewUrl}
                        alt="Imagem gerada"
                        className="w-16 h-16 object-contain rounded border border-emerald-300 bg-white"
                      />
                      <div className="text-xs">
                        <p className="font-bold text-emerald-950">Ilustração gerada com sucesso!</p>
                        <p className="text-[11px] text-emerald-800">Clica para aplicar este desenho ao exercício.</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleApplyGeneratedImage}
                      className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-lg flex items-center gap-1 cursor-pointer shadow-xs"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Aplicar Imagem</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Sub-painel 3: Upload de ficheiro local */}
            {activeMediaSection === 'upload' && (
              <div className="bg-white p-3 rounded-lg border border-slate-200 space-y-2">
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                  Carregar Ficheiro de Imagem do Computador:
                </label>
                <div className="flex items-center gap-2">
                  <input
                    ref={fileUploadInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={handleFileUpload}
                    className="text-xs text-slate-600 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-800 hover:file:bg-slate-200 cursor-pointer"
                  />
                  <Upload className="w-4 h-4 text-slate-400" />
                </div>
                <p className="text-[11px] text-slate-500">Formatos aceites: PNG, JPG, WebP ou SVG.</p>
              </div>
            )}
          </div>

          {/* Número, Etiqueta de Grupo e Domínio */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Número:
              </label>
              <input
                type="text"
                value={formData.number}
                onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                placeholder="Ex: 1."
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Grupo (opcional):
              </label>
              <input
                type="text"
                value={formData.groupLabel || ''}
                onChange={(e) => setFormData({ ...formData, groupLabel: e.target.value || undefined })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                placeholder="Ex: GRUPO I"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Domínio / Etiqueta:
              </label>
              <input
                type="text"
                value={formData.domainTag || ''}
                onChange={(e) => setFormData({ ...formData, domainTag: e.target.value || undefined })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                placeholder="Ex: Organização de Dados"
              />
            </div>
          </div>

          {/* Enunciado */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Título / Enunciado Principal:
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-xs font-semibold"
              required
            />
          </div>

          {/* Narrativa / Contexto Opcional */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Texto de Contexto / Instrução da Questão (opcional):
            </label>
            <textarea
              rows={2}
              value={formData.content.contextText || ''}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  content: { ...formData.content, contextText: e.target.value }
                })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
            />
          </div>

          {/* Pista Pedagógica DUA Opcional */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              Pista de Apoio DUA / Lembrete Pedagógico (opcional):
            </label>
            <input
              type="text"
              value={formData.duaHint || ''}
              onChange={(e) => setFormData({ ...formData, duaHint: e.target.value || undefined })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              placeholder="Ex: Pista DUA: Consulta a legenda à esquerda linha a linha antes de preencheres."
            />
          </div>

          {/* Quebra de página controlada */}
          <div className="flex items-center gap-2 p-3 bg-indigo-50/70 border border-indigo-200 rounded-lg">
            <input
              type="checkbox"
              id="forceBreakCheck"
              checked={!!formData.forcePageBreakBefore}
              onChange={(e) => setFormData({ ...formData, forcePageBreakBefore: e.target.checked })}
              className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
            />
            <label htmlFor="forceBreakCheck" className="text-xs font-semibold text-indigo-900 cursor-pointer">
              Forçar quebra de página antes deste exercício (começar no topo de uma nova folha A4)
            </label>
          </div>
        </form>

        {/* Modal Actions */}
        <div className="flex items-center justify-end gap-2 px-6 py-3 border-t border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-100 font-medium cursor-pointer text-xs"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium flex items-center gap-1.5 cursor-pointer shadow-xs text-xs"
          >
            <Check className="w-4 h-4" />
            Guardar Alterações
          </button>
        </div>
      </div>
    </div>
  );
};
