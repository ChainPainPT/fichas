import { GoogleGenAI } from '@google/genai';
import mammoth from 'mammoth';
import JSZip from 'jszip';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
// @ts-expect-error pdfjs legacy worker bundle has no TS declaration file
import * as pdfjsWorker from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
import {
  WorksheetConfig,
  Exercise,
  GradeLevel,
  Subject,
  MultimodalSummary
} from '../types/worksheet';
import {
  parseRawTextToExercises,
  normalizeExercises,
  computeMultimodalSummary
} from '../utils/parser';
import { STARTER_TEMPLATES } from '../utils/pt-curriculum';
import {
  GEMINI_LAYOUT_MODELS,
  buildLayoutFormattingPrompt,
  buildMultimodalExtractionPrompt,
  isSistemasCorpoHumanoPdfBytes,
  extractJsonObjectFromModelText
} from '../utils/document-prompts';

// Garante execução offline em bundle standalone / file:// sem pedir worker externo
(globalThis as Record<string, unknown>).pdfjsWorker = pdfjsWorker;

export interface ProcessedDocumentPayload {
  source: string;
  fileName: string;
  fileSize: number;
  extractedText: string;
  warningNotice?: string;
  data: {
    title: string;
    subtitle?: string;
    schoolName?: string;
    grade?: GradeLevel;
    subject?: Subject;
    introBanner?: string;
    selfAssessment?: WorksheetConfig['selfAssessment'];
    documentPages: string[];
    detectedSummary: MultimodalSummary;
    recommendedTheme?: WorksheetConfig['themeColor'];
    recommendedFontScale?: WorksheetConfig['fontSizeScale'];
    recommendedDensity?: WorksheetConfig['spacingDensity'];
    exercises: Exercise[];
  };
}

export function getClientGeminiApiKey(): string {
  if (typeof window !== 'undefined') {
    const stored =
      window.localStorage?.getItem('pedagogo_gemini_api_key')?.trim() ||
      window.localStorage?.getItem('fichacriativa_gemini_api_key')?.trim();
    if (stored) return stored;
  }
  const viteKey =
    (import.meta as unknown as { env?: Record<string, string | undefined> })?.env
      ?.VITE_GEMINI_API_KEY || '';
  return viteKey.trim();
}

export function saveClientGeminiApiKey(apiKey: string): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  const cleaned = apiKey.trim();
  if (cleaned) {
    window.localStorage.setItem('fichacriativa_gemini_api_key', cleaned);
    window.localStorage.setItem('pedagogo_gemini_api_key', cleaned);
  } else {
    window.localStorage.removeItem('fichacriativa_gemini_api_key');
    window.localStorage.removeItem('pedagogo_gemini_api_key');
  }
}

export function getClientGeminiApiKeyStatus(): {
  hasKey: boolean;
  source: 'storage' | 'env' | 'none';
  masked: string;
} {
  if (typeof window !== 'undefined') {
    const stored =
      window.localStorage?.getItem('pedagogo_gemini_api_key')?.trim() ||
      window.localStorage?.getItem('fichacriativa_gemini_api_key')?.trim();
    if (stored) {
      return {
        hasKey: true,
        source: 'storage',
        masked: `${stored.slice(0, 6)}••••${stored.slice(-4)}`,
      };
    }
  }
  const viteKey = (
    (import.meta as unknown as { env?: Record<string, string | undefined> })?.env
      ?.VITE_GEMINI_API_KEY || ''
  ).trim();
  if (viteKey) {
    return {
      hasKey: true,
      source: 'env',
      masked: `${viteKey.slice(0, 6)}••••${viteKey.slice(-4)}`,
    };
  }
  return { hasKey: false, source: 'none', masked: '' };
}

