export type GradeLevel = '1º Ano' | '2º Ano' | '3º Ano' | '4º Ano';

export type Subject = 
  | 'Português'
  | 'Matemática'
  | 'Estudo do Meio'
  | 'Inglês'
  | 'Expressões Artísticas'
  | 'Cidadania e Desenvolvimento';

export type ExerciseType =
  | 'text_comprehension'   // Texto original com perguntas e linhas de interpretação (10-12mm)
  | 'math_problem'        // Problema: Dados/Esquema C.R.A. + Operação/Cálculo + Resposta
  | 'math_calculation'    // Contas armadas com quadrícula matemática (tabular-nums)
  | 'matching'            // Ligar coluna A à coluna B com 45-55mm de espaço central
  | 'fill_blank'          // Completar lacunas (com ou sem banco de palavras)
  | 'multiple_choice'     // Escolha múltipla em grelha de 2 colunas simétricas (A/B | C/D)
  | 'true_false'          // Afirmações com caixas [ V ] [ F ] de alto contraste
  | 'calligraphy'         // Treino de escrita em pauta tripla (Céu 28% · Relva 44% · Terra 28%)
  | 'drawing_creative'    // Moldura para desenhar/pintar/esquema visual
  | 'ordering_sequence'   // Ordenar acontecimentos ou números de 1 a N
  | 'free_response'       // Resposta livre com linhas guiadas de 10-12mm
  | 'table_activity'      // Tabelas estruturadas + Legendas de códigos + Caixa de Respostas
  | 'visual_observation'  // Ilustração/Esquema original recortado do PDF + Explicação Causa-Efeito
  | 'word_discrimination' // Discriminação de conceitos (riscar a palavra incorreta em pares inline)
  | 'code_matching';      // Associação de código [A/B/C/D] com quadrícula de resposta [ ]

export type EvaluationMode = 
  | 'faces'         // Carinhas / Emojis (Excelente, Bom, A melhorar) - ideal 1º/2º ano
  | 'qualitative'   // Menção Qualitativa Oficial + Rúbrica DUA (N1, N2, N3)
  | 'percentage'    // 0% a 100%
  | 'points'        // Cotação por pontos (ex: Total: 100 pontos)
  | 'none';         // Sem caixa de avaliação

export type DuaTier = 'N1' | 'N2' | 'N3';

export type VisualDiagramType =
  | 'none'
  | 'bar_model'           // Modelo de Barras Singapura (math-cra-diagnostics)
  | 'mab_blocks'          // Material Multibásico C-D-U (svg-vector-baoyu-diagram)
  | 'number_line'         // Reta Numérica Vetorial (svg-vector-baoyu-diagram)
  | 'fraction_bars'       // Barras / Discos de Frações (svg-vector-baoyu-diagram)
  | 'analog_clock'        // Relógio Analógico para desenhar ponteiros
  | 'thinking_map_bubble' // Mapa de Bolhas / Bubble Map (thinking-maps-hand-drawn)
  | 'thinking_map_flow'   // Mapa de Fluxo / Sequência (thinking-maps-hand-drawn)
  | 'thinking_map_tree'   // Mapa de Árvore / Classificação (thinking-maps-hand-drawn)
  | 'anatomy_respiratory' // Sistema Respiratório com Linhas de Chamada [1..6] (Anatomy Skill)
  | 'anatomy_digestive'   // Sistema Digestivo com Corte Anatómico e Ancoragens (Anatomy Skill)
  | 'anatomy_heart'       // Coração Humano em Corte Sagital (4 Cavidades) (Anatomy Skill)
  | 'anatomy_epiglottis'  // Mecanismo Epiglote/Faringe (Caminho do Ar vs Comida) (Anatomy Skill)
  | 'anatomy_plant'       // Anatomia Botânica da Planta e Flor (Anatomy Skill)
  | 'water_cycle'         // Ciclo da Água com Fases e Setas de Fluxo
  | 'euro_coins_bills'    // Moedas e Notas de Euro (€) para trocos e problemas matemáticos
  | 'cdu_table'           // Quadro de Valor Posicional C-D-U e M-C-D-U
  | 'portugal_map'        // Mapa Mudo de Portugal Continental com Rios e Cidades
  | 'stem_leaf_double'    // Diagrama de Caule-e-Folhas Duplo (OTD 3.º/4.º Ano)
  | 'otd_bar_chart'       // Gráfico de Barras com Escala OTD (2, 5, 10)
  | 'pictogram_chart'     // Pictograma com Legenda Explícita
  | 'cartesian_grid'      // Plano Cartesiano (0–10) com Pílulas de Coordenadas
  | 'solids_cylinders_cones' // Cartões Ilustrados 4×2 (Sólidos Geométricos + Pílulas)
  | 'area_perimeter_grid' // Malha Quadriculada para Área/Perímetro (sem b×h)
  | 'symmetry_grid'       // Simetria de Reflexão na Malha Quadriculada
  | 'elkonin_boxes'       // Caixas de Elkonin (Fonologia / Sílabas PT-PT)
  | 'division_bracket_pt'; // Algoritmo da Divisão em Chave Portuguesa (D | d)

