# Redline: ATS resume checker and builder

Upload a resume, compare it with a job description or job title, get an explainable score out of 100, then fix it and export an ATS-friendly PDF, Word, text or Markdown file. Everything except the optional Claude features works without any API key.

**Live app: [resume-ats-finder-one.vercel.app](https://resume-ats-finder-one.vercel.app)**

**New here? Read [How to use Redline](HOW_TO_USE.md).**

Built with Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn/ui, pdf.js, Mammoth, Tesseract.js and the Anthropic SDK. Tested with Vitest. Hosted on Vercel.

## What it does

| Area | Details |
|---|---|
| Reads | PDF, DOCX, DOC, ODT, RTF, TXT, Markdown, HTML, and photos or scans (text recognition in the browser) |
| Scores against | A job description, a job title in 11 fields, or no job (general health check) |
| Explains | Fixes ranked by points, found and missing keywords, a highlighted copy of the resume, and the raw text software extracts |
| Builds | An editable resume with live score, three layouts, three section orders, A4 or Letter |
| Exports | PDF, DOCX, TXT, Markdown |
| With Claude (optional) | Written review, tailoring to a job, cover letter, sharper reading of messy files |

## Run it

Needs Node 22 or newer.

```bash
npm install
npm run dev      # http://localhost:3000
npm run check    # type check, lint and tests
npm run build    # production build
```

On Windows, open the terminal with an upper-case drive letter (`D:\...`). Vitest fails with "Cannot read properties of undefined (reading 'config')" from `d:\...`.

## Deploy free on Vercel

1. Push this folder to a GitHub repository.
2. On vercel.com choose **Add New, Project** and import it. The defaults are correct.
3. Deploy. You get a `your-name.vercel.app` address.

No database or environment variable is required.

### How it fits the free Hobby plan

| Limit | How the app handles it |
|---|---|
| 4.5 MB request body | Files are read in the browser, so nothing large is uploaded. Only `.doc` files (capped at 4 MB) and Claude requests (text only) reach the server. |
| 300 second function limit | Claude requests time out at 280 seconds. |
| Function usage | Pages are static. Scoring and exports run on the visitor's device. |
| Non-commercial use only | Hobby is for personal projects. Move to a paid plan before charging anyone. |

Check current limits at [vercel.com/docs/plans/hobby](https://vercel.com/docs/plans/hobby).

## Turn on Claude

The Claude API is **not free**. It is billed per use, separately from a Claude.ai subscription. Create a key at [platform.claude.com](https://platform.claude.com/) and set a spend limit there.

**Option A, each visitor uses their own key (recommended).** Open **Claude** in the header and paste the key. It is sent with each request and never stored on the server.

**Option B, your key for people you trust.** Add both variables in Vercel under Settings, Environment Variables (see `.env.example`):

```
ANTHROPIC_API_KEY=sk-ant-...
AI_ACCESS_CODE=a long phrase only your friends know
```

In production the server key is ignored unless an access code is also set, so strangers cannot spend your credit. The built-in rate limit (20 requests per 10 minutes per address) is held in memory and is best-effort only.

The default model is Claude Opus 5.5. The settings dialog also offers Sonnet 5.5 and Haiku 5.5, which cost less.

## How the score works

Each category scores 0 to 100 from named checks; the total is their weighted average.

| Compared with | Keywords | Role fit | Writing | Sections | File |
|---|---|---|---|---|---|
| Job description | 45 | 15 | 18 | 12 | 10 |
| Job title | 40 | 10 | 22 | 16 | 12 |
| No job | | | 45 | 30 | 25 |

Very low keyword match also caps the total, so a tidy resume from another field cannot score well. There is no universal ATS score: use this one to compare your own drafts.

**To tune the judgement calls, edit [`src/lib/ats/weights.ts`](src/lib/ats/weights.ts).** To add skills or roles, edit [`skills.ts`](src/lib/ats/skills.ts) and [`taxonomy.ts`](src/lib/ats/taxonomy.ts), then run `npm test`.

## Layout

```
src/lib/extract   file readers (browser)
src/lib/resume    resume shape and offline parser
src/lib/ats       keyword matching and scoring
src/lib/export    PDF, DOCX, text writers from one block list
src/lib/ai        Claude prompts, schemas, server calls
src/app/api       three API routes
src/components    interface
tests             unit and round-trip tests
```

## Privacy and your API key

There is no database. Nothing a visitor types or uploads is saved on the server.

| Data | Where it lives |
|---|---|
| Resume text and job description | The browser tab only. Erased when the tab closes. |
| Score history | The browser. Scores and file names only. |
| Claude API key | Memory only, gone on reload. With **Remember on this device** ticked, the browser's local storage, unencrypted. |

Data leaves the device in two cases: uploading an old `.doc` file (parsed in memory by the server) and using a Claude feature. For Claude, the key and resume text pass through this app's server to Anthropic. The server uses the key for that one request and does not store or log it.

Whoever runs a deployment could change the code to read keys, so enter a key only on a deployment you trust. Use a separate key with a spend limit, and revoke it if in doubt.

Text recognition for photos downloads its engine from a public CDN; the picture itself stays on the device.

## Known limits

- Reading a resume without Claude is heuristic. Unusual layouts need correction in the editor.
- PDF export uses standard fonts, which cover Latin scripts. For other scripts, export DOCX.
- Text recognition is English only and reads the first three pages.
- Keyword lists are English.
