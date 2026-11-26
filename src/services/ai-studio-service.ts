import { GoogleGenAI } from '@google/genai';
import { WorksheetConfig, Exercise } from '../types/worksheet';
import { calculatePageBudget } from '../utils/print-helpers';
import { getClientGeminiApiKey } from './client-document-processor';
import { GEMINI_LAYOUT_MODELS, extractJsonObjectFromModelText } from '../utils/document-prompts';

async function callClientGeminiJson<T>(prompt: string): Promise<T | null> {
  const apiKey = getClientGeminiApiKey();
  if (!apiKey) return null;
  const ai = new GoogleGenAI({ apiKey });
  for (const model of GEMINI_LAYOUT_MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: { responseMimeType: 'application/json' },
      });
      const text = response.text?.trim() || '{}';
      return extractJsonObjectFromModelText(text) as T;
    } catch {
      // tenta modelo seguinte na cascata
    }
  }
  return null;
}

function canUseHttpApi(): boolean {
  return (
    typeof window !== 'undefined' &&
    (window.location.protocol === 'http:' || window.location.protocol === 'https:')
  );
}

export interface AuditResult {
  pageFitVerdict: 'fits_1_page' | 'fits_2_pages' | 'overflows_warning';
  verdictTitle: string;
  summary: string;
  estimatedPages: number;
  spaceOccupiedPercent: number;
  orphanRisks: Array<{
    exerciseNumber?: string;
    issue: string;
    recommendation: string;
  }>;
  typographyNotes: string;
  tonerOptimizationTips?: string;
  suggestedActions: Array<{
    id: string;
    label: string;
    action: string;
  }>;
}

export interface DuaVariantResult {
  n1_apoio: {
    title: string;
    prompt: string;
    type?: string;
    wordBank?: string[];
    scaffoldHint?: string;
    solution?: string;
  };
  n2_consolidacao: {
    title: string;
    prompt: string;
    type?: string;
    solution?: string;
  };
  n3_desafio: {
    title: string;
    prompt: string;
    challengeQuestion?: string;
    type?: string;
    solution?: string;
  };
}

export interface ClozeResult {
  title: string;
  storyContext: string;
  sentencesWithBlanks: string[];
  wordBank: string[];
  fillSolutions: string[];
  miniGlossary?: Array<{
    word: string;
    simpleDefinition: string;
  }>;
}

/**
 * 1. Auditoria e Crítica Editorial A4
 */
export async function auditWorksheetWithAI(config: WorksheetConfig): Promise<AuditResult> {
  if (canUseHttpApi()) {
    try {
      const res = await fetch('/api/ai/audit-worksheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config })
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.pageFitVerdict) return data;
      }
    } catch (err) {
      console.warn('API audit fallback:', err);
    }
  }

  const clientAi = await callClientGeminiJson<AuditResult>(
    `Audita esta ficha A4 do 1.º Ciclo PT (${config.subject}, ${config.grade}, título "${config.title}", ${config.exercises.length} blocos). Devolve JSON compatível com AuditResult (pageFitVerdict, verdictTitle, summary, estimatedPages, spaceOccupiedPercent, orphanRisks, typographyNotes, tonerOptimizationTips, suggestedActions) em PT-PT.`
  );
  if (clientAi && clientAi.pageFitVerdict) return clientAi;

  return auditWorksheetDeterministic(config);
}

/**
 * 2. Diferenciação Multinível DUA (N1 / N2 / N3)
 */
export async function differentiateExerciseWithAI(
  exercise: Exercise,
  grade: string = '2º Ano',
  subject: string = 'Geral'
): Promise<DuaVariantResult> {
  if (canUseHttpApi()) {
    try {
      const res = await fetch('/api/ai/differentiate-exercise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ exercise, grade, subject })
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.n1_apoio) return data;
      }
    } catch (err) {
      console.warn('API DUA differentiation fallback:', err);
    }
  }

  const clientAi = await callClientGeminiJson<DuaVariantResult>(
    `Diferencia este exercício de ${subject} (${grade}, PT-PT) em 3 níveis DUA (n1_apoio, n2_consolidacao, n3_desafio). Mantém rigorosamente o tema do exercício "${exercise.title}". Devolve JSON com n1_apoio, n2_consolidacao e n3_desafio.`
  );
  if (clientAi && clientAi.n1_apoio) return clientAi;

  return differentiateExerciseDeterministic(exercise, subject);
}