export type AccommodationProfile =
  | 'standard'     // Layout Padrão Oficial (DGE / IAVE / EB da Lejana)
  | 'dyslexia'     // Acomodação Visual Dislexia (Andika/Lexend, tracking ampliado, verbos a negrito)
  | 'adhd_pea'     // Acomodação Visual PHDA / Autismo (Checkboxes de foco passo-a-passo, zero ruído)
  | 'dyscalculia'; // Acomodação Visual Discalculia (Grelha posicional C-D-U 7mm + Bar Model C.R.A.)

export type NeuroPaletteId =
  | 'creme_aveia'
  | 'salvia_zen'
  | 'areia_duna'
  | 'nevoeiro_nordico'
  | 'lavanda_serena'
  | 'algodao_neutro';

export type AlternatingPaletteId =
  | 'none'
  | 'atlantico_ambar'
  | 'indigo_carmim'
  | 'petroleo_violeta'
  | 'salvia_terracota'
  | 'nevoeiro_ocre'
  | 'grafite_pb';

export interface ExerciseItem {
  id: string;
  label: string;
  sublabel?: string;
  expectedAnswer?: string;
}

export interface MatchingPair {
  left: string;
  right: string;
}

export interface MathCalculationItem {
  operation: string;
  vertical?: boolean;
  term1?: string;
  operator?: '+' | '-' | 'x' | '×' | ':' | '/';
  term2?: string;
  showGrid?: boolean;
}

export interface StructuredTableData {
  headers: string[];
  rows: string[][];
}

export interface LegendBoxData {
  title?: string;
  items?: string[];
  badgeTitle?: string;
  badges?: string[];
}

export interface AnswerCardItem {
  title: string;
  fields: string[];
}

export interface FigureCropData {
  pageIndex?: number; // 1-indexed page number from documentPages (opcional se for imagem gerada por IA ou upload)
  box2d?: [number, number, number, number]; // [ymin, xmin, ymax, xmax] in 0..1000 scale
  caption?: string;
  imageUrl?: string; // Optional direct image URL or data URL override
}

export interface CodeMatchingData {
  legendCodes: string[];
  items: string[];
}

export interface ExerciseContent {
  // Contexto opcional antes das opções/tabela (ex: narrativa da pergunta)
  contextText?: string;

  // Para text_comprehension
  readingText?: string;
  readingAuthor?: string;
  readingTitle?: string;
  subQuestions?: string[];

  // Para math_problem
  problemPrompt?: string;
  givenDataPrompt?: string;
  operationPrompt?: string;
  answerPrompt?: string;

  // Para math_calculation
  calculations?: MathCalculationItem[];

  // Para matching
  matchingPairs?: MatchingPair[];

  // Para fill_blank
  wordBank?: string[];
  sentencesWithBlanks?: string[];

  // Para multiple_choice
  question?: string;
  options?: string[];

  // Para true_false
  statements?: string[];

  // Para calligraphy
  calligraphyPrompt?: string;
  pautaType?: 'dupla' | 'simples' | 'quadricula';
  sampleText?: string;
  lineCount?: number;

  // Para drawing_creative
  drawingPrompt?: string;
  boxHeight?: 'compact' | 'normal' | 'large';

  // Para ordering_sequence
  sequenceItems?: string[];

