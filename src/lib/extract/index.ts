import { plainSignals, type FileKind } from "../ats/types";
import { recognise, type Progress } from "./ocr";
import { markdownToText, rtfToText } from "./plain";
import { ExtractError, type Extraction, type ResumeFile } from "./types";

export { ExtractError } from "./types";
export type { ResumeFile } from "./types";

export const MAX_FILE_BYTES = 10 * 1024 * 1024;
/** Vercel rejects request bodies over 4.5 MB, and .doc files go to the server. */
export const MAX_DOC_BYTES = 4 * 1024 * 1024;
export const ACCEPTED = ".pdf,.docx,.doc,.odt,.rtf,.txt,.md,.html,.htm,.png,.jpg,.jpeg,.webp";

const EXTENSIONS: Record<string, FileKind> = {
  pdf: "pdf", docx: "docx", doc: "doc", odt: "odt", rtf: "rtf", txt: "txt", md: "md",
  html: "html", htm: "html", png: "image", jpg: "image", jpeg: "image", webp: "image",
};

/** File contents decide the type. The extension is only a fallback. */
export function sniffKind(name: string, bytes: Uint8Array): FileKind | null {
  const head = String.fromCharCode(...bytes.slice(0, 8));
  const extension = EXTENSIONS[name.split(".").pop()?.toLowerCase() ?? ""];
  if (head.startsWith("%PDF")) return "pdf";
  if (head.startsWith("{\\rtf")) return "rtf";
  if (bytes[0] === 0xd0 && bytes[1] === 0xcf) return "doc";
  if (head.startsWith("PK")) return extension === "odt" ? "odt" : "docx";
  if (head.startsWith("\x89PNG") || (bytes[0] === 0xff && bytes[1] === 0xd8) || head.startsWith("RIFF")) return "image";
  // A binary format whose signature did not match is damaged or mislabelled.
  return extension && ["txt", "md", "html", "rtf"].includes(extension) ? extension : null;
}

async function extractDoc(file: File): Promise<Extraction> {
  if (file.size > MAX_DOC_BYTES) {
    throw new ExtractError("Old .doc files must be under 4 MB. Save it as .docx and upload that instead.");
  }
  const body = new FormData();
  body.set("file", file);
  const response = await fetch("/api/parse-doc", { method: "POST", body });
  const payload = (await response.json().catch(() => null)) as { text?: string; error?: string } | null;
  if (!response.ok || !payload?.text) {
    throw new ExtractError(payload?.error ?? "The .doc file could not be read. Save it as .docx and try again.");
  }
  return { text: payload.text, signals: plainSignals("doc") };
}

async function extractByKind(kind: FileKind, file: File, data: ArrayBuffer, onProgress: Progress): Promise<Extraction> {
  const decode = () => new TextDecoder().decode(data);
  switch (kind) {
    case "pdf":
      return (await import("./pdf")).extractPdf(data, onProgress);
    case "docx":
      return (await import("./office")).extractDocx(data);
    case "odt":
      return (await import("./office")).extractOdt(data);
    case "doc":
      return extractDoc(file);
    case "image":
      return { text: await recognise([file], onProgress), signals: { ...plainSignals("image"), usedOcr: true } };
    case "rtf":
      return { text: rtfToText(decode()), signals: plainSignals("rtf") };
    case "md":
      return { text: markdownToText(decode()), signals: plainSignals("md") };
    case "html": {
      const { markupToText } = await import("./office");
      const dom = new DOMParser().parseFromString(decode(), "text/html");
      return { text: markupToText(dom.body), signals: { ...plainSignals("html"), tableCount: dom.querySelectorAll("table").length } };
    }
    default:
      return { text: decode(), signals: plainSignals("txt") };
  }
}

export async function extractResume(file: File, onProgress: Progress = () => {}): Promise<ResumeFile> {
  if (!file.size) throw new ExtractError("That file is empty.");
  if (file.size > MAX_FILE_BYTES) throw new ExtractError("That file is over 10 MB. A resume is normally under 1 MB.");

  onProgress("Opening the file");
  const data = await file.arrayBuffer();
  const kind = sniffKind(file.name, new Uint8Array(data.slice(0, 8)));
  if (!kind) throw new ExtractError("This file type is not supported. Upload a PDF, DOCX, DOC, ODT, RTF, TXT or image.");

  let extraction: Extraction;
  try {
    // pdf.js takes ownership of the buffer it receives, so hand it a copy.
    extraction = await extractByKind(kind, file, data.slice(0), onProgress);
  } catch (error) {
    if (error instanceof ExtractError) throw error;
    if (error instanceof Error && error.name === "PasswordException") {
      throw new ExtractError("This PDF is password protected. Remove the password and upload it again.");
    }
    console.error(error);
    throw new ExtractError("The file could not be read. Try saving it again as PDF or DOCX.");
  }
  if (extraction.text.trim().length < 20) {
    throw new ExtractError("No readable text was found in this file.");
  }
  return { ...extraction, fileName: file.name };
}
