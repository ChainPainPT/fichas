import { AlternatingPaletteId, NeuroPaletteId, WorksheetConfig } from '../types/worksheet';

export interface NeuroPaletteSpec {
  id: NeuroPaletteId;
  name: string;
  shortName: string;
  benefit: string;
  recommendedFor: string;
  paperBg: string;       // Fundo geral da folha A4 (zero branco-hospitalar ofuscante)
  cardBg: string;        // Superfície interna dos cartões de exercício
  surfaceTint: string;   // Fundo suave para caixas de leitura, dicas e cabeçalho
  borderCalm: string;    // Contorno suave sem contraste agressivo
  accentCalm: string;    // Cor de destaque dessaturada (etiquetas, números e verbos)
  accentSoftBg: string;  // Fundo subtil para etiquetas DUA
  textPrimary: string;   // Cor de texto principal (grafite escuro em vez de #000 puro no ecrã)
  themeColor: WorksheetConfig['themeColor'];
}

export const NEURO_PALETTES: Record<NeuroPaletteId, NeuroPaletteSpec> = {
  creme_aveia: {
    id: 'creme_aveia',
    name: 'Creme Aveia & Azul Sereno',
    shortName: 'Creme Aveia',
    benefit: 'Elimina o encandeamento do fundo branco puro e reduz a fadiga ocular.',
    recommendedFor: 'Leitura prolongada, Dislexia & Síndrome de Irlen',
    paperBg: '#FDFBF7',
    cardBg: '#FFFEFC',
    surfaceTint: '#F4F1EA',
    borderCalm: '#64748B',
    accentCalm: '#2B4C7E',
    accentSoftBg: '#EBF0F7',
    textPrimary: '#1E293B',
    themeColor: 'blue'
  },
  salvia_zen: {
    id: 'salvia_zen',
    name: 'Sálvia Suave & Eucalipto',
    shortName: 'Sálvia Zen',
    benefit: 'Tom botânico dessaturado que promove regulação emocional e foco calmo.',
    recommendedFor: 'PHDA, Autismo (PEA) & Redução de Ansiedade em Testes',
    paperBg: '#F6FAF7',
    cardBg: '#FCFDFC',
    surfaceTint: '#EAF2ED',
    borderCalm: '#52796F',
    accentCalm: '#2D5A4C',
    accentSoftBg: '#E3EFE8',
    textPrimary: '#1C2E28',
    themeColor: 'emerald'
  },
  areia_duna: {
    id: 'areia_duna',
    name: 'Areia da Ria & Terracota Suave',
    shortName: 'Areia Quente',
    benefit: 'Temperatura cromática acolhedora que suaviza o contraste figura-fundo.',
    recommendedFor: '1.º / 2.º Ano, Sensibilidade Visual & Conforto Sensorial',
    paperBg: '#FBF7F0',
    cardBg: '#FFFDF9',
    surfaceTint: '#F3ECE1',
    borderCalm: '#786B5E',
    accentCalm: '#845034',
    accentSoftBg: '#F4E8DF',
    textPrimary: '#29221C',
    themeColor: 'amber'
  },
  nevoeiro_nordico: {
    id: 'nevoeiro_nordico',
    name: 'Nevoeiro Nórdico & Ardósia',
    shortName: 'Nevoeiro Foco',
    benefit: 'Fundo azul-acinzentado neutro que favorece a concentração analítica.',
    recommendedFor: 'Matemática, Raciocínio Lógico & Grelhas C.R.A.',
    paperBg: '#F6F9FC',
    cardBg: '#FCFDFE',
    surfaceTint: '#EBF1F6',
    borderCalm: '#5B7083',
    accentCalm: '#334E68',
    accentSoftBg: '#E4ECF2',
    textPrimary: '#1E293B',
    themeColor: 'blue'
  },
  lavanda_serena: {
    id: 'lavanda_serena',
    name: 'Malva Pálido & Lavanda Seca',
    shortName: 'Lavanda Calma',
    benefit: 'Baixo estímulo sensorial para atividades de expressão e interpretação.',
    recommendedFor: 'Escrita Criativa, Estudo do Meio & Hipersensibilidade Visual',
    paperBg: '#FAF8FC',
    cardBg: '#FEFCFF',
    surfaceTint: '#F1ECF6',
    borderCalm: '#6E6278',
    accentCalm: '#564268',
    accentSoftBg: '#EDE6F4',
    textPrimary: '#251E2E',
    themeColor: 'indigo'
  },
  algodao_neutro: {
    id: 'algodao_neutro',
    name: 'Algodão Cru & Grafite Macio',
    shortName: 'Algodão Puro',
    benefit: 'Zero distração cromática com contraste suave (sem preto retinto no ecrã).',
    recommendedFor: 'Minimalismo Sensorial & Pré-visualização de Fotocópia',
    paperBg: '#F8F8F6',
    cardBg: '#FFFFFF',
    surfaceTint: '#EFEFE9',
    borderCalm: '#57534E',
    accentCalm: '#3F3F46',
    accentSoftBg: '#E7E5E4',
    textPrimary: '#27272A',
    themeColor: 'mono'
  }
};

