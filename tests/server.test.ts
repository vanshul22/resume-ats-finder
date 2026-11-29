import { afterEach, describe, expect, it, vi } from "vitest";
import { POST as aiRoute } from "@/app/api/ai/[task]/route";
import { POST as docRoute } from "@/app/api/parse-doc/route";
import { aiStatus, rateLimit, resolveApiKey } from "@/lib/ai/server";
import { rtfToText } from "@/lib/extract/plain";
import { sniffKind } from "@/lib/extract";

const OWN_KEY = "sk-ant-api03-abcdefghijklmnopqrstuvwxyz";

afterEach(() => vi.unstubAllEnvs());

describe("API key handling", () => {
  it("prefers the visitor's key", () => {
    expect(resolveApiKey(new Headers({ "x-anthropic-key": OWN_KEY }))).toBe(OWN_KEY);
  });

  it("never lends the owner's key to strangers in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ANTHROPIC_API_KEY", "owner-key");
    vi.stubEnv("AI_ACCESS_CODE", "");
    expect(aiStatus().serverKey).toBe(false);
    expect(() => resolveApiKey(new Headers())).toThrow(/Add your Claude API key/);
  });

  it("unlocks the owner's key only with the right access code", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ANTHROPIC_API_KEY", "owner-key");
    vi.stubEnv("AI_ACCESS_CODE", "open sesame");
    expect(() => resolveApiKey(new Headers({ "x-access-code": "guess" }))).toThrow(/access code/);
    expect(resolveApiKey(new Headers({ "x-access-code": "open sesame" }))).toBe("owner-key");
  });

  it("limits how often one client can call", () => {
    for (let i = 0; i < 20; i++) rateLimit("tester", 1000);
    expect(() => rateLimit("tester", 1000)).toThrow(/Too many/);
    expect(() => rateLimit("tester", 1000 + 11 * 60 * 1000)).not.toThrow();
  });
});

describe("API routes", () => {
  const post = (task: string, body: string, headers: Record<string, string> = {}) =>
    aiRoute(new Request(`http://localhost/api/ai/${task}`, { method: "POST", body, headers }), {
      params: Promise.resolve({ task }),
    });

  it("rejects unknown tasks, missing keys and bad bodies without calling Claude", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    expect((await post("delete-everything", "{}")).status).toBe(404);
    expect((await post("__proto__", "{}")).status).toBe(404);
    expect((await post("review", "{}")).status).toBe(401);
    expect((await post("review", "not json", { "x-anthropic-key": OWN_KEY })).status).toBe(400);
    expect((await post("review", "{}", { "x-anthropic-key": OWN_KEY })).status).toBe(400);
  });

  it("refuses files that are not legacy Word documents", async () => {
    const body = new FormData();
    body.set("file", new File(["hello"], "resume.doc"));
    const response = await docRoute(new Request("http://localhost/api/parse-doc", { method: "POST", body }));
    expect(response.status).toBe(415);
  });
});

describe("file reading", () => {
  const bytes = (value: string) => new TextEncoder().encode(value);

  it("trusts file contents over the extension", () => {
    expect(sniffKind("resume.txt", bytes("%PDF-1.7"))).toBe("pdf");
    expect(sniffKind("resume.pdf", bytes("garbage!"))).toBeNull();
    expect(sniffKind("resume.docx", bytes("PK\u0003\u0004"))).toBe("docx");
    expect(sniffKind("resume.md", bytes("# Name"))).toBe("md");
    expect(sniffKind("virus.exe", bytes("MZ"))).toBeNull();
  });

  it("converts RTF to text", () => {
    // Escaped by hand: the test transpiler would turn a raw 舑 into a character.
    const rtf = "{\\rtf1\\ansi{\\fonttbl{\\f0 Arial;}}{\\*\\generator x;}\\f0 Asha Verma\\par \\b Skills\\b0\\par Caf\\'e9 \\u8211? React\\par}";
    expect(rtfToText(rtf)).toBe("Asha Verma\nSkills\nCafé – React");
  });
});
