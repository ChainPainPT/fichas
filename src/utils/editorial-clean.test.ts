import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  getDisciplineCleanTheme,
  formatExerciseBadgeNumber,
  encodeFichaTransferHash,
  decodeFichaTransferHash,
} from './editorial-clean';
import {
  classifyGeminiError,
  parseHtmlWorksheetToText,
} from '../services/client-document-processor';
import {
  differentiateExerciseWithAI,
  generateClozeWithAI,
} from '../services/ai-studio-service';
import { DIAGRAM_OPTIONS } from '../components/svg-diagrams/PedagogicalSvgDiagrams';

describe('FichaCriativa 10x — Editorial Clean, OCR Fallback, 26+ SVGs & Ponte Pedagogo.ai', () => {
  it('1. getDisciplineCleanTheme devolve paleta calma por disciplina', () => {
    assert.strictEqual(getDisciplineCleanTheme('Matemática').accent, '#0d9488');
    assert.strictEqual(getDisciplineCleanTheme('Português').accent, '#e11d48');
    assert.strictEqual(getDisciplineCleanTheme('Estudo do Meio').accent, '#059669');
    assert.strictEqual(getDisciplineCleanTheme('Inglês').accent, '#4f46e5');
    assert.strictEqual(getDisciplineCleanTheme('Expressões Artísticas').accent, '#7c3aed');
    assert.strictEqual(getDisciplineCleanTheme('Cidadania e Desenvolvimento').accent, '#7c3aed');
    assert.strictEqual(getDisciplineCleanTheme('Matemática').ink, '#1e293b');
  });

  it('2. classifyGeminiError distingue HTTP 429 (chave configurada!) de no_key, offline e api_error', () => {
    const q429 = classifyGeminiError(new Error('429 ResourceExhausted: You exceeded your current quota'));
    assert.strictEqual(q429.kind, 'quota_429');
    assert.ok(/429|Quota/i.test(q429.message) && /configurada/i.test(q429.message));

    const noKey = classifyGeminiError(new Error('Nenhuma chave API Gemini configurada.'));
    assert.strictEqual(noKey.kind, 'no_key');

    const offline = classifyGeminiError(new Error('Failed to fetch / network offline'));
    assert.strictEqual(offline.kind, 'offline');

    const generic = classifyGeminiError(new Error('Unexpected upstream 500 error'));
    assert.strictEqual(generic.kind, 'api_error');
  });

  it('3. parseHtmlWorksheetToText extrai apenas folha do aluno de HTML Pedagogo.ai sem chave do professor', () => {
    const sampleHtml = `<!DOCTYPE html><html lang="pt-PT"><head><title>Questão de Aula 4.º Ano Matemática</title><style>body{}</style></head><body>
      <div class="no-print-bar"><button>Imprimir</button></div>
      <div class="sheet">
        <h1>À Pista de Gelo do Fórum Algarve</h1>
        <p><strong>Disciplina:</strong> Matemática · 4.º Ano</p>
        <p>1. Quantos alunos da Turma 40 calçam o número 36?</p>
        <p>2. Qual é a moda da Turma 41?</p>
      </div>
      <div class="teacher-key-page"><h2>Chave de Correção</h2><p>Resposta: 8 alunos.</p></div>
      <script>console.log('x');</script>
    </body></html>`;

    const parsed = parseHtmlWorksheetToText(sampleHtml);
    assert.ok(parsed.title && parsed.title.includes('Pista de Gelo'), `Título esperado, obtido: ${parsed.title}`);
    assert.strictEqual(parsed.subject, 'Matemática');
    assert.strictEqual(parsed.grade, '4º Ano');
    assert.ok(parsed.text.includes('Turma 40'), 'Deve manter questões do aluno');
    assert.ok(!parsed.text.includes('Chave de Correção') && !parsed.text.includes('Resposta: 8 alunos'), 'Deve remover secção exclusiva do professor');
  });

  it('4. formatExerciseBadgeNumber evita duplo ponto "1.."', () => {
    assert.strictEqual(formatExerciseBadgeNumber('1.', 0), '1');
    assert.strictEqual(formatExerciseBadgeNumber('2..', 1), '2');
    assert.strictEqual(formatExerciseBadgeNumber('3', 2), '3');
    assert.strictEqual(formatExerciseBadgeNumber('', 4), '5');
  });

  it('5. Catálogo DIAGRAM_OPTIONS expõe todos os 26+ diagramas e ExerciseRenderer consome DIAGRAM_OPTIONS', () => {
    const required = [
      'stem_leaf_double',
      'otd_bar_chart',
      'pictogram_chart',
      'cartesian_grid',
      'solids_cylinders_cones',
      'area_perimeter_grid',
      'symmetry_grid',
      'elkonin_boxes',
      'division_bracket_pt',
      'euro_coins_bills',
      'cdu_table',
      'portugal_map',
    ];
    const values = new Set(DIAGRAM_OPTIONS.map((o) => o.value));
    for (const kind of required) {
      assert.ok(values.has(kind as any), `DIAGRAM_OPTIONS deve incluir ${kind}`);
    }
    assert.ok(DIAGRAM_OPTIONS.length >= 27, `Esperados >= 27 entradas (none + 26 SVGs), obtido ${DIAGRAM_OPTIONS.length}`);

    const rendererSrc = fs.readFileSync(path.resolve('src/components/exercise-views/ExerciseRenderer.tsx'), 'utf8');
    assert.ok(rendererSrc.includes('DIAGRAM_OPTIONS'), 'ExerciseRenderer deve consumir DIAGRAM_OPTIONS dinamicamente');
  });

  it('6. Motores determinísticos de DUA e Cloze são sensíveis à disciplina (zero pulmões/coração em Matemática)', async () => {
    const mathCloze = await generateClozeWithAI('Frações equivalentes', '4º Ano', 'Matemática');
    const serializedCloze = JSON.stringify(mathCloze).toLowerCase();
    assert.ok(!serializedCloze.includes('pulmões') && !serializedCloze.includes('esófago'), 'Matemática nunca deve cair em texto de pulmões/esófago');

    const mathDua = await differentiateExerciseWithAI(
      { id: '1', number: '1', title: 'Calcula o perímetro da figura', type: 'math_problem', content: { problemPrompt: 'Calcula' } },
      '4º Ano',
      'Matemática'
    );
    const serializedDua = JSON.stringify(mathDua).toLowerCase();
    assert.ok(!serializedDua.includes('pulmões') && !serializedDua.includes('médico cientista'), 'DUA Matemática nunca deve usar texto de médico/pulmões');
  });

  it('7. Ponte Base64URL #payload= preserva UTF-8 (ção, º, emojis)', () => {
    const original = {
      title: 'Questão de Frações — 4.º Ano 🧮',
      subject: 'Matemática',
      grade: '4º Ano',
      markdown: '1. Escreve uma fração equivalente a 1/2.',
      timestamp: 1795726800000,
    };
    const encoded = encodeFichaTransferHash(original);
    const decoded = decodeFichaTransferHash<typeof original>(encoded);
    assert.deepStrictEqual(decoded, original);
  });
});
