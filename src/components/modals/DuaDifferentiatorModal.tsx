import React, { useState, useEffect } from 'react';
import { Exercise, DuaTier } from '../../types/worksheet';
import { differentiateExerciseWithAI, DuaVariantResult } from '../../services/ai-studio-service';
import {
  Dna,
  Sparkles,
  Check,
  Plus,
  RefreshCw,
  X,
  HelpCircle,
  Brain,
  Target,
  ArrowRight
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  exercise: Exercise | null;
  grade?: string;
  subject?: string;
  onApplyVariant: (exerciseId: string, updates: Partial<Exercise>) => void;
  onInsertAsNewExercise: (newExercise: Exercise) => void;
}

export const DuaDifferentiatorModal: React.FC<Props> = ({
  isOpen,
  onClose,
  exercise,
  grade = '2º Ano',
  subject = 'Estudo do Meio',
  onApplyVariant,
  onInsertAsNewExercise
}) => {
  const [loading, setLoading] = useState(false);
  const [variants, setVariants] = useState<DuaVariantResult | null>(null);
  const [selectedTier, setSelectedTier] = useState<DuaTier>('N1');

  const runDifferentiation = async () => {
    if (!exercise) return;
    setLoading(true);
    try {
      const data = await differentiateExerciseWithAI(exercise, grade, subject);
      setVariants(data);
    } catch (err) {
      console.error('Differentiation error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && exercise) {
      runDifferentiation();
    }
  }, [isOpen, exercise?.id]);

  if (!isOpen || !exercise) return null;

  const currentVariant =
    selectedTier === 'N1'
      ? variants?.n1_apoio
      : selectedTier === 'N2'
      ? variants?.n2_consolidacao
      : variants?.n3_desafio;

  const handleApplyToCurrent = () => {
    if (!currentVariant) return;

    const updates: Partial<Exercise> = {
      title: currentVariant.title,
      duaTier: selectedTier,
      content: {
        ...exercise.content,
        question: currentVariant.prompt,
        problemPrompt: currentVariant.prompt,
        contextText: currentVariant.prompt,
        wordBank: (currentVariant as any).wordBank || exercise.content?.wordBank,
        solution: currentVariant.solution || exercise.content?.solution
      }
    };

    if (selectedTier === 'N1' && (currentVariant as any).wordBank) {
      updates.type = 'fill_blank';
    }

    onApplyVariant(exercise.id, updates);
    onClose();
  };

  const handleInsertAsNew = () => {
    if (!currentVariant) return;

    const newExercise: Exercise = {
      id: `ex-${Date.now()}`,
      number: `${exercise.number || '1.'}${selectedTier}`,
      title: currentVariant.title,
      duaTier: selectedTier,
      type: selectedTier === 'N1' && (currentVariant as any).wordBank ? 'fill_blank' : exercise.type,
      content: {
        question: currentVariant.prompt,
        problemPrompt: currentVariant.prompt,
        contextText: currentVariant.prompt,
        wordBank: (currentVariant as any).wordBank,
        solution: currentVariant.solution
      }
    };

    onInsertAsNewExercise(newExercise);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Cabeçalho */}
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-gradient-to-r from-emerald-50 to-teal-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#15803D] text-white rounded-xl shadow-xs">
              <Dna className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 leading-tight">
                Diferenciador Pedagógico DUA (DL 54/2018)
              </h2>
              <p className="text-xs text-slate-600 font-medium">
                Geração de 3 patamares de acesso curricular: Apoio (N1), Consolidação (N2) e Desafio (N3)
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

        {/* Abas dos 3 Patamares DUA */}
        <div className="px-4 pt-3 border-b border-slate-200 bg-slate-50 flex gap-2">
          <button
            onClick={() => setSelectedTier('N1')}
            className={`px-3 py-2 text-xs font-extrabold rounded-t-xl border-t border-x flex items-center gap-1.5 cursor-pointer transition-colors ${
              selectedTier === 'N1'
                ? 'bg-white text-emerald-800 border-slate-200 border-b-white -mb-px shadow-2xs'
                : 'text-slate-600 border-transparent hover:text-slate-900'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span>Nível 1 • Apoio &amp; Andaime</span>
          </button>

          <button
            onClick={() => setSelectedTier('N2')}
            className={`px-3 py-2 text-xs font-extrabold rounded-t-xl border-t border-x flex items-center gap-1.5 cursor-pointer transition-colors ${
              selectedTier === 'N2'
                ? 'bg-white text-blue-800 border-slate-200 border-b-white -mb-px shadow-2xs'
                : 'text-slate-600 border-transparent hover:text-slate-900'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            <span>Nível 2 • Consolidação</span>
          </button>

          <button
            onClick={() => setSelectedTier('N3')}
            className={`px-3 py-2 text-xs font-extrabold rounded-t-xl border-t border-x flex items-center gap-1.5 cursor-pointer transition-colors ${
              selectedTier === 'N3'
                ? 'bg-white text-purple-800 border-slate-200 border-b-white -mb-px shadow-2xs'
                : 'text-slate-600 border-transparent hover:text-slate-900'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
            <span>Nível 3 • Desafio Cognitivo</span>
          </button>
        </div>

        {/* Corpo com a Pré-visualização do Patamar Selecionado */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 text-xs sm:text-sm">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
              <RefreshCw className="w-8 h-8 text-[#15803D] animate-spin" />
              <p className="font-bold text-slate-800">
                A IA está a calibrar os 3 patamares de acessibilidade DUA...
              </p>
              <p className="text-xs text-slate-500 max-w-xs">
                A criar andaimes de leitura para N1 e perguntas dedutivas para N3.
              </p>
            </div>
          ) : currentVariant ? (
            <div className="space-y-3">
              {/* Cartão de Visualização */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="font-extrabold text-sm text-slate-900">
                    {currentVariant.title}
                  </span>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                      selectedTier === 'N1'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        : selectedTier === 'N2'
                        ? 'bg-blue-50 text-blue-800 border-blue-300'
                        : 'bg-purple-50 text-purple-800 border-purple-300'
                    }`}
                  >
                    DUA {selectedTier}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                  {currentVariant.prompt}
                </p>

                {/* Se tiver WordBank para N1 */}
                {selectedTier === 'N1' && (currentVariant as any).wordBank && (
                  <div className="p-3 bg-emerald-50/50 border border-emerald-200 rounded-lg space-y-1.5">
                    <span className="text-[11px] font-bold text-emerald-900 uppercase tracking-wider block">
                      Caixa de Palavras de Apoio (Word Bank):
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(currentVariant as any).wordBank.map((w: string, i: number) => (
                        <span
                          key={i}
                          className="px-2.5 py-0.5 bg-white border border-emerald-300 rounded-md font-bold text-xs text-emerald-950 shadow-2xs"
                        >
                          {w}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Solução / Guia do Professor */}
                {currentVariant.solution && (
                  <div className="p-2.5 bg-amber-50/60 border border-amber-200 rounded-lg text-xs text-amber-950">
                    <span className="font-bold">🔑 Solução Esperada: </span>
                    <span>{currentVariant.solution}</span>
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>

        {/* Rodapé com Ações */}
        <div className="p-3 sm:p-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={runDifferentiation}
            disabled={loading}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Gerar Novas Variantes</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleInsertAsNew}
              disabled={loading || !currentVariant}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-800 flex items-center gap-1 cursor-pointer shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5 text-blue-600" />
              <span>Inserir como Nova Questão</span>
            </button>

            <button
              onClick={handleApplyToCurrent}
              disabled={loading || !currentVariant}
              className="px-3.5 py-1.5 rounded-lg bg-[#15803D] hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Aplicar Variante {selectedTier}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
