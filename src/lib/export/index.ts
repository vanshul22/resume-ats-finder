import type { Block } from "./blocks";
import type { PaperSize, TemplateId } from "./styles";
import { blocksToMarkdown, blocksToText } from "./text";

export const FORMATS = {
  pdf: { label: "PDF", hint: "Looks the same everywhere. Right for most applications." },
  docx: { label: "Word (DOCX)", hint: "Editable. Some older systems and recruiters prefer it." },
  txt: { label: "Plain text", hint: "For pasting into application forms." },
  md: { label: "Markdown", hint: "For GitHub profiles and personal sites." },
} as const;

export type ExportFormat = keyof typeof FORMATS;

export interface ExportRequest {
  blocks: Block[];
  format: ExportFormat;
  template: TemplateId;
  paper: PaperSize;
  fileName: string;
}

export function safeFileName(name: string): string {
  const base = name.trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");
  return base ? `${base}-Resume` : "Resume";
}

export function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Heavy writers are loaded only when someone actually downloads. */
export async function exportResume({ blocks, format, template, paper, fileName }: ExportRequest): Promise<{ dropped: number }> {
  const name = `${fileName}.${format}`;
  if (format === "pdf") {
    const { renderPdf } = await import("./pdf");
    const { doc, dropped } = renderPdf(blocks, template, paper);
    saveBlob(doc.output("blob"), name);
    return { dropped };
  }
  if (format === "docx") {
    const { docxBlob } = await import("./docx");
    saveBlob(await docxBlob(blocks, template, paper), name);
  } else {
    const text = format === "md" ? blocksToMarkdown(blocks) : blocksToText(blocks);
    saveBlob(new Blob([text], { type: "text/plain;charset=utf-8" }), name);
  }
  return { dropped: 0 };
}