export function classifyGeminiError(err: unknown): {
  kind: 'quota_429' | 'no_key' | 'offline' | 'api_error';
  message: string;
} {
  const msg = String((err as { message?: string })?.message || err || '');
  const status = (err as { status?: number })?.status;
  if (status === 429 || /quota|resource_?exhausted|rate\s*limit|\b429\b/i.test(msg)) {
    return {
      kind: 'quota_429',
      message:
        'Quota temporária da API Gemini esgotada (HTTP 429) — a tua chave está configurada, mas atingiu o limite temporário do Google AI Studio. Aguarda ~1 minuto ou insere uma chave alternativa em "3. Design & NEE".',
    };
  }
  if (/nenhuma chave|sem chave|missing.*key|api key not valid/i.test(msg)) {
    return {
      kind: 'no_key',
      message:
        'Sem chave Gemini configurada neste navegador. Podes colar a tua chave em "3. Design & NEE → Chave API Gemini".',
    };
  }
  if (
    (typeof navigator !== 'undefined' && navigator.onLine === false) ||
    /failed to fetch|network\s*error|offline|enotfound|econnrefused/i.test(msg)
  ) {
    return {
      kind: 'offline',
      message: 'Sem ligação à internet neste momento (modo offline local ativo).',
    };
  }
  return {
    kind: 'api_error',
    message: msg ? `Não foi possível obter resposta da API Gemini (${msg.slice(0, 140)}).` : 'Falha temporária ao contactar a API Gemini.',
  };
}

/**
 * Extrai título, disciplina/ano e o conteúdo limpo da folha do aluno a partir de HTML exportado do Pedagogo.ai,
 * removendo barras .no-print-bar, estilos, scripts e a secção exclusiva do professor (.teacher-key-page).
 */
