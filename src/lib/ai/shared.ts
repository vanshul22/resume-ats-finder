/** Types and constants used by both the browser and the API routes. */
import { z } from "zod";
import { resumeSchema } from "../resume/schema";

export const AI_MODELS = [
  { id: "claude-opus-5-5", label: "Claude Opus 5.5", hint: "Most capable of the three (default)", price: "$4 in / $20 out per million tokens" },
  { id: "claude-sonnet-5-5", label: "Claude Sonnet 5.5", hint: "Faster, half the price", price: "$2 in / $10 out per million tokens" },
  { id: "claude-haiku-5-5", label: "Claude Haiku 5.5", hint: "Cheapest by a wide margin", price: "$0.10 in / $0.50 out per million tokens" },
] as const;

export type ModelId = (typeof AI_MODELS)[number]["id"];
export const DEFAULT_MODEL: ModelId = "claude-opus-5-5";

export const LIMITS = { resumeChars: 30_000, descriptionChars: 15_000 };

export const targetSchema = z.object({
  mode: z.enum(["jd", "title", "general"]),
  jobTitle: z.string().max(200),
  jobDescription: z.string().max(LIMITS.descriptionChars),
});

const base = { model: z.enum(AI_MODELS.map((m) => m.id) as [ModelId, ...ModelId[]]), target: targetSchema };

export const requestSchemas = {
  parse: z.object({ ...base, resumeText: z.string().min(50).max(LIMITS.resumeChars) }),
  review: z.object({ ...base, resumeText: z.string().min(50).max(LIMITS.resumeChars), missingKeywords: z.array(z.string().max(80)).max(60) }),
  tailor: z.object({ ...base, resume: resumeSchema }),
  "cover-letter": z.object({ ...base, resume: resumeSchema }),
};

export type AiTask = keyof typeof requestSchemas;
export type AiRequest<T extends AiTask> = z.infer<(typeof requestSchemas)[T]>;

export const reviewSchema = z.object({
  fit: z.string().describe("Two or three sentences on how well this resume fits the target"),
  strengths: z.array(z.string()),
  gaps: z.array(z.object({ gap: z.string(), howToClose: z.string() })),
  rewrites: z.array(
    z.object({
      original: z.string().describe("A bullet or sentence copied exactly from the resume"),
      improved: z.string(),
      why: z.string(),
    }),
  ),
});

export const tailorSchema = z.object({
  resume: resumeSchema,
  changes: z.array(z.string()).describe("What was changed and why"),
  questions: z.array(z.string()).describe("Facts the person could add, such as missing numbers"),
});

export const coverLetterSchema = z.object({ letter: z.string() });

export const responseSchemas = {
  parse: resumeSchema,
  review: reviewSchema,
  tailor: tailorSchema,
  "cover-letter": coverLetterSchema,
} satisfies Record<AiTask, z.ZodType>;

export type AiResponse<T extends AiTask> = z.infer<(typeof responseSchemas)[T]>;
export type AiReview = z.infer<typeof reviewSchema>;

export interface AiStatus {
  /** The deployment has its own API key that visitors can unlock. */
  serverKey: boolean;
  needsAccessCode: boolean;
}
