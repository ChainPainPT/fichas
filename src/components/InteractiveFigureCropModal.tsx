import React, { useState, useRef } from 'react';
import { FigureCropData } from '../types/worksheet';
import { CroppedPdfFigure } from './exercise-views/CroppedPdfFigure';
import { X, Crop, RotateCcw, Check, Maximize, ZoomIn } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  figureCrop: FigureCropData;
  documentPages: string[];
  exerciseTitle: string;
  onSaveCrop: (updatedCrop: FigureCropData) => void;
}

const DEFAULT_EM_CASA_CROP: [number, number, number, number] = [121, 95, 331, 502];

export const InteractiveFigureCropModal: React.FC<Props> = ({
  isOpen,
  onClose,
  figureCrop,
  documentPages,
  exerciseTitle,
  onSaveCrop
}) => {
  const [pageIndex, setPageIndex] = useState<number>(figureCrop?.pageIndex || 3);
  const [box2d, setBox2d] = useState<[number, number, number, number]>(
    figureCrop?.box2d || DEFAULT_EM_CASA_CROP
  );
  const [caption, setCaption] = useState<string>(
    figureCrop?.caption || 'Figura 1 — A Encruzilhada da Faringe e da Epiglote'
  );
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  if (!isOpen) return null;

  const totalPages = Math.max(1, documentPages.length);
  const safePageIdx = Math.min(Math.max(1, pageIndex), totalPages);
  const sourcePageUrl = documentPages[safePageIdx - 1] || figureCrop?.imageUrl || '';

  const [ymin, xmin, ymax, xmax] = box2d;

  const updateCoordinate = (index: 0 | 1 | 2 | 3, value: number) => {
    const clamped = Math.max(0, Math.min(1000, Math.round(value)));
    const next: [number, number, number, number] = [...box2d] as [number, number, number, number];
    next[index] = clamped;
    // Garantir dimensão mínima de 40 unidades (4%)
    if (index === 0 && next[0] > next[2] - 40) next[0] = next[2] - 40;
    if (index === 2 && next[2] < next[0] + 40) next[2] = next[0] + 40;
    if (index === 1 && next[1] > next[3] - 40) next[1] = next[3] - 40;
    if (index === 3 && next[3] < next[1] + 40) next[3] = next[1] + 40;
    setBox2d(next);
  };

  const handleExpandMargin = (delta: number) => {
    setBox2d([
      Math.max(0, ymin - delta),
      Math.max(0, xmin - delta),
      Math.min(1000, ymax + delta),
      Math.min(1000, xmax + delta)
    ]);
  };

  const getRelativeCoords = (clientX: number, clientY: number) => {
    if (!containerRef.current) return null;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const x = Math.max(0, Math.min(1000, Math.round(((clientX - rect.left) / rect.width) * 1000)));
    const y = Math.max(0, Math.min(1000, Math.round(((clientY - rect.top) / rect.height) * 1000)));
    return { x, y };
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const pt = getRelativeCoords(e.clientX, e.clientY);
    if (!pt) return;
    setIsDragging(true);
    setDragStart(pt);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !dragStart) return;
    const pt = getRelativeCoords(e.clientX, e.clientY);
    if (!pt) return;
    const newXmin = Math.min(dragStart.x, pt.x);
    const newXmax = Math.max(dragStart.x, pt.x);
    const newYmin = Math.min(dragStart.y, pt.y);
    const newYmax = Math.max(dragStart.y, pt.y);
    if (newXmax - newXmin >= 40 && newYmax - newYmin >= 40) {
      setBox2d([newYmin, newXmin, newYmax, newXmax]);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setDragStart(null);
  };

  const handleSave = () => {
    onSaveCrop({
      ...figureCrop,
      pageIndex: safePageIdx,
      box2d,
      caption: caption.trim() || undefined
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/70 backdrop-blur-xs no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Editor Interativo de Recorte de Ilustração do PDF"
    >
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Cabeçalho */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-900 text-white">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300">
              <Crop className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold tracking-tight">
                Ajuste Manual da Caixa de Recorte sobre o PDF (Interactive Cropper)
              </h2>
              <p className="text-[11px] text-slate-300">
                Desenha com o rato sobre a página original do PDF ou ajusta as margens milimétricas [ymin, xmin, ymax, xmax]
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar editor de recorte"
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Corpo */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 bg-slate-50">
          {/* Coluna Esquerda (7 cols): Página Original do PDF com Retângulo Interativo */}
          <div className="lg:col-span-7 flex flex-col space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-white px-3 py-2 rounded-xl border border-slate-200">
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold text-slate-700">Página do PDF:</span>
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const pNum = idx + 1;
                    return (
                      <button
                        key={pNum}
                        type="button"
                        onClick={() => setPageIndex(pNum)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                          safePageIdx === pNum
                            ? 'bg-[#1E3A8A] text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        Pág. {pNum}
                      </button>
                    );
                  })}
                </div>
              </div>
              <span className="text-[11px] text-slate-500 font-medium">
                💡 Clica e arrasta na página abaixo para desenhar um novo recorte
              </span>
            </div>

            <div className="flex-1 bg-slate-200/80 rounded-xl border border-slate-300 p-3 flex items-center justify-center overflow-auto">
              {sourcePageUrl ? (
                <div
                  ref={containerRef}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                  className="relative inline-block select-none cursor-crosshair shadow-lg border border-slate-400 bg-white max-w-full"
                >
                  <img
                    src={sourcePageUrl}
                    alt={`Página ${safePageIdx} do PDF original`}
                    draggable={false}
                    className="max-h-[54vh] w-auto block pointer-events-none"
                  />
                  {/* Máscara Escurecida Fora do Recorte + Caixa de Seleção */}
                  <div
                    style={{
                      top: `${ymin / 10}%`,
                      left: `${xmin / 10}%`,
                      height: `${(ymax - ymin) / 10}%`,
                      width: `${(xmax - xmin) / 10}%`
                    }}
                    className="absolute border-2 border-amber-500 bg-amber-400/15 shadow-[0_0_0_9999px_rgba(15,23,42,0.42)] pointer-events-none flex items-start justify-between p-1"
                  >
                    <span className="px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 font-mono text-[9px] font-extrabold shadow-xs">
                      box2d: [{ymin}, {xmin}, {ymax}, {xmax}]
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-center p-8 text-xs text-slate-500">
                  Nenhuma imagem de página disponível para pré-visualização.
                </div>
              )}
            </div>
          </div>

          {/* Coluna Direita (5 cols): Pré-visualização em Tempo Real + Sliders Milimétricos */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <ZoomIn className="w-3.5 h-3.5 text-[#1E3A8A]" />
                  Resultado do Recorte na Folha A4:
                </h3>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleExpandMargin(20)}
                    className="px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                    title="Alargar margem do recorte em 2%"
                  >
                    <Maximize className="w-3 h-3" />
                    <span>+Margem</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBox2d(DEFAULT_EM_CASA_CROP)}
                    className="px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                    title="Repor coordenadas originais da figura"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Repor Padrão</span>
                  </button>
                </div>
              </div>

              <CroppedPdfFigure
                figureCrop={{ pageIndex: safePageIdx, box2d, caption }}
                documentPages={documentPages}
                alt={exerciseTitle}
              />
            </div>

            {/* Sliders de Ajuste Fino (0..1000) */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Ajuste Fino das Margens (Escala 0–1000):
              </h3>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="flex justify-between font-semibold text-slate-700 mb-1">
                    <span>Topo (ymin):</span>
                    <span className="font-mono text-indigo-700">{ymin}</span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={950}
                    value={ymin}
                    onChange={(e) => updateCoordinate(0, Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div>
                  <label className="flex justify-between font-semibold text-slate-700 mb-1">
                    <span>Fundo (ymax):</span>
                    <span className="font-mono text-indigo-700">{ymax}</span>
                  </label>
                  <input
                    type="range"
                    min={50}
                    max={1000}
                    value={ymax}
                    onChange={(e) => updateCoordinate(2, Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div>
                  <label className="flex justify-between font-semibold text-slate-700 mb-1">
                    <span>Esquerda (xmin):</span>
                    <span className="font-mono text-indigo-700">{xmin}</span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={950}
                    value={xmin}
                    onChange={(e) => updateCoordinate(1, Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div>
                  <label className="flex justify-between font-semibold text-slate-700 mb-1">
                    <span>Direita (xmax):</span>
                    <span className="font-mono text-indigo-700">{xmax}</span>
                  </label>
                  <input
                    type="range"
                    min={50}
                    max={1000}
                    value={xmax}
                    onChange={(e) => updateCoordinate(3, Number(e.target.value))}
                    className="w-full accent-indigo-600 cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Legenda Científica da Ilustração:
                </label>
                <input
                  type="text"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs"
                  placeholder="Ex: Figura 1 — A Encruzilhada da Faringe e da Epiglote"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Rodapé */}
        <div className="px-5 py-3 bg-white border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs font-mono text-slate-500">
            Coordenadas Gemini Vision: box2d: [{ymin}, {xmin}, {ymax}, {xmax}] • Página {safePageIdx}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-bold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-4 py-1.5 rounded-xl bg-[#1E3A8A] hover:bg-blue-900 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Check className="w-4 h-4" />
              <span>Aplicar Recorte na Ficha A4</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
