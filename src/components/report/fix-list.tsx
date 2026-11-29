import type { Report } from "@/lib/ats/types";

export function FixList({ report }: { report: Report }) {
  if (!report.fixes.length) {
    return <p className="text-base">Nothing left to fix on these checks. Read it once aloud, then send it.</p>;
  }
  return (
    <div className="grid gap-4">
      <p className="text-sm text-pencil">
        Largest gains first. The number on the left is how many points each fix adds to this score
        {report.cappedAt !== null ? " once enough keywords match to lift the limit" : ""}.
      </p>
      <ol className="divide-y divide-rule">
        {report.fixes.map((fix) => (
          <li key={fix.id} className="grid grid-cols-[3.75rem_1fr] gap-3 py-4">
            <p className="font-heading text-2xl font-bold text-redpen tabular-nums">
              +{fix.points >= 10 ? Math.round(fix.points) : fix.points}
              <span className="sr-only"> points</span>
            </p>
            <div className="grid gap-1.5">
              <h3 className="text-base font-semibold">{fix.title}</h3>
              <p className="max-w-prose text-sm">{fix.detail}</p>
              {fix.examples.length > 0 && (
                <ul className="mt-1 grid gap-1 border-l-2 border-redpen/50 pl-3">
                  {fix.examples.map((example, index) => (
                    <li key={index} className="text-sm text-pencil">
                      {example}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
