"use client";

import { useEffect, useMemo, useRef } from "react";
import { ReportView } from "@/components/report/report-view";
import { ScoreHistory } from "@/components/report/score-history";
import { Button } from "@/components/ui/button";
import { analyze } from "@/lib/ats/analyze";
import { useHistory, useWorkspace } from "@/lib/store";
import { ResumeIntake } from "./resume-intake";
import { TargetForm, targetProblem } from "./target-form";

export function CheckWorkspace() {
  const file = useWorkspace((s) => s.file);
  const target = useWorkspace((s) => s.target);
  const checked = useWorkspace((s) => s.checked);
  const check = useWorkspace((s) => s.check);
  const reset = useWorkspace((s) => s.reset);
  const record = useHistory((s) => s.record);
  const results = useRef<HTMLDivElement>(null);
  const wantsScroll = useRef(false);

  const report = useMemo(
    () => (file && checked ? analyze({ text: file.text, signals: file.signals, target: checked }) : null),
    [file, checked],
  );

  useEffect(() => {
    if (!report || !file) return;
    record({ fileName: file.fileName, target: report.targetLabel, score: report.overall });
    if (wantsScroll.current) {
      wantsScroll.current = false;
      results.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      results.current?.focus({ preventScroll: true });
    }
  }, [report, file, record]);

  const problem = !file ? "Add your resume to continue." : targetProblem(target);
  const stale = checked !== null && JSON.stringify(checked) !== JSON.stringify(target);

  return (
    <div className="grid gap-8">
      <div className="grid gap-5 lg:grid-cols-2">
        <ResumeIntake />
        <TargetForm />
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button
          size="lg"
          className="h-12 w-full px-8 text-base font-semibold sm:w-auto"
          disabled={Boolean(problem)}
          onClick={() => {
            wantsScroll.current = true;
            check();
          }}
        >
          {stale ? "Update my score" : "Check my score"}
        </Button>
        <p role="status" className="text-sm text-pencil">
          {problem || (stale ? "The job details changed since the last score." : "")}
        </p>
        {file && (
          <Button variant="link" className="h-auto px-0 sm:ml-auto" onClick={reset}>
            Start over
          </Button>
        )}
      </div>

      {report && file && checked && (
        <div ref={results} tabIndex={-1} aria-label="Your results" className="scroll-mt-4 outline-none">
          <ReportView report={report} file={file} target={checked} />
        </div>
      )}
      <ScoreHistory />
    </div>
  );
}
