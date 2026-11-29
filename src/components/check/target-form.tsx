"use client";

import { Picker } from "@/components/picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { LIMITS } from "@/lib/ai/shared";
import { FIELDS, findRole, matchRole } from "@/lib/ats/taxonomy";
import type { Mode, Target } from "@/lib/ats/types";
import { useWorkspace } from "@/lib/store";

export const MIN_DESCRIPTION = 80;

/** Why the score cannot be calculated yet, or an empty string when it can. */
export function targetProblem(target: Target): string {
  if (target.mode === "jd" && target.jobDescription.trim().length < MIN_DESCRIPTION) {
    return "Paste the job description, including its requirements.";
  }
  if (target.mode === "title") {
    if (!target.roleId && !target.jobTitle.trim()) return "Choose a role or type a job title.";
    if (!findRole(target.roleId) && !matchRole(target.jobTitle, target.fieldId)) {
      return "That title is not in our list yet. Choose the closest role, or paste a job description.";
    }
  }
  return "";
}

const ANY_ROLE = "other";

export function TargetForm() {
  const target = useWorkspace((s) => s.target);
  const setTarget = useWorkspace((s) => s.setTarget);
  const field = FIELDS.find((f) => f.id === target.fieldId) ?? FIELDS[0];
  const role = findRole(target.roleId)?.role;
  const guessed = !role ? matchRole(target.jobTitle, target.fieldId) : null;

  return (
    <section aria-labelledby="target-heading" className="sheet flex flex-col gap-4 p-5 sm:p-6">
      <h2 id="target-heading" className="text-xl font-bold">
        2. The job you want
      </h2>
      <Tabs value={target.mode} onValueChange={(mode) => setTarget({ mode: mode as Mode })} className="flex-1 gap-4">
        <TabsList className="w-full group-data-horizontal/tabs:h-10">
          <TabsTrigger value="jd">Job description</TabsTrigger>
          <TabsTrigger value="title">Job title</TabsTrigger>
          <TabsTrigger value="general">No job yet</TabsTrigger>
        </TabsList>

        <TabsContent value="jd" className="grid content-start gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="jd-title">Job title (optional)</Label>
            <Input
              id="jd-title"
              className="h-10"
              maxLength={200}
              placeholder="Frontend Developer"
              value={target.jobTitle}
              onChange={(e) => setTarget({ jobTitle: e.target.value })}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="jd-text">Job description</Label>
            <Textarea
              id="jd-text"
              className="max-h-72 min-h-40"
              maxLength={LIMITS.descriptionChars}
              placeholder="Paste the full posting, especially the requirements."
              value={target.jobDescription}
              onChange={(e) => setTarget({ jobDescription: e.target.value })}
            />
          </div>
        </TabsContent>

        <TabsContent value="title" className="grid content-start gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Picker
              label="Field"
              value={field.id}
              options={FIELDS.map((f) => ({ value: f.id, label: f.name }))}
              onChange={(fieldId) => setTarget({ fieldId, roleId: "" })}
            />
            <Picker
              label="Role"
              value={role ? role.id : target.jobTitle ? ANY_ROLE : ""}
              placeholder="Choose a role"
              options={[...field.roles.map((r) => ({ value: r.id, label: r.title })), { value: ANY_ROLE, label: "Something else" }]}
              onChange={(roleId) =>
                setTarget(roleId === ANY_ROLE ? { roleId: "" } : { roleId, jobTitle: findRole(roleId)!.role.title })
              }
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="post-name">Post name, as the employer writes it</Label>
            <Input
              id="post-name"
              className="h-10"
              maxLength={200}
              placeholder="Senior Frontend Engineer"
              value={target.jobTitle}
              onChange={(e) => setTarget({ jobTitle: e.target.value })}
            />
          </div>
          <p className="text-sm text-pencil">
            {role || guessed
              ? `Compared with the skills usually asked of a ${(role ?? guessed)!.title}: ${(role ?? guessed)!.core.join(", ")}.`
              : "A real job description gives a sharper score than a title alone."}
          </p>
        </TabsContent>

        <TabsContent value="general" className="grid content-start gap-3 text-sm text-pencil">
          <p>
            Checks the writing, the sections, your contact details and how readable the file is. Keywords are skipped, because they depend on the job.
          </p>
          <p>Come back with a posting before you apply: keyword match is the largest part of a targeted score.</p>
        </TabsContent>
      </Tabs>
    </section>
  );
}
