"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useMemo } from "react";
import { targetProblem } from "@/components/check/target-form";
import { TONE_TEXT } from "@/components/report/score-mark";
import { Button, buttonVariants } from "@/components/ui/button";
import { analyze } from "@/lib/ats/analyze";
import { plainSignals } from "@/lib/ats/types";
import { buildBlocks } from "@/lib/export/blocks";
import { parseResumeText, withLinks } from "@/lib/resume/parse-text";
import { emptyResume, type Resume } from "@/lib/resume/schema";
import { resumeToText } from "@/lib/resume/to-text";
import { useSettings, useWorkspace } from "@/lib/store";
import { cn } from "@/lib/utils";
import { ClaudeTools } from "./claude-tools";
import { ExportDialog } from "./export-dialog";
import { LayoutOptions } from "./layout-options";
import { ResumeEditor } from "./resume-editor";
import { ResumePreview } from "./resume-preview";

export function BuildWorkspace() {
  const { file, draft, checked, target, setDraft } = useWorkspace();

  useEffect(() => {
    if (file && !draft) setDraft(withLinks(parseResumeText(file.text), file.links));
  }, [file, draft, setDraft]);

  if (!draft) {
    return (
      <div className="sheet grid max-w-2xl gap-4 p-6 sm:p-8">
        <h2 className="text-xl font-bold">Start from your resume or from a blank page</h2>
        <p className="text-pencil">Uploading first fills in the fields for you and lets you compare the score before and after.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/" className={cn(buttonVariants({ size: "lg" }), "h-10 px-5")}>
            Upload my resume
          </Link>
          <Button variant="outline" size="lg" className="h-10 px-5" onClick={() => setDraft(emptyResume())}>
            Start blank
          </Button>
        </div>
      </div>
    );
  }

  const chosen = checked ?? target;
  return <Editor draft={draft} onChange={setDraft} target={targetProblem(chosen) ? null : chosen} hadFile={Boolean(file)} />;
}

function Editor({
  draft,
  onChange,
  target,
  hadFile,
}: {
  draft: Resume;
  onChange: (resume: Resume | null) => void;
  target: ReturnType<typeof useWorkspace.getState>["target"] | null;
  hadFile: boolean;
}) {
  const file = useWorkspace((s) => s.file);
  const { template, paper, order } = useSettings();
  // Scoring and the preview may lag a keystroke behind so typing never stutters.
  const deferred = useDeferredValue(draft);
  const blocks = useMemo(() => buildBlocks(deferred, order), [deferred, order]);
  const scoring = useMemo(() => target ?? { mode: "general" as const, jobDescription: "", jobTitle: "", fieldId: "", roleId: "" }, [target]);
  // Pasted text was never scored on file layout, so compare like with like.
  const kind = file?.signals.fileKind === "paste" ? "paste" : "built";
  const report = useMemo(
    () => analyze({ text: resumeToText(deferred), signals: plainSignals(kind), target: scoring, resume: deferred }),
    [deferred, scoring, kind],
  );
  const before = useMemo(
    () => (file ? analyze({ text: file.text, signals: file.signals, target: scoring }).overall : null),
    [file, scoring],
  );

  return (
    <div className="grid gap-5">
      <div className="sheet grid gap-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <p className={cn("font-heading text-5xl font-extrabold tabular-nums", TONE_TEXT[report.verdict.tone])}>{report.overall}</p>
            <div className="text-sm">
              <p className="font-semibold">This version, for {report.targetLabel}</p>
              <p className="text-pencil">
                {before !== null ? `Your upload scored ${before}. ` : ""}
                The score updates as you type.
              </p>
            </div>
          </div>
          <ExportDialog resume={draft} />
        </div>
        {report.fixes.length > 0 && (
          <details className="border-t border-rule pt-3 text-sm">
            <summary className="font-medium">Next fixes ({report.fixes.length})</summary>
            <ul className="mt-3 grid gap-2">
              {report.fixes.slice(0, 5).map((fix) => (
                <li key={fix.id} className="grid grid-cols-[3rem_1fr] gap-2">
                  <strong className="text-redpen tabular-nums">+{fix.points}</strong>
                  <span>
                    <span className="font-medium">{fix.title}.</span> <span className="text-pencil">{fix.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          </details>
        )}
        <div className="border-t border-rule pt-4">
          <ClaudeTools resume={draft} target={target} targetTitle={report.targetTitle} />
        </div>
      </div>

      {hadFile && (
        <p className="text-sm text-pencil">
          We filled these fields from your file. Software can misread layouts, so compare each section with your original.
        </p>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="grid gap-3">
          <ResumeEditor resume={draft} onChange={onChange} />
          <Button
            variant="link"
            className="h-auto justify-self-start px-0 text-redpen"
            onClick={() => {
              if (window.confirm("Discard all edits and start again?")) onChange(null);
            }}
          >
            {hadFile ? "Discard edits and refill from my file" : "Discard this resume"}
          </Button>
        </div>
        <div className="grid gap-4 lg:sticky lg:top-4 lg:max-h-[calc(100dvh-2rem)] lg:overflow-y-auto lg:pb-4">
          <LayoutOptions />
          <ResumePreview blocks={blocks} template={template} paper={paper} />
        </div>
      </div>
    </div>
  );
}
