/**
 * a4-space-balancer.ts
 * Equilibrador determinístico de espaço livre em páginas A4 de impressão/PDF (FichaCriativa 1.º Ciclo).
 * 1) Amplia proporcionalmente mapas/figuras/SVGs quando existe folga real no fundo da página.
 * 2) Quando não há visuais para ampliar (ou ainda resta folga útil), aplica respiro suave entre `.exercise-card`.
 * 3) Mede após ajustar e faz rollback automático caso aumente o número de páginas.
 */

export const A4_SPACE_BALANCER_DEFAULTS = {
  minSparePx: 48,
  safetyBufferPx: 44,
  minOccupancyRatio: 0.36,
  maxVisualWidthPercent: 100,
  maxOtherVisualWidthPercent: 96,
  maxVisualHeightPx: 440,
  maxSpacingBoostPerBlockPx: 14,
  minSpacingBoostPerBlockPx: 3,
  maxSpacingShareOfSpare: 0.62,
  maxVisualShareOfSpare: 0.85,
  minVisualHeightPx: 56,
} as const;

export interface A4VisualCandidateInput {
  id?: string;
  widthPx: number;
  heightPx: number;
  containerWidthPx: number;
  isMapOrWide?: boolean;
}

export interface A4PageBalanceInput {
  contentHeightPx: number;
  pageHeightPx: number;
  visuals: A4VisualCandidateInput[];
  blockCount: number;
}

export interface A4VisualBalanceTarget {
  index: number;
  id?: string;
  targetWidthPx: number;
  targetHeightPx: number;
  deltaHeightPx: number;
}

export type A4BalanceAction = 'none' | 'expand_visuals' | 'space_blocks' | 'both';

export interface A4PageBalancePlan {
  action: A4BalanceAction;
  pagesBefore: number;
  usedOnLastPagePx: number;
  occupancyRatio: number;
  sparePx: number;
  visualTargets: A4VisualBalanceTarget[];
  extraBlockGapPx: number;
}

/**
 * Calcula dinamicamente o período letivo português atual (1.º: set–dez, 2.º: jan–mar, 3.º: abr–ago).
 */
export function getCurrentPortugueseSchoolPeriod(now: Date = new Date()): string {
  const m = now.getMonth();
  if (m >= 8) return '1.º Período';
  if (m <= 2) return '2.º Período';
  return '3.º Período';
}

export function computeA4PageBalancePlan(input: A4PageBalanceInput): A4PageBalancePlan {
  const pageH = Number(input.pageHeightPx) || 0;
  const contentH = Number(input.contentHeightPx) || 0;
  if (pageH <= 0 || contentH <= 0) {
    return {
      action: 'none',
      pagesBefore: 1,
      usedOnLastPagePx: 0,
      occupancyRatio: 0,
      sparePx: 0,
      visualTargets: [],
      extraBlockGapPx: 0,
    };
  }

  const pagesBefore = Math.max(1, Math.ceil(contentH / pageH));
  const usedRaw = contentH - (pagesBefore - 1) * pageH;
  const usedOnLastPagePx = usedRaw > 0 ? usedRaw : pageH;
  const occupancyRatio = usedOnLastPagePx / pageH;
  const sparePx = pageH - usedOnLastPagePx - A4_SPACE_BALANCER_DEFAULTS.safetyBufferPx;

  if (
    sparePx < A4_SPACE_BALANCER_DEFAULTS.minSparePx ||
    occupancyRatio < A4_SPACE_BALANCER_DEFAULTS.minOccupancyRatio
  ) {
    return {
      action: 'none',
      pagesBefore,
      usedOnLastPagePx: Math.round(usedOnLastPagePx),
      occupancyRatio,
      sparePx: Math.max(0, Math.round(sparePx)),
      visualTargets: [],
      extraBlockGapPx: 0,
    };
  }

  const visualBudgetPx = sparePx * A4_SPACE_BALANCER_DEFAULTS.maxVisualShareOfSpare;
  let usedVisualDeltaPx = 0;
  const visualTargets: A4VisualBalanceTarget[] = [];

  (input.visuals || []).forEach((v, index) => {
    if (
      !v ||
      !(v.widthPx > 0) ||
      !(v.heightPx >= A4_SPACE_BALANCER_DEFAULTS.minVisualHeightPx) ||
      !(v.containerWidthPx > 0)
    ) {
      return;
    }
    const widthRatio = v.isMapOrWide
      ? A4_SPACE_BALANCER_DEFAULTS.maxVisualWidthPercent / 100
      : A4_SPACE_BALANCER_DEFAULTS.maxOtherVisualWidthPercent / 100;
    const maxW = v.containerWidthPx * widthRatio;
    const scaleByWidth = maxW / v.widthPx;
    const scaleByMaxHeight = A4_SPACE_BALANCER_DEFAULTS.maxVisualHeightPx / v.heightPx;
    const remainingBudget = Math.max(0, visualBudgetPx - usedVisualDeltaPx);
    const scaleByBudget = (v.heightPx + remainingBudget) / v.heightPx;
    const scale = Math.min(scaleByWidth, scaleByMaxHeight, scaleByBudget);

    if (scale > 1.03) {
      const targetWidthPx = Math.floor(v.widthPx * scale);
      const targetHeightPx = Math.floor(v.heightPx * scale);
      const deltaHeightPx = Math.max(0, targetHeightPx - v.heightPx);
      if (deltaHeightPx >= 6 && targetWidthPx > v.widthPx) {
        usedVisualDeltaPx += deltaHeightPx;
        visualTargets.push({ index, id: v.id, targetWidthPx, targetHeightPx, deltaHeightPx });
      }
    }
  });

  const remainingSparePx = sparePx - usedVisualDeltaPx;
  let extraBlockGapPx = 0;
  if (remainingSparePx >= A4_SPACE_BALANCER_DEFAULTS.minSparePx && input.blockCount >= 2) {
    const rawGap = Math.floor(
      (remainingSparePx * A4_SPACE_BALANCER_DEFAULTS.maxSpacingShareOfSpare) / input.blockCount
    );
    const capped = Math.min(A4_SPACE_BALANCER_DEFAULTS.maxSpacingBoostPerBlockPx, rawGap);
    if (capped >= A4_SPACE_BALANCER_DEFAULTS.minSpacingBoostPerBlockPx) {
      extraBlockGapPx = capped;
    }
  }

  let action: A4BalanceAction = 'none';
  if (visualTargets.length > 0 && extraBlockGapPx > 0) action = 'both';
  else if (visualTargets.length > 0) action = 'expand_visuals';
  else if (extraBlockGapPx > 0) action = 'space_blocks';

  return {
    action,
    pagesBefore,
    usedOnLastPagePx: Math.round(usedOnLastPagePx),
    occupancyRatio,
    sparePx: Math.round(sparePx),
    visualTargets,
    extraBlockGapPx,
  };
}

