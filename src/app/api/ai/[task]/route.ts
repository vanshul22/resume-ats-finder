import { describeError, HttpError, rateLimit, resolveApiKey, runTask } from "@/lib/ai/server";
import { requestSchemas, type AiTask } from "@/lib/ai/shared";

export const maxDuration = 300;

const MAX_BODY_BYTES = 400_000;

export async function POST(request: Request, context: RouteContext<"/api/ai/[task]">) {
  try {
    const { task } = await context.params;
    if (!Object.hasOwn(requestSchemas, task)) throw new HttpError(404, "Unknown AI task.");

    // Counted before the key check, so guessing the access code is limited too.
    rateLimit(request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local");
    const apiKey = resolveApiKey(request.headers);

    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) throw new HttpError(413, "That is too much text to send.");
    let json: unknown;
    try {
      json = JSON.parse(raw);
    } catch {
      throw new HttpError(400, "The request was not valid JSON.");
    }
    const parsed = requestSchemas[task as AiTask].safeParse(json);
    if (!parsed.success) {
      throw new HttpError(400, "The resume or job description is missing, too short or too long.");
    }

    const result = await runTask(task as AiTask, parsed.data, apiKey);
    return Response.json(result);
  } catch (error) {
    const { status, message } = describeError(error);
    // Log the kind of failure only. Keys and resume text never reach the logs.
    if (status >= 500) console.error("AI route failed", status, error instanceof Error ? error.name : typeof error);
    return Response.json({ error: message }, { status });
  }
}
