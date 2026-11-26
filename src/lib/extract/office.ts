import { strFromU8, unzipSync } from "fflate";
import { plainSignals } from "../ats/types";
import { ExtractError, type Extraction } from "./types";

/** Walks markup and returns one line per block, with bullets for list items. */
export function markupToText(root: Element): string {
  const lines: string[] = [];
  let current = "";
  const flush = () => {
    if (current.trim()) lines.push(current.replace(/[ \t]+/g, " ").trim());
    current = "";
  };
  const block = /^(p|div|h[1-6]|li|tr|ul|ol|table|section|article|header|footer|br|text:p|text:h|text:list-item|table:table-row)$/i;

  const visit = (node: Node, inList: boolean) => {
    if (node.nodeType === 3) {
      current += node.nodeValue ?? "";
      return;
    }
    if (node.nodeType !== 1) return;
    const element = node as Element;
    const tag = element.nodeName.toLowerCase();
    if (tag === "script" || tag === "style") return;
    if (tag === "text:tab" || tag === "text:s") current += " ";
    const isBlock = block.test(tag);
    const isItem = tag === "li" || tag === "text:list-item";
    if (isBlock) flush();
    if (isItem) current = "• ";
    for (const child of Array.from(element.childNodes)) {
      // A paragraph inside a list item must stay on the bullet's own line.
      if (inList && child.nodeType === 1 && /^(p|text:p)$/i.test(child.nodeName)) {
        for (const inner of Array.from(child.childNodes)) visit(inner, false);
      } else {
        visit(child, isItem);
      }
    }
    if (tag === "td" || tag === "th") current += "   ";
    if (isBlock) flush();
  };

  visit(root, false);
  flush();
  return lines.join("\n");
}

function unzip(data: ArrayBuffer, wanted: RegExp): Record<string, string> {
  try {
    const files = unzipSync(new Uint8Array(data), { filter: (file) => wanted.test(file.name) && file.originalSize < 8_000_000 });
    return Object.fromEntries(Object.entries(files).map(([name, bytes]) => [name, strFromU8(bytes)]));
  } catch {
    throw new ExtractError("This file looks damaged. Save a fresh copy from your editor and try again.");
  }
}

export async function extractDocx(data: ArrayBuffer): Promise<Extraction> {
  const parts = unzip(data, /^word\/(document|header\d*|footer\d*)\.xml$/);
  const body = parts["word/document.xml"];
  if (!body) throw new ExtractError("This is not a Word document. Upload a .docx, .pdf or .txt file.");

  const mammoth = await import("mammoth");
  const { value: html } = await mammoth.convertToHtml(
    { arrayBuffer: data },
    // Only the presence of pictures matters, so skip encoding their bytes.
    { convertImage: mammoth.images.imgElement(async () => ({ src: "" })) },
  );
  const dom = new DOMParser().parseFromString(html, "text/html");

  const outsideBody = Object.entries(parts)
    .filter(([name]) => /header|footer/.test(name))
    .map(([, xml]) => (xml.match(/<w:t[ >][^<]*/g) ?? []).map((t) => t.slice(t.indexOf(">") + 1)).join(" ").trim())
    .filter((text) => text.replace(/\bpage\b|\bof\b|\d|\W/gi, "").length > 3);

  const hiddenRegions = [
    ...(outsideBody.length ? ["page header or footer"] : []),
    ...(body.includes("<w:txbxContent") ? ["text box"] : []),
  ];

  return {
    // Header text is read first so contact details still reach the checks.
    text: [...new Set(outsideBody), markupToText(dom.body)].join("\n").trim(),
    signals: {
      ...plainSignals("docx"),
      tableCount: dom.querySelectorAll("table").length,
      imageCount: dom.querySelectorAll("img").length,
      multiColumn: /<w:cols\b[^>]*w:num="(?:[2-9])"/.test(body),
      hiddenRegions,
    },
  };
}

export function extractOdt(data: ArrayBuffer): Extraction {
  const content = unzip(data, /^content\.xml$/)["content.xml"];
  if (!content) throw new ExtractError("This OpenDocument file has no text. Export it as PDF or DOCX and try again.");
  const dom = new DOMParser().parseFromString(content, "application/xml");
  return {
    text: markupToText(dom.documentElement),
    signals: {
      ...plainSignals("odt"),
      tableCount: dom.getElementsByTagName("table:table").length,
      imageCount: dom.getElementsByTagName("draw:image").length,
    },
  };
}
