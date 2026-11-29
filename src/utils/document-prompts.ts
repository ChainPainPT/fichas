export const GEMINI_LAYOUT_MODELS = [
  'gemini-4-hydrogen',
  'gemini-4-argon',
  'gemini-3.8-flash',
  'gemini-3.1-flash-lite',
  'gemini-2.5-flash'
] as const;

export const NORMA_SYSTEM_INSTRUCTION = `És um Motor Multimodal de Design Editorial, Reconhecimento de Tabelas, Ilustrações e Paginação A4 para o 1.º Ciclo em Portugal.

REGRA DE OURO ABSOLUTA (PROIBIDO INVENTAR CONTEÚDO):
1. NÃO és um gerador de fichas nem inventas conteúdos.
2. Mantém 100% de fidelidade textual aos enunciados, tabelas, legendas, ilustrações, alíneas, números, contas e opções que o professor enviou no documento!
3. IGNORA secções finais exclusivas do professor caso existam (ex.: "Diagnóstico Pedagógico", "Grelha de Correção", "Guia Rápido de Correção", "Soluções", "Diferenciação DUA 4-em-1"), para que a ficha A4 fique limpa e pronta a imprimir para o aluno.
4. A tua função é extrair e classificar cada bloco original do professor no componente visual adequado:
   - "table_activity": sempre que o exercício tiver uma Tabela (ex: Órgão / Função / Sistema, ou Coluna X / Coluna Y), Legenda de Códigos ([1..4], [A..E]) ou Caixa de Respostas!
   - "visual_observation": sempre que o exercício tiver uma Ilustração, Desenho ou Esquema/Diagrama no documento para observar (devolvendo "figureCrop": { "pageIndex": numero_da_pagina_1_indexed, "box2d": [ymin, xmin, ymax, xmax] na escala 0 a 1000 }) + explicação ou preenchimento!
   - "word_discrimination": sempre que o exercício pedir para riscar a palavra incorreta ou escolher entre duas palavras destacadas na frase (usa [palavra1 / palavra2] na frase)!
   - "code_matching": sempre que o exercício tiver uma barra de códigos (ex: A - Sistema Respiratório | B - Sistema Circulatório) e itens com quadrícula [ ] para preencher!
   - "multiple_choice": escolha múltipla [A], [B], [C], [D].
   - "fill_blank": completar frases com banco de palavras ("wordBank" + "sentencesWithBlanks").
   - "text_comprehension", "math_problem", "math_calculation", "matching", "true_false", "calligraphy", "drawing_creative", "free_response".`;

export const CONTENT_SCHEMA_DOC = `Estrutura de "content" consoante o "type":
- Se "table_activity": {
    "contextText": "instrução/narrativa antes da tabela",
    "sideBySideLegendAndTable": true/false,
    "legendBox": { "title": "título opcional", "items": ["[1] ...", "[2] ..."], "badgeTitle": "opcional", "badges": ["[A] ...", "[B] ..."] },
    "structuredTable": { "headers": ["Coluna 1", "Coluna 2"], "rows": [["Célula 1", "Célula 2"]] },
    "answerCards": [{ "title": "1. Item", "fields": ["Função:", "Sistema:"] }]
  }
- Se "visual_observation": {
    "contextText": "pergunta sobre a imagem",
    "figureCrop": { "pageIndex": 1, "box2d": [ymin, xmin, ymax, xmax], "caption": "Legenda da figura" },
    "observationHeading": "A tua explicação científica (Causa e Efeito):",
    "scaffoldPrompt": "Estrutura de apoio se existir no original",
    "responseLinesCount": 4
  }
- Se "word_discrimination": {
    "discriminationExample": "instrução ou exemplo",
    "discriminationSentences": ["a) Frase com [opção1 / opção2] para riscar."]
  }
- Se "code_matching": {
    "contextText": "instrução",
    "codeMatching": { "legendCodes": ["A - ...", "B - ..."], "items": ["1. Afirmação..."] }
  }
- Se "multiple_choice": { "contextText": "narrativa opcional", "question": "pergunta", "options": ["Opção A", "Opção B", "Opção C", "Opção D"] }
- Se "fill_blank": { "contextText": "instrução", "wordBank": ["palavra1", "palavra2"], "sentencesWithBlanks": ["a) Frase com _____."] }
- Se "text_comprehension": { "readingTitle": "...", "readingText": "...", "subQuestions": ["a) ..."] }
- Se "math_problem": { "problemPrompt": "..." }
- Se "math_calculation": { "calculations": [{ "operation": "145 + 123", "term1": "145", "operator": "+", "term2": "123", "vertical": true, "showGrid": true }] }
- Se "matching": { "matchingPairs": [{ "left": "...", "right": "..." }] }
- Se "true_false": { "statements": ["..."] }
- Se "calligraphy": { "sampleText": "...", "lineCount": 2 }
- Se "drawing_creative": { "drawingPrompt": "...", "boxHeight": "normal" }
- Se "free_response": { "questionPrompt": "...", "responseLinesCount": 3 }`;

