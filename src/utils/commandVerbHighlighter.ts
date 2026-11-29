/**
 * Realce Automático de Verbos de Comando (DUA / PHDA — PT-PT AO90)
 *
 * Portado de `pedagogo.ai/src/utils/commandVerbHighlighter.ts`:
 * destaca verbos de instrução nos enunciados sem alterar nenhuma letra
 * do texto original e ignorando rigorosamente `<svg>`, KaTeX (`.katex`),
 * blocos `code`/`pre`, fórmulas LaTeX (`$...$` / `$$...$$`), atributos HTML
 * e secções de soluções.
 */

export const PT_COMMAND_VERBS = [
  'lê',
  'leia',
  'observa',
  'assinala',
  'resolve',
  'calcula',
  'efetua',
  'arma',
  'liga',
  'completa',
  'preenche',
  'copia',
  'escreve',
  'desenha',
  'pinta',
  'ordena',
  'classifica',
  'identifica',
  'sublinha',
  'rodeia',
  'circunda',
  'explica',
  'responde',
  'descobre',
  'compara',
  'transforma',
  'reescreve',
  'indica',
  'regista',
  'justifica',
  'verifica',
  'conta',
  'escolhe',
  'risca',
  'seleciona',
  'constrói',
  'mede',
  'relaciona',
  'agrupa',
  'recorta',
  'cola',
] as const;

