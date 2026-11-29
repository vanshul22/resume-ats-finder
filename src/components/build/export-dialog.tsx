"use client";

import { Download, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { exportResume, FORMATS, safeFileName, type ExportFormat } from "@/lib/export";
import { buildBlocks } from "@/lib/export/blocks";
import type { Resume } from "@/lib/resume/schema";
import { useSettings } from "@/lib/store";
import { LayoutOptions } from "./layout-options";

export function ExportDialog({ resume }: { resume: Resume }) {
  const { format, template, paper, order, update } = useSettings();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [fileName, setFileName] = useState("");
  const styled = format === "pdf" || format === "docx";
  const suggested = safeFileName(resume.name);

  async function download() {
    setBusy(true);
    try {
      const { dropped } = await exportResume({
        blocks: buildBlocks(resume, order),
        format,
        template,
        paper,
        fileName: fileName.trim() ? safeFileName(fileName).replace(/-Resume$/, "") : suggested,
      });
      if (dropped) {
        toast.warning(`${dropped} characters are not supported by PDF fonts and were left out. Download Word to keep them.`);
      } else {
        toast.success(`${FORMATS[format].label} downloaded`);
      }
      setOpen(false);
    } catch (error) {
      console.error(error);
      toast.error("The file could not be created. Try another format.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button size="lg" className="h-10 px-5">
            <Download /> Download resume
          </Button>
        }
      />
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto p-6 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Which format do you want?</DialogTitle>
          <DialogDescription>Every option uses one column, standard fonts and real text, so software can read it.</DialogDescription>
        </DialogHeader>

        <fieldset className="grid gap-2 sm:grid-cols-2">
          <legend className="sr-only">File format</legend>
          {(Object.keys(FORMATS) as ExportFormat[]).map((key) => (
            <label
              key={key}
              className="flex cursor-pointer gap-2.5 rounded-md border border-input p-3 has-checked:border-pen has-checked:bg-accent has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
            >
              <input type="radio" name="format" className="mt-0.5 accent-(--pen)" checked={format === key} onChange={() => update({ format: key })} />
              <span>
                <span className="block font-semibold">{FORMATS[key].label}</span>
                <span className="block text-xs text-pencil">{FORMATS[key].hint}</span>
              </span>
            </label>
          ))}
        </fieldset>

        <LayoutOptions styled={styled} />

        <div className="grid gap-1.5">
          <Label htmlFor="file-name">File name</Label>
          <div className="flex items-center gap-2">
            <Input id="file-name" className="h-9" placeholder={suggested} value={fileName} onChange={(e) => setFileName(e.target.value)} />
            <span className="text-pencil">.{format}</span>
          </div>
        </div>

        <Button size="lg" className="h-11 text-base" disabled={busy} onClick={() => void download()}>
          {busy ? <LoaderCircle className="animate-spin" /> : <Download />}
          Download {FORMATS[format].label}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