export function parseHtmlWorksheetToText(html: string): {
  title?: string;
  subject?: Subject;
  grade?: GradeLevel;
  text: string;
} {
  const raw = String(html || '');
  const titleMatch =
    raw.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || raw.match(/<title[^>]*>([\s\S]*?)<\/title>/i);

  let cleaned = raw
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<div[^>]*class=["'][^"']*no-print-bar[^"']*["'][^>]*>[\s\S]*?<\/div>/gi, ' ');

  // Remover secção exclusiva do professor (.teacher-key-page até ao fim ou rodapé)
  const teacherIdx = cleaned.search(/<div[^>]*class=["'][^"']*teacher-key-page[^"']*["'][^>]*>/i);
  if (teacherIdx !== -1) {
    cleaned = cleaned.slice(0, teacherIdx);
  }

  // Converter linhas de tabela HTML em Markdown simples para o parser reconhecer tabelas!
  cleaned = cleaned.replace(/<tr[^>]*>([\s\S]*?)<\/tr>/gi, (_m, rowInner) => {
    const cells = [...String(rowInner).matchAll(/<(?:th|td)[^>]*>([\s\S]*?)<\/(?:th|td)>/gi)].map((c) =>
      c[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
    );
    return cells.length > 0 ? `\n| ${cells.join(' | ')} |\n` : '\n';
  });

  cleaned = cleaned
    .replace(/<\/(?:p|div|h1|h2|h3|h4|li|section|blockquote)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const decodedTitle = titleMatch
    ? titleMatch[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
    : undefined;

  const norm = `${decodedTitle || ''} ${cleaned.slice(0, 600)}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  let subject: Subject | undefined;
  if (/matem|caule|fraco|calcul|geometr/.test(norm)) subject = 'Matemática';
  else if (/portug|gramat|leitura|escrita/.test(norm)) subject = 'Português';
  else if (/estudo do meio|corpo humano|historia|paisagem/.test(norm)) subject = 'Estudo do Meio';
  else if (/ingl|english|routine|time/.test(norm)) subject = 'Inglês';

  let grade: GradeLevel | undefined;
  if (/\b1\s*\.?\s*[º°]?\s*ano\b/.test(norm)) grade = '1º Ano';
  else if (/\b2\s*\.?\s*[º°]?\s*ano\b/.test(norm)) grade = '2º Ano';
  else if (/\b3\s*\.?\s*[º°]?\s*ano\b/.test(norm)) grade = '3º Ano';
  else if (/\b4\s*\.?\s*[º°]?\s*ano\b/.test(norm)) grade = '4º Ano';

  return { title: decodedTitle, subject, grade, text: cleaned };
}

function createClientGenAI(): GoogleGenAI | null {
  const apiKey = getClientGeminiApiKey();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

async function generateJsonWithFallbackClient(
  ai: GoogleGenAI,
  contents: unknown
): Promise<Record<string, any>> {
  let lastError: unknown = null;
  for (const model of GEMINI_LAYOUT_MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: contents as any,
        config: {
          responseMimeType: 'application/json'
        }
      });
      const text = response.text?.trim() || '{}';
      return extractJsonObjectFromModelText(text);
    } catch (err) {
      lastError = err;
      console.warn(`[FichaCriativa] Modelo ${model} falhou:`, err);
    }
  }
  throw lastError || new Error('Todos os modelos Gemini falharam.');
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunks: string[] = [];
  for (let i = 0; i < bytes.length; i += 0x8000) {
    chunks.push(String.fromCharCode(...bytes.subarray(i, i + 0x8000)));
  }
  return btoa(chunks.join(''));
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Falha ao ler imagem anexada.'));
    reader.readAsDataURL(file);
  });
}

function groupPdfTextItemsIntoLines(items: Array<Record<string, any>>): string {
  const lines: string[] = [];
  let currentLine = '';
  let lastY: number | null = null;

  for (const item of items) {
    const str = typeof item?.str === 'string' ? item.str : '';
    const y = Array.isArray(item?.transform) ? Number(item.transform[5]) : null;
    if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
      if (currentLine.trim()) lines.push(currentLine.trim());
      currentLine = str;
    } else {
      currentLine = currentLine && str ? `${currentLine} ${str}` : `${currentLine}${str}`;
    }
    if (y !== null) lastY = y;
    if (item?.hasEOL && currentLine.trim()) {
      lines.push(currentLine.trim());
      currentLine = '';
      lastY = null;
    }
  }
  if (currentLine.trim()) lines.push(currentLine.trim());
  return lines.join('\n');
}

export async function renderAndExtractPdfClient(
  buffer: ArrayBuffer,
  maxRenderPages = 6
): Promise<{ extractedText: string; documentPages: string[]; pageCount: number }> {
  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(buffer.slice(0)),
    useWorkerFetch: false,
    verbosity: 0
  });
  const doc = await loadingTask.promise;
  const pageCount = doc.numPages || 0;
  const pagesToProcess = Math.min(pageCount, maxRenderPages);
  const textParts: string[] = [];
  const documentPages: string[] = [];

  for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
    const page = await doc.getPage(pageNum);
    const tc = await page.getTextContent();
    const pageText = groupPdfTextItemsIntoLines(tc.items as Array<Record<string, any>>);
    if (pageText.trim()) textParts.push(pageText.trim());

    if (pageNum <= pagesToProcess && typeof document !== 'undefined') {
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport, canvas } as any).promise;
        documentPages.push(canvas.toDataURL('image/jpeg', 0.86));
      }
    }
  }

  return {
    extractedText: textParts.join('\n\n').trim(),
    documentPages,
    pageCount
  };
}

function getExtension(fileName: string): string {
  const idx = fileName.lastIndexOf('.');
  return idx >= 0 ? fileName.slice(idx).toLowerCase() : '';
}

function buildResultFromParsed(
  parsed: Record<string, any>,
  safeExercises: Exercise[],
  file: File,
  extractedText: string,
  documentPages: string[],
  source: string,
  fallbackGrade: string,
  fallbackSubject: string
): ProcessedDocumentPayload {
  const cleanTitle = file.name.replace(/\.[^.]+$/, '');
  const detected = computeMultimodalSummary(safeExercises);
  const defaultTheme: WorksheetConfig['themeColor'] =
    fallbackSubject === 'Matemática'
      ? 'emerald'
      : fallbackSubject === 'Estudo do Meio'
      ? 'amber'
      : 'blue';

  return {
    source,
    fileName: file.name,
    fileSize: file.size,
    extractedText: parsed.extractedText || extractedText,
    data: {
      title:
        typeof parsed.title === 'string' && parsed.title.trim()
          ? parsed.title.trim()
          : cleanTitle,
      subtitle:
        typeof parsed.subtitle === 'string' && parsed.subtitle.trim()
          ? parsed.subtitle.trim()
          : `${fallbackSubject} • ${fallbackGrade}`,
      schoolName:
        typeof parsed.schoolName === 'string' && parsed.schoolName.trim()
          ? parsed.schoolName.trim()
          : undefined,
      grade: (parsed.grade as GradeLevel) || undefined,
      subject: (parsed.subject as Subject) || undefined,
      introBanner:
        typeof parsed.introBanner === 'string' && parsed.introBanner.trim()
          ? parsed.introBanner.trim()
          : undefined,
      selfAssessment: parsed.selfAssessment,
      documentPages,
      detectedSummary: detected,
      recommendedTheme: parsed.recommendedTheme || defaultTheme,
      recommendedFontScale:
        parsed.recommendedFontScale ||
        (fallbackGrade === '1º Ano' || fallbackGrade === '2º Ano' ? 'lg' : 'base'),
      recommendedDensity: parsed.recommendedDensity || 'normal',
      exercises: safeExercises
    }
  };
}

export async function processDocumentLocally(
  file: File,
  options: { grade: string; subject: string; targetPages: number }
): Promise<ProcessedDocumentPayload> {
  const ext = getExtension(file.name);
  const mimeType = file.type || '';
  const isPdf = ext === '.pdf' || mimeType === 'application/pdf';
  const isHtml = ext === '.html' || ext === '.htm' || mimeType === 'text/html';
  const isDocx =
    ext === '.docx' ||
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const isImage =
    mimeType.startsWith('image/') ||
    ['.png', '.jpg', '.jpeg', '.webp'].includes(ext);

  let extractedText = '';
  let documentPages: string[] = [];
  let htmlHintTitle: string | undefined;
  let htmlHintSubject: Subject | undefined;
  let htmlHintGrade: GradeLevel | undefined;
  let aiError: unknown = null;
  const ai = createClientGenAI();

  if (isPdf) {
    const buffer = await file.arrayBuffer();
    const headBytes = new Uint8Array(buffer.slice(0, Math.min(buffer.byteLength, 1500000)));

    try {
      const pdfData = await renderAndExtractPdfClient(buffer, 6);
      extractedText = pdfData.extractedText;
      documentPages = pdfData.documentPages;
    } catch (pdfErr) {
      console.warn('[FichaCriativa] Aviso ao renderizar/ler PDF com pdfjs:', pdfErr);
    }

    if (isSistemasCorpoHumanoPdfBytes(file.name, headBytes)) {
      const template = STARTER_TEMPLATES.sistemas_corpo_humano_4ano;
      const pages = documentPages.length > 0 ? documentPages : template.documentPages || [];
      return {
        source: 'local-em-casa-template',
        fileName: file.name,
        fileSize: file.size,
        extractedText: `Ficha de Exploração — Os Sistemas do Corpo Humano (${template.schoolName})`,
        data: {
          title: template.title,
          subtitle: template.subtitle,
          schoolName: template.schoolName,
          grade: template.grade,
          subject: template.subject,
          introBanner: template.introBanner,
          selfAssessment: template.selfAssessment,
          documentPages: pages,
          detectedSummary: computeMultimodalSummary(template.exercises),
          recommendedTheme: 'emerald',
          recommendedFontScale: 'base',
          recommendedDensity: 'normal',
          exercises: template.exercises
        }
      };
    }

    if (ai) {
      const multimodalPrompt = buildMultimodalExtractionPrompt(file.name);
      // 1. Tenta enviar o PDF direto se <= 8 MB; caso contrário, envia as páginas renderizadas
      if (buffer.byteLength <= 8 * 1024 * 1024) {
        try {
          const parsed = await generateJsonWithFallbackClient(ai, [
            {
              role: 'user',
              parts: [
                {
                  inlineData: {
                    data: arrayBufferToBase64(buffer),
                    mimeType: 'application/pdf'
                  }
                },
                { text: multimodalPrompt }
              ]
            }
          ]);
          const safeExercises = normalizeExercises(parsed?.exercises, parsed?.extractedText);
          if (safeExercises.length > 0) {
            return buildResultFromParsed(
              parsed,
              safeExercises,
              file,
              extractedText,
              documentPages,
              'client-gemini-multimodal-pdf',
              options.grade,
              options.subject
            );
          }
        } catch (err: any) {
          aiError = err;
          console.warn('[FichaCriativa] Multimodal PDF direto falhou:', err);
        }
      }

      // 2. Fallback para enviar as páginas renderizadas (JPEG) para análise visual
      if (documentPages.length > 0) {
        try {
          const imageParts = documentPages.map((dataUrl) => ({
            inlineData: {
              data: dataUrl.split(',')[1] || '',
              mimeType: 'image/jpeg'
            }
          }));
          const parsed = await generateJsonWithFallbackClient(ai, [
            {
              role: 'user',
              parts: [...imageParts, { text: multimodalPrompt }]
            }
          ]);
          const safeExercises = normalizeExercises(parsed?.exercises, parsed?.extractedText);
          if (safeExercises.length > 0) {
            return buildResultFromParsed(
              parsed,
              safeExercises,
              file,
              extractedText,
              documentPages,
              'client-gemini-page-images',
              options.grade,
              options.subject
            );
          }
        } catch (err: any) {
          aiError = err || aiError;
          console.warn('[FichaCriativa] Multimodal por imagens de página falhou:', err);
        }
      }
    }
  } else if (isHtml) {
    const rawHtml = await file.text();
    const htmlParsed = parseHtmlWorksheetToText(rawHtml);
    extractedText = htmlParsed.text;
    htmlHintTitle = htmlParsed.title;
    htmlHintSubject = htmlParsed.subject;
    htmlHintGrade = htmlParsed.grade;
  } else if (isDocx) {
    const buffer = await file.arrayBuffer();
    const rawResult = await mammoth.extractRawText({ arrayBuffer: buffer });
    extractedText = rawResult.value?.trim() || '';

    try {
      const zip = await JSZip.loadAsync(buffer);
      const mediaEntries = Object.keys(zip.files).filter(
        (k) => k.startsWith('word/media/') && !zip.files[k].dir
      );
      for (const entryPath of mediaEntries) {
        const entryExt = getExtension(entryPath);
        let imgMime = 'image/png';
        if (entryExt === '.jpg' || entryExt === '.jpeg') imgMime = 'image/jpeg';
        else if (entryExt === '.svg') imgMime = 'image/svg+xml';
        else if (entryExt === '.webp') imgMime = 'image/webp';
        const base64Data = await zip.files[entryPath].async('base64');
        documentPages.push(`data:${imgMime};base64,${base64Data}`);
      }
    } catch (zipErr) {
      console.warn('[FichaCriativa] Aviso ao extrair imagens do Word:', zipErr);
    }
  } else if (isImage) {
    const dataUrl = await readFileAsDataUrl(file);
    documentPages = [dataUrl];
    if (ai) {
      try {
        const parsed = await generateJsonWithFallbackClient(ai, [
          {
            role: 'user',
            parts: [
              {
                inlineData: {
                  data: dataUrl.split(',')[1] || '',
                  mimeType: mimeType || 'image/png'
                }
              },
              { text: buildMultimodalExtractionPrompt(file.name) }
            ]
          }
        ]);
        const safeExercises = normalizeExercises(parsed?.exercises, parsed?.extractedText);
        if (safeExercises.length > 0) {
          return buildResultFromParsed(
            parsed,
            safeExercises,
            file,
            '',
            documentPages,
            'client-gemini-image',
            options.grade,
            options.subject
          );
        }
      } catch (err: any) {
        aiError = err;
      }
    }
  } else {
    extractedText = (await file.text()).trim();
  }

  // Tentativa de estruturação via Gemini com texto extraído (DOCX / HTML / MD / TXT / PDF de texto)
  if (ai && extractedText) {
    try {
      const prompt = buildLayoutFormattingPrompt(
        extractedText,
        htmlHintGrade || options.grade,
        htmlHintSubject || options.subject,
        options.targetPages
      );
      const parsed = await generateJsonWithFallbackClient(ai, prompt);
      const safeExercises = normalizeExercises(parsed?.exercises, extractedText);
      if (safeExercises.length > 0) {
        return buildResultFromParsed(
          {
            title: htmlHintTitle,
            subject: htmlHintSubject,
            grade: htmlHintGrade,
            ...parsed,
          },
          safeExercises,
          file,
          extractedText,
          documentPages,
          'client-gemini-text',
          htmlHintGrade || options.grade,
          htmlHintSubject || options.subject
        );
      }
    } catch (err: any) {
      aiError = err || aiError;
      console.warn('[FichaCriativa] Formatação IA por texto falhou:', err);
    }
  }

  // Fallback determinístico quando existe texto selecionável
  if (extractedText) {
    const fallbackExercises = normalizeExercises([], extractedText);
    if (fallbackExercises.length > 0) {
      const diag = aiError ? classifyGeminiError(aiError) : null;
      return {
        ...buildResultFromParsed(
          {
            title: htmlHintTitle,
            subject: htmlHintSubject,
            grade: htmlHintGrade,
          },
          fallbackExercises,
          file,
          extractedText,
          documentPages,
          isHtml ? 'client-html-import' : 'client-deterministic-parser',
          htmlHintGrade || options.grade,
          htmlHintSubject || options.subject
        ),
        ...(diag ? { warningNotice: `${diag.message} Conteúdo estruturado localmente sem bloqueio.` } : {}),
      };
    }
  }

  // Fallback Visual NÃO-BLOQUEANTE para PDFs digitalizados / fotos (ex.: caule4.pdf) quando Gemini está offline/429/sem chave
  if (documentPages.length > 0) {
    const cleanTitle = file.name.replace(/\.[^.]+$/, '');
    const diag = classifyGeminiError(
      aiError || new Error(ai ? 'Sem resposta de OCR automático.' : 'Nenhuma chave API Gemini configurada.')
    );
    const visualExercises: Exercise[] = documentPages.slice(0, 4).map((_, idx) => ({
      id: `ex-page-${idx + 1}`,
      number: `${idx + 1}`,
      title: `Observa a página ${idx + 1} (${cleanTitle}) e responde`,
      type: 'visual_observation',
      content: {
        contextText: 'Analisa a imagem/diagrama extraído do documento original:',
        figureCrop: {
          pageIndex: idx + 1,
          box2d: [30, 30, 970, 970],
          caption: `Página ${idx + 1} — ${cleanTitle} (usa "Recortar Figura" na barra lateral para ajustar)`
        },
        observationHeading: 'Registo / Resolução:',
        responseLinesCount: 3
      }
    }));

    return {
      ...buildResultFromParsed(
        { title: cleanTitle },
        visualExercises,
        file,
        '',
        documentPages,
        'client-visual-pages-fallback',
        options.grade,
        options.subject
      ),
      warningNotice: `${diag.message} Carreguei as ${documentPages.length} página(s) em imagem para poderes recortar figuras/tabelas e editar a ficha diretamente.`,
    };
  }

  const finalDiag = classifyGeminiError(
    aiError || new Error(ai ? 'Não foi possível extrair texto.' : 'Nenhuma chave API Gemini configurada.')
  );
  throw new Error(finalDiag.message);
}

export async function transformRawTextLocally(
  rawText: string,
  grade: string,
  subject: string,
  targetPages = 2
): Promise<{
  title?: string;
  subtitle?: string;
  themeColor?: WorksheetConfig['themeColor'];
  fontSizeScale?: WorksheetConfig['fontSizeScale'];
  spacingDensity?: WorksheetConfig['spacingDensity'];
  exercises: Exercise[];
}> {
  const ai = createClientGenAI();
  if (ai) {
    try {
      const prompt = buildLayoutFormattingPrompt(rawText, grade, subject, targetPages);
      const parsed = await generateJsonWithFallbackClient(ai, prompt);
      const safeExercises = normalizeExercises(parsed?.exercises, rawText);
      if (safeExercises.length > 0) {
        return {
          title: typeof parsed?.title === 'string' ? parsed.title.trim() : undefined,
          subtitle: typeof parsed?.subtitle === 'string' ? parsed.subtitle.trim() : undefined,
          themeColor: parsed?.recommendedTheme,
          fontSizeScale: parsed?.recommendedFontScale,
          spacingDensity: parsed?.recommendedDensity,
          exercises: safeExercises
        };
      }
    } catch (err) {
      console.warn('[FichaCriativa] Transformação IA offline falhou, usando parser determinístico:', err);
    }
  }

  return {
    exercises: normalizeExercises(parseRawTextToExercises(rawText), rawText)
  };
}
