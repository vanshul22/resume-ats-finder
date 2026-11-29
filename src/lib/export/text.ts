import type { Block } from "./blocks";

export function blocksToText(blocks: Block[]): string {
  return blocks
    .map((block) => {
      switch (block.type) {
        case "name":
          return block.text.toUpperCase();
        case "heading":
          return `\n${block.text.toUpperCase()}`;
        case "bullet":
          return `- ${block.text}`;
        case "entry":
          return `\n${[block.text, block.date].filter(Boolean).join(" | ")}`;
        case "paragraph":
          return block.spaced ? `\n${block.text}` : block.text;
        default:
          return block.text;
      }
    })
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .concat("\n");
}

export function blocksToMarkdown(blocks: Block[]): string {
  return blocks
    .map((block) => {
      switch (block.type) {
        case "name":
          return `# ${block.text}`;
        case "headline":
          return `\n**${block.text}**`;
        case "contact":
          return `\n${block.text}`;
        case "heading":
          return `\n## ${block.text}\n`;
        case "bullet":
          return `- ${block.text}`;
        case "entry":
          return `\n### ${[block.text, block.date].filter(Boolean).join(" | ")}`;
        case "meta":
          return `*${block.text}*\n`;
        default:
          return `${block.text}\n`;
      }
    })
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .concat("\n");
}
