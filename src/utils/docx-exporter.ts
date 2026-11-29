import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  AlignmentType,
  HeadingLevel,
  ShadingType
} from 'docx';
import type { WorksheetConfig, Exercise } from '../types/worksheet.ts';
import { getExerciseSolutionInfo } from './teacher-solutions.ts';

const BORDER_COLOR = '94A3B8';
const ACCENT_HEX = '1E3A8A';
const TEACHER_KEY_HEX = '065F46';

function createCell(
  text: string,
  options?: {
    bold?: boolean;
    fill?: string;
    color?: string;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    widthPercent?: number;
  }
): TableCell {
  return new TableCell({
    width: options?.widthPercent
      ? { size: options.widthPercent, type: WidthType.PERCENTAGE }
      : undefined,
    shading: options?.fill
      ? { fill: options.fill, type: ShadingType.CLEAR, color: 'auto' }
      : undefined,
    margins: { top: 100, bottom: 100, left: 140, right: 140 },
    children: [
      new Paragraph({
        alignment: options?.align || AlignmentType.LEFT,
        children: [
          new TextRun({
            text,
            bold: options?.bold,
            color: options?.color || '1E293B',
            font: 'Calibri',
            size: 22 // 11pt
          })
        ]
      })
    ]
  });
}

function buildExerciseParagraphs(
  exercise: Exercise,
  includeTeacherKey: boolean
): (Paragraph | Table)[] {
  const nodes: (Paragraph | Table)[] = [];
  const c = exercise.content || {};
  const solution = getExerciseSolutionInfo(exercise);

  // Cabeçalho do Exercício (Grupo + Número + Título + Cotação)
  const labelPrefix = exercise.groupLabel
    ? `${exercise.groupLabel} (${exercise.number}) — `
    : `${exercise.number} `;

  nodes.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 280, after: 120 },
      children: [
        new TextRun({
          text: labelPrefix,
          bold: true,
          color: ACCENT_HEX,
          font: 'Calibri',
          size: 24
        }),
        new TextRun({
          text: exercise.title,
          bold: true,
          color: '0F172A',
          font: 'Calibri',
          size: 24
        }),
        ...(includeTeacherKey
          ? [
              new TextRun({
                text: `   [${solution.pointsLabel}]`,
                bold: true,
                color: TEACHER_KEY_HEX,
                font: 'Calibri',
                size: 22
              })
            ]
          : [])
      ]
    })
  );

  // Texto de Contexto / Narrativa
  if (c.contextText) {
    nodes.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: c.contextText,
            font: 'Calibri',
            size: 22,
            color: '1E293B'
          })
        ]
      })
    );
  }

  // Pista DUA
  if (exercise.duaHint) {
    nodes.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: `💡 Pista DUA: ${exercise.duaHint}`,
            italics: true,
            color: '334155',
            font: 'Calibri',
            size: 20
          })
        ]
      })
    );
  }

  // Caixa de Legenda / Códigos
  if (c.legendBox) {
    if (c.legendBox.title) {
      nodes.push(
        new Paragraph({
          spacing: { before: 80, after: 60 },
          children: [
            new TextRun({
              text: c.legendBox.title,
              bold: true,
              color: ACCENT_HEX,
              font: 'Calibri',
              size: 21
            })
          ]
        })
      );
    }
    for (const item of c.legendBox.items || []) {
      nodes.push(
        new Paragraph({
          spacing: { after: 40 },
          children: [new TextRun({ text: `• ${item}`, font: 'Calibri', size: 20 })]
        })
      );
    }
    if (c.legendBox.badges && c.legendBox.badges.length > 0) {
      nodes.push(
        new Paragraph({
          spacing: { before: 60, after: 100 },
          children: [
            new TextRun({
              text: `${c.legendBox.badgeTitle ? `${c.legendBox.badgeTitle}: ` : ''}${c.legendBox.badges.join('  |  ')}`,
              bold: true,
              font: 'Calibri',
              size: 20
            })
          ]
        })
      );
    }
  }

  // Tabela Estruturada (structuredTable)
  if (c.structuredTable && c.structuredTable.headers.length > 0) {
    const colCount = c.structuredTable.headers.length;
    const colWidth = Math.floor(100 / colCount);

    const headerRow = new TableRow({
      tableHeader: true,
      children: c.structuredTable.headers.map((h) =>
        createCell(h, { bold: true, fill: 'E2E8F0', widthPercent: colWidth })
      )
    });

    const bodyRows = (c.structuredTable.rows || []).map(
      (row) =>
        new TableRow({
          children: c.structuredTable!.headers.map((_, colIdx) =>
            createCell(row[colIdx] || '          ', { widthPercent: colWidth })
          )
        })
    );

    nodes.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [headerRow, ...bodyRows]
      })
    );
  }

  // Cartões de Resposta Isolados DUA (answerCards)
  if (c.answerCards && c.answerCards.length > 0) {
    for (const card of c.answerCards) {
      nodes.push(
        new Paragraph({
          spacing: { before: 80, after: 80 },
          children: [
            new TextRun({ text: `${card.title}:   `, bold: true, font: 'Calibri', size: 22 }),
            new TextRun({
              text: card.fields.map((f) => `${f} [     ]`).join('    |    '),
              font: 'Calibri',
              size: 22
            })
          ]
        })
      );
    }
  }

  // Escolha Múltipla
  if (c.question) {
    nodes.push(
      new Paragraph({
        spacing: { before: 80, after: 80 },
        children: [new TextRun({ text: c.question, bold: true, font: 'Calibri', size: 22 })]
      })
    );
  }
  if (c.options && c.options.length > 0) {
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    c.options.forEach((opt, idx) => {
      nodes.push(
        new Paragraph({
          spacing: { after: 60 },
          children: [
            new TextRun({
              text: `[  ${letters[idx] || idx + 1}  ]  `,
              bold: true,
              font: 'Calibri',
              size: 22
            }),
            new TextRun({ text: opt, font: 'Calibri', size: 22 })
          ]
        })
      );
    });
  }

  // Verdadeiro / Falso
  if (c.statements && c.statements.length > 0) {
    c.statements.forEach((st) => {
      nodes.push(
        new Paragraph({
          spacing: { after: 60 },
          children: [
            new TextRun({ text: '[ V ]  [ F ]   ', bold: true, font: 'Calibri', size: 22 }),
            new TextRun({ text: st, font: 'Calibri', size: 22 })
          ]
        })
      );
    });
  }

  // Banco de Palavras + Frases com Lacunas
  if (c.wordBank && c.wordBank.length > 0) {
    nodes.push(
      new Paragraph({
        spacing: { before: 80, after: 100 },
        children: [
          new TextRun({
            text: 'Caixa de Palavras: ',
            bold: true,
            color: ACCENT_HEX,
            font: 'Calibri',
            size: 22
          }),
          new TextRun({
            text: c.wordBank.join('   •   '),
            bold: true,
            font: 'Calibri',
            size: 22
          })
        ]
      })
    );
  }
  if (c.sentencesWithBlanks && c.sentencesWithBlanks.length > 0) {
    c.sentencesWithBlanks.forEach((sentence) => {
      nodes.push(
        new Paragraph({
          spacing: { after: 100 },
          children: [new TextRun({ text: sentence, font: 'Calibri', size: 22 })]
        })
      );
    });
  }

  // Discriminação de Conceitos [opção1 / opção2]
  if (c.discriminationSentences && c.discriminationSentences.length > 0) {
    c.discriminationSentences.forEach((sentence) => {
      nodes.push(
        new Paragraph({
          spacing: { after: 100 },
          children: [new TextRun({ text: sentence, font: 'Calibri', size: 22 })]
        })
      );
    });
  }

  // Associação de Códigos [A..D]
  if (c.codeMatching) {
    nodes.push(
      new Paragraph({
        spacing: { before: 80, after: 100 },
        children: [
          new TextRun({
            text: c.codeMatching.legendCodes.join('   |   '),
            bold: true,
            color: ACCENT_HEX,
            font: 'Calibri',
            size: 21
          })
        ]
      })
    );
    c.codeMatching.items.forEach((item) => {
      nodes.push(
        new Paragraph({
          spacing: { after: 80 },
          children: [
            new TextRun({ text: '[     ]  ', bold: true, font: 'Calibri', size: 22 }),
            new TextRun({ text: item, font: 'Calibri', size: 22 })
          ]
        })
      );
    });
  }

  // Ligar Colunas (Matching)
  if (c.matchingPairs && c.matchingPairs.length > 0) {
    const rows = c.matchingPairs.map(
      (pair) =>
        new TableRow({
          children: [
            createCell(`${pair.left}   •`, { widthPercent: 42 }),
            createCell(' ', { widthPercent: 16, align: AlignmentType.CENTER }),
            createCell(`•   ${pair.right}`, { widthPercent: 42 })
          ]
        })
    );
    nodes.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows
      })
    );
  }

  // Observação Visual / Pergunta Aberta + Linhas de Resposta
  if (c.figureCrop?.caption) {
    nodes.push(
      new Paragraph({
        spacing: { before: 80, after: 80 },
        children: [
          new TextRun({
            text: `[Ilustração do Documento: ${c.figureCrop.caption}]`,
            italics: true,
            bold: true,
            color: ACCENT_HEX,
            font: 'Calibri',
            size: 21
          })
        ]
      })
    );
  }

  if (c.questionPrompt || c.observationHeading) {
    nodes.push(
      new Paragraph({
        spacing: { before: 80, after: 80 },
        children: [
          new TextRun({
            text: c.questionPrompt || c.observationHeading || '',
            bold: true,
            font: 'Calibri',
            size: 22
          })
        ]
      })
    );
  }

  if (c.scaffoldPrompt) {
    nodes.push(
      new Paragraph({
        spacing: { after: 80 },
        children: [
          new TextRun({
            text: `Estrutura de apoio: ${c.scaffoldPrompt}`,
            italics: true,
            font: 'Calibri',
            size: 21
          })
        ]
      })
    );
  }

  if (
    exercise.type === 'free_response' ||
    exercise.type === 'visual_observation' ||
    exercise.type === 'calligraphy'
  ) {
    const lines = Number(c.responseLinesCount || c.lineCount || 3);
    for (let i = 0; i < lines; i++) {
      nodes.push(
        new Paragraph({
          spacing: { before: 140, after: 100 },
          children: [
            new TextRun({
              text: '_____________________________________________________________________________________',
              color: BORDER_COLOR,
              font: 'Calibri',
              size: 22
            })
          ]
        })
      );
    }
  }

  // Guia de Correção do Professor (quando ativo)
  if (includeTeacherKey) {
    nodes.push(
      new Paragraph({
        spacing: { before: 120, after: 60 },
        children: [
          new TextRun({
            text: `✔ GUIA DE CORREÇÃO (${solution.pointsLabel}): `,
            bold: true,
            color: TEACHER_KEY_HEX,
            font: 'Calibri',
            size: 21
          }),
          new TextRun({
            text: solution.answerSummary,
            bold: true,
            color: TEACHER_KEY_HEX,
            font: 'Calibri',
            size: 21
          })
        ]
      }),
      new Paragraph({
        spacing: { after: 140 },
        children: [
          new TextRun({
            text: `Critério de Classificação: ${solution.gradingCriteria}`,
            italics: true,
            color: TEACHER_KEY_HEX,
            font: 'Calibri',
            size: 19
          })
        ]
      })
    );
  }

  return nodes;
}

