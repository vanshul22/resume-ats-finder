# How to use Redline

Redline checks how well your resume matches a job, shows what to fix, and gives you a clean file to send.

**Open it here: [resume-ats-finder-one.vercel.app](https://resume-ats-finder-one.vercel.app)**

You don't need an account. Everything except the Claude features is free.

> **Keep in mind:** your work lives in the open browser tab. Download your resume before you close the tab, because edits are not saved anywhere else.

## Quick start

1. Add your resume.
2. Paste the job description.
3. Press **Check my score**.
4. Work through the fixes, starting at the top.
5. Press **Fix it and download**, edit, and download the new file.

Want to look around first? Press **Try a sample resume**.

## Step 1: add your resume

Drop your file on the box, or press **Choose file**.

| You have | What to know |
|---|---|
| PDF or Word (`.docx`) | Best choice |
| Old Word (`.doc`) | Under 4 MB. This is the one file type sent to the server to be read |
| OpenDocument, RTF, text, Markdown, HTML | Works |
| Photo or scanned PDF | The app reads the text from the picture. English only, first 3 pages, and slower the first time |

Files can be up to 10 MB. You can also press **Paste text instead**.

## Step 2: say what job you want

Pick one tab.

| Tab | Use it when | What to enter |
|---|---|---|
| **Job description** | You have a real job posting. This gives the most useful score | Paste the posting, especially the requirements. The job title is optional |
| **Job title** | You only know the post name | Choose a **Field** and **Role**, or type the post name |
| **No job yet** | You want a general health check | Nothing |

Then press **Check my score**. If the button is greyed out, the line beside it says what is missing.

## Step 3: understand your score

| Score | Meaning |
|---|---|
| 80 to 100 | **Strong match.** Polish what is left |
| 65 to 79 | **Competitive.** The top fixes will lift it |
| 45 to 64 | **Needs work** |
| Below 45 | **At risk.** Start with the biggest fixes |

The score is built from these parts. Click any part to see its checks.

| Part | What it looks at |
|---|---|
| Keyword match | Skills and terms from the job that appear in your resume |
| Role fit | Job title, years of experience, education |
| Writing impact | Action verbs, numbers, bullet length, weak phrases |
| Sections and contact | Name, email, phone, headings, dates, length |
| File readability | Whether software can read your file cleanly |

If very few keywords match, the total is capped, even when the resume looks tidy.

**The score is an estimate.** Companies use different screening software, and there is no single official score. Use it to compare your own drafts.

### The result tabs

- **What to fix:** a list ordered by gain. The red number is how many points the fix adds.
- **Keywords:** what was found and what is missing. "Listed only" means the skill is in your list but not shown in any job or project.
- **Marked resume:** your text with found keywords highlighted.
- **What software reads:** the name, contact details and jobs a program picks up, followed by the raw text.
- **Claude review:** a written review (needs a Claude key, see below).

> **Check "What software reads" every time.** If your name or jobs are wrong there, an employer's software may misread them too.

## Step 4: fix and download

Press **Fix it and download**, or open **Build** at the top.

1. Compare each section with your original. Correct anything that was read wrongly.
2. Edit your details. In **Experience** and **Projects**, write one bullet point per line.
3. Watch the score at the top. It updates as you type.
4. Choose a layout, section order and paper size above the preview.
5. Press **Download resume** and pick a format.

| Format | Use it for |
|---|---|
| PDF | Most applications |
| Word (DOCX) | When the employer asks for Word, or you want to keep editing |
| Plain text | Pasting into application forms |
| Markdown | GitHub profiles and personal websites |

| Layout | Look |
|---|---|
| Plain | Left aligned, the safe default |
| Classic | Centred, serif font |
| Compact | Tighter spacing for long histories |

| Section order | Good for |
|---|---|
| Experience first | A year or more of work |
| Education first | Students and fresh graduates |
| Projects first | Changing fields |

If your name or text uses a non-Latin script, such as Hindi, download **Word**. PDF fonts leave those characters out, and the app warns you.

No resume yet? Open **Build** and press **Start blank**.

## How to raise your score

1. Use the same words as the job posting, for skills you really have.
2. Show important skills inside a job or project bullet, not only in a list.
3. Start bullets with a verb: Built, Reduced, Led.
4. Add numbers: users, money, time saved.
5. Replace "responsible for" and "worked on" with what you achieved.
6. Use one column with plain headings: Summary, Skills, Experience, Education.
7. Add your email, phone, city and LinkedIn address as visible text.

**Never add a skill you don't have.** You will be asked about it. The **Guide** page has more advice and a keyword list for each role.

## Optional: turn on Claude

Claude can review your resume, rewrite it for a job, draft a cover letter and read difficult files more accurately.

**The Claude API costs money**, billed per use. A Claude.ai subscription does not include it.

1. Create a key at [platform.claude.com](https://platform.claude.com/) and set a spending limit.
2. In the app, press **Claude** at the top.
3. Paste the key, choose a model and press **Done**.

If the person who runs your copy of the app gave you an access code, enter that instead of a key.

| Where | Button | What it does |
|---|---|---|
| Check results, **Claude review** tab | Review with Claude | Strengths, gaps and suggested rewrites |
| Build | Re-read my file with Claude | Fills the fields more accurately |
| Build | Tailor to this job | Shows changes first. Choose **Use this version** or **Keep mine** |
| Build | Write a cover letter | Edit, copy, or download as PDF or Word |

Read everything Claude writes and remove anything that isn't true.

## Your privacy

- There is no database and no account.
- Your resume is read inside your browser. It leaves your device only if you upload an old `.doc` file or use a Claude feature.
- Your Claude key stays in memory and disappears on reload. If you tick **Remember on this device**, it is saved in your browser without encryption. Leave it unticked on a shared computer.
- With Claude, your key and resume text pass through the app's server to Anthropic. The server does not save them.
- **Recent scores** keeps scores and file names in your browser. Press **Clear history** to remove them.

## If something goes wrong

| Problem | Try this |
|---|---|
| Name or jobs are read wrongly | Use a one-column layout, upload the Word version, or correct the fields on **Build** |
| "No readable text was found" | Export a real PDF or Word file from your editor |
| Password protected PDF | Remove the password and upload again |
| File type not supported | Save it as PDF or DOCX |
| Score seems low | Open **What to fix** and check that the job text includes its requirements |
| "Anthropic rejected the API key" | Copy the key again into **Claude** settings |
| "This API key has no credit left" | Add credit in the Claude Console |
| Page looks stuck | Reload the page. If needed, press **Start over** and upload again |

To run or deploy your own copy, see the [README](README.md).
