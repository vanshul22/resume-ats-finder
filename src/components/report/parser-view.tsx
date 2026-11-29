import { useMemo } from "react";
import type { ResumeFile } from "@/lib/extract/types";
import { parseResumeText } from "@/lib/resume/parse-text";

export function ParserView({ file }: { file: ResumeFile }) {
  const resume = useMemo(() => parseResumeText(file.text), [file.text]);
  const fields: [string, string][] = [
    ["Name", resume.name],
    ["Headline", resume.headline],
    ["Email", resume.contact.email],
    ["Phone", resume.contact.phone],
    ["Location", resume.contact.location],
    ["LinkedIn", resume.contact.linkedin],
    ["Roles", resume.experience.map((e) => [e.title, e.organization].filter(Boolean).join(", ")).join("; ")],
    ["Education", resume.education.map((e) => [e.title, e.organization].filter(Boolean).join(", ")).join("; ")],
    ["Skills", resume.skills.map((g) => g.items).join(", ")],
  ];

  return (
    <div className="grid gap-6">
      <section className="grid gap-2">
        <h3 className="text-base font-semibold">Fields an application form would fill in</h3>
        <p className="text-sm text-pencil">A blank or wrong value here is what you would have to retype on many job sites.</p>
        <dl className="divide-y divide-rule border-y border-rule text-sm">
          {fields.map(([label, value]) => (
            <div key={label} className="grid grid-cols-[6.5rem_1fr] gap-3 py-2">
              <dt className="text-pencil">{label}</dt>
              <dd className={value ? "break-words" : "text-redpen"}>{value || "Not found"}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="grid gap-2">
        <h3 className="text-base font-semibold">Raw text from your file</h3>
        <p className="text-sm text-pencil">
          {file.parserText
            ? "Your file uses columns. This is how software reading straight across the page sees it. Look for sentences that jump between columns."
            : "If words are missing, merged or out of order here, software sees them that way too."}
        </p>
        <pre className="max-h-[32rem] overflow-auto rounded-md border border-rule bg-muted p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap">
          {file.parserText ?? file.text}
        </pre>
      </section>
    </div>
  );
}
