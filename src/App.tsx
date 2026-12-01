import React, { useState, useEffect } from 'react';
import {
  WorksheetConfig,
  Exercise,
  ExerciseType,
  VisualDiagramType,
  Subject,
  GradeLevel,
  FigureCropData
} from './types/worksheet';
import { STARTER_TEMPLATES } from './utils/pt-curriculum';
import {
  normalizeExercises,
  computeMultimodalSummary,
  parseRawTextToExercises,
  extractPedagogoMetadata
} from './utils/parser';
import { decodeFichaTransferHash } from './utils/editorial-clean';
import { SidebarEditor } from './components/SidebarEditor';
import { WorksheetPreview } from './components/WorksheetPreview';
import { FormattingToolbar } from './components/FormattingToolbar';
import { ExerciseEditorModal } from './components/ExerciseEditorModal';
import { WorksheetAuditModal } from './components/modals/WorksheetAuditModal';
import { DuaDifferentiatorModal } from './components/modals/DuaDifferentiatorModal';
import { ClozeGeneratorModal } from './components/modals/ClozeGeneratorModal';
import { GitHubVariantsStudioModal } from './components/GitHubVariantsStudioModal';
import { InteractiveFigureCropModal } from './components/InteractiveFigureCropModal';
import { ClassroomFocusModal } from './components/ClassroomFocusModal';
import { getVariantsForExercise } from './utils/layout-variants-catalog';
import { exportWorksheetToDocx } from './utils/docx-exporter';
import { applyLiveA4BalanceBeforePrint } from './utils/a4-space-balancer';
import { PanelLeftOpen, RotateCcw } from 'lucide-react';

const STORAGE_KEY = 'fichacriativa_layout_state_v6';

