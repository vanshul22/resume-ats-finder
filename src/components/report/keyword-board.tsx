import type { KeywordResult, Report } from "@/lib/ats/types";

const KIND_LABEL: Record<KeywordResult["kind"], string> = {
  hard: "Skill",
  tool: "Tool",
  soft: "Working style",
  credential: "Credential",
  phrase: "Phrase",
};

function Group({ title, items }: { title: string; items: KeywordResult[] }) {
  if (!items.length) return null;
  return (
    <section className="grid gap-2">
      <h3 className="text-base font-semibold">
        {title} <span className="font-normal text-pencil">({items.filter((i) => i.found).length} of {items.length})</span>
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="sr-only">
            <tr>
              <th>Keyword</th>
              <th>Type</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule border-y border-rule">
            {[...items].sort((a, b) => Number(a.found) - Number(b.found) || b.weight - a.weight).map((item) => (
              <tr key={item.term}>
                <td className="py-2 pr-3 font-medium">
                  {item.found ? <mark className="found">{item.term}</mark> : <span className="text-redpen">{item.term}</span>}
                </td>
                <td className="hidden py-2 pr-3 text-pencil sm:table-cell">{KIND_LABEL[item.kind]}</td>
                <td className="py-2 text-right">
                  {item.evidence === "experience" ? "Shown in your work" : item.evidence === "listed" ? "Listed only" : "Missing"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function KeywordBoard({ report }: { report: Report }) {
  if (!report.keywords.length) {
    return (
      <p className="text-base">
        {report.mode === "general"
          ? "Keywords depend on the job. Add a job description or title to compare."
          : "No recognisable skills were found in that posting. Paste the requirements section."}
      </p>
    );
  }
  return (
    <div className="grid gap-6">
      <Group title="Must have" items={report.keywords.filter((k) => k.required)} />
      <Group title="Nice to have and other terms" items={report.keywords.filter((k) => !k.required)} />
    </div>
  );
}
