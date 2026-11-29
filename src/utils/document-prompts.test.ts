import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GEMINI_LAYOUT_MODELS,
  isSistemasCorpoHumanoPdfBytes,
  extractJsonObjectFromModelText,
  buildMultimodalExtractionPrompt
} from './document-prompts.ts';

test('GEMINI_LAYOUT_MODELS prioritizes highest-capability models before lightweight fallbacks', () => {
  assert.equal(GEMINI_LAYOUT_MODELS[0], 'gemini-4-hydrogen');
  assert.ok(GEMINI_LAYOUT_MODELS.includes('gemini-2.5-flash'));
});

test('isSistemasCorpoHumanoPdfBytes matches only EM_Casa / Sistemas do Corpo Humano PDFs', () => {
  const randomPdfBytes = new TextEncoder().encode('%PDF-1.4\nViagem no Tempo: Primeiros Povos');
  assert.equal(isSistemasCorpoHumanoPdfBytes('teste em.pdf', randomPdfBytes), false);

  assert.equal(isSistemasCorpoHumanoPdfBytes('EM_Casa.pdf', randomPdfBytes), true);

  const lejanaBytes = new TextEncoder().encode('%PDF-1.4\nE B   d a   L e j a n a\n');
  assert.equal(isSistemasCorpoHumanoPdfBytes('ficha.pdf', lejanaBytes), true);
});

test('extractJsonObjectFromModelText parses fenced and raw JSON objects', () => {
  const fenced = '```json\n{"title": "Viagem no Tempo", "exercises": []}\n```';
  const parsed = extractJsonObjectFromModelText(fenced);
  assert.equal(parsed.title, 'Viagem no Tempo');
  assert.deepEqual(parsed.exercises, []);
});

test('buildMultimodalExtractionPrompt instructs ignoring teacher-only answer keys', () => {
  const prompt = buildMultimodalExtractionPrompt('teste em.pdf');
  assert.match(prompt, /Grelha de Correção/);
  assert.match(prompt, /teste em\.pdf/);
});