interface ErrorBoundaryProps {
  onReset: () => void;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class PreviewErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="my-10 p-6 bg-white rounded-2xl border border-slate-200 shadow-sm max-w-md text-center space-y-3">
          <h2 className="text-base font-bold text-slate-800">
            A recuperar a estrutura visual da ficha...
          </h2>
          <p className="text-xs text-slate-600">
            Detetámos um formato inesperado num dos blocos. Clica abaixo para restaurar a folha A4.
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false });
              this.props.onReset();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1E3A8A] text-white text-xs font-bold rounded-xl cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restaurar Visualização A4</span>
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [config, setConfig] = useState<WorksheetConfig>(() => {
    try {
      localStorage.removeItem('fichacriativa_layout_state_v1');
      localStorage.removeItem('fichacriativa_layout_state_v2');
      localStorage.removeItem('fichacriativa_layout_state_v3');
      localStorage.removeItem('fichacriativa_layout_state_v4');
      localStorage.removeItem('fichacriativa_layout_state_v5');

      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.exercises)) {
          const safeExercises = normalizeExercises(parsed.exercises);
          if (safeExercises.length > 0) {
            return {
              ...STARTER_TEMPLATES.sistemas_corpo_humano_4ano,
              ...parsed,
              evaluationMode: parsed.evaluationMode === 'qualitative' ? 'none' : (parsed.evaluationMode || 'none'),
              showTeacherSignature: false,
              showGuardianSignature: false,
              showDuaRubric: false,
              selfAssessment: undefined,
              neuroPalette: parsed.neuroPalette || 'salvia_zen',
              editorialCleanMode: parsed.editorialCleanMode !== false,
              detectedSummary: parsed.detectedSummary || computeMultimodalSummary(safeExercises),
              exercises: safeExercises
            };
          }
        }
      }
    } catch {
      // ignore storage errors
    }
    return STARTER_TEMPLATES.sistemas_corpo_humano_4ano;
  });

  const [isEditMode, setIsEditMode] = useState(true);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [isClozeModalOpen, setIsClozeModalOpen] = useState(false);
  const [differentiatingExercise, setDifferentiatingExercise] = useState<Exercise | null>(null);
  const [importNotification, setImportNotification] = useState<string | null>(null);
  const [measuredPages, setMeasuredPages] = useState<number>(1);
  const [isGitHubStudioOpen, setIsGitHubStudioOpen] = useState(false);
  const [showVariantExplanation, setShowVariantExplanation] = useState(true);
  const [teacherKeyMode, setTeacherKeyMode] = useState(false);
  const [croppingExercise, setCroppingExercise] = useState<Exercise | null>(null);
  const [classroomFocusIndex, setClassroomFocusIndex] = useState<number | null>(null);

  useEffect(() => {
    const handleIncomingMarkdown = (payload: {
      title?: string;
      subtitle?: string;
      introBanner?: string;
      markdown?: string;
      subject?: string;
      grade?: string;
    }) => {
      if (!payload?.markdown) return;
      try {
        const text = payload.markdown;
        const parsed = normalizeExercises(parseRawTextToExercises(text), text);
        const meta = extractPedagogoMetadata(text);
        const normalizeText = (v?: string) =>
          (v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const inferSubject = (raw?: string): Subject | undefined => {
          const s = normalizeText(raw);
          if (s.includes('mat')) return 'Matemática';
          if (s.includes('port')) return 'Português';
          if (s.includes('estudo') || s.includes('meio')) return 'Estudo do Meio';
          if (s.includes('ingl')) return 'Inglês';
          return undefined;
        };
        const inferGrade = (raw?: string): GradeLevel | undefined => {
          const g = normalizeText(raw);
          if (/\b1\s*[º°]?\s*ano\b|\b1\s*[º°]/.test(g)) return '1º Ano';
          if (/\b2\s*[º°]?\s*ano\b|\b2\s*[º°]/.test(g)) return '2º Ano';
          if (/\b3\s*[º°]?\s*ano\b|\b3\s*[º°]/.test(g)) return '3º Ano';
          if (/\b4\s*[º°]?\s*ano\b|\b4\s*[º°]/.test(g)) return '4º Ano';
          return undefined;
        };
        const cleanPayloadTitle =
          payload.title && !payload.title.includes('...') ? payload.title.trim() : undefined;
        const resolvedTitle = cleanPayloadTitle || meta.title || 'Ficha de Trabalho';
        const inferredSubject =
          inferSubject(payload.subject) || inferSubject(cleanPayloadTitle) || meta.subject;
        const inferredGrade =
          inferGrade(payload.grade) || inferGrade(cleanPayloadTitle) || meta.grade;

        if (parsed.length > 0) {
          setConfig((prev) => ({
            ...prev,
            id: `ws-pedagogo-${Date.now()}`,
            title: resolvedTitle,
            subject: inferredSubject || prev.subject,
            grade: inferredGrade || prev.grade,
            term: '1.º Ciclo do Ensino Básico',
            subtitle: (payload.subtitle ?? meta.subtitle ?? '').trim() || undefined,
            introBanner: (payload.introBanner ?? meta.introBanner ?? '').trim() || undefined,
            editorialCleanMode: true,
            documentPages: [],
            detectedSummary: computeMultimodalSummary(parsed),
            exercises: parsed
          }));
          setImportNotification(`Ficha importada com sucesso do Pedagogo.ai (${parsed.length} exercícios formatados em A4)!`);
          setTimeout(() => setImportNotification(null), 5000);
        }
      } catch (err) {
        console.error('[FichaCriativa] Erro ao importar do Pedagogo:', err);
      }
    };

    // 0. Verificar ponte direta via #payload= Base64URL no hash da URL (funciona mesmo em file://)
    try {
      if (typeof window !== 'undefined' && window.location.hash && window.location.hash.includes('payload=')) {
        const payload = decodeFichaTransferHash<{
          title?: string;
          subtitle?: string;
          introBanner?: string;
          markdown?: string;
          subject?: string;
          grade?: string;
        }>(window.location.hash);
        if (payload?.markdown) {
          handleIncomingMarkdown(payload);
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      }
    } catch (_) {}

    // 1. Verificar se há transferência pendente no localStorage
    try {
      const pending = localStorage.getItem('fichacriativa_pedagogo_transfer');
      if (pending) {
        const payload = JSON.parse(pending);
        if (payload?.timestamp && Date.now() - payload.timestamp < 10 * 60 * 1000) {
          handleIncomingMarkdown(payload);
          localStorage.removeItem('fichacriativa_pedagogo_transfer');
        }
      }
    } catch (_) {}

    // 2. Ouvir canal BroadcastChannel
    let bc: BroadcastChannel | null = null;
    try {
      bc = new BroadcastChannel('fichacriativa_channel');
      bc.onmessage = (event) => {
        if (event.data?.type === 'LOAD_PEDAGOGO_PAYLOAD') {
          handleIncomingMarkdown(event.data.payload);
        }
      };
    } catch (_) {}

    // 3. Ouvir postMessage
    const onMessage = (event: MessageEvent) => {
      if (event.data?.type === 'LOAD_PEDAGOGO_PAYLOAD') {
        handleIncomingMarkdown(event.data.payload);
      }
    };
    window.addEventListener('message', onMessage);

    return () => {
      bc?.close();
      window.removeEventListener('message', onMessage);
    };
  }, []);

  useEffect(() => {
    try {
      // Avoid storing huge base64 documentPages in localStorage if over quota
      const { documentPages, ...rest } = config;
      const lightPages = (documentPages || []).filter((p) => !p.startsWith('data:') || p.length < 120000);
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...rest, documentPages: lightPages }));
    } catch {
      // ignore quota errors
    }
  }, [config]);

  const handleUpdateConfig = (updates: Partial<WorksheetConfig>) => {
    setConfig((prev) => {
      const next = { ...prev, ...updates };
      if (updates.exercises) {
        next.exercises = normalizeExercises(updates.exercises);
        next.detectedSummary = updates.detectedSummary || computeMultimodalSummary(next.exercises);
      }
      return next;
    });
  };

  // Apply a specific layout variant to a single exercise
  const handleApplyExerciseVariant = (exerciseId: string, updatedExercise: Exercise) => {
    setConfig((prev) => {
      const updatedList = prev.exercises.map((ex) =>
        ex.id === exerciseId ? updatedExercise : ex
      );
      return {
        ...prev,
        detectedSummary: computeMultimodalSummary(updatedList),
        exercises: updatedList
      };
    });
  };

  // Apply a global variant preset (0 = Variante A, 1 = Variante B, 2 = Variante C) across all exercises
  const handleApplyGlobalPreset = (variantIndex: 0 | 1 | 2) => {
    setConfig((prev) => {
      const updatedList = prev.exercises.map((ex) => {
        const variants = getVariantsForExercise(ex);
        const chosen = variants[variantIndex] || variants[0];
        return chosen ? chosen.applyToExercise(ex) : ex;
      });
      return {
        ...prev,
        detectedSummary: computeMultimodalSummary(updatedList),
        exercises: updatedList
      };
    });
  };

  // Change visual component type of an exercise while preserving its original content
  const handleChangeExerciseType = (id: string, newType: ExerciseType) => {
    setConfig((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex) => {
        if (ex.id !== id) return ex;
        const safeContent = ex.content || {};
        const rawTextFallback =
          safeContent.contextText ||
          safeContent.readingText ||
          safeContent.problemPrompt ||
          safeContent.questionPrompt ||
          safeContent.question ||
          safeContent.sampleText ||
          safeContent.drawingPrompt ||
          ex.title;

        return {
          ...ex,
          type: newType,
          content: {
            ...safeContent,
            readingText: safeContent.readingText || rawTextFallback,
            problemPrompt: safeContent.problemPrompt || rawTextFallback,
            questionPrompt: safeContent.questionPrompt || rawTextFallback,
            question: safeContent.question || rawTextFallback,
            sampleText: safeContent.sampleText || rawTextFallback,
            drawingPrompt: safeContent.drawingPrompt || rawTextFallback,
            responseLinesCount: safeContent.responseLinesCount || 2,
            lineCount: safeContent.lineCount || 2
          }
        };
      })
    }));
  };

  const handleChangeExerciseDiagram = (id: string, diagram: VisualDiagramType) => {
    setConfig((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex) =>
        ex.id === id ? { ...ex, visualDiagram: diagram } : ex
      )
    }));
  };

  const handleDeleteExercise = (id: string) => {
    setConfig((prev) => {
      const remaining = prev.exercises.filter((ex) => ex.id !== id);
      const renumbered = remaining.map((ex, idx) => ({
        ...ex,
        number: `${idx + 1}.`
      }));
      return {
        ...prev,
        detectedSummary: computeMultimodalSummary(renumbered),
        exercises: renumbered
      };
    });
  };

  const handleEditExercise = (exercise: Exercise) => {
    setEditingExercise(exercise);
    setIsModalOpen(true);
  };

  const handleSaveExercise = (updated: Exercise) => {
    setConfig((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex) => (ex.id === updated.id ? updated : ex))
    }));
  };

  const handleMoveExercise = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= config.exercises.length) return;
    setConfig((prev) => {
      const items = [...prev.exercises];
      const [moved] = items.splice(fromIndex, 1);
      items.splice(toIndex, 0, moved);
      return {
        ...prev,
        exercises: items.map((ex, idx) => ({ ...ex, number: `${idx + 1}.` }))
      };
    });
  };

  const handleTogglePageBreak = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex) =>
        ex.id === id ? { ...ex, forcePageBreakBefore: !ex.forcePageBreakBefore } : ex
      )
    }));
  };

  useEffect(() => {
    let restoreFn: (() => void) | null = null;
    const onBeforePrint = () => {
      if (restoreFn) restoreFn();
      const target = document.getElementById('worksheet-printable-area');
      restoreFn = applyLiveA4BalanceBeforePrint(target, {
        disabled: config?.spacingDensity === 'compact',
      });
    };
    const onAfterPrint = () => {
      if (restoreFn) {
        restoreFn();
        restoreFn = null;
      }
    };
    window.addEventListener('beforeprint', onBeforePrint);
    window.addEventListener('afterprint', onAfterPrint);
    return () => {
      window.removeEventListener('beforeprint', onBeforePrint);
      window.removeEventListener('afterprint', onAfterPrint);
      onAfterPrint();
    };
  }, [config?.spacingDensity]);

  const handlePrint = () => {
    const target = document.getElementById('worksheet-printable-area');
    const restore = applyLiveA4BalanceBeforePrint(target, {
      disabled: config?.spacingDensity === 'compact',
    });
    const cleanup = () => {
      restore();
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    setTimeout(cleanup, 1500);
  };

  const handleResetToSafeState = () => {
    setConfig(STARTER_TEMPLATES.sistemas_corpo_humano_4ano);
  };

  const handleApplyDuaVariant = (id: string, updates: Partial<Exercise>) => {
    setConfig((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex) => (ex.id === id ? { ...ex, ...updates } : ex))
    }));
  };

  const handleInsertExercise = (newEx: Exercise) => {
    setConfig((prev) => {
      const nextExercises = [...prev.exercises, newEx].map((ex, idx) => ({
        ...ex,
        number: `${idx + 1}.`
      }));
      return {
        ...prev,
        exercises: nextExercises
      };
    });
  };

  return (
    <div className="h-screen bg-slate-100 flex flex-col font-lexend text-slate-900 overflow-hidden">
      {/* Notificação Flutuante de Transferência do Pedagogo.ai */}
      {importNotification && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-[9999] bg-gradient-to-r from-purple-700 to-indigo-700 text-white px-5 py-2.5 rounded-2xl shadow-2xl border border-purple-300 flex items-center gap-2.5 text-xs font-bold animate-in fade-in slide-in-from-top-3">
          <span className="text-base">✨</span>
          <span>{importNotification}</span>
        </div>
      )}

      {/* BARRA COMPLETA FIXA NO TOPO - NUNCA SAI DO ECRÃ COM O SCROLL */}
      <FormattingToolbar
        config={config}
        onUpdateConfig={handleUpdateConfig}
        isEditMode={isEditMode}
        onToggleEditMode={() => setIsEditMode(!isEditMode)}
        onPrint={handlePrint}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        onOpenAuditModal={() => setIsAuditModalOpen(true)}
        onOpenClozeModal={() => setIsClozeModalOpen(true)}
        measuredPages={measuredPages}
      />

      <div className="flex-1 flex overflow-hidden relative">
        {!sidebarOpen && (
          <button
            onClick={() => setSidebarOpen(true)}
            title="Abrir painel de layout e design"
            aria-label="Abrir painel de layout e design"
            className="no-print absolute top-4 left-4 z-20 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl shadow-md text-slate-800 hover:text-[#1E3A8A] cursor-pointer flex items-center gap-2 text-xs font-bold"
          >
            <PanelLeftOpen className="w-4 h-4 text-[#1E3A8A]" />
            <span>Anexar &amp; Layout</span>
          </button>
        )}

        {sidebarOpen && (
          <SidebarEditor
            config={config}
            onUpdateConfig={handleUpdateConfig}
            onEditExercise={handleEditExercise}
            onChangeExerciseType={handleChangeExerciseType}
            onChangeExerciseDiagram={handleChangeExerciseDiagram}
            onDeleteExercise={handleDeleteExercise}
            onMoveExercise={handleMoveExercise}
            onCloseSidebar={() => setSidebarOpen(false)}
            onPrint={handlePrint}
            onOpenGitHubStudio={() => setIsGitHubStudioOpen(true)}
            onApplyGlobalPreset={handleApplyGlobalPreset}
          />
        )}

        <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden relative bg-slate-200/70 print:bg-white">
          <main
            id="a4-preview-scroll-container"
            className="flex-1 overflow-y-auto px-2 sm:px-6 flex justify-center print:p-0 scroll-smooth relative"
          >
            <PreviewErrorBoundary onReset={handleResetToSafeState}>
              <WorksheetPreview
                config={config}
                isEditMode={isEditMode}
                onUpdateConfig={handleUpdateConfig}
                showVariantExplanation={showVariantExplanation}
                teacherKeyMode={teacherKeyMode}
                onApplyVariant={handleApplyExerciseVariant}
                onOpenCropModal={(ex) => setCroppingExercise(ex)}
                onFocusInClassroom={(idx) => setClassroomFocusIndex(idx)}
                onEditExercise={handleEditExercise}
                onDeleteExercise={handleDeleteExercise}
                onMoveUpExercise={(idx) => handleMoveExercise(idx, idx - 1)}
                onMoveDownExercise={(idx) => handleMoveExercise(idx, idx + 1)}
                onTogglePageBreak={handleTogglePageBreak}
                onChangeDiagram={handleChangeExerciseDiagram}
                onDifferentiateDua={(ex) => setDifferentiatingExercise(ex)}
                onMeasuredPagesChange={(pages) => setMeasuredPages(pages)}
              />
            </PreviewErrorBoundary>
          </main>
        </div>
      </div>

      <ExerciseEditorModal
        exercise={editingExercise}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveExercise}
      />

      {/* Superpoder 1: Auditoria & Crítica Editorial A4 */}
      <WorksheetAuditModal
        isOpen={isAuditModalOpen}
        onClose={() => setIsAuditModalOpen(false)}
        config={config}
        onUpdateConfig={handleUpdateConfig}
        onTogglePageBreak={handleTogglePageBreak}
      />

      {/* Superpoder 2: Diferenciador Pedagógico DUA (N1 / N2 / N3) */}
      <DuaDifferentiatorModal
        isOpen={Boolean(differentiatingExercise)}
        onClose={() => setDifferentiatingExercise(null)}
        exercise={differentiatingExercise}
        grade={config.grade}
        subject={config.subject}
        onApplyVariant={handleApplyDuaVariant}
        onInsertAsNewExercise={handleInsertExercise}
      />

      {/* Superpoder 3: Gerador de Textos com Lacunas (Cloze) & Apoio PLNM */}
      <ClozeGeneratorModal
        isOpen={isClozeModalOpen}
        onClose={() => setIsClozeModalOpen(false)}
        grade={config.grade}
        subject={config.subject}
        onInsertExercise={handleInsertExercise}
      />

      <GitHubVariantsStudioModal
        isOpen={isGitHubStudioOpen}
        onClose={() => setIsGitHubStudioOpen(false)}
        config={config}
        onApplyExerciseVariant={handleApplyExerciseVariant}
        onApplyGlobalPreset={handleApplyGlobalPreset}
        showVariantAnnotationsOnSheet={showVariantExplanation}
        onToggleVariantAnnotationsOnSheet={setShowVariantExplanation}
      />
    </div>
  );
}
