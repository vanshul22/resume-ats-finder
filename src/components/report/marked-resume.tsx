import { useMemo } from "react";
import { highlight } from "@/lib/ats/highlight";
import type { Report } from "@/lib/ats/types";

export function MarkedResume({ text, report }: { text: string; report: Report }) {
  const segments = useMemo(() => highlight(text, report.keywords.filter((k) => k.found)), [text, report.keywords]);
  const missing = report.keywords.filter((k) => !k.found);

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_11rem]">
      <div className="max-w-prose text-sm leading-relaxed break-words whitespace-pre-wrap">
        {segments.map((segment, index) =>
          segment.term ? (
            <mark key={index} className="found" title={`Matches ${segment.term}`}>
              {segment.text}
            </mark>
          ) : (
            <span key={index}>{segment.text}</span>
          ),
        )}
      </div>
      {missing.length > 0 && (
        <aside className="order-first border-redpen/50 xl:order-none xl:border-l-2 xl:pl-4">
          <h3 className="text-base font-semibold text-redpen">Not on the page</h3>
          <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm text-redpen xl:flex-col">
            {missing.map((keyword) => (
              <li key={keyword.term}>{keyword.term}</li>
            ))}
          </ul>
        </aside>
      )}
    </div>
  );
}
