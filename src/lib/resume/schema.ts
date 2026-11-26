import { z } from "zod";

/**
 * One shape for a resume, shared by the offline parser, the Claude parser,
 * the editor and every exporter. Missing values are empty strings or empty
 * arrays (never undefined) so the same schema works for structured outputs.
 */
export const entrySchema = z.object({
  title: z.string().describe("Job title, degree, or project name"),
  organization: z.string().describe("Company, school, or client"),
  location: z.string(),
  start: z.string().describe("Start date as written, e.g. 'Mar 2022'"),
  end: z.string().describe("End date as written, or 'Present'"),
  bullets: z.array(z.string()),
});

export const resumeSchema = z.object({
  name: z.string(),
  headline: z.string().describe("Professional title shown under the name"),
  contact: z.object({
    email: z.string(),
    phone: z.string(),
    location: z.string(),
    linkedin: z.string(),
    github: z.string(),
    website: z.string(),
  }),
  summary: z.string(),
  skills: z.array(
    z.object({
      label: z.string().describe("Group name, or empty for a flat list"),
      items: z.string().describe("Comma separated skills"),
    }),
  ),
  experience: z.array(entrySchema),
  projects: z.array(entrySchema),
  education: z.array(entrySchema),
  certifications: z.array(z.string()),
  extras: z.array(
    z.object({
      title: z.string(),
      lines: z.array(z.string()),
    }),
  ),
});

export type ResumeEntry = z.infer<typeof entrySchema>;
export type Resume = z.infer<typeof resumeSchema>;

export function emptyEntry(): ResumeEntry {
  return { title: "", organization: "", location: "", start: "", end: "", bullets: [] };
}

export function emptyResume(): Resume {
  return {
    name: "",
    headline: "",
    contact: { email: "", phone: "", location: "", linkedin: "", github: "", website: "" },
    summary: "",
    skills: [],
    experience: [],
    projects: [],
    education: [],
    certifications: [],
    extras: [],
  };
}
