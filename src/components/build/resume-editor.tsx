"use client";

import { ArrowUp, ChevronRight, Plus, Trash2 } from "lucide-react";
import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { emptyEntry, type Resume, type ResumeEntry } from "@/lib/resume/schema";

type Change = (resume: Resume) => void;

function Field({ label, value, onChange, multiline, hint }: { label: string; value: string; onChange: (value: string) => void; multiline?: boolean; hint?: string }) {
  const id = useId();
  return (
    <div className="grid content-start gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {multiline ? (
        <Textarea id={id} className="min-h-24" value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <Input id={id} className="h-9" value={value} onChange={(e) => onChange(e.target.value)} />
      )}
      {hint && <p className="text-xs text-pencil">{hint}</p>}
    </div>
  );
}

function Section({ title, count, open, children }: { title: string; count?: number; open?: boolean; children: React.ReactNode }) {
  return (
    <details className="group sheet" open={open}>
      <summary className="flex list-none items-center gap-2 p-4 [&::-webkit-details-marker]:hidden">
        <ChevronRight className="size-4 text-pencil transition-transform group-open:rotate-90" />
        <h2 className="text-base font-bold">{title}</h2>
        {count !== undefined && <span className="text-sm text-pencil">{count || "empty"}</span>}
      </summary>
      <div className="grid gap-4 px-4 pb-4">{children}</div>
    </details>
  );
}

const replaceAt = <T,>(items: T[], index: number, value: T) => items.map((item, i) => (i === index ? value : item));
const removeAt = <T,>(items: T[], index: number) => items.filter((_, i) => i !== index);
const moveUp = <T,>(items: T[], index: number) =>
  items.map((item, i) => (i === index - 1 ? items[index] : i === index ? items[index - 1] : item));

function RowActions({ name, index, onUp, onRemove }: { name: string; index: number; onUp?: () => void; onRemove: () => void }) {
  return (
    <div className="flex justify-end gap-1">
      {onUp && index > 0 && (
        <Button variant="ghost" size="sm" onClick={onUp}>
          <ArrowUp /> Move up
        </Button>
      )}
      <Button variant="ghost" size="sm" className="text-redpen" onClick={onRemove} aria-label={`Remove ${name}`}>
        <Trash2 /> Remove
      </Button>
    </div>
  );
}

function Entries({
  items,
  onChange,
  noun,
  labels,
}: {
  items: ResumeEntry[];
  onChange: (items: ResumeEntry[]) => void;
  noun: string;
  labels: { title: string; organization: string };
}) {
  return (
    <>
      {items.map((entry, index) => {
        const set = (patch: Partial<ResumeEntry>) => onChange(replaceAt(items, index, { ...entry, ...patch }));
        return (
          <fieldset key={index} className="grid gap-3 border-t border-rule pt-4 sm:grid-cols-2">
            <legend className="sr-only">
              {noun} {index + 1}
            </legend>
            <Field label={labels.title} value={entry.title} onChange={(title) => set({ title })} />
            <Field label={labels.organization} value={entry.organization} onChange={(organization) => set({ organization })} />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Start" value={entry.start} onChange={(start) => set({ start })} />
              <Field label="End" value={entry.end} onChange={(end) => set({ end })} />
            </div>
            <Field label="Location" value={entry.location} onChange={(location) => set({ location })} />
            <div className="sm:col-span-2">
              <Field
                label="Bullet points, one per line"
                multiline
                value={entry.bullets.join("\n")}
                onChange={(value) => set({ bullets: value.split("\n") })}
              />
            </div>
            <div className="sm:col-span-2">
              <RowActions
                name={entry.title || `${noun} ${index + 1}`}
                index={index}
                onUp={() => onChange(moveUp(items, index))}
                onRemove={() => onChange(removeAt(items, index))}
              />
            </div>
          </fieldset>
        );
      })}
      <Button variant="outline" size="lg" className="justify-self-start" onClick={() => onChange([...items, emptyEntry()])}>
        <Plus /> Add {noun.toLowerCase()}
      </Button>
    </>
  );
}

