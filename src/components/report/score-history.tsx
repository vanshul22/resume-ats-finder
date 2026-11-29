"use client";

import { Button } from "@/components/ui/button";
import { useHistory } from "@/lib/store";

const when = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export function ScoreHistory() {
  const entries = useHistory((s) => s.entries);
  const clear = useHistory((s) => s.clear);
  if (!entries.length) return null;

  return (
    <section aria-labelledby="history-heading" className="grid max-w-3xl gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="history-heading" className="text-lg font-bold">
          Recent scores on this device
        </h2>
        <Button variant="link" className="h-auto px-0" onClick={clear}>
          Clear history
        </Button>
      </div>
      <ul className="divide-y divide-rule border-y border-rule text-sm">
        {entries.map((entry) => (
          <li key={entry.id} className="grid grid-cols-[3rem_1fr_auto] items-baseline gap-3 py-2">
            <strong className="font-heading text-lg tabular-nums">{entry.score}</strong>
            <span className="min-w-0">
              <span className="font-medium">{entry.target}</span> <span className="break-all text-pencil">{entry.fileName}</span>
            </span>
            <time className="text-pencil" dateTime={new Date(entry.at).toISOString()}>
              {when.format(entry.at)}
            </time>
          </li>
        ))}
      </ul>
    </section>
  );
}
