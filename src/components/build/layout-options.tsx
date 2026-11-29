"use client";

import { Picker } from "@/components/picker";
import { SECTION_ORDERS, type SectionOrder } from "@/lib/export/blocks";
import { PAPER, TEMPLATES, type PaperSize, type TemplateId } from "@/lib/export/styles";
import { useSettings } from "@/lib/store";

const options = <T extends string>(record: Record<T, { label: string }>) =>
  (Object.keys(record) as T[]).map((value) => ({ value, label: record[value].label }));

/** Shared by the preview toolbar and the download dialog. */
export function LayoutOptions({ styled = true }: { styled?: boolean }) {
  const { template, paper, order, update } = useSettings();
  return (
    <div className="grid gap-3">
      <div className="grid gap-3 sm:grid-cols-3">
        {styled && (
          <Picker<TemplateId> label="Layout" value={template} options={options(TEMPLATES)} onChange={(value) => update({ template: value })} />
        )}
        <Picker<SectionOrder> label="Section order" value={order} options={options(SECTION_ORDERS)} onChange={(value) => update({ order: value })} />
        {styled && <Picker<PaperSize> label="Paper" value={paper} options={options(PAPER)} onChange={(value) => update({ paper: value })} />}
      </div>
      <p className="text-xs text-pencil">
        {styled ? `${TEMPLATES[template].hint} ` : ""}
        {SECTION_ORDERS[order].hint}.
      </p>
    </div>
  );
}
