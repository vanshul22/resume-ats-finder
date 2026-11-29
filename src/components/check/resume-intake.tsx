"use client";

import { FileText, LoaderCircle, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { plainSignals } from "@/lib/ats/types";
import { countWords } from "@/lib/resume/parse-text";
import { ACCEPTED, extractResume, ExtractError } from "@/lib/extract";
import { SAMPLE_DESCRIPTION, SAMPLE_RESUME } from "@/lib/sample";
import { useWorkspace } from "@/lib/store";
import { cn } from "@/lib/utils";

export function ResumeIntake() {
  const file = useWorkspace((s) => s.file);
  const setFile = useWorkspace((s) => s.setFile);
  const setTarget = useWorkspace((s) => s.setTarget);
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [pasting, setPasting] = useState(false);
  const [pasted, setPasted] = useState("");

  async function read(chosen: File | undefined) {
    if (!chosen || progress) return;
    setError("");
    setProgress("Opening the file");
    try {
      setFile(await extractResume(chosen, setProgress));
      setPasting(false);
    } catch (cause) {
      const message = cause instanceof ExtractError ? cause.message : "The file could not be read. Try another format.";
      setError(message);
      toast.error(message);
    } finally {
      setProgress("");
      if (input.current) input.current.value = "";
    }
  }

  function loadSample() {
    setFile({ fileName: "Sample resume", text: SAMPLE_RESUME, signals: plainSignals("paste") });
    setTarget({ mode: "jd", jobDescription: SAMPLE_DESCRIPTION, jobTitle: "Frontend Developer" });
    setError("");
    setPasting(false);
  }

  const words = file ? countWords(file.text) : 0;

  return (
    <section aria-labelledby="resume-heading" className="sheet flex flex-col gap-4 p-5 sm:p-6">
      <h2 id="resume-heading" className="text-xl font-bold">
        1. Your resume
      </h2>
      <input ref={input} type="file" accept={ACCEPTED} className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => void read(e.target.files?.[0])} />

      {pasting ? (
        <div className="grid gap-3">
          <Textarea
            aria-label="Resume text"
            autoFocus
            className="max-h-96 min-h-56 bg-paper"
            placeholder="Paste the whole resume, including headings such as Experience and Skills."
            value={pasted}
            onChange={(e) => setPasted(e.target.value)}
          />
          <div className="flex gap-2">
            <Button
              size="lg"
              disabled={pasted.trim().length < 100}
              onClick={() => {
                setFile({ fileName: "Pasted resume", text: pasted.trim(), signals: plainSignals("paste") });
                setPasting(false);
              }}
            >
              Use this text
            </Button>
            <Button size="lg" variant="ghost" onClick={() => setPasting(false)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void read(e.dataTransfer.files[0]);
          }}
          className={cn(
            "flex min-h-56 flex-1 flex-col items-center justify-center gap-3 rounded-md border-2 border-dashed border-input p-6 text-center transition-colors",
            dragging && "border-pen bg-accent",
          )}
        >
          {progress ? (
            <p role="status" className="flex items-center gap-2 font-medium">
              <LoaderCircle className="size-5 animate-spin text-pen" />
              {progress}
            </p>
          ) : file ? (
            <>
              <FileText className="size-8 text-pen" />
              <p className="max-w-full text-base font-semibold break-all">{file.fileName}</p>
              <p className="text-sm text-pencil">
                {words} words read
                {file.signals.pageCount ? ` from ${file.signals.pageCount} ${file.signals.pageCount === 1 ? "page" : "pages"}` : ""}
                {file.signals.usedOcr ? " using picture recognition" : ""}
              </p>
              <Button variant="outline" size="lg" onClick={() => input.current?.click()}>
                Choose a different file
              </Button>
            </>
          ) : (
            <>
              <Upload className="size-8 text-pen" />
              <p className="text-base font-semibold">Drop your resume here</p>
              <p className="max-w-xs text-sm text-pencil">PDF, Word, OpenDocument, RTF, text or a photo, up to 10 MB</p>
              <Button size="lg" className="h-10 px-5" onClick={() => input.current?.click()}>
                Choose file
              </Button>
            </>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-redpen">
          {error}
        </p>
      )}

      {!pasting && !progress && (
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          <Button variant="link" className="h-auto px-0" onClick={() => setPasting(true)}>
            Paste text instead
          </Button>
          <Button variant="link" className="h-auto px-0" onClick={loadSample}>
            Try a sample resume
          </Button>
        </div>
      )}
    </section>
  );
}
