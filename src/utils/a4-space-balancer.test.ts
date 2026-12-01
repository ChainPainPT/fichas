import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  A4_SPACE_BALANCER_DEFAULTS,
  computeA4PageBalancePlan,
  getCurrentPortugueseSchoolPeriod,
} from './a4-space-balancer';

test('computeA4PageBalancePlan amplia visual/mapa quando existe folga útil sem criar página extra', () => {
  const plan = computeA4PageBalancePlan({
    contentHeightPx: 750,
    pageHeightPx: 1009,
    visuals: [{ id: 'mapa-1', widthPx: 520, heightPx: 320, containerWidthPx: 665, isMapOrWide: true }],
    blockCount: 4,
  });

  assert.equal(plan.pagesBefore, 1);
  assert.ok(plan.action === 'expand_visuals' || plan.action === 'both');
  assert.equal(plan.visualTargets.length, 1);
  assert.ok(plan.visualTargets[0].targetWidthPx > 520);
  assert.ok(plan.visualTargets[0].targetHeightPx <= A4_SPACE_BALANCER_DEFAULTS.maxVisualHeightPx);
});

test('computeA4PageBalancePlan aplica respiro suave (3..14px) numa folha só com exercícios', () => {
  const plan = computeA4PageBalancePlan({
    contentHeightPx: 730,
    pageHeightPx: 1009,
    visuals: [],
    blockCount: 5,
  });

  assert.equal(plan.action, 'space_blocks');
  assert.ok(plan.extraBlockGapPx >= 3 && plan.extraBlockGapPx <= 14);
  assert.ok(plan.extraBlockGapPx * 5 <= plan.sparePx * 0.62 + 1);
});

test('computeA4PageBalancePlan não altera folha cheia nem folha quase vazia', () => {
  const full = computeA4PageBalancePlan({
    contentHeightPx: 940,
    pageHeightPx: 1009,
    visuals: [{ widthPx: 500, heightPx: 300, containerWidthPx: 665 }],
    blockCount: 4,
  });
  assert.equal(full.action, 'none');

  const nearlyEmpty = computeA4PageBalancePlan({
    contentHeightPx: 250,
    pageHeightPx: 1009,
    visuals: [],
    blockCount: 2,
  });
  assert.equal(nearlyEmpty.action, 'none');
});

test('getCurrentPortugueseSchoolPeriod e CSS/Header seguem regras oficiais 1.º Ciclo', () => {
  assert.equal(getCurrentPortugueseSchoolPeriod(new Date(2026, 9, 10)), '1.º Período');
  assert.equal(getCurrentPortugueseSchoolPeriod(new Date(2026, 1, 10)), '2.º Período');
  assert.equal(getCurrentPortugueseSchoolPeriod(new Date(2026, 4, 10)), '3.º Período');

  const css = fs.readFileSync('src/index.css', 'utf8');
  assert.ok(css.includes('@bottom-center'));
  assert.ok(css.includes('counter(page)'));

  const hdr = fs.readFileSync('src/components/WorksheetHeader.tsx', 'utf8');
  assert.ok(hdr.includes('NOME:'));
  assert.ok(hdr.includes('Observações:'));
});
