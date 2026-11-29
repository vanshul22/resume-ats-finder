"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Picker } from "@/components/picker";
import { Button } from "@/components/ui/button";
import { FIELDS } from "@/lib/ats/taxonomy";
import { useWorkspace } from "@/lib/store";

export function RoleKeywords() {
  const [fieldId, setFieldId] = useState(FIELDS[0].id);
  const [roleId, setRoleId] = useState(FIELDS[0].roles[0].id);
  const setTarget = useWorkspace((s) => s.setTarget);
  const router = useRouter();
  const field = FIELDS.find((f) => f.id === fieldId)!;
  const role = field.roles.find((r) => r.id === roleId) ?? field.roles[0];

  return (
    <div className="sheet grid gap-4 p-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <Picker
          label="Field"
          value={field.id}
          options={FIELDS.map((f) => ({ value: f.id, label: f.name }))}
          onChange={(id) => {
            setFieldId(id);
            setRoleId(FIELDS.find((f) => f.id === id)!.roles[0].id);
          }}
        />
        <Picker label="Role" value={role.id} options={field.roles.map((r) => ({ value: r.id, label: r.title }))} onChange={setRoleId} />
      </div>
      {(
        [
          ["Usually expected", role.core],
          ["Often a plus", role.plus],
        ] as const
      ).map(([title, skills]) => (
        <div key={title} className="grid gap-2">
          <h3 className="font-semibold">{title}</h3>
          <ul className="flex flex-wrap gap-x-3 gap-y-2">
            {skills.map((skill) => (
              <li key={skill}>
                <mark className="found">{skill}</mark>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <Button
        variant="outline"
        size="lg"
        className="justify-self-start"
        onClick={() => {
          setTarget({ mode: "title", fieldId: field.id, roleId: role.id, jobTitle: role.title });
          router.push("/");
        }}
      >
        Check my resume for this role
      </Button>
    </div>
  );
}
