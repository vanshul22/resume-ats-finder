"use client";

import { useId } from "react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface PickerProps<T extends string> {
  label: string;
  value: T | "";
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  placeholder?: string;
  className?: string;
}

/** A labelled select, the only way this app asks someone to choose from a list. */
export function Picker<T extends string>({ label, value, options, onChange, placeholder, className }: PickerProps<T>) {
  const id = useId();
  return (
    <div className={cn("grid gap-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      <Select items={options} value={value || null} onValueChange={(next) => next && onChange(next as T)}>
        <SelectTrigger id={id} className="w-full bg-paper data-[size=default]:h-10">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false} className="max-h-72">
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} className="py-1.5">
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
