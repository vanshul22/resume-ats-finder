import { plainSignals } from "../ats/types";
import { recognise, type Progress } from "./ocr";
import { findColumnGutter, readAcross, readColumns, toTextItems } from "./pdf-layout";
import type { Extraction } from "./types";

const MAX_PAGES = 10;
const MAX_OCR_PAGES = 3;

export async function extractPdf(data: ArrayBuffer, onProgress: Progress): Promise<Extraction> {
  // The legacy build carries polyfills for browsers a few versions behind.
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();

  const task = pdfjs.getDocument({ data: new Uint8Array(data) });
  try {
    const document = await task.promise;
    const pageTotal = Math.min(document.numPages, MAX_PAGES);
    const ordered: string[] = [];
    const across: string[] = [];
    let multiColumn = false;
    let imageCount = 0;
    const links = new Set<string>();

    for (let number = 1; number <= pageTotal; number++) {
      onProgress(`Reading page ${number} of ${pageTotal}`);
      const page = await document.getPage(number);
      const content = await page.getTextContent();
      const items = toTextItems(content.items);
      for (const annotation of (await page.getAnnotations()) as { url?: string }[]) {
        if (annotation.url) links.add(annotation.url);
      }
      const straight = readAcross(items);
      const gutter = findColumnGutter(items, page.getViewport({ scale: 1 }).width);
      multiColumn ||= gutter !== null;
      across.push(straight);
      ordered.push(gutter === null ? straight : readColumns(items, gutter));

      const operators = await page.getOperatorList();
      imageCount += operators.fnArray.filter(
        (fn) => fn === pdfjs.OPS.paintImageXObject || fn === pdfjs.OPS.paintInlineImageXObject,
      ).length;
    }

    let text = ordered.join("\n\n").trim();
    const usedOcr = text.replace(/\s/g, "").length < 80 * pageTotal;

    if (usedOcr) {
      const canvases: HTMLCanvasElement[] = [];
      for (let number = 1; number <= Math.min(pageTotal, MAX_OCR_PAGES); number++) {
        const page = await document.getPage(number);
        const viewport = page.getViewport({ scale: 2 });
        const canvas = window.document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvas, viewport }).promise;
        canvases.push(canvas);
      }
      text = (await recognise(canvases, onProgress)).trim();
    }

    return {
      text,
      parserText: multiColumn ? across.join("\n\n").trim() : undefined,
      links: [...links],
      signals: {
        ...plainSignals("pdf"),
        pageCount: document.numPages,
        usedOcr,
        multiColumn,
        // A scanned page is one big picture, already reported by the OCR check.
        imageCount: usedOcr ? 0 : imageCount,
      },
    };
  } finally {
    await task.destroy();
  }
}