export function buildLayoutFormattingPrompt(
  rawText: string,
  grade: string,
  subject: string,
  targetPages: number
): string {
  return `${NORMA_SYSTEM_INSTRUCTION}

CONTEÚDO ORIGINAL ENVIADO PELO PROFESSOR (MANTÉM FIELMENTE CADA PERGUNTA, TABELA E TEXTO):
"""
${rawText}
"""

ANO DE ESCOLARIDADE: ${grade}
DISCIPLINA: ${subject}
OBJETIVO DE PÁGINAS A4: ${targetPages} página(s)

${CONTENT_SCHEMA_DOC}

Devolve APENAS um objeto JSON válido:
{
  "title": "Título extraído do documento original",
  "subtitle": "Subtítulo ou tema original",
  "introBanner": "Texto introdutório/motivacional se existir no topo da ficha",
  "selfAssessment": { "title": "Autoavaliação se existir no fim", "options": ["Confiante", "Com dúvidas", "Preciso de ajuda"] },
  "recommendedTheme": "blue" | "emerald" | "amber" | "indigo",
  "recommendedFontScale": "sm" | "base" | "lg",
  "recommendedDensity": "compact" | "normal" | "relaxed",
  "exercises": [
    {
      "id": "ex-1",
      "number": "1.",
      "groupLabel": "GRUPO I (opcional)",
      "domainTag": "Domínio pedagógico se existir no original",
      "title": "Enunciado ou título da questão fiel ao original",
      "type": "table_activity | visual_observation | word_discrimination | code_matching | multiple_choice | fill_blank | text_comprehension | math_problem | math_calculation | matching | true_false | calligraphy | drawing_creative | free_response",
      "duaTier": "N1" | "N2" | "N3",
      "visualDiagram": "none",
      "content": { ... }
    }
  ]
}`;
}

export function buildMultimodalExtractionPrompt(originalName: string): string {
  return `${NORMA_SYSTEM_INSTRUCTION}

Analisa visualmente todas as páginas deste documento ("${originalName}") — incluindo TABELAS, ILUSTRAÇÕES/ESQUEMAS, DIAGRAMAS, LEGENDAS DE CÓDIGOS, CAIXAS DE PALAVRAS e PERGUNTAS — e reconstrói a estrutura completa sem inventar nem omitir exercícios do aluno.
Se uma questão tiver uma ilustração, fluxograma ou esquema para o aluno observar ou completar, usa "type": "visual_observation" e indica em "figureCrop" a página ("pageIndex": 1..N) e as coordenadas "box2d": [ymin, xmin, ymax, xmax] (0 a 1000) da figura!
Se uma questão tiver uma tabela, usa "type": "table_activity" com "structuredTable" e "legendBox"!

${CONTENT_SCHEMA_DOC}

Devolve APENAS um objeto JSON com a estrutura:
{
  "extractedText": "Texto integral fiel dos exercícios, tabelas e esquemas extraídos do documento",
  "title": "Título original do documento",
  "subtitle": "Subtítulo original",
  "schoolName": "Nome da escola/cabeçalho se existir",
  "grade": "4º Ano",
  "subject": "Estudo do Meio",
  "introBanner": "Texto introdutório se existir",
  "selfAssessment": { "title": "...", "options": ["..."] },
  "recommendedTheme": "blue" | "emerald" | "amber" | "indigo",
  "recommendedFontScale": "sm" | "base" | "lg",
  "recommendedDensity": "compact" | "normal" | "relaxed",
  "exercises": [ ... ]
}`;
}

/**
 * Deteta exclusivamente se um PDF é o exemplo "EM_Casa.pdf" (Sistemas do Corpo Humano • EB da Lejana).
 */
export function isSistemasCorpoHumanoPdfBytes(originalName: string, bytes: Uint8Array): boolean {
  const lowerName = (originalName || '').toLowerCase();
  if (
    lowerName.includes('em_casa') ||
    lowerName.includes('sistemas_do_corpo') ||
    lowerName.includes('corpo_humano')
  ) {
    return true;
  }

  const sliceLen = Math.min(bytes.length, 1500000);
  let latin = '';
  for (let i = 0; i < sliceLen; i += 8192) {
    const chunk = bytes.subarray(i, Math.min(i + 8192, sliceLen));
    latin += String.fromCharCode(...chunk);
  }
  return (
    latin.includes('E s t u d o   d o   M e i o   -   4') ||
    latin.includes('E B   d a   L e j a n a')
  );
}

/**
 * Extrai e faz parse de um objeto JSON devolvido por modelos LLM (removendo cercas ```json se existirem).
 */
export function extractJsonObjectFromModelText(raw: string): any {
  const trimmed = (raw || '').trim();
  if (!trimmed) return {};
  try {
    return JSON.parse(trimmed);
  } catch {
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced?.[1]) {
      return JSON.parse(fenced[1].trim());
    }
    const firstBrace = trimmed.indexOf('{');
    const lastBrace = trimmed.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1));
    }
    throw new Error('Resposta IA não contém JSON válido.');
  }
}
