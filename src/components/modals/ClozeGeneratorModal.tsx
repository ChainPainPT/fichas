import React, { useState } from 'react';
import { Exercise } from '../../types/worksheet';
import { generateClozeWithAI, ClozeResult } from '../../services/ai-studio-service';
import {
  FileText,
  Sparkles,
  Check,
  RefreshCw,
  X,
  BookOpen,
  HelpCircle,
  Plus
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  grade?: string;
  subject?: string;
  onInsertExercise: (exercise: Exercise) => void;
}

export const ClozeGeneratorModal: React.FC<Props> = ({
  isOpen,
  onClose,
  grade = '2º Ano',
  subject = 'Estudo do Meio',
  onInsertExercise
}) => {
  const [topic, setTopic] = useState('Sistemas do Corpo Humano — Respiração e Circulação');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ClozeResult | null>(null);

  const quickTopics = [
    'Sistemas do Corpo Humano (Respiração e Digestão)',
    'O Ciclo da Água e as Nuvens',
    'Animais da Ria Formosa e Seus Habitats',
    'Matemática: Compras no Mercado e Trocos em Euros (€)',
    'A Comunidade e as Profissões na Escola'
  ];

  const handleGenerate = async (selectedTopic?: string) => {
    const query = selectedTopic || topic;
    setLoading(true);
    try {
      const data = await generateClozeWithAI(query, grade, subject);
      setResult(data);
    } catch (err) {
      console.error('Cloze generation error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInsert = () => {
    if (!result) return;

    const newExercise: Exercise = {
      id: `ex-${Date.now()}`,
      number: 'Novo',
      title: result.title,
      type: 'fill_blank',
      domainTag: 'Compreensão & Vocabulário',
      duaTier: 'N1',
      content: {
        contextText: result.storyContext,
        sentencesWithBlanks: result.sentencesWithBlanks,
        wordBank: result.wordBank,
        fillSolutions: result.fillSolutions,
        solution: result.fillSolutions.join(', ')
      }
    };

    onInsertExercise(newExercise);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Cabeçalho */}
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-gradient-to-r from-blue-50 to-indigo-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#1E3A8A] text-white rounded-xl shadow-xs">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 leading-tight">
                Gerador de Textos com Lacunas (Cloze) &amp; Apoio PLNM
              </h2>
              <p className="text-xs text-slate-600 font-medium">
                Cria textos com bancos de palavras e glossários acessíveis para alunos e PLNM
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

        {/* Corpo */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 text-xs sm:text-sm">
          {/* Seletor de Tema / Input */}
          <div className="space-y-2">
            <label className="font-extrabold text-xs text-slate-800 uppercase tracking-wider block">
              Tema ou Conteúdo Curricular:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Ex: O Coração e o Sangue, As Estações do Ano, O Rio Tejo..."
                className="flex-1 px-3 py-2 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={() => handleGenerate()}
                disabled={loading || !topic.trim()}
                className="px-4 py-2 bg-[#1E3A8A] hover:bg-blue-900 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>Gerar com IA</span>
              </button>
            </div>

            {/* Sugestões Rápidas */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className="text-[11px] font-bold text-slate-400 self-center">Sugestões:</span>
              {quickTopics.map((t, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setTopic(t);
                    handleGenerate(t);
                  }}
                  className="px-2 py-0.5 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 border border-slate-200 rounded-lg text-[10.5px] font-medium text-slate-700 cursor-pointer transition-colors"
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Resultado / Pré-visualização */}
          {loading ? (
            <div className="py-10 flex flex-col items-center justify-center text-center space-y-3">
              <RefreshCw className="w-8 h-8 text-[#1E3A8A] animate-spin" />
              <p className="font-bold text-slate-800">
                A IA está a calibrar as lacunas e o vocabulário PLNM...
              </p>
              <p className="text-xs text-slate-500 max-w-xs">
                A equilibrar as frases para não sobrecarregar a leitura dos alunos.
              </p>
            </div>
          ) : result ? (
            <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-3.5">
              <div className="pb-2 border-b border-slate-100 flex items-center justify-between">
                <span className="font-extrabold text-sm text-slate-900">
                  {result.title}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-50 text-blue-800 border border-blue-200 rounded-full">
                  Texto com Lacunas (Cloze)
                </span>
              </div>

              {result.storyContext && (
                <p className="text-xs text-slate-700 italic bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  "{result.storyContext}"
                </p>
              )}

              {/* Frases com lacunas */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
                  Frases para Preenchimento:
                </span>
                {result.sentencesWithBlanks.map((sent, sIdx) => (
                  <div key={sIdx} className="p-2 rounded bg-slate-50/70 border border-slate-200/80 text-xs text-slate-800">
                    <span className="font-bold text-slate-500 mr-1.5">{String.fromCharCode(97 + sIdx)})</span>
                    <span>{sent}</span>
                  </div>
                ))}
              </div>

              {/* Caixa de Palavras de Apoio */}
              {result.wordBank && (
                <div className="p-3 bg-emerald-50/50 border border-emerald-200 rounded-xl space-y-1.5">
                  <span className="text-[11px] font-extrabold text-emerald-900 uppercase tracking-wider block">
                    Caixa de Palavras de Apoio (Word Bank):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {result.wordBank.map((word, wIdx) => (
                      <span
                        key={wIdx}
                        className="px-2.5 py-0.5 bg-white border border-emerald-300 rounded-lg font-bold text-xs text-emerald-950 shadow-2xs"
                      >
                        {word}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Mini-Glossário PLNM */}
              {result.miniGlossary && result.miniGlossary.length > 0 && (
                <div className="p-3 bg-blue-50/50 border border-blue-200 rounded-xl space-y-2">
                  <span className="text-[11px] font-extrabold text-blue-900 uppercase tracking-wider flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-blue-700" />
                    <span>Mini-Glossário de Apoio à Leitura / PLNM:</span>
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {result.miniGlossary.map((g, gIdx) => (
                      <div key={gIdx} className="bg-white p-2 rounded-lg border border-blue-200/80 text-[11px]">
                        <span className="font-bold text-blue-950 block">{g.word}:</span>
                        <span className="text-slate-600">{g.simpleDefinition}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="py-8 text-center text-slate-500 space-y-1">
              <p className="font-bold text-xs">Escreve um tema acima ou clica numa sugestão para gerar.</p>
              <p className="text-[11px]">A IA criará um exercício completo pronto para impressão A4.</p>
            </div>
          )}
        </div>

        {/* Rodapé */}
        <div className="p-3 sm:p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            Cancelar
          </button>

          <button
            onClick={handleInsert}
            disabled={!result || loading}
            className="px-4 py-1.5 rounded-lg bg-[#15803D] hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            <span>Inserir Exercício na Folha A4</span>
          </button>
        </div>
      </div>
    </div>
  );
};
