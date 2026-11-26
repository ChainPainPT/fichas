import React from 'react';
import { VisualDiagramType } from '../../types/worksheet';

interface Props {
  type?: VisualDiagramType;
}

export const DIAGRAM_OPTIONS: { value: VisualDiagramType; label: string }[] = [
  { value: 'none', label: 'Sem Esquema SVG' },
  { value: 'anatomy_respiratory', label: '🫁 Anatomia: Sistema Respiratório (Linhas de Chamada [1-6])' },
  { value: 'anatomy_digestive', label: '🥪 Anatomia: Sistema Digestivo (Corte Anatómico [A-F])' },
  { value: 'anatomy_epiglottis', label: '🗣️ Anatomia: Faringe e Epiglote (Caminho do Ar vs. Alimentos)' },
  { value: 'anatomy_heart', label: '❤️ Anatomia: Coração Humano (4 Cavidades e Fluxo Sanguíneo)' },
  { value: 'anatomy_plant', label: '🌱 Botânica: Anatomia da Planta e da Flor (Corte)' },
  { value: 'water_cycle', label: '💧 Ciências: Ciclo da Água (Evaporação / Condensação)' },
  { value: 'euro_coins_bills', label: '💶 Matemática: Moedas e Notas de Euro (€)' },
  { value: 'cdu_table', label: '🔢 Matemática: Quadro de Valor Posicional (M-C-D-U)' },
  { value: 'portugal_map', label: '🗺️ Estudo do Meio: Mapa Mudo de Portugal Continental' },
  { value: 'bar_model', label: '📊 Modelo de Barras C.R.A. (Singapura)' },
  { value: 'mab_blocks', label: '🧱 Material Multibásico (MAB / C-D-U)' },
  { value: 'number_line', label: '📏 Reta Numérica Vetorial' },
  { value: 'fraction_bars', label: '🍰 Tiras de Frações Equivalentes' },
  { value: 'analog_clock', label: '🕒 Relógio Analógico 12h' },
  { value: 'thinking_map_bubble', label: '💭 Thinking Map: Mapa de Bolhas' },
  { value: 'thinking_map_flow', label: '➡️ Thinking Map: Mapa de Fluxo' },
  { value: 'thinking_map_tree', label: '🌳 Thinking Map: Mapa em Árvore' },
  { value: 'stem_leaf_double', label: '🌿 OTD: Diagrama de Caule-e-Folhas Duplo' },
  { value: 'otd_bar_chart', label: '📊 OTD: Gráfico de Barras com Escala (5 em 5)' },
  { value: 'pictogram_chart', label: '⭐ OTD: Pictograma com Legenda Explícita' },
  { value: 'cartesian_grid', label: '🧭 Geometria: Referencial Cartesiano (0–10)' },
  { value: 'solids_cylinders_cones', label: '🧊 Geometria: Sólidos (Cartões Ilustrados + Pílulas)' },
  { value: 'area_perimeter_grid', label: '📐 Medida: Malha Quadriculada Área & Perímetro' },
  { value: 'symmetry_grid', label: '🦋 Geometria: Eixo de Simetria na Malha' },
  { value: 'elkonin_boxes', label: '🔤 Português: Caixas de Elkonin (Sílabas / Fonemas)' },
  { value: 'division_bracket_pt', label: '➗ Matemática: Divisão em Chave Portuguesa' }
];

/**
 * Implementação direta das Skills:
 * - svg-vector-baoyu-diagram (Manipulativos Matemáticos em SVG Puro 2pt)
 * - math-cra-diagnostics (Método Singapura Concreto-Pictórico-Abstrato / Bar Model)
 * - thinking-maps-hand-drawn (Thinking Maps de Dr. David Hyerle com rx="8")
 * - dual-coding-multimodal (Codificação Dupla Paivio & Mayer sem Split-Attention)
 */
