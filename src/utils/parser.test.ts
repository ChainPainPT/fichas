import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseRawTextToExercises,
  normalizeExercises,
  computeMultimodalSummary,
  extractPedagogoMetadata
} from './parser';
import { STARTER_TEMPLATES } from './pt-curriculum';

test('parseRawTextToExercises handles empty or whitespace text', () => {
  assert.deepEqual(parseRawTextToExercises(''), []);
  assert.deepEqual(parseRawTextToExercises('   \n  \t '), []);
});

test('parseRawTextToExercises detects math calculations with vertical operations', () => {
  const input = `1. Efetua as seguintes contas:
24 + 15
58 - 23
36 * 2`;

  const result = parseRawTextToExercises(input);
  assert.equal(result.length, 1);
  assert.equal(result[0].type, 'math_calculation');
  assert.equal(result[0].number, '1.');
  assert.equal(result[0].content.calculations?.length, 3);
  assert.equal(result[0].content.calculations?.[0].term1, '24');
  assert.equal(result[0].content.calculations?.[0].operator, '+');
  assert.equal(result[0].content.calculations?.[0].term2, '15');
});

test('parseRawTextToExercises detects Markdown tables and converts them to table_activity', () => {
  const input = `1. Preenche a tabela dos sistemas do corpo humano:
| Órgão | Função (1-4) | Sistema (A-C) |
| Pulmões | | |
| Coração | | |`;

  const result = parseRawTextToExercises(input);
  assert.equal(result.length, 1);
  assert.equal(result[0].type, 'table_activity');
  assert.deepEqual(result[0].content.structuredTable?.headers, [
    'Órgão',
    'Função (1-4)',
    'Sistema (A-C)'
  ]);
  assert.equal(result[0].content.structuredTable?.rows.length, 2);
});

test('parseRawTextToExercises detects inline word discrimination pairs [opção1 / opção2]', () => {
  const input = `1. Risca com um traço a palavra incorreta:
a) A pele e o aparelho urinário fazem parte do sistema [reprodutor / excretor].
b) A [epiglote / traqueia] fecha a entrada do aparelho respiratório.`;

  const result = parseRawTextToExercises(input);
  assert.equal(result.length, 1);
  assert.equal(result[0].type, 'word_discrimination');
  assert.equal(result[0].content.discriminationSentences?.length, 2);
});

test('computeMultimodalSummary counts tables, cropped figures, legends, and choice blocks in EM_Casa template', () => {
  const emCasa = STARTER_TEMPLATES.sistemas_corpo_humano_4ano;
  const summary = computeMultimodalSummary(emCasa.exercises);
  assert.equal(summary.tablesCount, 2); // Questão 3 + Grupo I
  assert.equal(summary.figuresCount, 1); // Questão 4 (Cropped Pharynx/Epiglottis figure)
  assert.equal(summary.legendsCount, 4); // Questão 3, Grupo I, Grupo II (wordBank), Grupo IV (codeMatching)
  assert.equal(summary.choiceBlocksCount, 3); // Questão 1, Questão 2, Grupo III
});

test('normalizeExercises sanitizes malformed AI/upload payloads without crashing', () => {
  const malformedPayload = [
    {
      type: 'multiple_choice',
      title: 'Escolhe a opção certa:',
      question: 'Qual é a capital de Portugal?',
      options: [
        { label: 'A', text: 'Lisboa' },
        { label: 'B', text: 'Porto' },
        'Faro'
      ]
    },
    {
      type: 'unknown_ai_type',
      title: 'Lê e responde:',
      content: {
        readingText: 'Texto da ficha.',
        subQuestions: [{ question: '1. Onde se passa a história?' }, '2. Quem é a personagem?']
      }
    }
  ];

  const normalized = normalizeExercises(malformedPayload);
  assert.equal(normalized.length, 2);
  assert.equal(normalized[0].type, 'multiple_choice');
  assert.deepEqual(normalized[0].content.options, ['Lisboa', 'Porto', 'Faro']);
  assert.equal(normalized[1].type, 'free_response');
  assert.deepEqual(normalized[1].content.subQuestions, [
    '1. Onde se passa a história?',
    '2. Quem é a personagem?'
  ]);
});

test('getVariantsForExercise provides 3 distinct pedagogical layout variants with explanations for every EM_Casa exercise', async () => {
  const { getVariantsForExercise, generateGitHubRepoMarkdown } = await import('./layout-variants-catalog');
  const emCasa = STARTER_TEMPLATES.sistemas_corpo_humano_4ano;

  for (const ex of emCasa.exercises) {
    const variants = getVariantsForExercise(ex);
    assert.equal(variants.length, 3, `Expected 3 variants for ${ex.number} ${ex.title}`);
    for (const v of variants) {
      assert.ok(v.pedagogicalReason.length > 20);
      assert.ok(v.graphicDesignRules.length >= 2);
      const transformed = v.applyToExercise(ex);
      assert.equal(transformed.type, v.targetType);
    }
  }

  const md = generateGitHubRepoMarkdown(emCasa.exercises);
  assert.ok(md.includes('FichaCriativa Layout Engine'));
  assert.ok(md.includes('Questão 3'));
});

