import React, { useState, useEffect } from 'react';
import { WorksheetConfig, Exercise } from '../types/worksheet';
import { ExerciseRenderer } from './exercise-views/ExerciseRenderer';
import { getExerciseSolutionInfo } from '../utils/teacher-solutions';
import { getNeuroPalette } from '../utils/neuro-palettes';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Monitor,
  CheckCircle2,
  Eye,
  EyeOff,
  ZoomIn,
  Sparkles
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  config: WorksheetConfig;
  initialExerciseIndex?: number;
  onApplyVariant: (exerciseId: string, updated: Exercise) => void;
  onOpenCropModal?: (exercise: Exercise) => void;
}

export const ClassroomFocusModal: React.FC<Props> = ({
  isOpen,
  onClose,
  config,
  initialExerciseIndex = 0,
  onApplyVariant,
  onOpenCropModal
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialExerciseIndex);
  const [showSolutionOnBoard, setShowSolutionOnBoard] = useState(false);
  const [zoomScale, setZoomScale] = useState<'base' | 'lg'>('lg');
  const [showReadingRuler, setShowReadingRuler] = useState(false);
  const [rulerY, setRulerY] = useState<number>(260);

  useEffect(() => {
    setCurrentIndex(initialExerciseIndex);
  }, [initialExerciseIndex, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        setCurrentIndex((prev) => Math.min((config.exercises?.length || 1) - 1, prev + 1));
      }
      if (e.key === 'ArrowLeft') {
        setCurrentIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, config.exercises?.length, onClose]);

  if (!isOpen || !config.exercises || config.exercises.length === 0) return null;

  const safeIndex = Math.min(Math.max(0, currentIndex), config.exercises.length - 1);
  const activeExercise = config.exercises[safeIndex];
  const solution = getExerciseSolutionInfo(activeExercise);
  const palette = getNeuroPalette(config.neuroPalette || 'salvia_zen');

  const neuroVars = {
    '--neuro-paper-bg': palette.paperBg,
    '--neuro-card-bg': palette.cardBg,
    '--neuro-surface-tint': palette.surfaceTint,
    '--neuro-border': palette.borderCalm,
    '--neuro-accent': palette.accentCalm,
    '--neuro-accent-soft': palette.accentSoftBg,
    '--neuro-text': palette.textPrimary
  } as React.CSSProperties;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-slate-950/90 backdrop-blur-sm no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Modo Quadro Interativo e Foco de Aula"
      onMouseMove={(e) => {
        if (showReadingRuler) {
          setRulerY(e.clientY);
        }
      }}
    >
      {/* Régua de Leitura DUA (Acompanha o cursor verticalmente quando ativada) */}
      {showReadingRuler && (
        <div
          style={{ top: `${Math.max(70, rulerY - 26)}px` }}
          className="fixed left-0 right-0 h-14 bg-amber-300/25 border-y-2 border-amber-400 pointer-events-none z-50 transition-none"
        />
      )}

      {/* Barra Superior do Quadro Interativo */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 bg-slate-900 text-white border-b border-slate-800">
        <div className="flex items-center gap-3">
          <span className="p-2 rounded-xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-300">
            <Monitor className="w-5 h-5" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-extrabold tracking-tight">
                Modo Quadro Interativo • Foco de Aula (DUA / PHDA)
              </h2>
              <span className="px-2 py-0.5 rounded-md bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 text-[11px] font-bold">
                Questão {safeIndex + 1} de {config.exercises.length}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Projeta 1 exercício de cada vez sem distrações visuais • Usa as setas ⬅ ➡ do teclado para avançar
            </p>
          </div>
        </div>

        {/* Controlos Pedagógicos de Sala de Aula */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Botão Régua de Leitura DUA */}
          <button
            type="button"
            onClick={() => setShowReadingRuler(!showReadingRuler)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
              showReadingRuler
                ? 'bg-amber-400 text-slate-950 border-amber-300'
                : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{showReadingRuler ? 'Régua Leitura: ON' : 'Régua de Leitura'}</span>
          </button>

          {/* Botão Tamanho de Letra Quadro */}
          <button
            type="button"
            onClick={() => setZoomScale(zoomScale === 'lg' ? 'base' : 'lg')}
            className="px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
            <span>Fonte: {zoomScale === 'lg' ? 'Ampliada (18px)' : 'Normal (16px)'}</span>
          </button>

          {/* Botão Revelar / Ocultar Solução no Quadro */}
          <button
            type="button"
            onClick={() => setShowSolutionOnBoard(!showSolutionOnBoard)}
            className={`px-3.5 py-1.5 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors ${
              showSolutionOnBoard
                ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-sm'
                : 'bg-emerald-950/80 text-emerald-300 border-emerald-700 hover:bg-emerald-900'
            }`}
          >
            {showSolutionOnBoard ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>
              {showSolutionOnBoard ? 'Ocultar Correção no Quadro' : 'Revelar Correção no Quadro'}
            </span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Sair do modo quadro interativo"
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer ml-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Área Central do Exercício em Foco */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-8 flex flex-col items-center justify-start">
        <div
          style={neuroVars}
          className="w-full max-w-4xl rounded-2xl shadow-2xl border-2 border-slate-300 p-6 sm:p-8 a4-sheet transition-all"
        >
          {/* Navegação Rápida por Pílulas de Exercício */}
          <div className="flex flex-wrap items-center gap-1.5 pb-4 mb-5 border-b border-slate-300/80">
            {config.exercises.map((ex, idx) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer transition-all ${
                  idx === safeIndex
                    ? 'bg-[#1E3A8A] text-white shadow-xs scale-105'
                    : 'bg-white/80 text-slate-700 border border-slate-300 hover:bg-white'
                }`}
              >
                {ex.groupLabel || ex.number}
              </button>
            ))}
          </div>

          {/* Exercício Renderizado com Suporte a Troca de Variantes A/B/C em Tempo Real */}
          <ExerciseRenderer
            exercise={activeExercise}
            index={safeIndex}
            totalExercises={config.exercises.length}
            fontSizeScale={zoomScale}
            themeColor={config.themeColor}
            grade={config.grade}
            accommodationProfile={config.accommodationProfile}
            highlightActionVerbs={config.highlightActionVerbs}
            documentPages={config.documentPages}
            showVariantExplanation={true}
            teacherKeyMode={showSolutionOnBoard}
            onApplyVariant={onApplyVariant}
            onOpenCropModal={onOpenCropModal}
          />

          {/* Painel Extra de Passos Detalhados quando a Correção está Visível no Quadro */}
          {showSolutionOnBoard && (
            <div className="mt-5 p-4 rounded-xl bg-emerald-900 text-white border-2 border-emerald-400 shadow-lg space-y-2 animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Resolução Passo-a-Passo para Explicação à Turma ({solution.pointsLabel}):
                </span>
              </div>
              <ul className="space-y-1 text-sm text-emerald-50 list-disc list-inside">
                {solution.detailedSteps.map((step, i) => (
                  <li key={i} className="leading-relaxed">
                    {step}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Barra Inferior de Navegação Anterior / Seguinte */}
      <div className="px-6 py-3 bg-slate-900 border-t border-slate-800 flex items-center justify-between text-white">
        <button
          type="button"
          disabled={safeIndex === 0}
          onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Exercício Anterior</span>
        </button>

        <span className="text-xs text-slate-300 font-semibold">
          {activeExercise.groupLabel ? `${activeExercise.groupLabel} — ` : `${activeExercise.number} `}
          {activeExercise.title}
        </span>

        <button
          type="button"
          disabled={safeIndex === config.exercises.length - 1}
          onClick={() =>
            setCurrentIndex((prev) => Math.min(config.exercises.length - 1, prev + 1))
          }
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <span>Exercício Seguinte</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
