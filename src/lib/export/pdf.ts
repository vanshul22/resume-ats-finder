import { jsPDF } from "jspdf";
import type { Block } from "./blocks";
import { PAPER, TEMPLATES, type PaperSize, type TemplateId } from "./styles";

/** Built-in PDF fonts cover Windows-1252 only. Map common symbols into it. */
const REPLACEMENTS: [RegExp, string][] = [
  [/[‘’‚′]/g, "'"],
  [/[“”„″]/g, '"'],
  [/[–—−]/g, "-"],
  [/…/g, "..."],
  [/[→➡]/g, "->"],
  [/₹/g, "INR "],
  [/[  -  ]/g, " "],
  [/[​-‏﻿]/g, ""],
];

export function toWinAnsi(text: string): { text: string; dropped: number } {
  let out = text;
  for (const [pattern, value] of REPLACEMENTS) out = out.replace(pattern, value);
  let dropped = 0;
  out = out.replace(/[^\x20-\x7E\xA1-\xFF€•\n]/g, (char) => {
    // Keep the base letter of accented characters outside Latin-1.
    const base = char.normalize("NFKD").replace(/[̀-ͯ]/g, "");
    if (/^[\x20-\x7E]+$/.test(base)) return base;
    dropped++;
    return "";
  });
  return { text: out, dropped };
}

const MM_PER_POINT = 25.4 / 72;

export function renderPdf(blocks: Block[], template: TemplateId, paper: PaperSize): { doc: jsPDF; dropped: number } {
  const style = TEMPLATES[template];
  const doc = new jsPDF({ unit: "mm", format: paper, compress: true });
  const { widthMm, heightMm } = PAPER[paper];
  const { margin } = style;
  const width = widthMm - margin * 2;
  let y = margin;
  let dropped = 0;

  const lineHeight = (size: number) => size * style.lineHeight * MM_PER_POINT;
  const space = (points: number) => {
    y += points * MM_PER_POINT;
  };
  const ensure = (height: number) => {
    if (y + height > heightMm - margin) {
      doc.addPage();
      y = margin;
    }
  };
  const font = (size: number, weight: "normal" | "bold" | "italic" = "normal", color = "111111") => {
    doc.setFont(style.pdfFont, weight);
    doc.setFontSize(size);
    doc.setTextColor(`#${color}`);
  };
  const clean = (value: string) => {
    const result = toWinAnsi(value);
    dropped += result.dropped;
    return result.text;
  };
  const write = (value: string, size: number, options: { indent?: number; center?: boolean; prefix?: string } = {}) => {
    const indent = options.indent ?? 0;
    const lines = doc.splitTextToSize(clean(value), width - indent) as string[];
    lines.forEach((line, index) => {
      ensure(lineHeight(size));
      const baseline = y + size * MM_PER_POINT;
      if (index === 0 && options.prefix) doc.text(options.prefix, margin + 0.8, baseline);
      if (options.center) doc.text(line, widthMm / 2, baseline, { align: "center" });
      else doc.text(line, margin + indent, baseline);
      y += lineHeight(size);
    });
  };

  for (const [index, block] of blocks.entries()) {
    const { name, heading, body } = style.size;
    switch (block.type) {
      case "name":
        font(name, "bold", style.accent);
        write(block.text, name, { center: style.centered });
        break;
      case "headline":
        font(body + 1);
        write(block.text, body + 1, { center: style.centered });
        break;
      case "contact":
        font(body - 0.5, "normal", "333333");
        write(block.text, body - 0.5, { center: style.centered });
        break;
      case "heading":
        space(style.sectionGap);
        // Keep a heading with at least the first two lines that follow it.
        ensure(lineHeight(heading) + lineHeight(body) * 2.5);
        font(heading, "bold", style.accent);
        write(block.text.toUpperCase(), heading);
        doc.setDrawColor(`#${style.accent}`);
        doc.setLineWidth(0.25);
        doc.line(margin, y + 0.4, widthMm - margin, y + 0.4);
        space(4);
        break;
      case "entry": {
        if (blocks[index - 1]?.type !== "heading") space(style.sectionGap * 0.45);
        ensure(lineHeight(body) * 3);
        font(body - 0.3);
        const date = clean(block.date);
        const dateWidth = date ? doc.getTextWidth(date) : 0;
        font(body + 0.4, "bold");
        const titleLines = doc.splitTextToSize(clean(block.text), width - dateWidth - 4) as string[];
        const top = y;
        titleLines.forEach((line) => {
          doc.text(line, margin, y + (body + 0.4) * MM_PER_POINT);
          y += lineHeight(body + 0.4);
        });
        if (date) {
          font(body - 0.3, "normal", "333333");
          doc.text(date, widthMm - margin, top + (body + 0.4) * MM_PER_POINT, { align: "right" });
        }
        break;
      }
      case "meta":
        font(body, "italic", "333333");
        write(block.text, body);
        break;
      case "bullet":
        font(body);
        write(block.text, body, { indent: 4.5, prefix: "•" });
        break;
      default:
        if (block.spaced) space(style.sectionGap);
        font(body);
        write(block.text, body);
    }
  }

  const title = blocks.find((b) => b.type === "name")?.text ?? "Resume";
  doc.setProperties({ title: `${clean(title)} - Resume`, author: clean(title) });
  return { doc, dropped };
}