test('parseRawTextToExercises strips pedagogo.ai DUA banners, inline svg, answer blanks and renumbers across levels', () => {
  const pedagogoMarkdown = [
    '## 🟢 Nível 1 — Apoio Guiado',
    '📖 Exemplo Resolvido: 10 + 5 = 15',
    '<svg width="120" height="40"><rect width="40" height="20" /></svg>',
    '1. Soma as centenas: quanto é 300 + 200?',
    '✎ ________',
    'R: ______',
    '## 🔵 Nível 2 — Consolidação',
    '1. Completa a sequência numérica: 5, 10, 15, ___, ___.',
    '📋 Teste Justo: explica como descobriste a regra.',
    'Figuras e símbolos: ARASAAC (CC BY-NC-SA)',
    '## ✅ Soluções',
    '1. 500 | 2. 20, 25'
  ].join('\n');

  const exercises = parseRawTextToExercises(pedagogoMarkdown);
  assert.equal(exercises.length, 2);
  assert.equal(exercises[0].number, '1.');
  assert.equal(exercises[1].number, '2.');

  const serialized = JSON.stringify(exercises);
  assert.ok(!serialized.includes('<svg'));
  assert.ok(!serialized.includes('Exemplo Resolvido'));
  assert.ok(!serialized.includes('Teste Justo'));
  assert.ok(!serialized.includes('ARASAAC'));
  assert.ok(!serialized.includes('✎'));
  assert.ok(!serialized.includes('500 | 2.'));
});

test('extractPedagogoMetadata and parseRawTextToExercises split section-based Missao de Escrita cleanly', () => {
  const missionMd = [
    'Olá, turma! Prontos para uma nova aventura na nossa querida Ria Formosa? O Professor Hippocampus tem um desafio muito especial para os Guardiões do 4.º ano!',
    '',
    '# 📜 DIÁRIO DE MISTÉRIOS DA RIA FORMOSA · MISSÃO DE ESCRITA',
    '**Guardião Responsável:** Prof. Hippocampus (Detetive das Pradarias Marinhas)',
    '**Nível Escolar:** 4.º Ano | **Ecossistema:** Ria Formosa (Escola Azul)',
    '',
    '## 🧭 Desafio de Investigação: O Mistério da Pradaria Escondida',
    '> "Um som estranho ecoou na maré baixa junto à Ilha da Culatra."',
    '',
    '## 🧰 Banco de Vocabulário & Pistas Sensoriais',
    '*Regra de Ouro do Guardião: Deves usar pelo menos 3 destas palavras na tua história!*',
    '- [ ] maré vaza',
    '- [ ] sapal',
    '- [ ] cavalo-marinho',
    '- [ ] luminescência',
    '',
    '## 🗺️ Guia de Planeamento Rápido (Método OMP+A)',
    '- **O — Onde e Quando:** Em que ilha decorre a aventura?',
    '____________________________________________________',
    '- **M — Mistério / Criatura:** Quem foi descoberto?',
    '____________________________________________________',
    '',
    '## ✍️ O Teu Diário de Campo (Redação Final)',
    '*(Escreve com parágrafos claros, usa maiúsculas e pontuação correta)*',
    '____________________________________________________',
    '____________________________________________________',
    '',
    '<div style="border: 2px dashed #94a3b8; padding: 18px;">',
    '  ✏️ <strong>Espaço para o Desenho ou Retrato-Robô da Criatura / Pista:</strong><br/>',
    '  <em>(Desenha ao teu estilo ou ao estilo cartoon misterioso!)</em>',
    '  <div style="height: 120px;"></div>',
    '</div>',
    '',
    '## 🔍 Grelha de Autoavaliação do Guardião (Checklist DUA)',
    '| Critério de Qualidade | Consegui? | Nota do Guardião |',
    '| :--- | :---: | :--- |',
    '| **Pontuação e Parágrafos** | [ ] Sim | Comecei as frases com maiúsculas? |',
    '| **Vocabulário da Ria** | [ ] Sim | Usei 3 palavras do banco? |'
  ].join('\n');

  const meta = extractPedagogoMetadata(missionMd);
  assert.match(meta.title || '', /DIÁRIO DE MISTÉRIOS DA RIA FORMOSA/);
  assert.equal(meta.subject, 'Português');
  assert.equal(meta.grade, '4º Ano');
  assert.match(meta.introBanner || '', /^Olá, turma!/);

  const exercises = parseRawTextToExercises(missionMd);
  assert.ok(exercises.length >= 5, `Esperava >= 5 blocos distintos, obtido ${exercises.length}`);
  assert.ok(!exercises[0].title.startsWith('Olá, turma!'), 'A saudação não deve virar Exercício 1');
  assert.ok(exercises.some((e) => e.type === 'drawing_creative'), 'Deve incluir bloco drawing_creative');
  assert.ok(exercises.some((e) => e.type === 'table_activity'), 'Deve incluir bloco table_activity da autoavaliação');
  const writingBlock = exercises.find((e) => e.title.includes('Diário de Campo'));
  assert.ok(writingBlock, 'Deve incluir bloco do Diário de Campo');
  assert.equal(writingBlock?.type, 'free_response');
  assert.ok((writingBlock?.content.responseLinesCount || 0) >= 6, 'Bloco de redação deve ter >= 6 linhas');
});
