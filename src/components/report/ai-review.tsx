"use client";

import { Copy, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AiSettings } from "@/components/ai-settings";
import { Button } from "@/components/ui/button";
import { callAi } from "@/lib/ai/client";
import { LIMITS } from "@/lib/ai/shared";
import type { Report, Target } from "@/lib/ats/types";
import { useWorkspace } from "@/lib/store";
import { useAi } from "@/lib/use-ai";

export function AiReviewPanel({ text, report, target }: { text: string; report: Report; target: Target }) {
  const { ready, model, credentials } = useAi();
  const review = useWorkspace((s) => s.review);
  const setReview = useWorkspace((s) => s.setReview);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run() {
    setBusy(true);
    setError("");
    try {
      const result = await callAi(
        "review",
        {
          model,
          resumeText: text.slice(0, LIMITS.resumeChars),
          target: { mode: target.mode, jobTitle: report.targetTitle, jobDescription: target.mode === "jd" ? target.jobDescription : "" },
          missingKeywords: report.keywords.filter((k) => !k.found).map((k) => k.term).slice(0, 60),
        },
        credentials,
      );
      setReview(result);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The review failed. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const copy = (value: string) =>
    navigator.clipboard.writeText(value).then(
      () => toast.success("Copied"),
      () => toast.error("Copying is blocked in this browser."),
    );

  return (
    <div className="grid gap-5">
      {!review && (
        <div className="grid justify-items-start gap-3">
          <p className="max-w-prose text-base">
            Claude reads the whole resume against the job, explains the gaps and rewrites your weakest lines. Your resume text is sent to Anthropic for
            this.
          </p>
          {ready ? (
            <Button size="lg" className="h-10 px-5" disabled={busy} onClick={() => void run()}>
              {busy && <LoaderCircle className="animate-spin" />}
              {busy ? "Reviewing, up to a minute" : "Review with Claude"}
            </Button>
          ) : (
            <AiSettings trigger={<Button size="lg" className="h-10 px-5">Add a Claude key</Button>} />
          )}
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm text-redpen">
          {error}
        </p>
      )}
      {review && (
        <div className="grid gap-6">
          <p className="max-w-prose text-base">{review.fit}</p>
          <section className="grid gap-2">
            <h3 className="text-base font-semibold">What works</h3>
            <ul className="grid max-w-prose list-disc gap-1 pl-5 text-sm">
              {review.strengths.map((strength, index) => (
                <li key={index}>{strength}</li>
              ))}
            </ul>
          </section>
          <section className="grid gap-2">
            <h3 className="text-base font-semibold">Gaps to close</h3>
            <dl className="divide-y divide-rule border-y border-rule">
              {review.gaps.map((item, index) => (
                <div key={index} className="py-3 text-sm">
                  <dt className="font-medium">{item.gap}</dt>
                  <dd className="mt-1 max-w-prose text-pencil">{item.howToClose}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className="grid gap-3">
            <h3 className="text-base font-semibold">Suggested rewrites</h3>
            {review.rewrites.map((rewrite, index) => (
              <article key={index} className="grid gap-1.5 border-l-2 border-redpen/50 pl-3 text-sm">
                <del className="text-pencil">{rewrite.original}</del>
                <p className="font-medium">{rewrite.improved}</p>
                <p className="text-pencil">{rewrite.why}</p>
                <Button variant="outline" size="sm" className="justify-self-start" onClick={() => void copy(rewrite.improved)}>
                  <Copy /> Copy new line
                </Button>
              </article>
            ))}
          </section>
          <Button variant="outline" size="lg" className="justify-self-start" disabled={busy || !ready} onClick={() => void run()}>
            {busy && <LoaderCircle className="animate-spin" />}
            Review again
          </Button>
        </div>
      )}
    </div>
  );
}
