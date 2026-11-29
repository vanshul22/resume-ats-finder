"use client";

import { Copy, Download, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AiSettings } from "@/components/ai-settings";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { callAi } from "@/lib/ai/client";
import { LIMITS, type AiResponse, type AiTask } from "@/lib/ai/shared";
import type { Target } from "@/lib/ats/types";
import { exportResume, safeFileName, type ExportFormat } from "@/lib/export";
import { letterBlocks } from "@/lib/export/blocks";
import type { Resume } from "@/lib/resume/schema";
import { useSettings, useWorkspace } from "@/lib/store";
import { useAi } from "@/lib/use-ai";

interface Props {
  resume: Resume;
  /** Null until there is a job to tailor towards. */
  target: Target | null;
  targetTitle: string;
}

export function ClaudeTools({ resume, target, targetTitle }: Props) {
  const { ready, model, credentials } = useAi();
  const file = useWorkspace((s) => s.file);
  const setDraft = useWorkspace((s) => s.setDraft);
  const { template, paper } = useSettings();
  const [busy, setBusy] = useState<AiTask | null>(null);
  const [tailored, setTailored] = useState<AiResponse<"tailor"> | null>(null);
  const [letter, setLetter] = useState<string | null>(null);

  if (!ready) {
    return (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
        <p className="text-pencil">Claude can rewrite this resume for the job and draft a cover letter.</p>
        <AiSettings trigger={<Button variant="outline" size="lg">Add a Claude key</Button>} />
      </div>
    );
  }

  const aiTarget = {
    mode: target?.mode ?? "general",
    jobTitle: targetTitle,
    jobDescription: target?.mode === "jd" ? target.jobDescription : "",
  } as const;

  async function run<T>(task: AiTask, work: () => Promise<T>, done: (value: T) => void) {
    setBusy(task);
    try {
      done(await work());
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The request failed. Try again.");
    } finally {
      setBusy(null);
    }
  }

  /** Every replacement of the person's text can be taken back. */
  function replaceDraft(next: Resume, message: string) {
    const previous = resume;
    setDraft(next);
    toast.success(message, { action: { label: "Undo", onClick: () => setDraft(previous) }, duration: 10_000 });
  }

  async function downloadLetter(format: ExportFormat) {
    if (!letter) return;
    await exportResume({
      blocks: letterBlocks(resume, letter),
      format,
      template,
      paper,
      fileName: safeFileName(resume.name).replace(/Resume$/, "Cover-Letter"),
    });
  }

  const label = (task: AiTask, idle: string) => (
    <>
      {busy === task && <LoaderCircle className="animate-spin" />}
      {idle}
    </>
  );

  return (
    <div className="flex flex-wrap gap-2">
      {file && (
        <Button
          variant="outline"
          size="lg"
          disabled={busy !== null}
          onClick={() =>
            void run(
              "parse",
              () => callAi("parse", { model, target: aiTarget, resumeText: file.text.slice(0, LIMITS.resumeChars) }, credentials),
              (next) => replaceDraft(next, "Fields refilled from your file"),
            )
          }
        >
          {label("parse", "Re-read my file with Claude")}
        </Button>
      )}
      <Button
        variant="outline"
        size="lg"
        disabled={busy !== null || !target}
        title={target ? undefined : "Add a job on the Check page first"}
        onClick={() => void run("tailor", () => callAi("tailor", { model, target: aiTarget, resume }, credentials), setTailored)}
      >
        {label("tailor", "Tailor to this job")}
      </Button>
      <Button
        variant="outline"
        size="lg"
        disabled={busy !== null || !target}
        title={target ? undefined : "Add a job on the Check page first"}
        onClick={() =>
          void run("cover-letter", () => callAi("cover-letter", { model, target: aiTarget, resume }, credentials), (r) => setLetter(r.letter))
        }
      >
        {label("cover-letter", "Write a cover letter")}
      </Button>
      {busy && (
        <p role="status" className="w-full text-sm text-pencil">
          Claude is working. This can take a minute.
        </p>
      )}

      <Dialog open={tailored !== null} onOpenChange={(open) => !open && setTailored(null)}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] gap-4 overflow-y-auto p-6 sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Check the changes before using them</DialogTitle>
            <DialogDescription>Read every line. Keep only what is true and what you can explain in an interview.</DialogDescription>
          </DialogHeader>
          <ul className="grid list-disc gap-1.5 pl-5">
            {tailored?.changes.map((change, index) => <li key={index}>{change}</li>)}
          </ul>
          {Boolean(tailored?.questions.length) && (
            <div className="grid gap-1.5 border-l-2 border-redpen/50 pl-3">
              <h3 className="font-semibold">Facts that would make it stronger</h3>
              <ul className="grid gap-1 text-pencil">
                {tailored?.questions.map((question, index) => <li key={index}>{question}</li>)}
              </ul>
            </div>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="ghost" size="lg" onClick={() => setTailored(null)}>
              Keep mine
            </Button>
            <Button
              size="lg"
              onClick={() => {
                if (tailored) replaceDraft(tailored.resume, "Tailored version applied");
                setTailored(null);
              }}
            >
              Use this version
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={letter !== null} onOpenChange={(open) => !open && setLetter(null)}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] gap-4 overflow-y-auto p-6 sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Cover letter</DialogTitle>
            <DialogDescription>Edit it until it sounds like you.</DialogDescription>
          </DialogHeader>
          <Textarea aria-label="Cover letter text" className="max-h-[45dvh] min-h-64 leading-relaxed" value={letter ?? ""} onChange={(e) => setLetter(e.target.value)} />
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="lg"
              onClick={() =>
                void navigator.clipboard.writeText(letter ?? "").then(
                  () => toast.success("Copied"),
                  () => toast.error("Copying is blocked in this browser."),
                )
              }
            >
              <Copy /> Copy
            </Button>
            <Button size="lg" onClick={() => void downloadLetter("pdf")}>
              <Download /> PDF
            </Button>
            <Button size="lg" onClick={() => void downloadLetter("docx")}>
              <Download /> Word
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
