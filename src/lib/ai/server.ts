import { createHash, timingSafeEqual } from "node:crypto";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { SYSTEM_PROMPT, userPrompt } from "./prompts";
import { responseSchemas, type AiRequest, type AiResponse, type AiStatus, type AiTask } from "./shared";

export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export function aiStatus(): AiStatus {
  const hasKey = Boolean(process.env.ANTHROPIC_API_KEY);
  const code = Boolean(process.env.AI_ACCESS_CODE);
  // A public deployment must not spend the owner's credits for strangers.
  const serverKey = hasKey && (code || process.env.NODE_ENV !== "production");
  return { serverKey, needsAccessCode: serverKey && code };
}

const digest = (value: string) => createHash("sha256").update(value).digest();

/** A visitor's own key wins. Otherwise the deployment key, behind its access code. */
export function resolveApiKey(headers: Headers): string {
  const own = headers.get("x-anthropic-key")?.trim();
  if (own) {
    if (!/^sk-ant-[A-Za-z0-9_-]{20,}$/.test(own)) {
      throw new HttpError(401, "That does not look like an Anthropic API key. Keys start with sk-ant-.");
    }
    return own;
  }
  const { serverKey, needsAccessCode } = aiStatus();
  if (!serverKey) throw new HttpError(401, "Add your Claude API key in AI settings to use this.");
  if (needsAccessCode) {
    const given = headers.get("x-access-code") ?? "";
    if (!timingSafeEqual(digest(given), digest(process.env.AI_ACCESS_CODE!))) {
      throw new HttpError(401, "The access code is missing or wrong. Check AI settings.");
    }
  }
  return process.env.ANTHROPIC_API_KEY!;
}

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 20;
const hits = new Map<string, number[]>();

/**
 * Best-effort limit held in memory. Serverless instances do not share it, so it
 * slows abuse without guaranteeing a ceiling. Set a spend limit in the Claude
 * Console for a hard stop.
 */
export function rateLimit(client: string, now = Date.now()) {
  const recent = (hits.get(client) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    throw new HttpError(429, "Too many AI requests. Wait a few minutes and try again.");
  }
  recent.push(now);
  hits.set(client, recent);
  if (hits.size > 5000) hits.clear();
}

const EFFORT: Record<AiTask, "low" | "medium"> = { parse: "low", review: "medium", tailor: "medium", "cover-letter": "low" };

export async function runTask<T extends AiTask>(task: T, request: AiRequest<T>, apiKey: string): Promise<AiResponse<T>> {
  // Stay inside the 300 second limit of a Vercel function.
  const client = new Anthropic({ apiKey, authToken: null, maxRetries: 1, timeout: 280_000 });
  const schema = responseSchemas[task];
  // Haiku has no server-side refusal fallback.
  const fallback = request.model.startsWith("claude-haiku")
    ? {}
    : { betas: ["server-side-fallback-2026-07-01" as const], fallbacks: "default" as const };

  // Send the schema without the SDK's parser. It would throw on a refused or
  // cut-off reply before the stop reason below could explain what happened.
  const { type, schema: jsonSchema } = zodOutputFormat(schema);

  const message = await client.beta.messages
    .stream({
      model: request.model,
      max_tokens: 32_000,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userPrompt(task, request) }],
      output_config: { effort: EFFORT[task], format: { type, schema: jsonSchema } },
      ...fallback,
    })
    .finalMessage();

  if (message.stop_reason === "refusal") {
    throw new HttpError(422, "Claude declined this request. Check the pasted text and try again.");
  }
  if (message.stop_reason === "max_tokens") {
    throw new HttpError(502, "The reply was cut off. Shorten the resume or job description and try again.");
  }

  // After a fallback, only the text from the model that finished counts.
  const switched = message.content.findLastIndex((block) => block.type === "fallback");
  const text = message.content
    .slice(switched + 1)
    .map((block) => (block.type === "text" ? block.text : ""))
    .join("");

  try {
    return schema.parse(JSON.parse(text)) as AiResponse<T>;
  } catch {
    throw new HttpError(502, "Claude sent a reply in an unexpected shape. Try again.");
  }
}

/** Turns any failure into a status and a sentence the person can act on. */
export function describeError(error: unknown): { status: number; message: string } {
  if (error instanceof HttpError) return { status: error.status, message: error.message };
  if (error instanceof Anthropic.AuthenticationError) return { status: 401, message: "Anthropic rejected the API key. Check it in AI settings." };
  if (error instanceof Anthropic.PermissionDeniedError) return { status: 403, message: "This API key is not allowed to use that model." };
  if (error instanceof Anthropic.NotFoundError) return { status: 404, message: "That model is not available to this API key. Pick another in AI settings." };
  if (error instanceof Anthropic.RateLimitError) return { status: 429, message: "The API key has hit its rate limit. Wait a minute and try again." };
  if (error instanceof Anthropic.BadRequestError) {
    const noCredit = /credit balance/i.test(error.message);
    return { status: 400, message: noCredit ? "This API key has no credit left. Add credit in the Claude Console." : "Anthropic rejected the request. Try a shorter resume or another model." };
  }
  if (error instanceof Anthropic.APIConnectionTimeoutError) return { status: 504, message: "Claude took too long to answer. Try again, or pick a faster model." };
  if (error instanceof Anthropic.APIError) return { status: 502, message: "Claude is unavailable right now. Try again shortly." };
  return { status: 500, message: "Something went wrong on the server. Try again." };
}
