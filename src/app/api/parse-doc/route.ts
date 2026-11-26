import WordExtractor from "word-extractor";

export const maxDuration = 30;

const MAX_BYTES = 4 * 1024 * 1024;

const fail = (status: number, error: string) => Response.json({ error }, { status });

/** Legacy Word 97-2003 files need Node to parse. Nothing is written to disk. */
export async function POST(request: Request) {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_BYTES + 4096) return fail(413, "Old .doc files must be under 4 MB.");

  const file = (await request.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) return fail(400, "No file was received.");
  if (file.size > MAX_BYTES) return fail(413, "Old .doc files must be under 4 MB.");

  const buffer = Buffer.from(await file.arrayBuffer());
  if (buffer[0] !== 0xd0 || buffer[1] !== 0xcf) return fail(415, "That is not a .doc file.");

  try {
    const document = await new WordExtractor().extract(buffer);
    const text = [document.getHeaders({ includeFooters: false }), document.getBody(), document.getTextboxes()]
      .map((part) => part.trim())
      .filter(Boolean)
      .join("\n")
      // Word marks list items and table cells with control characters.
      .replace(/[\u0007\u000b]/g, "\n")
      .replace(/[\u0000-\u0008\u000c\u000e-\u001f]/g, "");
    return Response.json({ text });
  } catch {
    return fail(422, "The .doc file could not be read. Save it as .docx and try again.");
  }
}
