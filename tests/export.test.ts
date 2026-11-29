import mammoth from "mammoth";
import { Packer } from "docx";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { describe, expect, it } from "vitest";
import { buildBlocks, letterBlocks } from "@/lib/export/blocks";
import { buildDocx } from "@/lib/export/docx";
import { safeFileName } from "@/lib/export";
import { renderPdf, toWinAnsi } from "@/lib/export/pdf";
import { TEMPLATES, type TemplateId } from "@/lib/export/styles";
import { blocksToMarkdown, blocksToText } from "@/lib/export/text";
import { findColumnGutter, readAcross, type TextItem } from "@/lib/extract/pdf-layout";
import { parseResumeText } from "@/lib/resume/parse-text";
import { STRONG_RESUME } from "./fixtures";

const resume = parseResumeText(STRONG_RESUME);
const blocks = buildBlocks(resume);

async function readPdf(data: ArrayBuffer) {
  const task = getDocument({ data: new Uint8Array(data), useSystemFonts: true });
  const document = await task.promise;
  const pages: { items: TextItem[]; width: number }[] = [];
  for (let number = 1; number <= document.numPages; number++) {
    const page = await document.getPage(number);
    const content = await page.getTextContent();
    pages.push({
      width: page.getViewport({ scale: 1 }).width,
      items: content.items.flatMap((item) =>
        "str" in item
          ? [{ text: item.str, x: item.transform[4], y: item.transform[5], width: item.width, height: item.height }]
          : [],
      ),
    });
  }
  await task.destroy();
  return pages;
}

/** The test that matters: can software read back what we export? */
function expectSameResume(text: string) {
  const again = parseResumeText(text);
  expect(again.name.toLowerCase()).toBe("asha verma");
  expect(again.contact.email).toBe(resume.contact.email);
  expect(again.contact.phone).toBe(resume.contact.phone);
  expect(again.experience.map((e) => [e.title, e.organization, e.start, e.end])).toEqual(
    resume.experience.map((e) => [e.title, e.organization, e.start, e.end]),
  );
  expect(again.experience.flatMap((e) => e.bullets)).toEqual(resume.experience.flatMap((e) => e.bullets));
  expect(again.education).toHaveLength(1);
  expect(again.skills.map((g) => g.label)).toEqual(["Languages", "Frameworks", "Tools"]);
}

describe("PDF export", () => {
  it.each(Object.keys(TEMPLATES) as TemplateId[])("%s layout reads back as one clean column", async (template) => {
    const { doc, dropped } = renderPdf(blocks, template, "a4");
    expect(dropped).toBe(0);
    const pages = await readPdf(doc.output("arraybuffer"));
    for (const page of pages) expect(findColumnGutter(page.items, page.width)).toBeNull();
    expectSameResume(pages.map((p) => readAcross(p.items)).join("\n"));
  });

  it("breaks long resumes onto more pages", () => {
    const long = { ...resume, experience: Array.from({ length: 14 }, () => resume.experience[0]) };
    expect(renderPdf(buildBlocks(long), "plain", "letter").doc.getNumberOfPages()).toBeGreaterThan(1);
  });

  it("keeps accented letters and reports what the font cannot show", () => {
    expect(toWinAnsi("Zoë “quoted” – ₹5").text).toBe('Zoë "quoted" - INR 5');
    expect(toWinAnsi("Łukasz").dropped).toBe(1);
    expect(toWinAnsi("आशा").dropped).toBeGreaterThan(0);
  });
});

describe("Word export", () => {
  it("reads back with the same content", async () => {
    const buffer = await Packer.toBuffer(buildDocx(blocks, "plain", "a4"));
    const { value } = await mammoth.convertToHtml({ buffer });
    const text = value
      .replace(/<li>/g, "\n• ")
      .replace(/<\/(p|h\d|li|ul)>/g, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/\t/g, "  ")
      .replace(/&amp;/g, "&")
      .replace(/\n{2,}/g, "\n");
    expectSameResume(text);
  });
});

describe("text exports", () => {
  it("writes plain text that parses again", () => expectSameResume(blocksToText(blocks)));

  it("writes Markdown headings", () => {
    expect(blocksToMarkdown(blocks)).toMatch(/^# Asha Verma\n[\s\S]*\n## Experience\n/);
  });

  it("orders sections as asked", () => {
    const headings = buildBlocks(resume, "fresher").filter((b) => b.type === "heading").map((b) => b.text);
    expect(headings.indexOf("Education")).toBeLessThan(headings.indexOf("Experience"));
  });

  it("gives a cover letter the same letterhead and spaced paragraphs", () => {
    const text = blocksToText(letterBlocks(resume, "Dear Hiring Manager,\n\nI am applying.\n\nRegards,\nAsha"));
    expect(text).toContain("ASHA VERMA");
    expect(text).toContain("Dear Hiring Manager,\n\nI am applying.\n\nRegards,\nAsha");
  });

  it("builds safe file names", () => {
    expect(safeFileName("../Asha  Verma?")).toBe("Asha-Verma-Resume");
    expect(safeFileName("")).toBe("Resume");
  });
});

describe("column detection", () => {
  const line = (text: string, x: number, y: number, width: number): TextItem => ({ text, x, y, width, height: 10 });

  it("finds a sidebar layout", () => {
    const items = Array.from({ length: 20 }, (_, i) => [
      line("Sidebar skill", 40, 700 - i * 16, 100),
      line("Main column sentence about the work", 230, 700 - i * 16, 300),
    ]).flat();
    expect(findColumnGutter(items, 595)).not.toBeNull();
  });

  it("does not mistake right-aligned dates for a column", () => {
    const items = Array.from({ length: 24 }, (_, i) =>
      i % 3 === 0
        ? [line("Engineer, Acme", 40, 700 - i * 16, 90), line("2020 - 2022", 480, 700 - i * 16, 70)]
        : [line("A full width bullet describing the work in detail", 40, 700 - i * 16, 440)],
    ).flat();
    expect(findColumnGutter(items, 595)).toBeNull();
  });
});