export const NEURO_PALETTE_LIST: NeuroPaletteSpec[] = Object.values(NEURO_PALETTES);

export function getNeuroPalette(id?: NeuroPaletteId): NeuroPaletteSpec {
  if (id && NEURO_PALETTES[id]) {
    return NEURO_PALETTES[id];
  }
  return NEURO_PALETTES.creme_aveia;
}

export interface AlternatingTone {
  accent: string;
  soft: string;
  border: string;
  tint: string;
}

export interface AlternatingPaletteSpec {
  id: Exclude<AlternatingPaletteId, 'none'>;
  name: string;
  shortName: string;
  benefit: string;
  recommendedFor: string;
  paperBg: string;
  anchor: AlternatingTone;
  toneA: AlternatingTone;
  toneB: AlternatingTone;
}

export const ALTERNATING_PALETTES: Record<Exclude<AlternatingPaletteId, 'none'>, AlternatingPaletteSpec> = {
  atlantico_ambar: {
    id: 'atlantico_ambar',
    name: 'Atlântico & Âmbar',
    shortName: 'Atlântico & Âmbar',
    benefit: 'Contraste frio ↔ quente imediato entre perguntas consecutivas, 100% seguro para daltonismo.',
    recommendedFor: '1.º Ciclo geral, Questões de Aula e fichas mistas',
    paperBg: '#ffffff',
    anchor: { accent: '#1e3a8a', soft: '#eff6ff', border: '#93c5fd', tint: '#dbeafe' },
    toneA: { accent: '#0d9488', soft: '#f0fdfa', border: '#5eead4', tint: '#ccfbf1' },
    toneB: { accent: '#b45309', soft: '#fffbeb', border: '#fcd34d', tint: '#fef3c7' }
  },
  indigo_carmim: {
    id: 'indigo_carmim',
    name: 'Índigo & Carmim Editorial',
    shortName: 'Índigo & Carmim',
    benefit: 'Calor editorial elegante sem conflito verde/vermelho, separando áreas ou subquestões.',
    recommendedFor: 'Português, História / Estudo do Meio e fichas interdisciplinares',
    paperBg: '#ffffff',
    anchor: { accent: '#1e293b', soft: '#f8fafc', border: '#cbd5e1', tint: '#e2e8f0' },
    toneA: { accent: '#1e3a8a', soft: '#eff6ff', border: '#93c5fd', tint: '#dbeafe' },
    toneB: { accent: '#be123c', soft: '#fff1f2', border: '#fda4af', tint: '#ffe4e6' }
  },
  petroleo_violeta: {
    id: 'petroleo_violeta',
    name: 'Petróleo & Violeta Sereno',
    shortName: 'Petróleo & Violeta',
    benefit: 'Harmonia fria de baixo ruído visual para alternância calma sem sobrecarga.',
    recommendedFor: 'PHDA, foco prolongado e Inglês / Expressões',
    paperBg: '#ffffff',
    anchor: { accent: '#1e293b', soft: '#f8fafc', border: '#cbd5e1', tint: '#e2e8f0' },
    toneA: { accent: '#0d9488', soft: '#f0fdfa', border: '#5eead4', tint: '#ccfbf1' },
    toneB: { accent: '#5b21b6', soft: '#f5f3ff', border: '#c4b5fd', tint: '#ede9fe' }
  },
  salvia_terracota: {
    id: 'salvia_terracota',
    name: 'Sálvia & Terracota Suave',
    shortName: 'Sálvia & Terracota',
    benefit: 'Fundo creme aveia anti-encandeamento com tons orgânicos suaves.',
    recommendedFor: 'Dislexia, Síndrome de Irlen e leitura prolongada',
    paperBg: '#fdfbf7',
    anchor: { accent: '#2d5a4c', soft: '#eaf2ed', border: '#94a3b8', tint: '#dce9e1' },
    toneA: { accent: '#2d5a4c', soft: '#eaf2ed', border: '#84a98c', tint: '#d8e7de' },
    toneB: { accent: '#845034', soft: '#f7efe9', border: '#d4a373', tint: '#eeddd0' }
  },
  nevoeiro_ocre: {
    id: 'nevoeiro_ocre',
    name: 'Nevoeiro Nórdico & Ocre',
    shortName: 'Nevoeiro & Ocre',
    benefit: 'Papel azul-acinzentado neutro com alternância analítica clara.',
    recommendedFor: 'Matemática, Raciocínio Lógico e grelhas C.R.A.',
    paperBg: '#f6f9fc',
    anchor: { accent: '#334e68', soft: '#ebf1f6', border: '#9fb3c8', tint: '#d9e2ec' },
    toneA: { accent: '#334e68', soft: '#ebf1f6', border: '#9fb3c8', tint: '#d9e2ec' },
    toneB: { accent: '#9a5b13', soft: '#fef7ec', border: '#e9b949', tint: '#fcefc7' }
  },
  grafite_pb: {
    id: 'grafite_pb',
    name: 'Grafite & Fotocópia P&B',
    shortName: 'Grafite P&B',
    benefit: 'Alto contraste monocromático com diferenciação subtil de tons para fotocópia.',
    recommendedFor: 'Fotocopiadora escolar P&B e minimalismo sensorial',
    paperBg: '#ffffff',
    anchor: { accent: '#1e293b', soft: '#f8fafc', border: '#475569', tint: '#f1f5f9' },
    toneA: { accent: '#1e293b', soft: '#f8fafc', border: '#475569', tint: '#f1f5f9' },
    toneB: { accent: '#475569', soft: '#f1f5f9', border: '#94a3b8', tint: '#e2e8f0' }
  }
};

export const ALTERNATING_PALETTE_LIST: AlternatingPaletteSpec[] = Object.values(ALTERNATING_PALETTES);

export function getAlternatingPalette(id?: AlternatingPaletteId): AlternatingPaletteSpec | null {
  if (!id || id === 'none') return null;
  return ALTERNATING_PALETTES[id] || null;
}

export function suggestAlternatingPalette(subject?: string): Exclude<AlternatingPaletteId, 'none'> {
  const s = String(subject || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  if (/matem/.test(s)) return 'nevoeiro_ocre';
  if (/portug/.test(s) && /(historia|estudo|meio|interdisc)/.test(s)) return 'atlantico_ambar';
  if (/portug/.test(s)) return 'indigo_carmim';
  if (/(estudo|meio|cidadan)/.test(s)) return 'salvia_terracota';
  if (/(ingl|art|expres)/.test(s)) return 'petroleo_violeta';
  return 'atlantico_ambar';
}
