export type Progress = (message: string) => void;

/**
 * Optical character recognition in the browser. Tesseract is loaded only when a
 * file has no selectable text, so most visitors never download it.
 */
export async function recognise(sources: (HTMLCanvasElement | Blob)[], onProgress: Progress): Promise<string> {
  onProgress("Loading the text recogniser (first time only)");
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("eng");
  try {
    const pages: string[] = [];
    for (const [index, source] of sources.entries()) {
      onProgress(`Reading the picture, page ${index + 1} of ${sources.length}`);
      const { data } = await worker.recognize(source);
      pages.push(data.text);
    }
    return pages.join("\n\n");
  } finally {
    await worker.terminate();
  }
}