/**
 * 3. Gerador de Texto com Lacunas (Cloze) & Apoio PLNM
 */
export async function generateClozeWithAI(
  topic: string,
  grade: string = '2º Ano',
  subject: string = 'Estudo do Meio',
  existingText?: string
): Promise<ClozeResult> {
  if (canUseHttpApi()) {
    try {
      const res = await fetch('/api/ai/generate-cloze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, grade, subject, existingText })
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.sentencesWithBlanks) return data;
      }
    } catch (err) {
      console.warn('API cloze fallback:', err);
    }
  }

  const clientAi = await callClientGeminiJson<ClozeResult>(
    `Cria um texto com lacunas (Cloze) e banco de palavras em PT-PT para ${subject} (${grade}) sobre "${topic}"${existingText ? ` com base em: "${existingText.slice(0, 600)}"` : ''}. Devolve JSON {title, storyContext, sentencesWithBlanks, wordBank, fillSolutions, miniGlossary}.`
  );
  if (clientAi && clientAi.sentencesWithBlanks) return clientAi;

  return generateClozeDeterministic(topic, grade, subject);
}

// -------------------------------------------------------------
// MOTORES DETERMINÍSTICOS (FUNCIONAM OFFLINE / STANDALONE HTML)
// -------------------------------------------------------------

function auditWorksheetDeterministic(config: WorksheetConfig): AuditResult {
  const budget = calculatePageBudget(config);
  const exercises = config.exercises || [];
  const orphanRisks: Array<{ exerciseNumber?: string; issue: string; recommendation: string }> = [];

  // Analisar cada exercício por riscos de orfandade
  exercises.forEach((ex, idx) => {
    const num = ex.number || `${idx + 1}.`;
    if (ex.type === 'table_activity') {
      const rows = ex.content?.structuredTable?.rows || [];
      if (rows.length > 4 && idx >= 2 && !ex.forcePageBreakBefore) {
        orphanRisks.push({
          exerciseNumber: num,
          issue: `Tabela com ${rows.length} linhas posicionada a meio/fim da ficha pode ser partida pela margem de impressão.`,
          recommendation: 'Ativar "Quebra forçada" antes desta questão para abrir no início da página seguinte com barra de continuação.'
        });
      }
    }
    if (ex.type === 'free_response' && (ex.content?.responseLinesCount || 2) > 4) {
      orphanRisks.push({
        exerciseNumber: num,
        issue: 'Caixa de resposta com mais de 4 linhas ocupa muito espaço vertical.',
        recommendation: 'Reduzir para 2 a 3 linhas pautadas ou compactar o enunciado.'
      });
    }
  });

  const is1Page = budget.estimatedPageCount === 1;
  const occupiedPct = Math.min(100, Math.round((budget.totalContentHeightPx / (is1Page ? 1000 : 2000)) * 100));

  let pageFitVerdict: AuditResult['pageFitVerdict'] = 'fits_1_page';
  let verdictTitle = 'Excelente Encaixe A4 (1 Página)';
  let summary = 'A ficha possui uma distribuição harmoniosa e cabe confortavelmente numa única folha A4 com margens para dossiê.';

  if (budget.estimatedPageCount === 2) {
    pageFitVerdict = 'fits_2_pages';
    verdictTitle = 'Estrutura Equilibrada para 2 Páginas (Frente e Verso)';
    summary = 'O conteúdo está distribuído por 2 páginas. A barra de continuação na página 2 garante a identificação oficial do aluno.';
  } else if (budget.estimatedPageCount > 2) {
    pageFitVerdict = 'overflows_warning';
    verdictTitle = 'Alerta de Excesso de Espaço (> 2 Páginas)';
    summary = 'A ficha excede 2 páginas A4. Recomenda-se compactar espaçamentos ou encurtar enunciados para evitar folhas residuais.';
  }

  const suggestedActions: AuditResult['suggestedActions'] = [];
  if (budget.estimatedPageCount > 1 && budget.totalContentHeightPx < 1400) {
    suggestedActions.push({
      id: 'fit_1_page',
      label: '⚡ Compactar para Caber em 1 Folha A4',
      action: 'fit_1_page'
    });
  }
  if (!config.ecoTonerMode) {
    suggestedActions.push({
      id: 'enable_eco',
      label: '🖨️ Ativar Modo Super-Economia de Toner',
      action: 'enable_eco_toner'
    });
  }

  return {
    pageFitVerdict,
    verdictTitle,
    summary,
    estimatedPages: budget.estimatedPageCount,
    spaceOccupiedPercent: occupiedPct,
    orphanRisks,
    typographyNotes:
      config.fontFamily === 'andika' || config.fontFamily === 'lexend'
        ? 'Tipografia neuro-acolhedora de excelência para o 1.º Ciclo (caracteres a e g sem ambiguidades visuais).'
        : 'Recomenda-se a fonte Lexend ou Andika para reduzir esforço visual de leitura.',
    tonerOptimizationTips: config.ecoTonerMode
      ? 'Modo Eco-Toner ativo: Linhas pretas de 1.5px e fundos brancos puros.'
      : 'Podes poupar até 70% de toner de fotocopiadora ativando o modo Eco-Toner.',
    suggestedActions
  };
}