/**
 * Gera o buffer binário (.docx OpenXML) de toda a ficha formatada (versão Aluno ou Guia do Professor).
 */
export async function buildWorksheetDocxBuffer(
  config: WorksheetConfig,
  includeTeacherKey = false
): Promise<Uint8Array> {
  const headerTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 6, color: ACCENT_HEX },
      bottom: { style: BorderStyle.SINGLE, size: 6, color: ACCENT_HEX },
      left: { style: BorderStyle.SINGLE, size: 6, color: ACCENT_HEX },
      right: { style: BorderStyle.SINGLE, size: 6, color: ACCENT_HEX }
    },
    rows: [
      new TableRow({
        children: [
          createCell(config.schoolName || 'Agrupamento de Escolas', {
            bold: true,
            fill: 'F1F5F9',
            widthPercent: 65
          }),
          createCell(`${config.subject} • ${config.grade}`, {
            bold: true,
            fill: 'F1F5F9',
            align: AlignmentType.RIGHT,
            widthPercent: 35
          })
        ]
      }),
      new TableRow({
        children: [
          createCell('Nome: ___________________________________________________', {
            widthPercent: 65
          }),
          createCell('Data: ___/___/_____   N.º: ____', {
            align: AlignmentType.RIGHT,
            widthPercent: 35
          })
        ]
      })
    ]
  });

  const children: (Paragraph | Table)[] = [
    headerTable,
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      alignment: AlignmentType.CENTER,
      spacing: { before: 240, after: 80 },
      children: [
        new TextRun({
          text: includeTeacherKey
            ? `${config.title} — [GUIA DE CORREÇÃO DO PROFESSOR]`
            : config.title,
          bold: true,
          color: includeTeacherKey ? TEACHER_KEY_HEX : ACCENT_HEX,
          font: 'Calibri',
          size: 30
        })
      ]
    })
  ];

  if (config.subtitle) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 180 },
        children: [
          new TextRun({
            text: config.subtitle,
            italics: true,
            color: '475569',
            font: 'Calibri',
            size: 21
          })
        ]
      })
    );
  }

  if (config.introBanner) {
    children.push(
      new Paragraph({
        spacing: { before: 100, after: 200 },
        children: [
          new TextRun({
            text: config.introBanner,
            italics: true,
            color: '1E293B',
            font: 'Calibri',
            size: 21
          })
        ]
      })
    );
  }

  for (const exercise of config.exercises || []) {
    children.push(...buildExerciseParagraphs(exercise, includeTeacherKey));
  }

  const doc = new Document({
    creator: 'FichaCriativa Layout Engine 1.º Ciclo',
    title: config.title,
    description: config.subtitle || 'Ficha formatada segundo as normas DUA 1.º Ciclo',
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 720, // ~12.7mm
              right: 720,
              bottom: 720,
              left: 1080 // ~19mm Margem de Furação ISO 838
            }
          }
        },
        children
      }
    ]
  });

  return await Packer.toBuffer(doc);
}

/**
 * Descarrega diretamente no browser o ficheiro Microsoft Word (.docx) editável.
 */
export async function exportWorksheetToDocx(
  config: WorksheetConfig,
  includeTeacherKey = false
): Promise<void> {
  const bytes = await buildWorksheetDocxBuffer(config, includeTeacherKey);
  const blob = new Blob([new Uint8Array(bytes)], {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeSlug = (config.title || 'ficha-1ciclo')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  a.href = url;
  a.download = includeTeacherKey
    ? `${safeSlug}-guia-professor.docx`
    : `${safeSlug}-formatada-dua.docx`;
  a.click();
  URL.revokeObjectURL(url);
}
