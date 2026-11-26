export type TemplateId = "plain" | "classic" | "compact";
export type PaperSize = "a4" | "letter";

export interface TemplateStyle {
  label: string;
  hint: string;
  /** Standard fonts only: every parser knows how to read them. */
  pdfFont: "helvetica" | "times";
  docxFont: string;
  cssFont: string;
  centered: boolean;
  /** Point sizes. */
  size: { name: number; heading: number; body: number };
  /** Page margin in millimetres. */
  margin: number;
  /** Space above a section heading, in points. */
  sectionGap: number;
  lineHeight: number;
  /** Heading rule and name colour as hex without '#'. */
  accent: string;
}

export const TEMPLATES: Record<TemplateId, TemplateStyle> = {
  plain: {
    label: "Plain",
    hint: "Left aligned sans serif. The safe default.",
    pdfFont: "helvetica",
    docxFont: "Arial",
    cssFont: "Arial, Helvetica, sans-serif",
    centered: false,
    size: { name: 19, heading: 11.5, body: 10 },
    margin: 18,
    sectionGap: 10,
    lineHeight: 1.35,
    accent: "1F3A93",
  },
  classic: {
    label: "Classic",
    hint: "Centred serif. Suits finance, law and academia.",
    pdfFont: "times",
    docxFont: "Times New Roman",
    cssFont: "'Times New Roman', Times, serif",
    centered: true,
    size: { name: 21, heading: 12, body: 10.8 },
    margin: 19,
    sectionGap: 10,
    lineHeight: 1.3,
    accent: "111111",
  },
  compact: {
    label: "Compact",
    hint: "Tighter spacing to keep long histories short.",
    pdfFont: "helvetica",
    docxFont: "Calibri",
    cssFont: "Calibri, Carlito, Arial, sans-serif",
    centered: false,
    size: { name: 16, heading: 10.5, body: 9.2 },
    margin: 13,
    sectionGap: 6,
    lineHeight: 1.22,
    accent: "111111",
  },
};

export const PAPER: Record<PaperSize, { label: string; widthMm: number; heightMm: number }> = {
  a4: { label: "A4", widthMm: 210, heightMm: 297 },
  letter: { label: "US Letter", widthMm: 215.9, heightMm: 279.4 },
};