function differentiateExerciseDeterministic(exercise: Exercise, subject: string = 'Geral'): DuaVariantResult {
  const title = exercise.title || 'Exercício Curricular';
  const normSubj = subject.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  if (normSubj.includes('matem') || exercise.type === 'math_problem' || exercise.type === 'math_calculation') {
    return {
      n1_apoio: {
        title: `${title} (Apoio DUA N1)`,
        prompt: `${title}\n\n💡 Pista DUA: Sublinha primeiro os dados numéricos, escolhe a operação adequada e usa a grelha ou esquema para confirmar o resultado.`,
        type: 'math_problem',
        wordBank: ['dados', 'operação', 'cálculo', 'resultado'],
        scaffoldHint: 'Passo 1: Identifica os dados conhecidos. Passo 2: Resolve na quadrícula.',
        solution: 'Identifica os dados, arma o cálculo na quadrícula posicional e verifica a unidade da resposta.'
      },
      n2_consolidacao: {
        title: `${title} (Padrão Curricular N2)`,
        prompt: title,
        type: exercise.type || 'math_problem',
        solution: 'Resolução completa com operação apresentada na quadrícula e resposta contextualizada.'
      },
      n3_desafio: {
        title: `${title} (Desafio Cognitivo N3)`,
        prompt: `${title}\n\n🧠 Desafio de Transferência: Verifica o resultado usando a operação inversa e explica por palavras tuas se outra estratégia chegaria ao mesmo valor.`,
        challengeQuestion: 'Valida o cálculo por outra estratégia e justifica o raciocínio.',
        type: 'free_response',
        solution: 'Confirma o valor pela operação inversa e apresenta argumentação matemática coerente.'
      }
    };
  }

  if (normSubj.includes('portug') || exercise.type === 'text_comprehension') {
    return {
      n1_apoio: {
        title: `${title} (Apoio DUA N1)`,
        prompt: `${title}\n\n💡 Pista de Leitura: Relê o parágrafo indicado e sublinha as palavras-chave antes de redigires a frase completa.`,
        type: 'fill_blank',
        wordBank: ['ideia principal', 'personagem', 'lugar', 'ação'],
        scaffoldHint: 'Começa a resposta retomando palavras da pergunta.',
        solution: 'Resposta direta apoiada na informação explícita do texto.'
      },
      n2_consolidacao: {
        title: `${title} (Padrão Curricular N2)`,
        prompt: title,
        type: exercise.type || 'free_response',
        solution: 'Resposta completa, pontuada e alinhada com as Aprendizagens Essenciais.'
      },
      n3_desafio: {
        title: `${title} (Desafio Cognitivo N3)`,
        prompt: `${title}\n\n🧠 Desafio Crítico: Justifica a tua resposta com uma evidência do texto e propõe uma frase alternativa usando sinónimos.`,
        challengeQuestion: 'Fundamenta com uma evidência textual.',
        type: 'free_response',
        solution: 'Citação ou paráfrase fiel ao texto e reescrita lexical adequada.'
      }
    };
  }

  return {
    n1_apoio: {
      title: `${title} (Apoio DUA N1)`,
      prompt: `${title}\n\n💡 Pista DUA: Observa com atenção os dados/esquema fornecidos e utiliza as palavras de apoio para construir a tua resposta.`,
      type: 'fill_blank',
      wordBank: ['observar', 'comparar', 'classificar', 'concluir'],
      scaffoldHint: 'Relaciona os elementos principais antes de responderes.',
      solution: 'Resposta guiada pelos conceitos-chave do tópico em estudo.'
    },
    n2_consolidacao: {
      title: `${title} (Padrão Curricular N2)`,
      prompt: title,
      type: exercise.type || 'free_response',
      solution: 'Resposta completa de acordo com as Aprendizagens Essenciais.'
    },
    n3_desafio: {
      title: `${title} (Desafio Cognitivo N3)`,
      prompt: `${title}\n\n🧠 Desafio de Investigação: Explica a relação de causa e efeito envolvida neste fenómeno ou situação e dá um exemplo do dia a dia.`,
      challengeQuestion: 'Explica a relação de causa e efeito e exemplifica.',
      type: 'free_response',
      solution: 'Explicação clara de causa-efeito apoiada num exemplo concreto do quotidiano.'
    }
  };
}

