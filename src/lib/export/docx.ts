import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  LevelFormat,
  Packer,
  Paragraph,
  TabStopType,
  TextRun,
} from "docx";
import type { Block } from "./blocks";
import { PAPER, TEMPLATES, type PaperSize, type TemplateId } from "./styles";

const twips = (mm: number) => Math.round((mm / 25.4) * 1440);
const halfPoints = (points: number) => Math.round(points * 2);

export function buildDocx(blocks: Block[], template: TemplateId, paper: PaperSize): Document {
  const style = TEMPLATES[template];
  const page = PAPER[paper];
  const textWidth = twips(page.widthMm - style.margin * 2);
  const { name, heading, body } = style.size;
  const alignment = style.centered ? AlignmentType.CENTER : AlignmentType.LEFT;

  const paragraphs = blocks.map((block) => {
    switch (block.type) {
      case "name":
        return new Paragraph({ heading: HeadingLevel.TITLE, alignment, children: [new TextRun(block.text)] });
      case "headline":
        return new Paragraph({ alignment, children: [new TextRun({ text: block.text, size: halfPoints(body + 1) })] });
      case "contact":
        return new Paragraph({ alignment, children: [new TextRun({ text: block.text, size: halfPoints(body - 0.5) })] });
      case "heading":
        return new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(block.text.toUpperCase())] });
      case "entry":
        return new Paragraph({
          keepNext: true,
          spacing: { before: style.sectionGap * 8 },
          tabStops: [{ type: TabStopType.RIGHT, position: textWidth }],
          children: [
            new TextRun({ text: block.text, bold: true, size: halfPoints(body + 0.4) }),
            ...(block.date ? [new TextRun({ text: `\t${block.date}` })] : []),
          ],
        });
      case "meta":
        return new Paragraph({ keepNext: true, children: [new TextRun({ text: block.text, italics: true })] });
      case "bullet":
        return new Paragraph({ numbering: { reference: "bullets", level: 0 }, children: [new TextRun(block.text)] });
      default:
        return new Paragraph({
          spacing: block.spaced ? { before: style.sectionGap * 20 } : undefined,
          children: [new TextRun(block.text)],
        });
    }
  });

  return new Document({
    creator: blocks.find((b) => b.type === "name")?.text ?? "Resume",
    styles: {
      default: {
        document: {
          run: { font: style.docxFont, size: halfPoints(body) },
          paragraph: { spacing: { line: Math.round(style.lineHeight * 200), after: 20 } },
        },
        title: { run: { font: style.docxFont, size: halfPoints(name), bold: true, color: style.accent } },
        heading1: {
          run: { font: style.docxFont, size: halfPoints(heading), bold: true, color: style.accent },
          paragraph: {
            keepNext: true,
            spacing: { before: style.sectionGap * 20, after: 80 },
            border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: style.accent, space: 2 } },
          },
        },
      },
    },
    numbering: {
      config: [
        {
          reference: "bullets",
          levels: [
            {
              level: 0,
              format: LevelFormat.BULLET,
              text: "•",
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: twips(5), hanging: twips(3.5) } } },
            },
          ],
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: twips(page.widthMm), height: twips(page.heightMm) },
            margin: { top: twips(style.margin), bottom: twips(style.margin), left: twips(style.margin), right: twips(style.margin) },
          },
        },
        children: paragraphs,
      },
    ],
  });
}

export function docxBlob(blocks: Block[], template: TemplateId, paper: PaperSize): Promise<Blob> {
  return Packer.toBlob(buildDocx(blocks, template, paper));
}
