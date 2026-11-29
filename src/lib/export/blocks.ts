import type { Resume, ResumeEntry } from "../resume/schema";

/**
 * A resume flattened into a single reading order. PDF, DOCX, text, Markdown and
 * the on-screen preview all render this list, so they can never disagree.
 */
export type Block =
  | { type: "name"; text: string }
  | { type: "headline"; text: string }
  | { type: "contact"; text: string }
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string; spaced?: boolean }
  | { type: "entry"; text: string; date: string }
  | { type: "meta"; text: string }
  | { type: "bullet"; text: string };

export const SECTION_ORDERS = {
  experienced: {
    label: "Experience first",
    hint: "Best when you have worked for a year or more",
    order: ["summary", "skills", "experience", "projects", "education", "certifications", "extras"],
  },
  fresher: {
    label: "Education first",
    hint: "Best for students and fresh graduates",
    order: ["summary", "education", "skills", "projects", "experience", "certifications", "extras"],
  },
  switcher: {
    label: "Projects first",
    hint: "Best when changing field and your projects prove it",
    order: ["summary", "skills", "projects", "experience", "education", "certifications", "extras"],
  },
} as const;

export type SectionOrder = keyof typeof SECTION_ORDERS;

function dateText(entry: ResumeEntry): string {
  return [entry.start, entry.end].map((d) => d.trim()).filter(Boolean).join(" - ");
}

function entryBlocks(entries: ResumeEntry[]): Block[] {
  return entries.flatMap((entry) => {
    const title = entry.title.trim() || entry.organization.trim();
    const meta = [entry.title.trim() ? entry.organization : "", entry.location]
      .map((s) => s.trim())
      .filter(Boolean)
      .join(", ");
    const blocks: Block[] = [];
    if (title || dateText(entry)) blocks.push({ type: "entry", text: title, date: dateText(entry) });
    if (meta) blocks.push({ type: "meta", text: meta });
    for (const bullet of entry.bullets) {
      if (bullet.trim()) blocks.push({ type: "bullet", text: bullet.trim() });
    }
    return blocks;
  });
}

function section(heading: string, body: Block[]): Block[] {
  return body.length ? [{ type: "heading", text: heading }, ...body] : [];
}

function headerBlocks(resume: Resume): Block[] {
  const { contact } = resume;
  const blocks: Block[] = [];
  if (resume.name.trim()) blocks.push({ type: "name", text: resume.name.trim() });
  if (resume.headline.trim()) blocks.push({ type: "headline", text: resume.headline.trim() });

  const contactLine = [contact.email, contact.phone, contact.location, contact.linkedin, contact.github, contact.website]
    .map((s) => s.trim())
    .filter(Boolean)
    .join(" | ");
  if (contactLine) blocks.push({ type: "contact", text: contactLine });
  return blocks;
}

/** A cover letter shares the resume's letterhead, so the two look like a set. */
export function letterBlocks(resume: Resume, letter: string): Block[] {
  const paragraphs = letter
    .split(/\n\s*\n/)
    .flatMap((part) =>
      part
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((text, index): Block => ({ type: "paragraph", text, spaced: index === 0 })),
    );
  return [...headerBlocks(resume), ...paragraphs];
}

export function buildBlocks(resume: Resume, sectionOrder: SectionOrder = "experienced"): Block[] {
  const blocks = headerBlocks(resume);

  const sections: Record<string, Block[]> = {
    summary: section(
      "Summary",
      resume.summary.trim() ? [{ type: "paragraph", text: resume.summary.trim() }] : [],
    ),
    skills: section(
      "Skills",
      resume.skills
        .filter((group) => group.items.trim())
        .map((group) => ({
          type: "paragraph" as const,
          text: group.label.trim() ? `${group.label.trim()}: ${group.items.trim()}` : group.items.trim(),
        })),
    ),
    experience: section("Experience", entryBlocks(resume.experience)),
    projects: section("Projects", entryBlocks(resume.projects)),
    education: section("Education", entryBlocks(resume.education)),
    certifications: section(
      "Certifications",
      resume.certifications.filter((c) => c.trim()).map((c) => ({ type: "bullet" as const, text: c.trim() })),
    ),
    extras: resume.extras.flatMap((extra) =>
      section(
        extra.title.trim() || "Additional",
        extra.lines.filter((l) => l.trim()).map((l) => ({ type: "bullet" as const, text: l.trim() })),
      ),
    ),
  };

  for (const key of SECTION_ORDERS[sectionOrder].order) blocks.push(...sections[key]);
  return blocks;
}
