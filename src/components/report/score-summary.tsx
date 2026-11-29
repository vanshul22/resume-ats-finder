import { Check as CheckIcon, ChevronRight, X } from "lucide-react";
import type { CategoryResult, Report } from "@/lib/ats/types";
import { cn } from "@/lib/utils";
import { ScoreMark, TONE_TEXT } from "./score-mark";

const meterColor = (score: number) => (score >= 80 ? "bg-approve" : score >= 60 ? "bg-pen" : score >= 40 ? "bg-caution" : "bg-redpen");

function Category({ category }: { category: CategoryResult }) {
  return (
    <details className="group border-t border-rule">
      <summary className="flex list-none items-start gap-2 py-3 [&::-webkit-details-marker]:hidden">
        <ChevronRight className="mt-0.5 size-4 shrink-0 text-pencil transition-transform group-open:rotate-90" />
        <span className="grid flex-1 gap-1.5">
          <span className="flex items-baseline justify-between gap-2">
            <span className="font-medium">{category.label}</span>
            <span className="text-sm tabular-nums">
              <strong>{category.score}</strong>
              <span className="text-pencil"> of 100, worth {Math.round(category.weight)}%</span>
            </span>
          </span>
          <span className="h-1.5 overflow-hidden rounded-full bg-muted">
            <span className={cn("block h-full rounded-full", meterColor(category.score))} style={{ width: `${category.score}%` }} />
          </span>
        </span>
      </summary>
      <ul className="grid gap-2.5 pb-4 pl-6">
        {category.checks.map((check) => (
          <li key={check.id} className="flex gap-2 text-sm">
            {check.ratio >= 0.8 ? (
              <CheckIcon aria-label="Passed" className="mt-0.5 size-4 shrink-0 text-approve" />
            ) : (
              <X aria-label="Needs attention" className="mt-0.5 size-4 shrink-0 text-redpen" />
            )}
            <span>
              <span className="font-medium">{check.label}.</span> <span className="text-pencil">{check.detail}</span>
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}

export function ScoreSummary({ report }: { report: Report }) {
  const { stats } = report;
  return (
    <div className="sheet grid gap-4 p-5">
      <p className="text-center text-sm text-pencil">Scored for {report.targetLabel}</p>
      <ScoreMark score={report.overall} tone={report.verdict.tone} />
      <div className="text-center">
        <p className={cn("font-heading text-2xl font-bold", TONE_TEXT[report.verdict.tone])}>{report.verdict.label}</p>
        <p className="mt-1 text-sm text-pencil">{report.verdict.summary}</p>
      </div>
      {report.cappedAt !== null && (
        <p className="rounded-md border border-redpen/40 p-3 text-sm">
          Limited to {report.cappedAt} because too few of the job&rsquo;s keywords appear. Tidy formatting cannot make up for missing skills.
        </p>
      )}
      <div>
        {report.categories.map((category) => (
          <Category key={category.id} category={category} />
        ))}
      </div>
      <dl className="grid grid-cols-3 gap-2 border-t border-rule pt-4 text-center">
        {[
          ["Words", stats.words],
          ["Bullets with numbers", `${stats.quantified}/${stats.bullets}`],
          ["Years dated", stats.years],
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-xs text-pencil">{label}</dt>
            <dd className="font-heading text-xl font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
