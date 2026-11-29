import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  PT_COMMAND_VERBS,
  highlightCommandVerbsInHtml,
  highlightCommandVerbsInMarkdown,
  tokenizeSafeTextForVerbHighlight,
} from './commandVerbHighlighter';
import { renderWithHighlightedVerbs } from './typography-enhancer';
import { renderFormattedContent } from './math-renderer';

describe('commandVerbHighlighter (DUA PT-PT AO90, proteção SVG/KaTeX/HTML)', () => {
  it('1. Realça verbos PT-PT AO90 preservando capitalização e sem falsos positivos em subpalavras', () => {
    assert.ok(PT_COMMAND_VERBS.length >= 40);
    const md =
      '1. Lê a leitura silenciosa, observa a observação e calcula na calculadora os resultados.\n' +
      '2. Classifica, constrói, justifica, verifica, seleciona e cola as imagens da escola.';

    const out = highlightCommandVerbsInMarkdown(md);
    for (const verb of ['Lê', 'observa', 'calcula', 'Classifica', 'constrói', 'justifica', 'verifica', 'seleciona', 'cola']) {
      assert.ok(out.includes(`<span class="cmd-verb-hl">${verb}</span>`), `Faltou realce em "${verb}"`);
    }
    assert.ok(!out.includes('<span class="cmd-verb-hl">leitura</span>'));
    assert.ok(!out.includes('<span class="cmd-verb-hl">observação</span>'));
    assert.ok(!out.includes('<span class="cmd-verb-hl">calculadora</span>'));
    assert.ok(!out.includes('<span class="cmd-verb-hl">escola</span>'));
  });

  it('2. Nunca modifica conteúdo dentro de blocos <svg> em Markdown, HTML ou segmentação React', () => {
    const svg = '<svg viewBox="0 0 100 40"><g><text x="10" y="20">Observa e calcula</text></g></svg>';
    const mdInput = `Completa a figura:\n${svg}`;
    const mdOut = highlightCommandVerbsInMarkdown(mdInput);
    assert.ok(mdOut.includes(svg), 'Markdown: <svg> deve permanecer byte-a-byte intacto');
    assert.ok(mdOut.includes('<span class="cmd-verb-hl">Completa</span>'));

    const htmlInput = `<p>Assinala o triângulo:</p>${svg}`;
    const htmlOut = highlightCommandVerbsInHtml(htmlInput);
    assert.ok(htmlOut.includes(svg), 'HTML: <svg> deve permanecer byte-a-byte intacto');
    assert.ok(htmlOut.includes('<span class="cmd-verb-hl">Assinala</span>'));

    const segs = tokenizeSafeTextForVerbHighlight(`Rodeia a figura: ${svg}`);
    assert.strictEqual(segs.map((s) => s.text).join(''), `Rodeia a figura: ${svg}`);
    const svgSeg = segs.find((s) => s.text.includes('<svg'));
    assert.ok(svgSeg && svgSeg.protected && !svgSeg.isVerb, 'Segmento <svg> tem de ser protegido');
  });

  it('3. Protege rigorosamente blocos .katex e fórmulas LaTeX ($...$ e $$...$$)', () => {
    const htmlWithKatex =
      '<p>Calcula <span class="katex"><span class="katex-html">observa + regista</span></span> e escreve.</p>';
    const htmlOut = highlightCommandVerbsInHtml(htmlWithKatex);
    assert.ok(
      htmlOut.includes('<span class="katex"><span class="katex-html">observa + regista</span></span>'),
      'Bloco .katex deve permanecer intacto'
    );
    assert.ok(htmlOut.includes('<span class="cmd-verb-hl">Calcula</span>'));
    assert.ok(htmlOut.includes('<span class="cmd-verb-hl">escreve</span>'));

    const mdWithLatex = 'Resolve $calcula + 2$ e depois verifica:\n$$observa + completa = 3$$';
    const mdOut = highlightCommandVerbsInMarkdown(mdWithLatex);
    assert.ok(mdOut.includes('$calcula + 2$'));
    assert.ok(mdOut.includes('$$observa + completa = 3$$'));
    assert.ok(mdOut.includes('<span class="cmd-verb-hl">Resolve</span>'));
    assert.ok(mdOut.includes('<span class="cmd-verb-hl">verifica</span>'));
  });

  it('4. Protege code/pre, atributos HTML, idempotência (.cmd-verb-hl) e secção de Soluções', () => {
    const html =
      '<div title="Observa e calcula" data-action="escreve"><pre><code>copia e cola</code></pre>' +
      '<p><span class="cmd-verb-hl">Lê</span> e responde.</p></div>';
    const htmlOut = highlightCommandVerbsInHtml(html);
    assert.ok(htmlOut.includes('title="Observa e calcula"'));
    assert.ok(htmlOut.includes('data-action="escreve"'));
    assert.ok(htmlOut.includes('<pre><code>copia e cola</code></pre>'));
    assert.ok(!htmlOut.includes('<span class="cmd-verb-hl"><span class="cmd-verb-hl">Lê</span></span>'));
    assert.ok(htmlOut.includes('<span class="cmd-verb-hl">responde</span>'));

    const md =
      '# Título com lê e observa\n' +
      '```ts\nconst x = "calcula";\n```\n' +
      '1. Explica a tua escolha.\n\n' +
      '## ✅ Soluções\n' +
      '1. Explica e calcula na correção.';
    const mdOut = highlightCommandVerbsInMarkdown(md);
    assert.ok(mdOut.includes('# Título com lê e observa'));
    assert.ok(mdOut.includes('```ts\nconst x = "calcula";\n```'));
    assert.ok(mdOut.includes('1. <span class="cmd-verb-hl">Explica</span> a tua escolha.'));
    const solSection = mdOut.split('## ✅ Soluções')[1];
    assert.ok(!solSection.includes('cmd-verb-hl'), 'Secção Soluções nunca deve receber realces');
  });

  it('5. Costura real (Seam Contract): renderWithHighlightedVerbs + math-renderer + bug plantado', () => {
    const sample = 'Observa a fração $\\frac{1}{2}$ e calcula o dobro.';
    const segs = tokenizeSafeTextForVerbHighlight(sample);
    assert.strictEqual(segs.map((s) => s.text).join(''), sample, 'Invariante: zero caracteres alterados');

    const renderedReact = renderFormattedContent(sample, true, false);
    const markup = renderToStaticMarkup(renderedReact);
    assert.ok(markup.includes('cmd-verb-hl') && markup.includes('Observa') && markup.includes('calcula'));
    // Garantir que nenhuma classe cmd-verb-hl foi injetada dentro da árvore KaTeX
    const katexMatch = markup.match(/<span class="katex">[\s\S]*<\/span>/);
    assert.ok(katexMatch, 'KaTeX deve estar presente no HTML renderizado');
    assert.ok(!katexMatch[0].includes('cmd-verb-hl'), 'KaTeX não pode conter marcas cmd-verb-hl');

    // Bug plantado (Mutation Check): entrada com SVG, KaTeX, atributo e LaTeX misturados
    const poisoned =
      '<svg><text>Calcula</text></svg>' +
      '<span class="katex">observa</span>' +
      '<p title="Escreve">Lê</p>' +
      '$regista$';
    const poisonedSegs = tokenizeSafeTextForVerbHighlight(poisoned);
    assert.strictEqual(poisonedSegs.map((s) => s.text).join(''), poisoned);
    assert.deepStrictEqual(
      poisonedSegs.filter((s) => s.isVerb).map((s) => s.text),
      ['Lê']
    );

    const directMarkup = renderToStaticMarkup(renderWithHighlightedVerbs(poisoned, true) as any);
    const matches = directMarkup.match(/cmd-verb-hl/g) || [];
    assert.strictEqual(matches.length, 1, `Bug plantado: esperado exatamente 1 realce em "Lê", obtido ${matches.length}`);
    assert.ok(directMarkup.includes('>Lê</strong>'));
    assert.ok(directMarkup.includes('&lt;svg&gt;&lt;text&gt;Calcula&lt;/text&gt;&lt;/svg&gt;'));
    assert.ok(directMarkup.includes('&lt;span class=&quot;katex&quot;&gt;observa&lt;/span&gt;'));
    assert.ok(directMarkup.includes('title=&quot;Escreve&quot;'));
    assert.ok(directMarkup.includes('$regista$'));
  });
});
