import type { Block } from "@/lib/export/blocks";
import { PAPER, TEMPLATES, type PaperSize, type TemplateId } from "@/lib/export/styles";

/** Points to a share of the page width, so the preview scales like real paper. */
const scale = (points: number, pageMm: number) => `${(((points * 25.4) / 72 / pageMm) * 100).toFixed(3)}cqw`;

export function ResumePreview({ blocks, template, paper }: { blocks: Block[]; template: TemplateId; paper: PaperSize }) {
  const style = TEMPLATES[template];
  const page = PAPER[paper];
  const pt = (points: number) => scale(points, page.widthMm);
  const margin = `${((style.margin / page.widthMm) * 100).toFixed(3)}cqw`;
  const accent = `#${style.accent}`;
  const align = style.centered ? "center" : "left";

  return (
    <div className="@container">
      <div
        aria-label="Preview of the downloaded resume"
        // Paper stays white in dark mode: this is the document, not the interface.
        className="sheet break-words text-[#111] [container-type:inline-size]"
        style={{ background: "#fff", aspectRatio: `${page.widthMm} / ${page.heightMm}`, height: "auto" }}
      >
        <div style={{ padding: margin, fontFamily: style.cssFont, fontSize: pt(style.size.body), lineHeight: style.lineHeight }}>
          {blocks.map((block, index) => {
            switch (block.type) {
              case "name":
                return (
                  <p key={index} style={{ fontSize: pt(style.size.name), fontWeight: 700, color: accent, textAlign: align }}>
                    {block.text}
                  </p>
                );
              case "headline":
                return (
                  <p key={index} style={{ fontSize: pt(style.size.body + 1), textAlign: align }}>
                    {block.text}
                  </p>
                );
              case "contact":
                return (
                  <p key={index} style={{ fontSize: pt(style.size.body - 0.5), color: "#333", textAlign: align }}>
                    {block.text}
                  </p>
                );
              case "heading":
                return (
                  <p
                    key={index}
                    style={{
                      fontSize: pt(style.size.heading),
                      fontWeight: 700,
                      color: accent,
                      textTransform: "uppercase",
                      borderBottom: `1px solid ${accent}`,
                      marginTop: pt(style.sectionGap),
                      marginBottom: pt(4),
                    }}
                  >
                    {block.text}
                  </p>
                );
              case "entry":
                return (
                  <p
                    key={index}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: pt(8),
                      marginTop: blocks[index - 1]?.type === "heading" ? 0 : pt(style.sectionGap * 0.45),
                    }}
                  >
                    <strong style={{ fontSize: pt(style.size.body + 0.4) }}>{block.text}</strong>
                    <span style={{ color: "#333", whiteSpace: "nowrap" }}>{block.date}</span>
                  </p>
                );
              case "meta":
                return (
                  <p key={index} style={{ fontStyle: "italic", color: "#333" }}>
                    {block.text}
                  </p>
                );
              case "bullet":
                return (
                  <p key={index} style={{ display: "flex", gap: pt(6), paddingLeft: pt(2) }}>
                    <span aria-hidden>•</span>
                    <span>{block.text}</span>
                  </p>
                );
              default:
                return (
                  <p key={index} style={{ marginTop: block.spaced ? pt(style.sectionGap) : 0 }}>
                    {block.text}
                  </p>
                );
            }
          })}
        </div>
      </div>
    </div>
  );
}
