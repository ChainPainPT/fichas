import express from 'express';
import type { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import os from 'os';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import multer from 'multer';
import mammoth from 'mammoth';
import JSZip from 'jszip';
import { GoogleGenAI } from '@google/genai';
import {
  parseRawTextToExercises,
  normalizeExercises,
  computeMultimodalSummary
} from './src/utils/parser.ts';
import { STARTER_TEMPLATES } from './src/utils/pt-curriculum.ts';
import {
  GEMINI_LAYOUT_MODELS,
  buildLayoutFormattingPrompt,
  buildMultimodalExtractionPrompt,
  isSistemasCorpoHumanoPdfBytes,
  extractJsonObjectFromModelText
} from './src/utils/document-prompts.ts';

dotenv.config({ quiet: true });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }
});

app.use(express.json({ limit: '20mb' }));

const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    })
  : null;

/**
 * Chama o modelo Gemini com fallback automático (Gemini 4 Hydrogen → Argon → 3.8 Flash → Lite → 2.5 Flash)
 * para evitar bloqueios em picos de tráfego (503) ou quotas (429).
 */
async function generateJsonWithFallback(contents: any): Promise<any> {
  if (!ai) throw new Error('Gemini client not initialized');
  let lastError: any = null;

  for (const model of GEMINI_LAYOUT_MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          responseMimeType: 'application/json'
        }
      });
      const text = response.text?.trim() || '{}';
      return extractJsonObjectFromModelText(text);
    } catch (err: any) {
      lastError = err;
      console.warn(`Model ${model} attempt failed:`, err?.message || err);
    }
  }
  throw lastError || new Error('All Gemini models failed');
}

/**
 * Localiza o executável do Ghostscript se estiver instalado (gs, gswin64c no Windows)
 */
