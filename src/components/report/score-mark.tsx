import type { Report } from "@/lib/ats/types";
import { cn } from "@/lib/utils";

export const TONE_TEXT: Record<Report["verdict"]["tone"], string> = {
  strong: "text-approve",
  good: "text-pen",
  weak: "text-caution",
  poor: "text-redpen",
};

/** The score, circled the way an examiner marks a paper. */
export function ScoreMark({ score, tone }: { score: number; tone: Report["verdict"]["tone"] }) {
  return (
    <div className="relative mx-auto grid h-36 w-52 place-items-center" role="img" aria-label={`ATS score ${score} out of 100`}>
      <svg aria-hidden viewBox="0 0 200 140" className={cn("absolute inset-0 size-full", TONE_TEXT[tone])}>
        <path
          // Keyed by score so the circle is drawn again when the result changes.
          key={score}
          className="score-circle"
          pathLength={1}
          d="M150 22C112 4 42 10 22 52C2 98 56 130 108 128C160 126 192 100 188 68C184 34 140 14 82 18"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
      <p aria-hidden className="font-heading leading-none">
        <span className="text-7xl font-extrabold tracking-tighter tabular-nums">{score}</span>
        <span className="text-lg text-pencil">/100</span>
      </p>
    </div>
  );
}
