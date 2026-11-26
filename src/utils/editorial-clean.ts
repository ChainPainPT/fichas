export interface DisciplineCleanTheme {
  id: 'matematica' | 'portugues' | 'estudo_meio' | 'ingles' | 'expressao_cidadania';
  label: string;
  accent: string;
  accentSoft: string;
  accentBorder: string;
  accentTint: string;
  ink: string;
  cssVars: Record<string, string>;
}

const CLEAN_THEME_DEFS: Record<DisciplineCleanTheme['id'], Omit<DisciplineCleanTheme, 'cssVars'>> = {
  matematica: {
    id: 'matematica',
    label: 'Matemática',
    accent: '#0d9488',
    accentSoft: '#f0fdfa',
    accentBorder: '#5eead4',
    accentTint: '#ccfbf1',
    ink: '#1e293b',
  },
  portugues: {
    id: 'portugues',
    label: 'Português',
    accent: '#e11d48',
    accentSoft: '#fff1f2',
    accentBorder: '#fda4af',
    accentTint: '#ffe4e6',
    ink: '#1e293b',
  },
  estudo_meio: {
    id: 'estudo_meio',
    label: 'Estudo do Meio',
    accent: '#059669',
    accentSoft: '#ecfdf5',
    accentBorder: '#6ee7b7',
    accentTint: '#d1fae5',
    ink: '#1e293b',
  },
  ingles: {
    id: 'ingles',
    label: 'Inglês',
    accent: '#4f46e5',
    accentSoft: '#eef2ff',
    accentBorder: '#a5b4fc',
    accentTint: '#e0e7ff',
    ink: '#1e293b',
  },
  expressao_cidadania: {
    id: 'expressao_cidadania',
    label: 'Artes, Cidadania & EF',
    accent: '#7c3aed',
    accentSoft: '#f5f3ff',
    accentBorder: '#c4b5fd',
    accentTint: '#ede9fe',
    ink: '#1e293b',
  },
};

export function getDisciplineCleanTheme(subject?: string): DisciplineCleanTheme {
  const s = String(subject || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  let key: DisciplineCleanTheme['id'] = 'matematica';
  if (/matem|numer|geometr|otd/.test(s)) key = 'matematica';
  else if (/portug|leitura|escrita|gramat/.test(s)) key = 'portugues';
  else if (/estudo|meio|historia|ciencia|natur/.test(s)) key = 'estudo_meio';
  else if (/ingl|english/.test(s)) key = 'ingles';
  else if (/cidadan|art|express|fisic|\btic\b/.test(s)) key = 'expressao_cidadania';

  const base = CLEAN_THEME_DEFS[key];
  return {
    ...base,
    cssVars: {
      '--accent': base.accent,
      '--accent-soft': base.accentSoft,
      '--accent-border': base.accentBorder,
      '--accent-tint': base.accentTint,
      '--ink': base.ink,
    },
  };
}

/**
 * Remove pontos finais duplicados de números de exercício (ex.: "1." -> "1", evitando "1..").
 */
export function formatExerciseBadgeNumber(num?: string, fallbackIdx = 0): string {
  const cleaned = String(num || '').trim().replace(/\.+$/, '');
  return cleaned || String(fallbackIdx + 1);
}

/**
 * Codifica um objeto JSON em Base64URL seguro para UTF-8 (ponte file:// via #payload=).
 */
export function encodeFichaTransferHash(payload: unknown): string {
  const json = JSON.stringify(payload);
  let base64: string;
  if (typeof TextEncoder !== 'undefined' && typeof btoa === 'function') {
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    base64 = btoa(bin);
  } else {
    base64 = Buffer.from(json, 'utf8').toString('base64');
  }
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

/**
 * Descodifica uma string Base64URL UTF-8 vinda de #payload=... para objeto.
 */
export function decodeFichaTransferHash<T = Record<string, unknown>>(encoded: string): T | null {
  try {
    const raw = String(encoded || '').replace(/^#?payload=/i, '').trim();
    if (!raw) return null;
    const normalized = raw.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
    let json: string;
    if (typeof TextDecoder !== 'undefined' && typeof atob === 'function') {
      const bin = atob(padded);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) {
        bytes[i] = bin.charCodeAt(i);
      }
      json = new TextDecoder().decode(bytes);
    } else {
      json = Buffer.from(padded, 'base64').toString('utf8');
    }
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}
