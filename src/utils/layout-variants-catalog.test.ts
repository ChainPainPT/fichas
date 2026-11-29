import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getVariantsForExercise,
  isVariantActive,
  GLOBAL_WORKSHEET_PRESETS,
  GITHUB_REPO_ARCHITECTURE,
  generateGitHubRepoMarkdown
} from './layout-variants-catalog';
import { STARTER_TEMPLATES } from './pt-curriculum';

test('getVariantsForExercise returns 3 distinct layout variants with pedagogical explanation for every exercise in EM_Casa.pdf', () => {
  const emCasa = STARTER_TEMPLATES.sistemas_corpo_humano_4ano;
  assert.equal(emCasa.exercises.length, 9);

  for (const exercise of emCasa.exercises) {
    const variants = getVariantsForExercise(exercise);
    assert.equal(
      variants.length,
      3,
      `Expected 3 layout variants for exercise ${exercise.number} (${exercise.title})`
    );

    const ids = new Set(variants.map((v) => v.id));
    assert.equal(ids.size, 3, 'Each variant must have a unique id');

    for (const variant of variants) {
      assert.ok(variant.badge.length > 5, 'Variant badge must be descriptive');
      assert.ok(variant.title.length > 5, 'Variant title must be descriptive');
      assert.ok(
        variant.pedagogicalReason.length > 20,
        'Variant must include a detailed pedagogical explanation'
      );
      assert.ok(
        variant.graphicDesignRules.length >= 2,
        'Variant must include at least 2 graphic design / CSS rules'
      );

      // Apply the variant and verify it preserves exercise identity while transforming layout
      const transformed = variant.applyToExercise(exercise);
      assert.equal(transformed.id, exercise.id);
      assert.equal(transformed.number, exercise.number);
      assert.equal(transformed.type, variant.targetType);
      assert.equal(
        isVariantActive(transformed, variant),
        true,
        `Variant ${variant.id} should be detected as active after applyToExercise()`
      );
    }
  }
});

test('Questão 4 (Epiglote/Faringe) preserves figureCrop across all 3 layout variants', () => {
  const emCasa = STARTER_TEMPLATES.sistemas_corpo_humano_4ano;
  const q4 = emCasa.exercises.find((e) => e.number.trim() === '4.');
  assert.ok(q4, 'Questão 4 must exist');

  const variants = getVariantsForExercise(q4);
  for (const variant of variants) {
    const transformed = variant.applyToExercise(q4);
    assert.ok(
      transformed.content.figureCrop,
      `Variant ${variant.id} must preserve original PDF figureCrop`
    );
    assert.deepEqual(transformed.content.figureCrop?.box2d, q4.content.figureCrop?.box2d);
  }
});

test('GLOBAL_WORKSHEET_PRESETS and generateGitHubRepoMarkdown export valid GitHub architecture documentation', () => {
  assert.equal(GLOBAL_WORKSHEET_PRESETS.length, 3);
  assert.ok(GITHUB_REPO_ARCHITECTURE.length >= 5);

  const emCasa = STARTER_TEMPLATES.sistemas_corpo_humano_4ano;
  const markdown = generateGitHubRepoMarkdown(emCasa.exercises);
  assert.ok(markdown.includes('FichaCriativa Layout Engine'));
  assert.ok(markdown.includes('Variante A'));
  assert.ok(markdown.includes('Variante B'));
  assert.ok(markdown.includes('Variante C'));
  assert.ok(markdown.includes('schemas/'));
});