export function ResumeEditor({ resume, onChange }: { resume: Resume; onChange: Change }) {
  const set = (patch: Partial<Resume>) => onChange({ ...resume, ...patch });
  const contact = (patch: Partial<Resume["contact"]>) => set({ contact: { ...resume.contact, ...patch } });

  return (
    <div className="grid gap-3">
      <Section title="Name and contact" open>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Full name" value={resume.name} onChange={(name) => set({ name })} />
          <Field label="Headline" value={resume.headline} onChange={(headline) => set({ headline })} />
          <Field label="Email" value={resume.contact.email} onChange={(email) => contact({ email })} />
          <Field label="Phone" value={resume.contact.phone} onChange={(phone) => contact({ phone })} />
          <Field label="City and country" value={resume.contact.location} onChange={(location) => contact({ location })} />
          <Field label="LinkedIn" value={resume.contact.linkedin} onChange={(linkedin) => contact({ linkedin })} />
          <Field label="GitHub" value={resume.contact.github} onChange={(github) => contact({ github })} />
          <Field label="Website" value={resume.contact.website} onChange={(website) => contact({ website })} />
        </div>
      </Section>

      <Section title="Summary" open>
        <Field label="Two or three lines about you" multiline value={resume.summary} onChange={(summary) => set({ summary })} />
      </Section>

      <Section title="Skills" count={resume.skills.length} open>
        {resume.skills.map((group, index) => {
          const update = (patch: Partial<typeof group>) => set({ skills: replaceAt(resume.skills, index, { ...group, ...patch }) });
          return (
            <div key={index} className="grid gap-3 border-t border-rule pt-4 sm:grid-cols-[10rem_1fr]">
              <Field label="Group name" value={group.label} onChange={(label) => update({ label })} />
              <Field label="Skills, separated by commas" value={group.items} onChange={(items) => update({ items })} />
              <div className="sm:col-span-2">
                <RowActions name={group.label || "skill group"} index={index} onRemove={() => set({ skills: removeAt(resume.skills, index) })} />
              </div>
            </div>
          );
        })}
        <Button variant="outline" size="lg" className="justify-self-start" onClick={() => set({ skills: [...resume.skills, { label: "", items: "" }] })}>
          <Plus /> Add skill group
        </Button>
      </Section>

      <Section title="Experience" count={resume.experience.length} open>
        <Entries items={resume.experience} onChange={(experience) => set({ experience })} noun="Role" labels={{ title: "Job title", organization: "Company" }} />
      </Section>

      <Section title="Projects" count={resume.projects.length}>
        <Entries items={resume.projects} onChange={(projects) => set({ projects })} noun="Project" labels={{ title: "Project name", organization: "Client or context" }} />
      </Section>

      <Section title="Education" count={resume.education.length}>
        <Entries items={resume.education} onChange={(education) => set({ education })} noun="Qualification" labels={{ title: "Degree", organization: "School or university" }} />
      </Section>

      <Section title="Certifications" count={resume.certifications.length}>
        <Field label="One per line" multiline value={resume.certifications.join("\n")} onChange={(v) => set({ certifications: v ? v.split("\n") : [] })} />
      </Section>

      <Section title="Other sections" count={resume.extras.length}>
        {resume.extras.map((extra, index) => {
          const update = (patch: Partial<typeof extra>) => set({ extras: replaceAt(resume.extras, index, { ...extra, ...patch }) });
          return (
            <div key={index} className="grid gap-3 border-t border-rule pt-4">
              <Field label="Heading" value={extra.title} onChange={(title) => update({ title })} />
              <Field label="Lines" multiline value={extra.lines.join("\n")} onChange={(v) => update({ lines: v.split("\n") })} />
              <RowActions name={extra.title || "section"} index={index} onRemove={() => set({ extras: removeAt(resume.extras, index) })} />
            </div>
          );
        })}
        <Button variant="outline" size="lg" className="justify-self-start" onClick={() => set({ extras: [...resume.extras, { title: "Achievements", lines: [] }] })}>
          <Plus /> Add section
        </Button>
      </Section>
    </div>
  );
}
