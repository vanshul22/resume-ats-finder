import type { AiRequest, AiResponse, AiTask } from "./shared";

export interface AiCredentials {
  apiKey: string;
  accessCode: string;
}

export async function callAi<T extends AiTask>(task: T, body: AiRequest<T>, credentials: AiCredentials): Promise<AiResponse<T>> {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (credentials.apiKey) headers["x-anthropic-key"] = credentials.apiKey;
  else if (credentials.accessCode) headers["x-access-code"] = credentials.accessCode;

  let response: Response;
  try {
    response = await fetch(`/api/ai/${task}`, { method: "POST", headers, body: JSON.stringify(body) });
  } catch {
    throw new Error("Could not reach the server. Check your connection and try again.");
  }
  const payload = (await response.json().catch(() => null)) as (AiResponse<T> & { error?: string }) | null;
  if (!response.ok || !payload) {
    throw new Error(
      payload?.error ?? (response.status === 504 ? "The request took too long. Try a faster model." : "The AI request failed. Try again."),
    );
  }
  return payload;
}
