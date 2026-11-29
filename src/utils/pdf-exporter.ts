import html2pdf from 'html2pdf.js';

/**
 * Descarrega o documento A4 diretamente como ficheiro .pdf
 * com margens oficiais de 19mm à esquerda (espaço para furação de 2/4 argolas).
 */
export async function downloadWorksheetAsPdf(
  elementId: string = 'worksheet-printable-area',
  filename: string = 'Ficha_1Ciclo.pdf'
): Promise<void> {
  const element = document.getElementById(elementId);
  if (!element) {
    window.print();
    return;
  }

  // Opções de alta definição para renderização vetorial e impressão nítida
  const opt = {
    margin: [13, 15, 13, 19] as [number, number, number, number], // mm: [topo, direita, fundo, esquerda (19mm furação)]
    filename: filename.endsWith('.pdf') ? filename : `${filename}.pdf`,
    image: { type: 'jpeg' as const, quality: 0.98 },
    html2canvas: {
      scale: 2,
      useCORS: true,
      letterRendering: true,
      logging: false
    },
    jsPDF: {
      unit: 'mm',
      format: 'a4',
      orientation: 'portrait' as const
    },
    pagebreak: {
      mode: ['avoid-all', 'css', 'legacy']
    }
  };

  try {
    await html2pdf().set(opt).from(element).save();
  } catch (err) {
    console.warn('html2pdf fallback to window.print():', err);
    window.print();
  }
}
