import type { Metadata } from "next";
import { RoleKeywords } from "@/components/guide/role-keywords";
import { CATEGORY_WEIGHTS, LISTED_ONLY_CREDIT } from "@/lib/ats/weights";

export const metadata: Metadata = {
  title: "Guide",
  description: "How applicant tracking systems read resumes, how the score is calculated and how to raise it.",
};

const STEPS = [
  {
    title: "Save a file software can open",
    body: "Export a DOCX or a PDF from your editor. A scan, a screenshot or a design exported as one picture contains no text at all. If you can select a sentence with your mouse, software can usually read it.",
  },
  {
    title: "Use one column and plain headings",
    body: "Name the sections Summary, Skills, Experience, Projects and Education. Keep contact details in the body of the page, not in the header or footer. Drop tables, text boxes, icons, photos and skill bars.",
  },
  {
    title: "Mirror the words in the posting",
    body: "If the posting says 'Accounts Payable', write that, not only 'vendor payments'. Include the long and short form once where both are common, such as 'Search Engine Optimization (SEO)'. Add only skills you have used.",
  },
  {
    title: "Prove each important skill in a bullet",
    body: "A skills list says you know the word. A bullet such as 'Built the billing dashboard in React, used by 4,000 customers' shows you used it.",
  },
  {
    title: "Write results, with numbers",
    body: "Start with a verb, say what you did, then what changed. Count people, money, time, volume or error rate. Estimates are fine when you can explain how you got them.",
  },
  {
    title: "Tailor the top third",
    body: "Put the job title you are applying for in your headline when it is honest. Make the summary and the first bullets of your latest role answer the posting's main requirements.",
  },
  {
    title: "Check dates and length",
    body: "Give every role a month and year. One page suits early careers; two is normal after several years. Cut old or unrelated detail first.",
  },
];

const MYTHS = [
  ["There is one official ATS score.", "No. Systems such as Workday, Greenhouse and Lever each store and search resumes differently, and many show recruiters no score. Use this number to compare your own drafts."],
  ["Hidden white keywords help.", "They show up as soon as the text is extracted, and recruiters reject resumes for it."],
  ["PDFs are always rejected.", "Modern systems read text PDFs. Follow the posting if it asks for Word."],
  ["A 100 score guarantees an interview.", "It does not. It means the basics are not holding you back. People still make the decision."],
];

const ROW_LABELS = { jd: "Job description", title: "Job title", general: "No job yet" } as const;
const COLUMNS = [
  ["match", "Keywords"],
  ["fit", "Role fit"],
  ["content", "Writing"],
  ["structure", "Sections"],
  ["format", "File"],
] as const;

export default function GuidePage() {
  return (
    <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_26rem]">
      <article className="grid max-w-2xl gap-10">
        <div className="grid gap-3">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">How to raise your score, honestly</h1>
          <p className="text-lg text-pencil">
            An applicant tracking system turns your file into text, sorts that text into fields and lets recruiters search it. Each step can lose
            information.
          </p>
        </div>

        <section className="grid gap-5">
          <h2 className="text-2xl font-bold">Seven steps, in order</h2>
          <ol className="grid gap-5">
            {STEPS.map((step, index) => (
              <li key={step.title} className="grid grid-cols-[2.5rem_1fr] gap-3">
                <span aria-hidden className="font-heading text-2xl font-extrabold text-redpen">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-lg font-semibold">{step.title}</h3>
                  <p className="mt-1">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="grid gap-3">
          <h2 className="text-2xl font-bold">Before and after</h2>
          <div className="sheet grid gap-3 p-5">
            <p>
              <del className="text-pencil">Responsible for handling customer queries and reports.</del>
            </p>
            <p className="font-medium">Resolved about 40 customer queries a day and built the weekly report the support lead uses to plan shifts.</p>
          </div>
        </section>

        <section className="grid gap-4">
          <h2 className="text-2xl font-bold">How the score is worked out</h2>
          <p>
            Each category scores 0 to 100 from a set of visible checks. The overall score is their weighted average. A keyword that appears only in a
            list earns {Math.round(LISTED_ONLY_CREDIT * 100)}% of the credit of one shown in a bullet, and very low keyword match limits the total.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Weight of each category by type of check</caption>
              <thead>
                <tr className="border-b border-rule">
                  <th scope="col" className="py-2 pr-3">
                    Compared with
                  </th>
                  {COLUMNS.map(([id, label]) => (
                    <th key={id} scope="col" className="py-2 pr-3">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(Object.keys(ROW_LABELS) as (keyof typeof ROW_LABELS)[]).map((mode) => (
                  <tr key={mode} className="border-b border-rule">
                    <th scope="row" className="py-2 pr-3 font-medium">
                      {ROW_LABELS[mode]}
                    </th>
                    {COLUMNS.map(([id]) => (
                      <td key={id} className="py-2 pr-3 tabular-nums">
                        {CATEGORY_WEIGHTS[mode][id] ? `${CATEGORY_WEIGHTS[mode][id]}%` : "none"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-pencil">If a category cannot be judged, such as file layout for pasted text, its share is spread over the rest.</p>
        </section>

        <section className="grid gap-4">
          <h2 className="text-2xl font-bold">Common myths</h2>
          <dl className="divide-y divide-rule border-y border-rule">
            {MYTHS.map(([myth, truth]) => (
              <div key={myth} className="py-4">
                <dt className="font-semibold">{myth}</dt>
                <dd className="mt-1 text-pencil">{truth}</dd>
              </div>
            ))}
          </dl>
        </section>
      </article>

      <aside className="grid gap-3 lg:sticky lg:top-4">
        <h2 className="text-2xl font-bold">Keywords by role</h2>
        <p className="text-pencil">A starting point when you have no posting yet.</p>
        <RoleKeywords />
      </aside>
    </div>
  );
}