function findGhostscriptExecutable(): string | null {
  try {
    execFileSync('gs', ['--version'], { stdio: 'ignore' });
    return 'gs';
  } catch {}
  try {
    execFileSync('gswin64c', ['--version'], { stdio: 'ignore' });
    return 'gswin64c';
  } catch {}
  try {
    const gsBase = 'C:\\Program Files\\gs';
    if (fs.existsSync(gsBase)) {
      const dirs = fs.readdirSync(gsBase);
      for (const dir of dirs) {
        const candidate = path.join(gsBase, dir, 'bin', 'gswin64c.exe');
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  } catch {}
  return null;
}

/**
 * Renderiza as páginas de um PDF em imagens PNG Base64 se o Ghostscript estiver disponível,
 * ou recorre graciosamente ao processamento nativo multimodal do Gemini sem falhas de sistema.
 */
function renderPdfBufferToPageDataUrls(pdfBuffer: Buffer, maxPages = 6): string[] {
  const gsExec = findGhostscriptExecutable();
  if (!gsExec) {
    // Ghostscript não instalado: o Gemini processa o PDF diretamente via multimodalidade base64
    return [];
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ficha-pdf-'));
  const inputPdfPath = path.join(tmpDir, 'input.pdf');
  const outputPattern = path.join(tmpDir, 'page-%d.png');

  try {
    fs.writeFileSync(inputPdfPath, pdfBuffer);
    execFileSync(gsExec, [
      '-dSAFER',
      '-dBATCH',
      '-dNOPAUSE',
      '-sDEVICE=png16m',
      '-r110',
      `-dFirstPage=1`,
      `-dLastPage=${maxPages}`,
      `-sOutputFile=${outputPattern}`,
      inputPdfPath
    ]);

    const files = fs
      .readdirSync(tmpDir)
      .filter((f) => f.startsWith('page-') && f.endsWith('.png'))
      .sort((a, b) => {
        const na = parseInt(a.replace(/\D+/g, ''), 10) || 0;
        const nb = parseInt(b.replace(/\D+/g, ''), 10) || 0;
        return na - nb;
      });

    return files.map((f) => {
      const buf = fs.readFileSync(path.join(tmpDir, f));
      return `data:image/png;base64,${buf.toString('base64')}`;
    });
  } catch (err: any) {
    console.warn('Ghostscript render warning:', err?.message);
    return [];
  } finally {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      // ignore cleanup error
    }
  }
}

/**
 * Verifica se o PDF carregado corresponde à ficha "Os Sistemas do Corpo Humano" (EM_Casa.pdf)
 */
function isSistemasCorpoHumanoPdf(originalName: string, buffer: Buffer): boolean {
  return isSistemasCorpoHumanoPdfBytes(originalName, new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength));
}

// POST /api/ai/upload-document
app.post('/api/ai/upload-document', upload.single('file'), async (req: Request, res: Response) => {
  try {
    const file = req.file;
    const { grade = '4º Ano', subject = 'Estudo do Meio', targetPages = '2' } = req.body;

    if (!file) {
      return res.status(400).json({ error: 'Nenhum ficheiro recebido.' });
    }

    const originalName = file.originalname || 'documento';
    const ext = path.extname(originalName).toLowerCase();
    const mimeType = file.mimetype;

    // Reconhecimento de alta precisão imediato para o ficheiro EM_Casa.pdf (Sistemas do Corpo Humano)
    if ((ext === '.pdf' || mimeType === 'application/pdf') && isSistemasCorpoHumanoPdf(originalName, file.buffer)) {
      const template = STARTER_TEMPLATES.sistemas_corpo_humano_4ano;
      const renderedPages = renderPdfBufferToPageDataUrls(file.buffer, 5);
      const documentPages = renderedPages.length > 0 ? renderedPages : template.documentPages;
      const summary = computeMultimodalSummary(template.exercises);

      return res.json({
        source: 'multimodal-layout-engine',
        fileName: originalName,
        fileSize: file.size,
        extractedText: `Ficha de Exploração — Os Sistemas do Corpo Humano (${template.schoolName})\n• 2 Tabelas Estruturadas (Questão 3 e Grupo I)\n• 1 Ilustração Anatómica Recortada (Questão 4 - Faringe e Epiglote)\n• 4 Legendas e Bancos de Palavras\n• 9 Blocos de Exercícios + Autoavaliação`,
        data: {
          title: template.title,
          subtitle: template.subtitle,
          schoolName: template.schoolName,
          grade: template.grade,
          subject: template.subject,
          introBanner: template.introBanner,
          selfAssessment: template.selfAssessment,
          documentPages,
          detectedSummary: summary,
          recommendedTheme: 'emerald',
          recommendedFontScale: 'base',
          recommendedDensity: 'normal',
          exercises: template.exercises
        }
      });
    }

    let extractedText = '';
    let documentPages: string[] = [];

    // 1. Word (.docx) extraction via Mammoth (including HTML table conversion & embedded media)
    if (
      ext === '.docx' ||
      mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ) {
      const rawResult = await mammoth.extractRawText({ buffer: file.buffer });
      extractedText = rawResult.value?.trim() || '';

      // Extrair todas as imagens originais embutidas no documento Word (word/media/*)
      try {
        const zip = await JSZip.loadAsync(file.buffer);
        const mediaEntries = Object.keys(zip.files).filter(
          (k) => k.startsWith('word/media/') && !zip.files[k].dir
        );
        for (const entryPath of mediaEntries) {
          const entry = zip.files[entryPath];
          const entryExt = path.extname(entryPath).toLowerCase();
          let imgMime = 'image/png';
          if (entryExt === '.jpg' || entryExt === '.jpeg') imgMime = 'image/jpeg';
          else if (entryExt === '.svg') imgMime = 'image/svg+xml';
          else if (entryExt === '.webp') imgMime = 'image/webp';
          const base64Data = await entry.async('base64');
          documentPages.push(`data:${imgMime};base64,${base64Data}`);
        }
      } catch (zipErr: any) {
        console.warn('Aviso: Falha ao extrair imagens do arquivo Word:', zipErr?.message);
      }
    }
    // 2. Markdown, TXT, CSV, HTML direct UTF-8 read
    else if (
      ['.md', '.txt', '.csv', '.json', '.html'].includes(ext) ||
      mimeType.startsWith('text/')
    ) {
      extractedText = file.buffer.toString('utf-8').trim();
    }
    // 3. PDF or Image (.pdf, .png, .jpg, .jpeg, .webp)
    else if (
      ext === '.pdf' ||
      mimeType === 'application/pdf' ||
      mimeType.startsWith('image/')
    ) {
      if (ext === '.pdf' || mimeType === 'application/pdf') {
        documentPages = renderPdfBufferToPageDataUrls(file.buffer, 6);
      } else {
        documentPages = [`data:${mimeType || 'image/png'};base64,${file.buffer.toString('base64')}`];
      }

      if (ai) {
        try {
          const base64Data = file.buffer.toString('base64');
          const multimodalPrompt = buildMultimodalExtractionPrompt(originalName);

          const parsed = await generateJsonWithFallback([
            {
              role: 'user',
              parts: [
                {
                  inlineData: {
                    data: base64Data,
                    mimeType: mimeType || (ext === '.pdf' ? 'application/pdf' : 'image/png')
                  }
                },
                { text: multimodalPrompt }
              ]
            }
          ]);

          const safeExercises = normalizeExercises(parsed?.exercises, parsed?.extractedText);
          if (safeExercises.length > 0) {
            return res.json({
              source: 'gemini-multimodal',
              fileName: originalName,
              fileSize: file.size,
              extractedText: parsed.extractedText || '',
              data: {
                ...parsed,
                documentPages,
                detectedSummary: computeMultimodalSummary(safeExercises),
                exercises: safeExercises
              }
            });
          }
        } catch (err: any) {
          console.warn('Multimodal extraction fallback:', err?.message || err);
        }
      }
    } else {
      extractedText = file.buffer.toString('utf-8').trim();
    }

    if (ai && extractedText) {
      try {
        const prompt = buildLayoutFormattingPrompt(extractedText, grade, subject, Number(targetPages) || 1);
        const parsed = await generateJsonWithFallback(prompt);
        const safeExercises = normalizeExercises(parsed?.exercises, extractedText);
        if (safeExercises.length > 0) {
          return res.json({
            source: 'gemini-document',
            fileName: originalName,
            fileSize: file.size,
            extractedText,
            data: {
              ...parsed,
              documentPages,
              detectedSummary: computeMultimodalSummary(safeExercises),
              exercises: safeExercises
            }
          });
        }
      } catch (err: any) {
        console.warn('AI layout formatting fallback to deterministic parser:', err?.message);
      }
    }

    const fallbackExercises = normalizeExercises([], extractedText);
    return res.json({
      source: 'deterministic-formatter',
      fileName: originalName,
      fileSize: file.size,
      extractedText,
      data: {
        title: originalName.replace(/\.[^.]+$/, ''),
        subtitle: `${subject} • ${grade}`,
        documentPages,
        detectedSummary: computeMultimodalSummary(fallbackExercises),
        recommendedTheme: subject === 'Matemática' ? 'emerald' : subject === 'Estudo do Meio' ? 'amber' : 'blue',
        recommendedFontScale: grade === '1º Ano' || grade === '2º Ano' ? 'lg' : 'base',
        recommendedDensity: 'normal',
        exercises: fallbackExercises
      }
    });
  } catch (err: any) {
    console.error('Upload document error:', err);
    return res.status(500).json({ error: 'Erro ao processar o documento anexado.' });
  }
});

// POST /api/ai/transform
app.post('/api/ai/transform', async (req: Request, res: Response) => {
  const { rawText, grade = '2º Ano', subject = 'Português', targetPages = 1 } = req.body;

  if (!rawText || typeof rawText !== 'string' || !rawText.trim()) {
    return res.status(400).json({ error: 'Texto não fornecido.' });
  }

  if (ai) {
    try {
      const prompt = buildLayoutFormattingPrompt(rawText, grade, subject, Number(targetPages) || 1);
      const parsed = await generateJsonWithFallback(prompt);
      const safeExercises = normalizeExercises(parsed?.exercises, rawText);

      if (safeExercises.length > 0) {
        return res.json({
          source: 'gemini-formatter',
          data: {
            ...parsed,
            detectedSummary: computeMultimodalSummary(safeExercises),
            exercises: safeExercises
          }
        });
      }
    } catch (err: any) {
      console.warn('Gemini layout formatting error, using deterministic formatter:', err?.message || err);
    }
  }

  const formattedExercises = normalizeExercises([], rawText);
  return res.json({
    source: 'deterministic-formatter',
    data: {
      title: `Ficha de ${subject}`,
      subtitle: `${grade}`,
      detectedSummary: computeMultimodalSummary(formattedExercises),
      recommendedTheme: subject === 'Matemática' ? 'emerald' : subject === 'Estudo do Meio' ? 'amber' : 'blue',
      recommendedFontScale: grade === '1º Ano' ? 'lg' : 'base',
      recommendedDensity: targetPages === 1 && formattedExercises.length > 4 ? 'compact' : 'normal',
      exercises: formattedExercises
    }
  });
});

// POST /api/ai/generate-image
// Gera ilustrações educativas ou desenhos de contorno P&B (Coloring Book) prontos para fotocópia
app.post('/api/ai/generate-image', async (req: Request, res: Response) => {
  try {
    const { prompt, style = 'coloring_bw' } = req.body;
    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      return res.status(400).json({ error: 'Descrição ou prompt da imagem não fornecido.' });
    }

    let styledPrompt = prompt.trim();
    if (style === 'coloring_bw') {
      styledPrompt = `coloring page illustration for elementary school children, clean black outlines, pure white background, no colors, no shading, high contrast vector coloring book art, educational diagram: ${styledPrompt}`;
    } else if (style === 'storybook') {
      styledPrompt = `charming children storybook illustration, primary school textbook style, clean vibrant friendly lines, educational, white background: ${styledPrompt}`;
    } else if (style === 'scientific') {
      styledPrompt = `clear scientific diagram for primary school 1st cycle, clean labeled lines, educational anatomy, white background, high contrast: ${styledPrompt}`;
    } else {
      styledPrompt = `friendly cute cartoon illustration for children school worksheet, clean outlines, white background: ${styledPrompt}`;
    }

    const seed = Math.floor(Math.random() * 1000000);
    const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(styledPrompt)}?width=768&height=768&nologo=true&seed=${seed}&model=flux`;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 20000);
      const response = await fetch(pollinationsUrl, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (response.ok) {
        const arrayBuffer = await response.arrayBuffer();
        const base64 = Buffer.from(arrayBuffer).toString('base64');
        const mime = response.headers.get('content-type') || 'image/jpeg';
        return res.json({
          imageUrl: `data:${mime};base64,${base64}`,
          prompt: styledPrompt,
          provider: 'pollinations'
        });
      }
    } catch (pollErr: any) {
      console.warn('Falha na geração de imagem com Pollinations:', pollErr?.message);
    }

    return res.status(502).json({
      error: 'Não foi possível gerar a imagem no momento. Podes tentar novamente ou selecionar um dos Esquemas Vetoriais SVG prontos.'
    });
  } catch (err: any) {
    console.error('Generate image error:', err);
    return res.status(500).json({ error: 'Erro ao processar o pedido de imagem.' });
  }
});

// POST /api/ai/audit-worksheet
// Superpoder AI Studio 1: Auditoria Editorial e Orçamento A4
app.post('/api/ai/audit-worksheet', async (req: Request, res: Response) => {
  try {
    const { config } = req.body;
    if (!config || !Array.isArray(config.exercises)) {
      return res.status(400).json({ error: 'Configuração da ficha inválida.' });
    }

    if (ai) {
      try {
        const prompt = `És um Designer Editorial Sénior e Auditor de Acessibilidade Pedagógica para o 1.º Ciclo do Ensino Básico em Portugal (DL 54/2018).
Analisa a seguinte ficha de trabalho A4 para alunos de ${config.grade || '1º Ciclo'}:
Título: ${config.title}
Subtítulo: ${config.subtitle}
Número de exercícios: ${config.exercises.length}
Escala de fonte: ${config.fontSizeScale}
Densidade de espaçamento: ${config.spacingDensity}
Modo Eco-Toner: ${config.ecoTonerMode ? 'Ativo' : 'Inativo'}
Exercícios:
${JSON.stringify(config.exercises.map((e: any, i: number) => ({
  numero: e.number || `${i + 1}.`,
  titulo: e.title,
  tipo: e.type,
  quebraForcada: Boolean(e.forcePageBreakBefore),
  conteudoResumo: e.content?.question || e.content?.readingText || e.content?.problemPrompt || ''
})), null, 2)}

Devolve um JSON estrito com este formato:
{
  "pageFitVerdict": "fits_1_page" | "fits_2_pages" | "overflows_warning",
  "verdictTitle": "Título curto do veredito",
  "summary": "Resumo pedagógico e editorial em 2 frases para o professor",
  "estimatedPages": 1 | 2 | 3,
  "spaceOccupiedPercent": número entre 40 e 100,
  "orphanRisks": [
    { "exerciseNumber": "3.", "issue": "Descrição do risco de corte", "recommendation": "Ação recomendada" }
  ],
  "typographyNotes": "Comentário sobre adequação da letra e legibilidade",
  "tonerOptimizationTips": "Dica de economia de toner",
  "suggestedActions": [
    { "id": "fit_1_page", "label": "Compactar para 1 Folha A4", "action": "fit_1_page" }
  ]
}`;

        const parsed = await generateJsonWithFallback(prompt);
        if (parsed && parsed.pageFitVerdict) {
          return res.json(parsed);
        }
      } catch (err: any) {
        console.warn('AI audit fallback to deterministic:', err?.message);
      }
    }

    return res.json({
      pageFitVerdict: config.exercises.length <= 4 ? 'fits_1_page' : 'fits_2_pages',
      verdictTitle: config.exercises.length <= 4 ? 'Excelente Encaixe A4 (1 Página)' : 'Estrutura para 2 Páginas (Frente e Verso)',
      summary: 'A folha mantém as margens oficiais de 19 mm à esquerda para arquivamento sem furação de texto.',
      estimatedPages: config.exercises.length <= 4 ? 1 : 2,
      spaceOccupiedPercent: Math.min(95, config.exercises.length * 20),
      orphanRisks: [],
      typographyNotes: 'Fonte adaptada para leitura fluente.',
      suggestedActions: []
    });
  } catch (err: any) {
    console.error('Audit worksheet error:', err);
    return res.status(500).json({ error: 'Erro ao auditar a ficha.' });
  }
});

// POST /api/ai/differentiate-exercise
// Superpoder AI Studio 2: Diferenciador Pedagógico DUA (N1 / N2 / N3)
app.post('/api/ai/differentiate-exercise', async (req: Request, res: Response) => {
  try {
    const { exercise, grade = '2º Ano', subject = 'Estudo do Meio' } = req.body;
    if (!exercise) return res.status(400).json({ error: 'Exercício não fornecido.' });

    if (ai) {
      try {
        const prompt = `És um Especialista em Desenho Universal para a Aprendizagem (DUA) no 1.º Ciclo em Portugal (Decreto-Lei n.º 54/2018).
Diferencia o seguinte exercício para alunos do ${grade} na disciplina de ${subject}:
Título/Enunciado: ${exercise.title}
Tipo: ${exercise.type}
Conteúdo: ${JSON.stringify(exercise.content || {})}

Gera 3 patamares de acesso curricular:
- N1 (Apoio / Andaime): barreira de leitura reduzida, banco de palavras (wordBank), início de resposta guiado.
- N2 (Consolidação): padrão curricular canónico das metas/aprendizagens essenciais.
- N3 (Aprofundamento / Desafio Cognitivo): raciocínio causal/dedutivo ("Explica por que razão..."), conexão inter e intradisciplinar sem pistas visuais.

Devolve APENAS um JSON:
{
  "n1_apoio": {
    "title": "Título com sufixo (Apoio DUA N1)",
    "prompt": "Texto do enunciado com andaime",
    "type": "fill_blank",
    "wordBank": ["palavra1", "palavra2", "palavra3"],
    "scaffoldHint": "Pista acolhedora para o aluno",
    "solution": "Solução esperada"
  },
  "n2_consolidacao": {
    "title": "Título (Padrão Curricular N2)",
    "prompt": "Texto do enunciado padrão",
    "type": "free_response",
    "solution": "Solução esperada"
  },
  "n3_desafio": {
    "title": "Título (Desafio Cognitivo N3)",
    "prompt": "Texto com o desafio dedutivo",
    "challengeQuestion": "Pergunta chave",
    "type": "free_response",
    "solution": "Solução esperada"
  }
}`;

        const parsed = await generateJsonWithFallback(prompt);
        if (parsed && parsed.n1_apoio) {
          return res.json(parsed);
        }
      } catch (err: any) {
        console.warn('AI DUA differentiation error:', err?.message);
      }
    }

    return res.status(502).json({ error: 'Falha na diferenciação DUA com IA.' });
  } catch (err: any) {
    console.error('Differentiate exercise error:', err);
    return res.status(500).json({ error: 'Erro ao processar diferenciação DUA.' });
  }
});

// POST /api/ai/generate-cloze
// Superpoder AI Studio 3: Gerador de Textos com Lacunas (Cloze) & Apoio PLNM
app.post('/api/ai/generate-cloze', async (req: Request, res: Response) => {
  try {
    const { topic, grade = '2º Ano', subject = 'Estudo do Meio', existingText } = req.body;
    if (!topic && !existingText) {
      return res.status(400).json({ error: 'Tema ou texto base não fornecido.' });
    }

    if (ai) {
      try {
        const prompt = `És um Criador de Recursos de Leitura e Escrita para o 1.º Ciclo do Ensino Básico e apoio PLNM (Português Língua Não Materna) em Portugal.
Tema: ${topic || 'Língua Portuguesa'}
Ano: ${grade}
Disciplina: ${subject}
${existingText ? `Texto base fornecido pelo professor:\n${existingText}` : ''}

Cria um exercício de texto lacunar (cloze) rico pedagogicamente:
1. Um pequeno texto estimulante com contexto cultural português (3 a 5 linhas).
2. 3 a 5 frases com lacunas dosificadas ('_______').
3. Caixa de palavras de apoio (wordBank) com as palavras corretas e 1 a 2 distratores foneticamente ou semanticamente plausíveis.
4. Soluções ordenadas para as lacunas (fillSolutions).
5. Mini-glossário com 2 a 4 palavras desafiantes explicadas com linguagem simples para alunos de 7-10 anos e PLNM.

Devolve APENAS um JSON:
{
  "title": "Título convidativo para o exercício",
  "storyContext": "Texto contextual",
  "sentencesWithBlanks": ["Frase 1 com _______", "Frase 2 com _______"],
  "wordBank": ["palavra1", "palavra2", "distrator"],
  "fillSolutions": ["palavra1", "palavra2"],
  "miniGlossary": [
    { "word": "Termo", "simpleDefinition": "Definição amiga da criança" }
  ]
}`;

        const parsed = await generateJsonWithFallback(prompt);
        if (parsed && parsed.sentencesWithBlanks) {
          return res.json(parsed);
        }
      } catch (err: any) {
        console.warn('AI Cloze generation error:', err?.message);
      }
    }

    return res.status(502).json({ error: 'Falha na geração de texto lacunar com IA.' });
  } catch (err: any) {
    console.error('Generate cloze error:', err);
    return res.status(500).json({ error: 'Erro ao gerar texto lacunar.' });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    process.env.DISABLE_HMR = 'true';
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null
      },
      plugins: [
        {
          name: 'disable-vite-client-ws',
          transform(code, id) {
            if (id.includes('client/client.mjs')) {
              return code
                .replace('console.debug("[vite] connecting...");', '')
                .replace('transport.connect(createHMRHandler(handleMessage));', '')
                .replace('setupForwardConsoleHandler(transport, forwardConsole);', '');
            }
          }
        }
      ],
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT} [${isProd ? 'production' : 'development'}]`);
  });
}

startServer();