function generateClozeDeterministic(topic: string, _grade: string, subject: string = 'Estudo do Meio'): ClozeResult {
  const cleanTopic = (topic || '').toLowerCase();
  const normSubj = subject.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  if (normSubj.includes('matem') || /fra[çc]|n[uú]mer|geometr|caule|moda|per[íi]metro/i.test(cleanTopic)) {
    return {
      title: `Exploração Matemática — ${topic || 'Conceitos Fundamentais'}`,
      storyContext: 'Lê com atenção e completa os conceitos matemáticos usando o banco de palavras.',
      sentencesWithBlanks: [
        'Num conjunto de dados, o valor que aparece mais vezes chama-se _______.',
        'A linha exterior que limita uma figura plana mede o seu _______.',
        'Numa fração, o número de baixo indica em quantas partes iguais o _______ foi dividido.'
      ],
      wordBank: ['moda', 'perímetro', 'todo', 'quociente'],
      fillSolutions: ['moda', 'perímetro', 'todo'],
      miniGlossary: [
        { word: 'Moda', simpleDefinition: 'O valor ou categoria que se repete mais vezes num conjunto de dados.' },
        { word: 'Perímetro', simpleDefinition: 'Comprimento total do contorno fechado de uma figura plana.' },
        { word: 'Todo', simpleDefinition: 'A unidade completa antes de ser repartida em partes iguais.' }
      ]
    };
  }

  if (normSubj.includes('portug') || /nome|verbo|adjetivo|frase|s[íi]laba/i.test(cleanTopic)) {
    return {
      title: `Oficina de Língua Portuguesa — ${topic || 'Gramática e Escrita'}`,
      storyContext: 'Completa as frases aplicando as regras da nossa língua.',
      sentencesWithBlanks: [
        'As palavras que indicam ações ou estados pertencem à classe dos _______.',
        'Um _______ qualifica ou caracteriza um nome.',
        'Uma frase bem construída começa com letra maiúscula e termina com um sinal de _______.'
      ],
      wordBank: ['verbos', 'adjetivo', 'pontuação', 'sinónimo'],
      fillSolutions: ['verbos', 'adjetivo', 'pontuação'],
      miniGlossary: [
        { word: 'Verbo', simpleDefinition: 'Palavra que exprime uma ação, estado ou acontecimento.' },
        { word: 'Adjetivo', simpleDefinition: 'Palavra que atribui uma característica ou qualidade a um nome.' },
        { word: 'Pontuação', simpleDefinition: 'Sinais que organizam o sentido e as pausas de uma frase.' }
      ]
    };
  }

  if (cleanTopic.includes('água') || cleanTopic.includes('agua')) {
    return {
      title: 'O Maravilhoso Ciclo da Água',
      storyContext: 'A gota de água Plic viaja da terra para o céu e volta novamente num ciclo sem fim.',
      sentencesWithBlanks: [
        'O calor do Sol aquece a água dos rios e mares, transformando-a em vapor através da _______.',
        'Lá no alto, o vapor arrefece e forma as nuvens no processo chamado _______.',
        'Quando as nuvens ficam muito pesadas, a água cai na forma de chuva pela _______.'
      ],
      wordBank: ['evaporação', 'condensação', 'precipitação', 'respiração'],
      fillSolutions: ['evaporação', 'condensação', 'precipitação'],
      miniGlossary: [
        { word: 'Evaporação', simpleDefinition: 'Quando a água líquida se transforma em vapor invisível pelo calor.' },
        { word: 'Condensação', simpleDefinition: 'Quando o vapor arrefece no céu e se transforma em gotinhas que formam as nuvens.' },
        { word: 'Precipitação', simpleDefinition: 'A queda de água das nuvens sob a forma de chuva, neve ou granizo.' }
      ]
    };
  }

  if (/corpo|sistem|respira|digest|cora/i.test(cleanTopic)) {
    return {
      title: `Exploradores do Corpo Humano — ${topic}`,
      storyContext: 'O nosso corpo funciona como uma equipa em que cada órgão tem uma tarefa essencial.',
      sentencesWithBlanks: [
        'Quando inspiramos, o ar entra pelo nariz e vai encher os nossos _______.',
        'No peito, o _______ bate sem parar para bombear o sangue para todo o corpo.',
        'Os alimentos descem pelo _______ até ao estômago para serem digeridos.'
      ],
      wordBank: ['pulmões', 'coração', 'esófago', 'fígado'],
      fillSolutions: ['pulmões', 'coração', 'esófago'],
      miniGlossary: [
        { word: 'Pulmões', simpleDefinition: 'Os dois órgãos no peito que captam o oxigénio do ar.' },
        { word: 'Esófago', simpleDefinition: 'O tubo que liga a boca ao estômago.' },
        { word: 'Oxigénio', simpleDefinition: 'Gás do ar indispensável ao funcionamento das células.' }
      ]
    };
  }

  return {
    title: `Exploração de Estudo do Meio — ${topic || 'Descoberta do Ambiente'}`,
    storyContext: 'Completa o resumo científico usando o banco de palavras.',
    sentencesWithBlanks: [
      'A _______ permite registar factos importantes sobre o ambiente que nos rodeia.',
      'Os seres vivos interagem entre si e com o _______ onde vivem.',
      'Proteger os recursos naturais ajuda a manter o _______ da Natureza.'
    ],
    wordBank: ['observação', 'meio', 'equilíbrio', 'sombra'],
    fillSolutions: ['observação', 'meio', 'equilíbrio'],
    miniGlossary: [
      { word: 'Observação', simpleDefinition: 'Ato de examinar com atenção factos ou fenómenos naturais.' },
      { word: 'Equilíbrio', simpleDefinition: 'Harmonia entre os seres vivos e o ambiente natural.' }
    ]
  };
}
