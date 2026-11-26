import { buildBlocks } from "../export/blocks";
import type { Resume } from "./schema";

/** Plain text exactly as an exported resume would read, used for re-scoring. */
export function resumeToText(resume: Resume): string {
  return buildBlocks(resume)
    .map((block) => {
      switch (block.type) {
        case "heading":
          return `\n${block.text}`;
        case "bullet":
          return `• ${block.text}`;
        case "entry":
          return [block.text, block.date].filter(Boolean).join("  ");
        default:
          return block.text;
      }
    })
    .join("\n")
    .trim();
}