export interface CommandVerbSegment {
  text: string;
  isVerb: boolean;
  protected: boolean;
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Ordenar do mais comprido para o mais curto para evitar correspondências parciais
const VERBS_PATTERN = [...PT_COMMAND_VERBS]
  .sort((a, b) => b.length - a.length)
  .map(escapeRegex)
  .join('|');

const VERB_RE = new RegExp(`(?<![\\p{L}\\p{N}_-])(${VERBS_PATTERN})(?![\\p{L}\\p{N}_-])`, 'giu');

function findMatchingTagEnd(src: string, openIdx: number, tagName: string): number {
  const openRe = new RegExp(`<${tagName}\\b`, 'gi');
  const closeRe = new RegExp(`</${tagName}\\s*>`, 'gi');
  let depth = 1;
  let cursor = src.indexOf('>', openIdx) + 1;
  if (cursor <= 0) return src.length;

  while (cursor < src.length && depth > 0) {
    openRe.lastIndex = cursor;
    closeRe.lastIndex = cursor;
    const nextOpen = openRe.exec(src);
    const nextClose = closeRe.exec(src);
    if (!nextClose) return src.length;
    if (nextOpen && nextOpen.index < nextClose.index) {
      depth++;
      cursor = nextOpen.index + nextOpen[0].length;
    } else {
      depth--;
      cursor = nextClose.index + nextClose[0].length;
    }
  }
  return cursor;
}

function maskBalancedTag(
  input: string,
  tagName: string,
  classFilterRegex: RegExp | null,
  protect: (raw: string) => string
): string {
  const tagOpenRe = new RegExp(`<${tagName}\\b[^>]*>`, 'gi');
  let out = '';
  let lastIndex = 0;
  let m: RegExpExecArray | null;

  while ((m = tagOpenRe.exec(input)) !== null) {
    if (classFilterRegex && !classFilterRegex.test(m[0])) {
      continue;
    }
    const endIdx = findMatchingTagEnd(input, m.index, tagName);
    out += input.slice(lastIndex, m.index);
    out += protect(input.slice(m.index, endIdx));
    lastIndex = endIdx;
    tagOpenRe.lastIndex = endIdx;
  }

  out += input.slice(lastIndex);
  return out;
}

function maskProtectedSpans(input: string, prefix: string, stash: string[]): string {
  const protect = (raw: string): string => {
    const id = stash.length;
    stash.push(raw);
    return `\uE000${prefix}_${id}\uE001`;
  };

  let working = input;
  for (const tag of ['svg', 'pre', 'code', 'script', 'style']) {
    working = maskBalancedTag(working, tag, null, protect);
  }
  working = maskBalancedTag(working, 'span', /class=["'][^"']*\bkatex\b[^"']*["']/i, protect);
  working = maskBalancedTag(working, 'span', /class=["'][^"']*\bcmd-verb-hl\b[^"']*["']/i, protect);
  working = maskBalancedTag(working, 'strong', /class=["'][^"']*\bcmd-verb-hl\b[^"']*["']/i, protect);

  return working
    .replace(/```[\s\S]*?```/g, protect)
    .replace(/`[^`\r\n]+`/g, protect)
    .replace(/\$\$[\s\S]*?\$\$/g, protect)
    .replace(/\$(?!\s)([^$\r\n]+?)(?<!\s)\$/g, protect)
    .replace(/!?\[[^\]\r\n]*\]\([^)\r\n]*\)/g, protect)
    .replace(/<[^>]+>/g, protect);
}

/**
 * Divide texto simples (ou com blocos embutidos `<svg>`, `.katex`, LaTeX, HTML)
 * em segmentos seguros para renderização React sem mutar conteúdo protegido.
 */
export function tokenizeSafeTextForVerbHighlight(text: string): CommandVerbSegment[] {
  if (!text) return [];

  const stash: string[] = [];
  const working = maskProtectedSpans(text, 'CMD_SEG_PROT', stash);
  const placeholderRe = /\uE000CMD_SEG_PROT_(\d+)\uE001/g;

  const segments: CommandVerbSegment[] = [];
  const pushPlainFragment = (fragment: string) => {
    if (!fragment) return;
    const splitParts = fragment.split(VERB_RE);
    for (let i = 0; i < splitParts.length; i++) {
      const piece = splitParts[i];
      if (!piece) continue;
      // Com 1 grupo de captura em VERB_RE, os índices ímpares são os verbos capturados
      if (i % 2 === 1) {
        segments.push({ text: piece, isVerb: true, protected: false });
      } else {
        segments.push({ text: piece, isVerb: false, protected: false });
      }
    }
  };

  let lastIdx = 0;
  let m: RegExpExecArray | null;
  while ((m = placeholderRe.exec(working)) !== null) {
    if (m.index > lastIdx) {
      pushPlainFragment(working.slice(lastIdx, m.index));
    }
    const rawProtected = stash[Number(m[1])] ?? '';
    if (rawProtected) {
      segments.push({ text: rawProtected, isVerb: false, protected: true });
    }
    lastIdx = m.index + m[0].length;
  }

  if (lastIdx < working.length) {
    pushPlainFragment(working.slice(lastIdx));
  }

  return segments;
}

/**
 * Destaca verbos de comando numa ficha Markdown sem tocar em `<svg>`,
 * `.katex`, LaTeX (`$...$` / `$$...$$`), `code`/`pre`, atributos HTML,
 * cabeçalhos nem na secção de soluções.
 */
export function highlightCommandVerbsInMarkdown(markdown: string, enabled = true): string {
  if (!enabled || !markdown) return markdown;

  const stash: string[] = [];
  const working = maskProtectedSpans(markdown, 'CMD_VERB_PROT', stash);

  const lines = working.split('\n');
  let inSolutionsSection = false;

  const highlightedLines = lines.map((line) => {
    const trimmed = line.trim();
    if (/^#{1,3}\s*✅?\s*Solu[çc][õo]es\b/i.test(trimmed)) {
      inSolutionsSection = true;
      return line;
    }
    if (inSolutionsSection) return line;
    if (/^#{1,6}\s/.test(trimmed)) return line;
    if (/^\|[\s:-]+\|$/.test(trimmed)) return line;
    if (/^\uE000CMD_VERB_PROT_\d+\uE001$/.test(trimmed)) return line;

    return line.replace(VERB_RE, (matched) => `<span class="cmd-verb-hl">${matched}</span>`);
  });

  return highlightedLines
    .join('\n')
    .replace(/\uE000CMD_VERB_PROT_(\d+)\uE001/g, (_m, idx) => stash[Number(idx)] ?? '');
}

/**
 * Destaca verbos de comando em HTML já renderizado, ignorando `<svg>`,
 * `.katex`, `<code>`, `<pre>`, `<script>`, `<style>` e todas as tags/atributos HTML.
 */
export function highlightCommandVerbsInHtml(html: string, enabled = true): string {
  if (!enabled || !html) return html;

  const stash: string[] = [];
  const protect = (raw: string): string => {
    const id = stash.length;
    stash.push(raw);
    return `\uE000CMD_HTML_PROT_${id}\uE001`;
  };

  let working = html;
  for (const tag of ['svg', 'pre', 'code', 'script', 'style']) {
    working = maskBalancedTag(working, tag, null, protect);
  }
  working = maskBalancedTag(working, 'span', /class=["'][^"']*\bkatex\b[^"']*["']/i, protect);
  working = maskBalancedTag(working, 'span', /class=["'][^"']*\bcmd-verb-hl\b[^"']*["']/i, protect);
  working = maskBalancedTag(working, 'strong', /class=["'][^"']*\bcmd-verb-hl\b[^"']*["']/i, protect);
  working = working.replace(/<[^>]+>/g, protect);

  working = working.replace(VERB_RE, (matched) => `<span class="cmd-verb-hl">${matched}</span>`);

  return working.replace(/\uE000CMD_HTML_PROT_(\d+)\uE001/g, (_m, idx) => stash[Number(idx)] ?? '');
}