interface SavedStyle {
  el: HTMLElement;
  prop: string;
  val: string;
  prio: string;
}

function saveInlineStyle(el: HTMLElement, prop: string): SavedStyle {
  return {
    el,
    prop,
    val: el.style.getPropertyValue(prop),
    prio: el.style.getPropertyPriority(prop),
  };
}

function rollbackStyles(saved: SavedStyle[]): void {
  for (let i = saved.length - 1; i >= 0; i--) {
    const s = saved[i];
    if (s.val) s.el.style.setProperty(s.prop, s.val, s.prio);
    else s.el.style.removeProperty(s.prop);
  }
}

/**
 * Aplica o equilibrador A4 diretamente ao contentor imprimível no DOM antes de `window.print()`,
 * devolvendo uma função `restore()` para repor os estilos originais após `afterprint`.
 */
export function applyLiveA4BalanceBeforePrint(
  container: HTMLElement | null,
  opts: { disabled?: boolean; printableWidthMm?: number; printableHeightMm?: number } = {}
): () => void {
  if (!container || opts.disabled || typeof document === 'undefined' || typeof window === 'undefined') {
    return () => {};
  }

  const printableWidthMm = opts.printableWidthMm ?? 176;
  const printableHeightMm = opts.printableHeightMm ?? 268;

  const probe = document.createElement('div');
  probe.style.cssText =
    'position:absolute;left:-9999px;top:0;width:100mm;height:1px;visibility:hidden;pointer-events:none;';
  document.body.appendChild(probe);
  let pxPerMm = (probe.getBoundingClientRect().width || 377.9527559) / 100;
  document.body.removeChild(probe);
  if (!(pxPerMm > 1)) pxPerMm = 3.779527559;

  const pageHeightPx = printableHeightMm * pxPerMm;
  const allSaved: SavedStyle[] = [];

  const prevW = container.style.getPropertyValue('width');
  const prevWPrio = container.style.getPropertyPriority('width');
  const prevMaxW = container.style.getPropertyValue('max-width');
  const prevMaxWPrio = container.style.getPropertyPriority('max-width');

  container.style.setProperty('width', `${printableWidthMm}mm`, 'important');
  container.style.setProperty('max-width', `${printableWidthMm}mm`, 'important');

  try {
    const containerRect = container.getBoundingClientRect();
    const contentH = containerRect.height;
    const pagesBefore = Math.max(1, Math.ceil(contentH / pageHeightPx));
    const lastPageOrigin = containerRect.top + (pagesBefore - 1) * pageHeightPx;
    const usedLast = contentH - (pagesBefore - 1) * pageHeightPx || pageHeightPx;
    const occ = usedLast / pageHeightPx;
    const sparePx = pageHeightPx - usedLast - A4_SPACE_BALANCER_DEFAULTS.safetyBufferPx;

    if (
      sparePx >= A4_SPACE_BALANCER_DEFAULTS.minSparePx &&
      occ >= A4_SPACE_BALANCER_DEFAULTS.minOccupancyRatio
    ) {
      // Passo 1: Ampliar visuais/mapas presentes na última página
      const visuals = Array.from(container.querySelectorAll('svg, img')).filter((el) => {
        if (el.closest('.worksheet-header, .worksheet-footer, .no-print')) return false;
        const r = el.getBoundingClientRect();
        return (
          r.width > 40 &&
          r.height >= A4_SPACE_BALANCER_DEFAULTS.minVisualHeightPx &&
          r.top >= lastPageOrigin - 36
        );
      }) as HTMLElement[];

      if (visuals.length > 0) {
        const vSaved: SavedStyle[] = [];
        const vBudget = sparePx * A4_SPACE_BALANCER_DEFAULTS.maxVisualShareOfSpare;
        let vAdded = 0;
        for (const vel of visuals) {
          const r = vel.getBoundingClientRect();
          const parW = (vel.parentElement?.getBoundingClientRect().width || containerRect.width);
          const isMap =
            vel.classList.contains('pedagogo-map-svg') ||
            String(vel.getAttribute('data-tool') || '').startsWith('mapa_');
          const maxW = parW * (isMap ? 1.0 : 0.96);
          const remB = Math.max(0, vBudget - vAdded);
          const sc = Math.min(
            maxW / r.width,
            A4_SPACE_BALANCER_DEFAULTS.maxVisualHeightPx / r.height,
            (r.height + remB) / r.height
          );
          if (sc > 1.03) {
            const newW = Math.floor(r.width * sc);
            const dH = Math.max(0, Math.floor(r.height * sc) - r.height);
            if (dH >= 6 && newW > r.width) {
              vSaved.push(saveInlineStyle(vel, 'width'), saveInlineStyle(vel, 'max-width'), saveInlineStyle(vel, 'height'));
              vel.style.setProperty('width', `${newW}px`, 'important');
              vel.style.setProperty('max-width', '100%', 'important');
              vel.style.setProperty('height', 'auto', 'important');
              vAdded += dH;
            }
          }
        }
        if (vSaved.length > 0) {
          const newH = container.getBoundingClientRect().height;
          if (Math.ceil(newH / pageHeightPx) > pagesBefore) {
            rollbackStyles(vSaved);
          } else {
            allSaved.push(...vSaved);
          }
        }
      }

      // Passo 2: Respiro suave entre .exercise-card na última página se ainda restar espaço
      const midH = container.getBoundingClientRect().height;
      const usedMid = midH - (pagesBefore - 1) * pageHeightPx || pageHeightPx;
      const spareMid = pageHeightPx - usedMid - A4_SPACE_BALANCER_DEFAULTS.safetyBufferPx;

      if (spareMid >= A4_SPACE_BALANCER_DEFAULTS.minSparePx) {
        const cards = Array.from(container.querySelectorAll('.exercise-card')).filter((el) => {
          return el.getBoundingClientRect().top >= lastPageOrigin - 24;
        }) as HTMLElement[];

        if (cards.length >= 2) {
          const gap = Math.min(
            A4_SPACE_BALANCER_DEFAULTS.maxSpacingBoostPerBlockPx,
            Math.floor((spareMid * A4_SPACE_BALANCER_DEFAULTS.maxSpacingShareOfSpare) / cards.length)
          );
          if (gap >= A4_SPACE_BALANCER_DEFAULTS.minSpacingBoostPerBlockPx) {
            const bSaved: SavedStyle[] = [];
            for (let i = 0; i < cards.length - 1; i++) {
              const card = cards[i];
              const curMb = parseFloat(window.getComputedStyle(card).marginBottom) || 0;
              bSaved.push(saveInlineStyle(card, 'margin-bottom'));
              card.style.setProperty('margin-bottom', `${curMb + gap}px`, 'important');
            }
            if (Math.ceil(container.getBoundingClientRect().height / pageHeightPx) > pagesBefore) {
              rollbackStyles(bSaved);
            } else {
              allSaved.push(...bSaved);
            }
          }
        }
      }
    }
  } finally {
    if (prevW) container.style.setProperty('width', prevW, prevWPrio);
    else container.style.removeProperty('width');
    if (prevMaxW) container.style.setProperty('max-width', prevMaxW, prevMaxWPrio);
    else container.style.removeProperty('max-width');
  }

  return () => {
    rollbackStyles(allSaved);
  };
}