export const PedagogicalSvgDiagrams: React.FC<Props> = ({ type }) => {
  if (!type || type === 'none') return null;

  return (
    <div className="my-2.5 p-3 bg-white border-[1.5px] border-slate-700 rounded-lg flex flex-col items-center justify-center">
      {/* 1. MODELO DE BARRAS SINGAPURA (C.R.A. - Bar Model) */}
      {type === 'bar_model' && (
        <div className="w-full max-w-md">
          <div className="text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1 text-center">
            Esquema Pictórico C.R.A. (Modelo de Barras — Parte / Todo)
          </div>
          <svg viewBox="0 0 420 95" className="w-full h-auto" aria-label="Modelo de Barras C.R.A.">
            {/* Chaveta Superior do Todo */}
            <path
              d="M 20 28 Q 20 14 35 14 L 195 14 Q 210 14 210 4 Q 210 14 225 14 L 385 14 Q 400 14 400 28"
              fill="none"
              stroke="#0f172a"
              strokeWidth="2"
            />
            <text x="210" y="11" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#0f172a">
              Todo: _______
            </text>

            {/* Barra Parte 1 */}
            <rect
              x="20"
              y="34"
              width="220"
              height="36"
              rx="4"
              fill="#ffffff"
              stroke="#0f172a"
              strokeWidth="2"
            />
            <text x="130" y="56" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#334155">
              Parte 1: _______
            </text>

            {/* Barra Parte 2 */}
            <rect
              x="240"
              y="34"
              width="160"
              height="36"
              rx="4"
              fill="#f8fafc"
              stroke="#0f172a"
              strokeWidth="2"
              strokeDasharray="5,3"
            />
            <text x="320" y="56" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#334155">
              Parte 2: ?
            </text>
          </svg>
        </div>
      )}

      {/* 2. MATERIAL MULTIBÁSICO (MAB: Centenas, Dezenas, Unidades) */}
      {type === 'mab_blocks' && (
        <div className="w-full max-w-md">
          <div className="text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1 text-center">
            Representação Concreta C.R.A. — Material Multibásico (MAB)
          </div>
          <svg viewBox="0 0 420 90" className="w-full h-auto" aria-label="Material Multibásico MAB">
            {/* Placa da Centena (100) */}
            <g transform="translate(25, 10)">
              <rect x="0" y="0" width="60" height="60" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
              {[12, 24, 36, 48].map((pos) => (
                <React.Fragment key={pos}>
                  <line x1={pos} y1="0" x2={pos} y2="60" stroke="#475569" strokeWidth="1" />
                  <line x1="0" y1={pos} x2="60" y2={pos} stroke="#475569" strokeWidth="1" />
                </React.Fragment>
              ))}
              <text x="30" y="76" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0f172a">
                1 Centena (100)
              </text>
            </g>

            {/* Barras de Dezena (10) */}
            <g transform="translate(155, 10)">
              {[0, 22, 44].map((xOff, i) => (
                <g key={i} transform={`translate(${xOff}, 0)`}>
                  <rect x="0" y="0" width="12" height="60" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
                  {[12, 24, 36, 48].map((yPos) => (
                    <line key={yPos} x1="0" y1={yPos} x2="12" y2={yPos} stroke="#475569" strokeWidth="1" />
                  ))}
                </g>
              ))}
              <text x="28" y="76" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0f172a">
                Dezenas (10)
              </text>
            </g>

            {/* Cubos de Unidade (1) */}
            <g transform="translate(285, 25)">
              {[0, 20, 40, 60].map((xOff, i) => (
                <rect
                  key={i}
                  x={xOff}
                  y="10"
                  width="12"
                  height="12"
                  fill="#ffffff"
                  stroke="#0f172a"
                  strokeWidth="2"
                />
              ))}
              <text x="36" y="61" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0f172a">
                Unidades (1)
              </text>
            </g>
          </svg>
        </div>
      )}

      {/* 3. RETA NUMÉRICA VETORIAL */}
      {type === 'number_line' && (
        <div className="w-full max-w-lg">
          <div className="text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1 text-center">
            Reta Numérica de Apoio ao Cálculo (Desenha os saltos)
          </div>
          <svg viewBox="0 0 460 65" className="w-full h-auto" aria-label="Reta Numérica">
            {/* Linha Principal com Setas */}
            <line x1="20" y1="40" x2="440" y2="40" stroke="#0f172a" strokeWidth="2.2" />
            <polygon points="15,40 24,35 24,45" fill="#0f172a" />
            <polygon points="445,40 436,35 436,45" fill="#0f172a" />

            {/* Marcações (11 marcas de 0 a 10) */}
            {Array.from({ length: 11 }).map((_, idx) => {
              const x = 35 + idx * 39;
              return (
                <g key={idx}>
                  <line x1={x} y1="32" x2={x} y2="48" stroke="#0f172a" strokeWidth="2" />
                  <rect
                    x={x - 14}
                    y="50"
                    width="28"
                    height="13"
                    rx="2"
                    fill="#ffffff"
                    stroke="#64748b"
                    strokeWidth="1"
                    strokeDasharray="2,2"
                  />
                </g>
              );
            })}
          </svg>
        </div>
      )}

      {/* 4. BARRAS E CÍRCULOS DE FRAÇÕES */}
      {type === 'fraction_bars' && (
        <div className="w-full max-w-md">
          <div className="text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1 text-center">
            Diagrama Vetorial de Frações (Pinta as partes pedidas)
          </div>
          <svg viewBox="0 0 420 75" className="w-full h-auto" aria-label="Diagrama de Frações">
            {/* Barra dividida em 4 quartos */}
            <g transform="translate(20, 18)">
              <rect x="0" y="0" width="200" height="36" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
              <line x1="50" y1="0" x2="50" y2="36" stroke="#0f172a" strokeWidth="2" />
              <line x1="100" y1="0" x2="100" y2="36" stroke="#0f172a" strokeWidth="2" />
              <line x1="150" y1="0" x2="150" y2="36" stroke="#0f172a" strokeWidth="2" />
            </g>

            {/* Dois círculos divididos em 4 */}
            {[280, 355].map((cx, i) => (
              <g key={i}>
                <circle cx={cx} cy="36" r="24" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
                <line x1={cx - 24} y1="36" x2={cx + 24} y2="36" stroke="#0f172a" strokeWidth="1.8" />
                <line x1={cx} y1="12" x2={cx} y2="60" stroke="#0f172a" strokeWidth="1.8" />
              </g>
            ))}
          </svg>
        </div>
      )}

      {/* 5. RELÓGIO ANALÓGICO VETORIAL */}
      {type === 'analog_clock' && (
        <div className="w-full flex flex-col items-center">
          <div className="text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1 text-center">
            Relógio Analógico e Digital
          </div>
          <svg viewBox="0 0 260 95" className="w-64 h-auto" aria-label="Relógio Analógico">
            <circle cx="65" cy="48" r="40" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
            <circle cx="65" cy="48" r="3" fill="#0f172a" />
            <text x="65" y="20" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0f172a">12</text>
            <text x="97" y="52" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0f172a">3</text>
            <text x="65" y="82" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0f172a">6</text>
            <text x="33" y="52" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0f172a">9</text>

            {/* Visor Digital ao lado */}
            <rect x="135" y="28" width="100" height="40" rx="6" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
            <text x="185" y="54" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#0f172a">
              __ : __
            </text>
          </svg>
        </div>
      )}

      {/* 6. THINKING MAP: MAPA DE BOLHAS (Dr. David Hyerle) */}
      {type === 'thinking_map_bubble' && (
        <div className="w-full max-w-md">
          <div className="text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1 text-center">
            Thinking Map (Dr. David Hyerle) — Mapa de Bolhas / Caraterização
          </div>
          <svg viewBox="0 0 420 120" className="w-full h-auto" aria-label="Thinking Map Mapa de Bolhas">
            {/* Linhas de ligação */}
            <line x1="210" y1="60" x2="75" y2="28" stroke="#0f172a" strokeWidth="2" />
            <line x1="210" y1="60" x2="345" y2="28" stroke="#0f172a" strokeWidth="2" />
            <line x1="210" y1="60" x2="75" y2="92" stroke="#0f172a" strokeWidth="2" />
            <line x1="210" y1="60" x2="345" y2="92" stroke="#0f172a" strokeWidth="2" />

            {/* Nó Central */}
            <rect x="145" y="38" width="130" height="44" rx="22" fill="#ffffff" stroke="#0f172a" strokeWidth="2.5" />
            <text x="210" y="64" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#0f172a">
              Tema Central
            </text>

            {/* 4 Bolhas Satélite */}
            {[
              { x: 15, y: 8 },
              { x: 285, y: 8 },
              { x: 15, y: 72 },
              { x: 285, y: 72 }
            ].map((b, i) => (
              <rect
                key={i}
                x={b.x}
                y={b.y}
                width="120"
                height="38"
                rx="19"
                fill="#ffffff"
                stroke="#0f172a"
                strokeWidth="2"
              />
            ))}
          </svg>
        </div>
      )}

      {/* 7. THINKING MAP: MAPA DE FLUXO / SEQUÊNCIA (Flow Map) */}
      {type === 'thinking_map_flow' && (
        <div className="w-full max-w-lg">
          <div className="text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1 text-center">
            Thinking Map (Dr. David Hyerle) — Mapa de Fluxo / Sequência
          </div>
          <svg viewBox="0 0 450 75" className="w-full h-auto" aria-label="Thinking Map Mapa de Fluxo">
            {[0, 1, 2].map((step) => {
              const x = 15 + step * 150;
              return (
                <React.Fragment key={step}>
                  <rect
                    x={x}
                    y="12"
                    width="120"
                    height="50"
                    rx="8"
                    fill="#ffffff"
                    stroke="#0f172a"
                    strokeWidth="2"
                  />
                  <text x={x + 12} y="28" fontSize="10" fontWeight="bold" fill="#475569">
                    {step + 1}.º Passo
                  </text>
                  {step < 2 && (
                    <g>
                      <line x1={x + 123} y1="37" x2={x + 144} y2="37" stroke="#0f172a" strokeWidth="2.2" />
                      <polygon points={`${x + 147},37 ${x + 140},32 ${x + 140},42`} fill="#0f172a" />
                    </g>
                  )}
                </React.Fragment>
              );
            })}
          </svg>
        </div>
      )}

      {/* 8. THINKING MAP: MAPA DE ÁRVORE / CLASSIFICAÇÃO (Tree Map) */}
      {type === 'thinking_map_tree' && (
        <div className="w-full max-w-lg">
          <div className="text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1 text-center">
            Thinking Map (Dr. David Hyerle) — Mapa de Árvore / Classificação
          </div>
          <svg viewBox="0 0 450 95" className="w-full h-auto" aria-label="Thinking Map Mapa de Árvore">
            {/* Topo */}
            <rect x="155" y="6" width="140" height="26" rx="6" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
            <line x1="225" y1="32" x2="225" y2="46" stroke="#0f172a" strokeWidth="2" />
            <line x1="75" y1="46" x2="375" y2="46" stroke="#0f172a" strokeWidth="2" />

            {/* 3 Ramos */}
            {[75, 225, 375].map((cx, i) => (
              <g key={i}>
                <line x1={cx} y1="46" x2={cx} y2="56" stroke="#0f172a" strokeWidth="2" />
                <rect x={cx - 60} y="56" width="120" height="32" rx="6" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
              </g>
            ))}
          </svg>
        </div>
      )}

      {/* 9. ANATOMIA: SISTEMA RESPIRATÓRIO (Linhas de Chamada de Alta Precisão) */}
      {type === 'anatomy_respiratory' && (
        <div className="w-full max-w-xl">
          <div className="text-[10.5px] font-extrabold text-slate-800 uppercase tracking-wider mb-1.5 text-center flex items-center justify-center gap-2">
            <span>🫁 Esquema Anatómico: Sistema Respiratório</span>
            <span className="text-[9px] px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono">1.º Ciclo • Estudo do Meio</span>
          </div>
          <svg viewBox="0 0 520 220" className="w-full h-auto" aria-label="Sistema Respiratório Humano">
            {/* Silhueta da Cabeça e Tórax em linha suave */}
            <path
              d="M 230 20 C 230 12, 260 12, 275 22 C 285 30, 290 45, 285 55 C 280 62, 275 66, 275 75 L 295 85 C 315 95, 330 115, 335 140 L 335 200 L 195 200 L 195 140 C 200 115, 215 95, 235 85 L 250 75"
              fill="none"
              stroke="#94a3b8"
              strokeWidth="1.5"
              strokeDasharray="4,3"
            />

            {/* Fossas Nasais e Faringe */}
            <path d="M 275 32 Q 262 34 260 44 L 260 68" fill="none" stroke="#0f172a" strokeWidth="2.4" />
            <circle cx="270" cy="34" r="3.5" fill="#0f172a" />

            {/* Traqueia com anéis cartilagíneos */}
            <rect x="254" y="68" width="14" height="42" rx="2" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
            {[74, 82, 90, 98, 104].map((y) => (
              <line key={y} x1="254" y1={y} x2="268" y2={y} stroke="#0f172a" strokeWidth="1.6" />
            ))}

            {/* Brônquios (Bifurcação em V) */}
            <path d="M 256 110 L 235 128 M 266 110 L 285 128" fill="none" stroke="#0f172a" strokeWidth="2.5" />

            {/* Pulmão Direito (à esquerda do observador) */}
            <path
              d="M 238 116 C 220 116, 206 130, 206 155 C 206 182, 218 190, 244 190 C 250 190, 252 178, 250 162 C 248 144, 250 126, 238 116 Z"
              fill="#ffffff"
              stroke="#0f172a"
              strokeWidth="2.4"
            />
            {/* Ramificações bronquiais dentro do pulmão */}
            <path d="M 235 128 L 222 144 M 235 128 L 232 152 M 222 144 L 216 158" fill="none" stroke="#475569" strokeWidth="1.5" />

            {/* Pulmão Esquerdo com chanfradura cardíaca */}
            <path
              d="M 284 116 C 302 116, 316 130, 316 155 C 316 182, 304 190, 280 190 C 274 190, 270 178, 272 165 C 274 150, 272 126, 284 116 Z"
              fill="#ffffff"
              stroke="#0f172a"
              strokeWidth="2.4"
            />
            <path d="M 285 128 L 298 144 M 285 128 L 288 152 M 298 144 L 306 158" fill="none" stroke="#475569" strokeWidth="1.5" />

            {/* Diafragma (Músculo em abóbada na base) */}
            <path d="M 198 195 Q 260 182 324 195" fill="none" stroke="#0f172a" strokeWidth="3" />

            {/* LINHAS DE CHAMADA (CALLOUTS) À ESQUERDA */}
            {/* [1] Fossas Nasais */}
            <line x1="268" y1="34" x2="160" y2="34" stroke="#0f172a" strokeWidth="1.5" />
            <circle cx="268" cy="34" r="3" fill="#0f172a" />
            <rect x="50" y="22" width="105" height="24" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
            <text x="60" y="38" fontSize="11" fontWeight="bold" fill="#0f172a">[ 1 ]</text>
            <line x1="82" y1="38" x2="148" y2="38" stroke="#475569" strokeWidth="1.2" strokeDasharray="3,2" />

            {/* [2] Traqueia */}
            <line x1="254" y1="88" x2="160" y2="88" stroke="#0f172a" strokeWidth="1.5" />
            <circle cx="254" cy="88" r="3" fill="#0f172a" />
            <rect x="50" y="76" width="105" height="24" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
            <text x="60" y="92" fontSize="11" fontWeight="bold" fill="#0f172a">[ 2 ]</text>
            <line x1="82" y1="92" x2="148" y2="92" stroke="#475569" strokeWidth="1.2" strokeDasharray="3,2" />

            {/* [4] Pulmão Direito */}
            <line x1="216" y1="155" x2="160" y2="155" stroke="#0f172a" strokeWidth="1.5" />
            <circle cx="216" cy="155" r="3" fill="#0f172a" />
            <rect x="50" y="143" width="105" height="24" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
            <text x="60" y="159" fontSize="11" fontWeight="bold" fill="#0f172a">[ 4 ]</text>
            <line x1="82" y1="159" x2="148" y2="159" stroke="#475569" strokeWidth="1.2" strokeDasharray="3,2" />

            {/* LINHAS DE CHAMADA À DIREITA */}
            {/* [3] Brônquios */}
            <line x1="284" y1="126" x2="360" y2="105" stroke="#0f172a" strokeWidth="1.5" />
            <circle cx="284" cy="126" r="3" fill="#0f172a" />
            <rect x="365" y="93" width="105" height="24" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
            <text x="375" y="109" fontSize="11" fontWeight="bold" fill="#0f172a">[ 3 ]</text>
            <line x1="397" y1="109" x2="463" y2="109" stroke="#475569" strokeWidth="1.2" strokeDasharray="3,2" />

            {/* [5] Pulmão Esquerdo */}
            <line x1="310" y1="155" x2="360" y2="155" stroke="#0f172a" strokeWidth="1.5" />
            <circle cx="310" cy="155" r="3" fill="#0f172a" />
            <rect x="365" y="143" width="105" height="24" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
            <text x="375" y="159" fontSize="11" fontWeight="bold" fill="#0f172a">[ 5 ]</text>
            <line x1="397" y1="159" x2="463" y2="159" stroke="#475569" strokeWidth="1.2" strokeDasharray="3,2" />

            {/* [6] Diafragma */}
            <line x1="260" y1="188" x2="360" y2="195" stroke="#0f172a" strokeWidth="1.5" />
            <circle cx="260" cy="188" r="3" fill="#0f172a" />
            <rect x="365" y="183" width="105" height="24" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
            <text x="375" y="199" fontSize="11" fontWeight="bold" fill="#0f172a">[ 6 ]</text>
            <line x1="397" y1="199" x2="463" y2="199" stroke="#475569" strokeWidth="1.2" strokeDasharray="3,2" />
          </svg>
        </div>
      )}

      {/* 10. ANATOMIA: SISTEMA DIGESTIVO (Corte e Sequência dos Alimentos) */}
      {type === 'anatomy_digestive' && (
        <div className="w-full max-w-xl">
          <div className="text-[10.5px] font-extrabold text-slate-800 uppercase tracking-wider mb-1.5 text-center flex items-center justify-center gap-2">
            <span>🥪 Esquema Anatómico: Sistema Digestivo</span>
            <span className="text-[9px] px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono">1.º Ciclo • Estudo do Meio</span>
          </div>
          <svg viewBox="0 0 520 230" className="w-full h-auto" aria-label="Sistema Digestivo Humano">
            {/* Silhueta Externa */}
            <path
              d="M 230 15 C 230 8, 260 8, 275 18 C 285 26, 290 40, 285 50 C 280 58, 275 62, 275 70 L 295 80 C 315 90, 330 110, 335 135 L 335 220 L 195 220 L 195 135 C 200 110, 215 90, 235 80 L 250 70"
              fill="none"
              stroke="#cbd5e1"
              strokeWidth="1.5"
              strokeDasharray="4,3"
            />

            {/* Boca e Língua */}
            <path d="M 268 28 Q 255 30 255 38 L 258 55" fill="none" stroke="#0f172a" strokeWidth="2.4" />
            <circle cx="266" cy="30" r="3.5" fill="#0f172a" />

            {/* Esófago (tubo muscular longo descendo até ao estômago) */}
            <line x1="258" y1="55" x2="258" y2="105" stroke="#0f172a" strokeWidth="3" />

            {/* Fígado (à esquerda anatómica, forma triangular grande) */}
            <path d="M 226 108 C 226 100, 252 98, 254 106 L 252 130 C 240 134, 226 125, 226 108 Z" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />

            {/* Estômago (forma de J) */}
            <path d="M 258 105 C 258 115, 285 110, 285 128 C 285 142, 260 145, 250 138" fill="#ffffff" stroke="#0f172a" strokeWidth="2.4" />

            {/* Intestino Grosso (Moldura ao redor do intestino delgado) */}
            <path
              d="M 230 178 L 230 148 C 230 144, 282 144, 282 148 L 282 185 C 282 192, 270 195, 260 195 L 260 215"
              fill="none"
              stroke="#0f172a"
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Intestino Delgado (tubo enrolado no centro) */}
            <path
              d="M 250 138 Q 242 152 255 156 Q 268 160 252 168 Q 240 174 256 182"
              fill="none"
              stroke="#0f172a"
              strokeWidth="2.2"
              strokeLinecap="round"
            />

            {/* LINHAS DE CHAMADA COM CÓDIGOS [A] a [F] */}
            {/* [A] Boca */}
            <line x1="264" y1="30" x2="160" y2="30" stroke="#0f172a" strokeWidth="1.5" />
            <rect x="50" y="18" width="105" height="24" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
            <text x="60" y="34" fontSize="11" fontWeight="bold" fill="#0f172a">[ A ]</text>
            <line x1="84" y1="34" x2="148" y2="34" stroke="#475569" strokeWidth="1.2" strokeDasharray="3,2" />

            {/* [B] Esófago */}
            <line x1="258" y1="78" x2="160" y2="78" stroke="#0f172a" strokeWidth="1.5" />
            <circle cx="258" cy="78" r="3" fill="#0f172a" />
            <rect x="50" y="66" width="105" height="24" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
            <text x="60" y="82" fontSize="11" fontWeight="bold" fill="#0f172a">[ B ]</text>
            <line x1="84" y1="82" x2="148" y2="82" stroke="#475569" strokeWidth="1.2" strokeDasharray="3,2" />

            {/* [D] Fígado */}
            <line x1="235" y1="118" x2="160" y2="128" stroke="#0f172a" strokeWidth="1.5" />
            <circle cx="235" cy="118" r="3" fill="#0f172a" />
            <rect x="50" y="116" width="105" height="24" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
            <text x="60" y="132" fontSize="11" fontWeight="bold" fill="#0f172a">[ D ]</text>
            <line x1="84" y1="132" x2="148" y2="132" stroke="#475569" strokeWidth="1.2" strokeDasharray="3,2" />

            {/* [C] Estômago */}
            <line x1="280" y1="125" x2="360" y2="105" stroke="#0f172a" strokeWidth="1.5" />
            <circle cx="280" cy="125" r="3" fill="#0f172a" />
            <rect x="365" y="93" width="105" height="24" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
            <text x="375" y="109" fontSize="11" fontWeight="bold" fill="#0f172a">[ C ]</text>
            <line x1="399" y1="109" x2="463" y2="109" stroke="#475569" strokeWidth="1.2" strokeDasharray="3,2" />

            {/* [E] Intestino Delgado */}
            <line x1="260" y1="165" x2="360" y2="150" stroke="#0f172a" strokeWidth="1.5" />
            <circle cx="260" cy="165" r="3" fill="#0f172a" />
            <rect x="365" y="138" width="105" height="24" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
            <text x="375" y="154" fontSize="11" fontWeight="bold" fill="#0f172a">[ E ]</text>
            <line x1="399" y1="154" x2="463" y2="154" stroke="#475569" strokeWidth="1.2" strokeDasharray="3,2" />

            {/* [F] Intestino Grosso */}
            <line x1="282" y1="180" x2="360" y2="190" stroke="#0f172a" strokeWidth="1.5" />
            <circle cx="282" cy="180" r="3" fill="#0f172a" />
            <rect x="365" y="178" width="105" height="24" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
            <text x="375" y="194" fontSize="11" fontWeight="bold" fill="#0f172a">[ F ]</text>
            <line x1="399" y1="194" x2="463" y2="194" stroke="#475569" strokeWidth="1.2" strokeDasharray="3,2" />
          </svg>
        </div>
      )}

      {/* 11. ANATOMIA DE AÇÃO: FARINGE E EPIGLOTE (Caminho do Ar vs. Comida — Questão do Martim) */}
      {type === 'anatomy_epiglottis' && (
        <div className="w-full max-w-xl">
          <div className="text-[10.5px] font-extrabold text-slate-800 uppercase tracking-wider mb-1.5 text-center flex items-center justify-center gap-2">
            <span>🗣️ Mecanismo de Ação: Epiglote na Deglutição (Causa &amp; Efeito)</span>
          </div>
          <svg viewBox="0 0 520 170" className="w-full h-auto" aria-label="Mecanismo da Epiglote">
            {/* PAINEL ESQUERDO: A RESPIRAR */}
            <g transform="translate(15, 10)">
              <rect x="0" y="0" width="235" height="150" rx="8" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
              <text x="117" y="20" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#0f172a">
                1. A RESPIRAR (Epiglote Aberta)
              </text>
              {/* Tubos bifurcados: Traqueia (frente) e Esófago (trás) */}
              <path d="M 60 40 Q 90 40 95 65 L 95 135" fill="none" stroke="#0f172a" strokeWidth="2.5" />
              <path d="M 125 65 L 125 135" fill="none" stroke="#0f172a" strokeWidth="2.5" />
              <path d="M 155 65 L 155 135" fill="none" stroke="#0f172a" strokeWidth="2.5" />
              {/* Epiglote levantada (deixa ar entrar na traqueia) */}
              <line x1="95" y1="70" x2="105" y2="52" stroke="#2563eb" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="95" cy="70" r="3" fill="#0f172a" />
              {/* Seta do fluxo de ar descendo para a traqueia */}
              <path d="M 65 48 Q 110 50 110 120" fill="none" stroke="#2563eb" strokeWidth="2" strokeDasharray="4,2" />
              <polygon points="110,125 106,116 114,116" fill="#2563eb" />
              <text x="110" y="145" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#2563eb">
                Traqueia (Ar)
              </text>
              <text x="140" y="145" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#64748b">
                Esófago
              </text>
            </g>

            {/* PAINEL DIREITO: A ENGOLIR (O doce do Martim!) */}
            <g transform="translate(270, 10)">
              <rect x="0" y="0" width="235" height="150" rx="8" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
              <text x="117" y="20" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#0f172a">
                2. A ENGOLIR (Epiglote Fecha a Traqueia)
              </text>
              <path d="M 60 40 Q 90 40 95 65 L 95 135" fill="none" stroke="#0f172a" strokeWidth="2.5" />
              <path d="M 125 65 L 125 135" fill="none" stroke="#0f172a" strokeWidth="2.5" />
              <path d="M 155 65 L 155 135" fill="none" stroke="#0f172a" strokeWidth="2.5" />
              {/* Epiglote baixada cobrindo a traqueia */}
              <line x1="95" y1="70" x2="125" y2="70" stroke="#dc2626" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="95" cy="70" r="3" fill="#0f172a" />
              {/* Bolo alimentar deslizando para o esófago */}
              <circle cx="140" cy="78" r="6" fill="#78350f" stroke="#0f172a" strokeWidth="1.5" />
              <path d="M 65 44 Q 138 48 140 120" fill="none" stroke="#78350f" strokeWidth="2" strokeDasharray="3,2" />
              <polygon points="140,125 136,116 144,116" fill="#78350f" />
              <text x="110" y="145" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#94a3b8">
                Traqueia [FECHADA]
              </text>
              <text x="145" y="145" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#78350f">
                Esófago (Comida)
              </text>
            </g>
          </svg>
        </div>
      )}

      {/* 12. ANATOMIA: CORAÇÃO HUMANO (4 Cavidades e Circulação) */}
      {type === 'anatomy_heart' && (
        <div className="w-full max-w-lg">
          <div className="text-[10.5px] font-extrabold text-slate-800 uppercase tracking-wider mb-1.5 text-center flex items-center justify-center gap-2">
            <span>❤️ Corte Sagital: O Coração Humano (4 Cavidades)</span>
          </div>
          <svg viewBox="0 0 460 175" className="w-full h-auto" aria-label="Coração Humano">
            <g transform="translate(140, 10)">
              {/* Músculo Cardíaco Externo */}
              <path
                d="M 90 28 C 90 8, 40 8, 40 38 C 40 78, 90 125, 90 145 C 90 125, 140 78, 140 38 C 140 8, 90 8, 90 28 Z"
                fill="#ffffff"
                stroke="#0f172a"
                strokeWidth="2.8"
              />
              {/* Septo interventricular vertical */}
              <line x1="90" y1="28" x2="90" y2="135" stroke="#0f172a" strokeWidth="2.4" />
              {/* Válvulas horizontais (divisão entre aurículas e ventrículos) */}
              <line x1="52" y1="65" x2="86" y2="65" stroke="#0f172a" strokeWidth="2" strokeDasharray="4,2" />
              <line x1="94" y1="65" x2="128" y2="65" stroke="#0f172a" strokeWidth="2" strokeDasharray="4,2" />

              {/* Rótulos das 4 cavidades */}
              <text x="70" y="52" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#0f172a">A.D.</text>
              <text x="110" y="52" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#0f172a">A.E.</text>
              <text x="70" y="95" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#0f172a">V.D.</text>
              <text x="110" y="95" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#0f172a">V.E.</text>
            </g>

            {/* Legenda Lateral */}
            <g transform="translate(20, 30)">
              <rect x="0" y="0" width="125" height="105" rx="6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
              <text x="10" y="18" fontSize="9.5" fontWeight="bold" fill="#0f172a">Legenda:</text>
              <text x="10" y="36" fontSize="9" fill="#334155">• A.D. = Aurícula Direita</text>
              <text x="10" y="52" fontSize="9" fill="#334155">• A.E. = Aurícula Esquerda</text>
              <text x="10" y="68" fontSize="9" fill="#334155">• V.D. = Ventrículo Direito</text>
              <text x="10" y="84" fontSize="9" fill="#334155">• V.E. = Ventrículo Esquerdo</text>
              <text x="10" y="98" fontSize="8" fill="#64748b">(Coração bate ~80 bpm)</text>
            </g>

            {/* Caixa de Tarefa à Direita */}
            <g transform="translate(315, 30)">
              <rect x="0" y="0" width="130" height="105" rx="6" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
              <text x="12" y="20" fontSize="9.5" fontWeight="bold" fill="#0f172a">Missão no Caderno:</text>
              <text x="12" y="38" fontSize="9" fill="#334155">1. Pinta a <tspan fill="#2563eb" fontWeight="bold">azul</tspan> as</text>
              <text x="12" y="50" fontSize="9" fill="#334155">cavidades com $CO_2$</text>
              <text x="12" y="68" fontSize="9" fill="#334155">2. Pinta a <tspan fill="#dc2626" fontWeight="bold">vermelho</tspan> as</text>
              <text x="12" y="80" fontSize="9" fill="#334155">cavidades com $O_2$</text>
            </g>
          </svg>
        </div>
      )}

      {/* 13. BOTÂNICA: ANATOMIA DA PLANTA E DA FLOR */}
      {type === 'anatomy_plant' && (
        <div className="w-full max-w-lg">
          <div className="text-[10.5px] font-extrabold text-slate-800 uppercase tracking-wider mb-1.5 text-center flex items-center justify-center gap-2">
            <span>🌱 Esquema Botânico: Órgãos da Planta &amp; Flor</span>
          </div>
          <svg viewBox="0 0 480 175" className="w-full h-auto" aria-label="Anatomia da Planta">
            {/* Solo */}
            <line x1="80" y1="130" x2="260" y2="130" stroke="#78350f" strokeWidth="2.5" />
            <text x="90" y="142" fontSize="9" fill="#78350f" fontWeight="bold">Nível do Solo</text>

            {/* Raiz Principal e Pelos Radiculares */}
            <path d="M 170 130 Q 170 155 165 170 M 170 138 Q 155 146 148 152 M 170 148 Q 185 155 192 162" fill="none" stroke="#0f172a" strokeWidth="2" />

            {/* Caule Principal */}
            <line x1="170" y1="130" x2="170" y2="50" stroke="#0f172a" strokeWidth="3" />

            {/* Folhas com nervuras */}
            <path d="M 170 95 C 130 95 125 75 140 70 C 158 75 170 85 170 95 Z" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
            <path d="M 170 95 L 140 72 M 158 84 L 148 90" fill="none" stroke="#475569" strokeWidth="1.2" />

            <path d="M 170 80 C 210 80 215 60 200 55 C 182 60 170 70 170 80 Z" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
            <path d="M 170 80 L 200 57" fill="none" stroke="#475569" strokeWidth="1.2" />

            {/* Flor no Topo */}
            <circle cx="170" cy="40" r="10" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <ellipse
                key={deg}
                cx="170"
                cy="40"
                rx="6"
                ry="13"
                transform={`rotate(${deg} 170 40) translate(0, -14)`}
                fill="#ffffff"
                stroke="#0f172a"
                strokeWidth="1.8"
              />
            ))}

            {/* Linhas de Chamada Botânicas */}
            <line x1="170" y1="20" x2="260" y2="20" stroke="#0f172a" strokeWidth="1.5" />
            <rect x="265" y="8" width="130" height="22" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="1.6" />
            <text x="275" y="23" fontSize="10" fontWeight="bold" fill="#0f172a">1. Flor (Reprodução)</text>

            <line x1="140" y1="72" x2="60" y2="72" stroke="#0f172a" strokeWidth="1.5" />
            <rect x="10" y="61" width="100" height="22" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="1.6" />
            <text x="18" y="76" fontSize="10" fontWeight="bold" fill="#0f172a">2. Folha (Nutrição)</text>

            <line x1="170" y1="108" x2="260" y2="85" stroke="#0f172a" strokeWidth="1.5" />
            <rect x="265" y="74" width="130" height="22" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="1.6" />
            <text x="275" y="89" fontSize="10" fontWeight="bold" fill="#0f172a">3. Caule (Transporte)</text>

            <line x1="168" y1="150" x2="260" y2="150" stroke="#0f172a" strokeWidth="1.5" />
            <rect x="265" y="139" width="130" height="22" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="1.6" />
            <text x="275" y="154" fontSize="10" fontWeight="bold" fill="#0f172a">4. Raiz (Fixação)</text>
          </svg>
        </div>
      )}

      {/* 14. CIÊNCIAS: O CICLO DA ÁGUA (Geografia e Meio Físico) */}
      {type === 'water_cycle' && (
        <div className="w-full max-w-lg">
          <div className="text-[10.5px] font-extrabold text-slate-800 uppercase tracking-wider mb-1.5 text-center flex items-center justify-center gap-2">
            <span>💧 O Ciclo da Água na Natureza</span>
          </div>
          <svg viewBox="0 0 480 160" className="w-full h-auto" aria-label="Ciclo da Água">
            {/* Montanha e Terra à esquerda */}
            <path d="M 10 145 L 85 60 L 140 100 L 190 145 Z" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />

            {/* Mar / Ria Formosa à direita */}
            <path d="M 190 145 Q 240 140 280 145 Q 360 140 470 145 L 470 155 L 190 155 Z" fill="#f8fafc" stroke="#0f172a" strokeWidth="2" />
            <text x="340" y="152" fontSize="9" fontWeight="bold" fill="#0f172a">Mar / Oceano</text>

            {/* Sol no Canto Superior Direito */}
            <circle cx="430" cy="30" r="14" fill="#ffffff" stroke="#0f172a" strokeWidth="2.2" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="430"
                y1="30"
                x2="430"
                y2="9"
                transform={`rotate(${deg} 430 30)`}
                stroke="#0f172a"
                strokeWidth="1.8"
              />
            ))}

            {/* Nuvem com Chuva no Topo da Montanha */}
            <g transform="translate(60, 18)">
              <path
                d="M 20 25 C 10 25 5 15 15 8 C 18 2 30 2 35 6 C 40 -2 55 -2 60 6 C 70 6 72 18 65 25 Z"
                fill="#ffffff"
                stroke="#0f172a"
                strokeWidth="2"
              />
              {/* Pingos de Chuva (Precipitação) */}
              {[18, 32, 46, 58].map((x) => (
                <line key={x} x1={x} y1="30" x2={x - 4} y2="44" stroke="#0f172a" strokeWidth="1.6" strokeDasharray="2,2" />
              ))}
            </g>

            {/* Seta de Evaporação (ondulada subindo do mar) */}
            <path d="M 360 130 Q 365 105 355 85 Q 365 65 370 50" fill="none" stroke="#0f172a" strokeWidth="2" />
            <polygon points="370,45 365,54 375,54" fill="#0f172a" />
            <text x="378" y="90" fontSize="9.5" fontWeight="bold" fill="#0f172a">1. Evaporação</text>

            {/* Seta de Condensação (nuvens a moverem-se) */}
            <path d="M 280 25 L 145 25" fill="none" stroke="#0f172a" strokeWidth="2" strokeDasharray="4,2" />
            <polygon points="140,25 149,21 149,29" fill="#0f172a" />
            <text x="180" y="18" fontSize="9.5" fontWeight="bold" fill="#0f172a">2. Condensação</text>

            {/* Rótulo de Precipitação */}
            <text x="12" y="48" fontSize="9.5" fontWeight="bold" fill="#0f172a">3. Precipitação</text>

            {/* Rótulo de Infiltração e Rio */}
            <text x="105" y="125" fontSize="8.5" fontWeight="bold" fill="#475569">4. Infiltração &amp; Rio</text>
          </svg>
        </div>
      )}

      {/* 16. BANCO VETORIAL DE MOEDAS E NOTAS DE EURO (€) */}
      {type === 'euro_coins_bills' && (
        <div className="w-full max-w-xl">
          <div className="text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1 text-center">
            Matemática 1.º Ciclo: Moedas e Notas de Euro (€)
          </div>
          <svg viewBox="0 0 540 135" className="w-full h-auto" aria-label="Moedas e Notas de Euro">
            {/* Notas: 20€, 10€, 5€ */}
            <g transform="translate(10, 10)">
              {/* Nota 20€ */}
              <g transform="translate(0, 0)">
                <rect x="0" y="0" width="105" height="58" rx="4" fill="#eff6ff" stroke="#1e3a8a" strokeWidth="1.8" />
                <rect x="5" y="5" width="95" height="48" rx="2" fill="none" stroke="#93c5fd" strokeWidth="1" strokeDasharray="3,2" />
                <text x="12" y="24" fontSize="16" fontWeight="extrabold" fill="#1e3a8a">20</text>
                <text x="82" y="48" fontSize="12" fontWeight="bold" fill="#1e3a8a">€</text>
                <rect x="35" y="18" width="40" height="24" rx="2" fill="#dbeafe" stroke="#3b82f6" strokeWidth="1" />
              </g>

              {/* Nota 10€ */}
              <g transform="translate(115, 0)">
                <rect x="0" y="0" width="100" height="56" rx="4" fill="#fff1f2" stroke="#be123c" strokeWidth="1.8" />
                <rect x="5" y="5" width="90" height="46" rx="2" fill="none" stroke="#fca5a5" strokeWidth="1" strokeDasharray="3,2" />
                <text x="12" y="24" fontSize="16" fontWeight="extrabold" fill="#be123c">10</text>
                <text x="78" y="46" fontSize="12" fontWeight="bold" fill="#be123c">€</text>
                <rect x="34" y="17" width="38" height="23" rx="2" fill="#ffe4e6" stroke="#f43f5e" strokeWidth="1" />
              </g>

              {/* Nota 5€ */}
              <g transform="translate(225, 0)">
                <rect x="0" y="0" width="95" height="54" rx="4" fill="#f8fafc" stroke="#475569" strokeWidth="1.8" />
                <rect x="5" y="5" width="85" height="44" rx="2" fill="none" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3,2" />
                <text x="12" y="24" fontSize="16" fontWeight="extrabold" fill="#334155">5</text>
                <text x="74" y="44" fontSize="12" fontWeight="bold" fill="#334155">€</text>
                <rect x="32" y="16" width="36" height="22" rx="2" fill="#e2e8f0" stroke="#64748b" strokeWidth="1" />
              </g>

              {/* Caixa de Total / Cálculo */}
              <g transform="translate(335, 2)">
                <rect x="0" y="0" width="180" height="54" rx="6" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.5" strokeDasharray="4,3" />
                <text x="90" y="22" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0f172a">Total das Notas:</text>
                <text x="90" y="42" textAnchor="middle" fontSize="13" fontWeight="extrabold" fill="#1e3a8a">______ €</text>
              </g>
            </g>

            {/* Moedas: 2€, 1€, 50c, 20c, 10c, 5c */}
            <g transform="translate(10, 80)">
              {/* Moeda 2€ */}
              <g transform="translate(22, 22)">
                <circle cx="0" cy="0" r="22" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.8" />
                <circle cx="0" cy="0" r="15" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.2" />
                <text x="0" y="5" textAnchor="middle" fontSize="13" fontWeight="extrabold" fill="#854d0e">2€</text>
              </g>

              {/* Moeda 1€ */}
              <g transform="translate(75, 22)">
                <circle cx="0" cy="0" r="20" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.8" />
                <circle cx="0" cy="0" r="13" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.2" />
                <text x="0" y="5" textAnchor="middle" fontSize="12" fontWeight="extrabold" fill="#0f172a">1€</text>
              </g>

              {/* Moeda 50 cent */}
              <g transform="translate(126, 22)">
                <circle cx="0" cy="0" r="19" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.8" />
                <text x="0" y="4" textAnchor="middle" fontSize="10.5" fontWeight="extrabold" fill="#854d0e">50c</text>
              </g>

              {/* Moeda 20 cent */}
              <g transform="translate(174, 22)">
                <circle cx="0" cy="0" r="17" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.6" />
                <text x="0" y="4" textAnchor="middle" fontSize="10" fontWeight="extrabold" fill="#854d0e">20c</text>
              </g>

              {/* Moeda 10 cent */}
              <g transform="translate(218, 22)">
                <circle cx="0" cy="0" r="15" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.5" />
                <text x="0" y="4" textAnchor="middle" fontSize="9" fontWeight="extrabold" fill="#854d0e">10c</text>
              </g>

              {/* Moeda 5 cent */}
              <g transform="translate(258, 22)">
                <circle cx="0" cy="0" r="16" fill="#fed7aa" stroke="#c2410c" strokeWidth="1.5" />
                <text x="0" y="4" textAnchor="middle" fontSize="9.5" fontWeight="extrabold" fill="#9a3412">5c</text>
              </g>

              {/* Caixa de Troco / Total Moedas */}
              <g transform="translate(335, -4)">
                <rect x="0" y="0" width="180" height="52" rx="6" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.5" strokeDasharray="4,3" />
                <text x="90" y="20" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0f172a">Total das Moedas:</text>
                <text x="90" y="40" textAnchor="middle" fontSize="13" fontWeight="extrabold" fill="#b45309">______ €</text>
              </g>
            </g>
          </svg>
        </div>
      )}

      {/* 17. QUADRO DE VALOR POSICIONAL (M-C-D-U) */}
      {type === 'cdu_table' && (
        <div className="w-full max-w-lg">
          <div className="text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1 text-center">
            Quadro de Valor Posicional (M · C · D · U)
          </div>
          <svg viewBox="0 0 460 145" className="w-full h-auto" aria-label="Quadro Posicional M-C-D-U">
            {/* Tabela de 4 Colunas */}
            <rect x="10" y="10" width="440" height="125" rx="6" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
            
            {/* Cabeçalhos */}
            <rect x="10" y="10" width="110" height="32" fill="#dbeafe" stroke="#0f172a" strokeWidth="1.5" />
            <rect x="120" y="10" width="110" height="32" fill="#fef9c3" stroke="#0f172a" strokeWidth="1.5" />
            <rect x="230" y="10" width="110" height="32" fill="#fee2e2" stroke="#0f172a" strokeWidth="1.5" />
            <rect x="340" y="10" width="110" height="32" fill="#dcfce7" stroke="#0f172a" strokeWidth="1.5" />

            <text x="65" y="30" textAnchor="middle" fontSize="12" fontWeight="extrabold" fill="#1e3a8a">M (Milhares)</text>
            <text x="175" y="30" textAnchor="middle" fontSize="12" fontWeight="extrabold" fill="#854d0e">C (Centenas)</text>
            <text x="285" y="30" textAnchor="middle" fontSize="12" fontWeight="extrabold" fill="#991b1b">D (Dezenas)</text>
            <text x="395" y="30" textAnchor="middle" fontSize="12" fontWeight="extrabold" fill="#166534">U (Unidades)</text>

            {/* Linhas Divisórias Verticais */}
            <line x1="120" y1="42" x2="120" y2="135" stroke="#0f172a" strokeWidth="1.5" />
            <line x1="230" y1="42" x2="230" y2="135" stroke="#0f172a" strokeWidth="1.5" />
            <line x1="340" y1="42" x2="340" y2="135" stroke="#0f172a" strokeWidth="1.5" />

            {/* Linhas Horizontais de Linhas */}
            <line x1="10" y1="88" x2="450" y2="88" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3,3" />

            {/* Rótulo de exemplo ou círculos de contagem */}
            <text x="65" y="70" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#64748b">.</text>
            <text x="175" y="70" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#64748b">.</text>
            <text x="285" y="70" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#64748b">.</text>
            <text x="395" y="70" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#64748b">.</text>

            <text x="65" y="118" textAnchor="middle" fontSize="14" fontWeight="extrabold" fill="#0f172a">___</text>
            <text x="175" y="118" textAnchor="middle" fontSize="14" fontWeight="extrabold" fill="#0f172a">___</text>
            <text x="285" y="118" textAnchor="middle" fontSize="14" fontWeight="extrabold" fill="#0f172a">___</text>
            <text x="395" y="118" textAnchor="middle" fontSize="14" fontWeight="extrabold" fill="#0f172a">___</text>
          </svg>
        </div>
      )}

      {/* 18. MAPA MUDO DE PORTUGAL CONTINENTAL (Estudo do Meio) */}
      {type === 'portugal_map' && (
        <div className="w-full max-w-sm">
          <div className="text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1 text-center">
            Estudo do Meio: Mapa de Portugal Continental e Principais Rios
          </div>
          <svg viewBox="0 0 260 380" className="w-full h-auto" aria-label="Mapa de Portugal Continental">
            {/* Contorno Vetorial de Portugal Continental */}
            <path
              d="M 115 25 
                 C 135 25, 160 35, 175 45 
                 C 185 60, 185 85, 180 110 
                 C 175 130, 185 160, 180 190 
                 C 175 220, 178 250, 170 280 
                 C 165 310, 168 335, 150 345 
                 C 130 355, 95 355, 65 350 
                 C 55 330, 68 310, 65 290 
                 C 60 270, 48 245, 52 220 
                 C 55 200, 45 185, 50 160 
                 C 55 140, 52 115, 65 95 
                 C 75 75, 78 50, 95 35 Z"
              fill="#f8fafc"
              stroke="#0f172a"
              strokeWidth="2.2"
            />

            {/* Rio Minho (Norte fronteira) */}
            <path d="M 95 35 Q 115 32 135 25" fill="none" stroke="#2563eb" strokeWidth="2" />
            <text x="140" y="24" fontSize="8" fontWeight="bold" fill="#1e40af">R. Minho</text>

            {/* Rio Douro (Porto) */}
            <path d="M 65 95 Q 110 90 178 95" fill="none" stroke="#2563eb" strokeWidth="2.2" />
            <circle cx="68" cy="95" r="3" fill="#ef4444" stroke="#0f172a" strokeWidth="1" />
            <text x="35" y="98" fontSize="8.5" fontWeight="extrabold" fill="#0f172a">Porto</text>
            <text x="110" y="85" fontSize="8" fontWeight="bold" fill="#1e40af">R. Douro</text>

            {/* Rio Tejo (Lisboa) */}
            <path d="M 52 220 Q 110 205 180 190" fill="none" stroke="#2563eb" strokeWidth="2.5" />
            <circle cx="56" cy="220" r="3.5" fill="#ef4444" stroke="#0f172a" strokeWidth="1" />
            <text x="18" y="224" fontSize="8.5" fontWeight="extrabold" fill="#0f172a">Lisboa</text>
            <text x="105" y="200" fontSize="8" fontWeight="bold" fill="#1e40af">R. Tejo</text>

            {/* Rio Guadiana (Sul este) */}
            <path d="M 170 280 Q 155 315 150 345" fill="none" stroke="#2563eb" strokeWidth="2" />
            <text x="160" y="320" fontSize="8" fontWeight="bold" fill="#1e40af">R. Guadiana</text>

            {/* Faro / Algarve */}
            <circle cx="108" cy="350" r="3" fill="#ef4444" stroke="#0f172a" strokeWidth="1" />
            <text x="108" y="365" textAnchor="middle" fontSize="8.5" fontWeight="extrabold" fill="#0f172a">Faro (Ria Formosa)</text>

            {/* Rosa dos Ventos Simples (N/S/E/O) */}
            <g transform="translate(220, 50)">
              <line x1="0" y1="-15" x2="0" y2="15" stroke="#0f172a" strokeWidth="1.5" />
              <line x1="-15" y1="0" x2="15" y2="0" stroke="#0f172a" strokeWidth="1.5" />
              <polygon points="0,-18 -4,-12 4,-12" fill="#0f172a" />
              <text x="0" y="-21" textAnchor="middle" fontSize="8" fontWeight="extrabold" fill="#0f172a">N</text>
              <text x="0" y="25" textAnchor="middle" fontSize="7" fontWeight="bold" fill="#64748b">S</text>
              <text x="20" y="3" textAnchor="middle" fontSize="7" fontWeight="bold" fill="#64748b">E</text>
              <text x="-20" y="3" textAnchor="middle" fontSize="7" fontWeight="bold" fill="#64748b">O</text>
            </g>
          </svg>
        </div>
      )}

      {/* 18. DIAGRAMA DE CAULE-E-FOLHAS DUPLO (OTD 1.º CICLO) */}
      {type === 'stem_leaf_double' && (
        <div className="w-full max-w-lg space-y-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-center" style={{ color: 'var(--accent, #0d9488)' }}>
            Diagrama de Caule-e-Folhas Duplo (Folhas Crescentes a partir do Caule)
          </div>
          <div className="flex items-center justify-center gap-2 text-xs font-bold">
            <span>Título:</span>
            <span className="answer-pill" style={{ minWidth: '220px' }} />
          </div>
          <table className="pill-table text-xs">
            <thead>
              <tr>
                <th className="w-[42%] text-right">Turma A (Folhas)</th>
                <th className="w-[16%] text-center">Caule</th>
                <th className="w-[42%] text-left">Turma B (Folhas)</th>
              </tr>
            </thead>
            <tbody>
              {['2', '3', '4'].map((stem) => (
                <tr key={stem}>
                  <td className="h-7 text-right font-mono tracking-widest text-slate-400"></td>
                  <td className="text-center font-extrabold">{stem}</td>
                  <td className="h-7 text-left font-mono tracking-widest text-slate-400"></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold">
            <span>Legenda:</span>
            <span className="answer-pill" style={{ minWidth: '34px' }} />
            <span>| 3 |</span>
            <span className="answer-pill" style={{ minWidth: '34px' }} />
            <span>significa ___ e ___</span>
          </div>
        </div>
      )}

      {/* 19. GRÁFICO DE BARRAS OTD COM ESCALA 5 EM 5 */}
      {type === 'otd_bar_chart' && (
        <div className="w-full max-w-md">
          <div className="text-[10px] font-bold uppercase tracking-wider mb-1 text-center" style={{ color: 'var(--accent, #0d9488)' }}>
            Organização e Tratamento de Dados — Escala 5 em 5
          </div>
          <svg viewBox="0 0 380 140" className="w-full h-auto" role="img" aria-label="Gráfico de barras OTD">
            {[0, 5, 10, 15, 20, 25].map((val, idx) => {
              const y = 115 - idx * 18;
              return (
                <React.Fragment key={val}>
                  <line x1="42" y1={y} x2="355" y2={y} stroke="#cbd5e1" strokeWidth="1" strokeDasharray={idx === 0 ? undefined : '3 2'} />
                  <text x="36" y={y + 3} textAnchor="end" fontSize="9.5" fontWeight="700" fill="#334155">{val}</text>
                </React.Fragment>
              );
            })}
            <line x1="42" y1="20" x2="42" y2="115" stroke="#1e293b" strokeWidth="1.6" />
            <line x1="42" y1="115" x2="355" y2="115" stroke="#1e293b" strokeWidth="1.6" />
            {[
              { label: 'Cat. A', h: 54, fill: '#0d9488' },
              { label: 'Cat. B', h: 90, fill: '#3b82f6' },
              { label: 'Cat. C', h: 36, fill: '#f59e0b' },
              { label: 'Cat. D', h: 72, fill: '#ec4899' },
            ].map((b, i) => (
              <React.Fragment key={b.label}>
                <rect x={72 + i * 70} y={115 - b.h} width="34" height={b.h} rx="4" fill={b.fill} stroke="#1e293b" strokeWidth="1.3" />
                <text x={89 + i * 70} y="130" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e293b">{b.label}</text>
              </React.Fragment>
            ))}
          </svg>
        </div>
      )}

      {/* 20. PICTOGRAMA COM LEGENDA EXPLÍCITA */}
      {type === 'pictogram_chart' && (
        <div className="w-full max-w-md space-y-1.5">
          <div className="flex items-center justify-between text-[10.5px] font-bold px-1">
            <span style={{ color: 'var(--accent, #0d9488)' }}>Pictograma de Dados</span>
            <span className="px-2 py-0.5 rounded-full border border-slate-300 bg-slate-50">Legenda: ★ = 2 unidades</span>
          </div>
          <table className="pill-table text-xs">
            <tbody>
              {[
                { row: 'Grupo 1', stars: '★ ★ ★' },
                { row: 'Grupo 2', stars: '★ ★ ★ ★' },
                { row: 'Grupo 3', stars: '★ ★' },
              ].map((item) => (
                <tr key={item.row}>
                  <td className="w-28 font-bold">{item.row}</td>
                  <td className="text-left tracking-widest text-base" style={{ color: 'var(--accent, #0d9488)' }}>{item.stars}</td>
                  <td className="w-24"><span className="answer-pill" style={{ minWidth: '52px' }} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 21. PLANO CARTESIANO (0-10) COM PÍLULAS DE COORDENADAS */}
      {type === 'cartesian_grid' && (
        <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-4">
          <svg viewBox="0 0 230 220" className="w-52 h-auto" role="img" aria-label="Referencial cartesiano de 0 a 10">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => {
              const x = 24 + n * 18;
              const y = 196 - n * 18;
              return (
                <React.Fragment key={n}>
                  <line x1={x} y1="16" x2={x} y2="196" stroke="#cbd5e1" strokeWidth="1" />
                  <line x1="24" y1={y} x2="204" y2={y} stroke="#cbd5e1" strokeWidth="1" />
                  <text x={x} y="210" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#334155">{n}</text>
                  {n > 0 && <text x="18" y={y + 3} textAnchor="end" fontSize="8.5" fontWeight="700" fill="#334155">{n}</text>}
                </React.Fragment>
              );
            })}
            <line x1="24" y1="16" x2="24" y2="196" stroke="#1e293b" strokeWidth="1.8" />
            <line x1="24" y1="196" x2="204" y2="196" stroke="#1e293b" strokeWidth="1.8" />
            <circle cx={24 + 2 * 18} cy={196 - 8 * 18} r="4.5" fill="#f59e0b" stroke="#1e293b" strokeWidth="1.2" />
            <text x={24 + 2 * 18 + 7} y={196 - 8 * 18 + 3} fontSize="9.5" fontWeight="800" fill="#1e293b">A</text>
            <circle cx={24 + 7 * 18} cy={196 - 5 * 18} r="4.5" fill="#0d9488" stroke="#1e293b" strokeWidth="1.2" />
            <text x={24 + 7 * 18 + 7} y={196 - 5 * 18 + 3} fontSize="9.5" fontWeight="800" fill="#1e293b">B</text>
          </svg>
          <div className="space-y-2 text-xs font-bold">
            {['Ponto A', 'Ponto B', 'Ponto C'].map((pt) => (
              <div key={pt} className="flex items-center gap-2">
                <span className="w-16">{pt}</span>
                <span className="answer-pill"><span className="answer-pill-mask">(  ,  )</span></span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 22. SÓLIDOS GEOMÉTRICOS EM CARTÕES ILUSTRADOS + PÍLULAS */}
      {type === 'solids_cylinders_cones' && (
        <div className="visual-object-grid">
          {[
            {
              label: 'Lata de atum',
              svg: (
                <svg viewBox="0 0 56 44" width="56" height="44" aria-hidden="true">
                  <path d="M10 16v12c0 3.3 8 6 18 6s18-2.7 18-6V16" fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.5" />
                  <ellipse cx="28" cy="16" rx="18" ry="6" fill="#e2e8f0" stroke="#1e293b" strokeWidth="1.5" />
                </svg>
              ),
            },
            {
              label: 'Cone de gelado',
              svg: (
                <svg viewBox="0 0 56 44" width="56" height="44" aria-hidden="true">
                  <polygon points="15,12 41,12 28,41" fill="#fbbf24" stroke="#1e293b" strokeWidth="1.5" />
                  <ellipse cx="28" cy="12" rx="13" ry="4.5" fill="#fde68a" stroke="#1e293b" strokeWidth="1.5" />
                </svg>
              ),
            },
            {
              label: 'Vela',
              svg: (
                <svg viewBox="0 0 56 44" width="56" height="44" aria-hidden="true">
                  <path d="M20 10v26c0 2 3.6 3.5 8 3.5s8-1.5 8-3.5V10" fill="#f43f5e" stroke="#1e293b" strokeWidth="1.5" />
                  <ellipse cx="28" cy="10" rx="8" ry="3" fill="#fda4af" stroke="#1e293b" strokeWidth="1.5" />
                </svg>
              ),
            },
            {
              label: 'Chapéu de festa',
              svg: (
                <svg viewBox="0 0 56 44" width="56" height="44" aria-hidden="true">
                  <polygon points="28,5 12,37 44,37" fill="#a855f7" stroke="#1e293b" strokeWidth="1.5" />
                  <ellipse cx="28" cy="37" rx="16" ry="4" fill="#d8b4fe" stroke="#1e293b" strokeWidth="1.3" />
                </svg>
              ),
            },
          ].map((card) => (
            <div key={card.label} className="visual-object-card">
              <div className="h-12 flex items-center justify-center">{card.svg}</div>
              <span className="text-xs font-bold text-slate-800">{card.label}</span>
              <span className="answer-pill w-full" style={{ minWidth: 0 }} />
            </div>
          ))}
        </div>
      )}

      {/* 23. MALHA ÁREA & PERÍMETRO (CONTAGEM DE QUADRÍCULOS - SEM b×h AE) */}
      {type === 'area_perimeter_grid' && (
        <div className="w-full flex flex-col items-center gap-2">
          <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--accent, #0d9488)' }}>
            Contagem de Unidades de Comprimento e Área (Malha 1 cm)
          </div>
          <svg viewBox="0 0 240 120" className="w-60 h-auto" role="img" aria-label="Malha quadriculada para contagem de área e perímetro">
            {Array.from({ length: 13 }).map((_, c) => (
              <line key={`vc-${c}`} x1={c * 20} y1="0" x2={c * 20} y2="120" stroke="#cbd5e1" strokeWidth="1" />
            ))}
            {Array.from({ length: 7 }).map((_, r) => (
              <line key={`hr-${r}`} x1="0" y1={r * 20} x2="240" y2={r * 20} stroke="#cbd5e1" strokeWidth="1" />
            ))}
            <polygon points="40,20 140,20 140,60 180,60 180,100 40,100" fill="rgba(13,148,136,0.18)" stroke="#0f172a" strokeWidth="2.2" />
          </svg>
          <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
            <span className="flex items-center gap-1.5">Área: <span className="answer-pill" style={{ minWidth: '58px' }} /> u.a.</span>
            <span className="flex items-center gap-1.5">Perímetro: <span className="answer-pill" style={{ minWidth: '58px' }} /> u.c.</span>
          </div>
        </div>
      )}

      {/* 24. EIXO DE SIMETRIA NA MALHA */}
      {type === 'symmetry_grid' && (
        <div className="w-full flex flex-col items-center gap-1.5">
          <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--accent, #0d9488)' }}>
            Completa a Figura Simétrica em Relação ao Eixo
          </div>
          <svg viewBox="0 0 240 120" className="w-60 h-auto" role="img" aria-label="Simetria na malha quadriculada">
            {Array.from({ length: 13 }).map((_, c) => (
              <line key={`sc-${c}`} x1={c * 20} y1="0" x2={c * 20} y2="120" stroke="#cbd5e1" strokeWidth="1" />
            ))}
            {Array.from({ length: 7 }).map((_, r) => (
              <line key={`sr-${r}`} x1="0" y1={r * 20} x2="240" y2={r * 20} stroke="#cbd5e1" strokeWidth="1" />
            ))}
            <line x1="120" y1="0" x2="120" y2="120" stroke="#e11d48" strokeWidth="2.2" strokeDasharray="5 3" />
            <polyline points="120,20 60,20 40,60 80,60 60,100 120,100" fill="rgba(13,148,136,0.15)" stroke="#0f172a" strokeWidth="2.2" />
          </svg>
        </div>
      )}

      {/* 25. CAIXAS DE ELKONIN (FONOLOGIA / SÍLABAS PT-PT) */}
      {type === 'elkonin_boxes' && (
        <div className="w-full max-w-md space-y-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-center" style={{ color: 'var(--accent, #e11d48)' }}>
            Segmentação em Sílabas / Sons (Caixas de Elkonin)
          </div>
          {[1, 2, 3].map((row) => (
            <div key={row} className="flex items-center justify-center gap-2">
              <span className="text-xs font-bold w-16">Palavra {row}:</span>
              <span className="answer-pill" style={{ minWidth: '88px' }} />
              <div className="flex gap-1">
                {[1, 2, 3, 4].map((box) => (
                  <span key={box} className="inline-block w-7 h-7 border-[1.5px] border-slate-700 rounded bg-white" />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 26. DIVISÃO EM CHAVE PORTUGUESA NA MALHA */}
      {type === 'division_bracket_pt' && (
        <div className="flex flex-col items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--accent, #0d9488)' }}>
            Algoritmo da Divisão (Chave Portuguesa)
          </span>
          <div className="algo-grid">
            <svg viewBox="0 0 152 114" width="152" height="114" role="img" aria-label="Algoritmo da divisão em chave portuguesa">
              <rect x="0" y="0" width="152" height="114" fill="#ffffff" />
              {Array.from({ length: 9 }).map((_, c) => (
                <line key={`dc-${c}`} x1={c * 19} y1="0" x2={c * 19} y2="114" stroke="#cbd5e1" strokeWidth="1" />
              ))}
              {Array.from({ length: 7 }).map((_, r) => (
                <line key={`dr-${r}`} x1="0" y1={r * 19} x2="152" y2={r * 19} stroke="#cbd5e1" strokeWidth="1" />
              ))}
              <line x1="76" y1="19" x2="76" y2="38" stroke="#1e293b" strokeWidth="2" />
              <line x1="76" y1="38" x2="133" y2="38" stroke="#1e293b" strokeWidth="2" />
            </svg>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold">
            <span>Quociente:</span><span className="answer-pill" style={{ minWidth: '58px' }} />
            <span>Resto:</span><span className="answer-pill" style={{ minWidth: '46px' }} />
          </div>
        </div>
      )}
    </div>
  );
};