  // Para free_response
  questionPrompt?: string;
  responseLinesCount?: number;

  // Para table_activity (Tabelas + Legendas + Caixa de Respostas)
  structuredTable?: StructuredTableData;
  legendBox?: LegendBoxData;
  answerCards?: AnswerCardItem[];
  sideBySideLegendAndTable?: boolean;

  // Para visual_observation (Ilustração/Esquema recortado do PDF + Causa-Efeito)
  figureCrop?: FigureCropData;
  observationHeading?: string;
  scaffoldPrompt?: string;

  // Para word_discrimination (Riscar a palavra incorreta em pares inline)
  discriminationExample?: string;
  discriminationSentences?: string[];

  // Para code_matching (Associação de códigos A/B/C/D com quadrícula [ ])
  codeMatching?: CodeMatchingData;

  // Soluções & Guia de Correção para o Professor (Modo Folha de Soluções)
  solution?: string;
  solutionExplanation?: string;
  correctOptionIndex?: number;
  fillSolutions?: string[];
  trueFalseSolutions?: boolean[];
  tableSolutions?: string[][];
}

export interface Exercise {
  id: string;
  number: string;
  title: string;
  groupLabel?: string; // Ex: "GRUPO I", "GRUPO II"
  domainTag?: string;  // Ex: "Compreensão Científica", "Organização de Dados"
  type: ExerciseType;
  content: ExerciseContent;
  points?: string;
  duaTier?: DuaTier;
  duaHint?: string;
  visualDiagram?: VisualDiagramType;
  layoutCols?: 1 | 2 | 3;
  forcePageBreakBefore?: boolean;
  teacherTips?: string;
}

export interface AttachedDocumentMeta {
  name: string;
  size: number;
  type: string;
  extractedPreview?: string;
  pageCount?: number;
}

export interface MultimodalSummary {
  tablesCount: number;
  figuresCount: number;
  legendsCount: number;
  choiceBlocksCount: number;
  fixedPageSplitsCount: number;
}

export interface SelfAssessmentBar {
  title: string;
  options: string[];
}

export type FontFamily = 'lexend' | 'andika' | 'atkinson' | 'nunito' | 'handwriting';
export type FontSizeScale = 'sm' | 'base' | 'lg';
export type SpacingDensity = 'compact' | 'normal' | 'relaxed';

export interface WorksheetConfig {
  id: string;
  schoolName: string;
  subject: Subject;
  grade: GradeLevel;
  term: string;
  title: string;
  subtitle?: string;
  introBanner?: string;
  selfAssessment?: SelfAssessmentBar;
  documentPages?: string[];
  detectedSummary?: MultimodalSummary;
  studentFields: {
    showName: boolean;
    showDate: boolean;
    showGradeTurma: boolean;
    showNumber: boolean;
  };
  evaluationMode: EvaluationMode;
  showDuaRubric?: boolean;
  showTeacherSignature: boolean;
  showGuardianSignature: boolean;
  themeColor: 'blue' | 'emerald' | 'amber' | 'rose' | 'indigo' | 'mono';
  neuroPalette?: NeuroPaletteId;
  alternatingPalette?: AlternatingPaletteId;
  keepSoftTintOnPrint?: boolean;
  fontFamily: 'lexend' | 'andika' | 'atkinson' | 'nunito' | 'handwriting';
  fontSizeScale: 'sm' | 'base' | 'lg';
  spacingDensity: 'compact' | 'normal' | 'relaxed';
  monochromePrintMode: boolean;
  ecoTonerMode?: boolean; // Modo Super-Economia de Toner (Preto 100% K e fundos 100% brancos sem cinzas)
  editorialCleanMode?: boolean; // Sistema Editorial Clean (1 cor calma por disciplina + pílulas + quadrículas)
  printScale?: number; // Escala fina (ex: 0.92..1.04) aplicada pelo auto-ajuste real A4
  showSolutions?: boolean; // Folha de Soluções (Professor / Autocorreção)
  showHolePunchGuide?: boolean;
  accommodationProfile?: AccommodationProfile;
  highlightActionVerbs?: boolean;
  cardStyle?: 'classic' | 'tabbed';
  exercises: Exercise[];
}
