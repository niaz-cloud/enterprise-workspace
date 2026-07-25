"use client";

import { useState } from "react";
import { X, Plus, LoaderCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  error?: string[];
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint && !error?.length && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error?.length ? <p className="text-xs text-destructive">{error[0]}</p> : null}
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  error,
  hint,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string[];
  hint?: string;
  type?: string;
  placeholder?: string;
}) {
  return (
    <Field label={label} error={error} hint={hint}>
      <Input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </Field>
  );
}

export function TextAreaField({
  label,
  value,
  onChange,
  error,
  hint,
  rows = 4,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string[];
  hint?: string;
  rows?: number;
}) {
  return (
    <Field label={label} error={error} hint={hint}>
      <Textarea value={value} onChange={(e) => onChange(e.target.value)} rows={rows} />
    </Field>
  );
}

export function NumberField({
  label,
  value,
  onChange,
  error,
  hint,
  min,
  max,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  error?: string[];
  hint?: string;
  min?: number;
  max?: number;
}) {
  return (
    <Field label={label} error={error} hint={hint}>
      <Input
        type="number"
        min={min}
        max={max}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </Field>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  error,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  error?: string[];
  hint?: string;
}) {
  return (
    <Field label={label} error={error} hint={hint}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function ToggleRow({
  label,
  description,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">{label}</p>
        {description && <p className="text-xs text-muted-foreground">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-50",
          checked ? "bg-primary" : "bg-muted-foreground/30"
        )}
      >
        <span className={cn("inline-block size-5 rounded-full bg-white shadow transition-transform", checked ? "translate-x-5" : "translate-x-0.5")} />
      </button>
    </div>
  );
}

/** Editable list of string chips (keywords, core values). */
export function TagListField({
  label,
  values,
  onChange,
  hint,
  placeholder = "Type and press Enter",
}: {
  label: string;
  values: string[];
  onChange: (v: string[]) => void;
  hint?: string;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");
  function add() {
    const v = draft.trim();
    if (v && !values.includes(v)) onChange([...values, v]);
    setDraft("");
  }
  return (
    <Field label={label} hint={hint}>
      <div className="flex flex-wrap gap-1.5 rounded-lg border border-border bg-background p-2">
        {values.map((v) => (
          <span key={v} className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs text-foreground">
            {v}
            <button type="button" aria-label={`Remove ${v}`} onClick={() => onChange(values.filter((x) => x !== v))}>
              <X className="size-3 text-muted-foreground hover:text-destructive" />
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder={placeholder}
          className="min-w-32 flex-1 bg-transparent px-1 text-sm outline-none"
        />
      </div>
    </Field>
  );
}

export function SubmitBar({ dirty, pending }: { dirty: boolean; pending: boolean }) {
  return (
    <div
      className={cn(
        "flex items-center justify-end gap-3 border-t border-border pt-4",
        dirty && "sticky bottom-0 -mx-6 mt-2 bg-background/95 px-6 pb-4 backdrop-blur-sm"
      )}
    >
      {dirty && <span className="text-xs text-warning">Unsaved changes</span>}
      <Button type="submit" disabled={!dirty || pending}>
        {pending && <LoaderCircle className="size-4 animate-spin" />}
        Save changes
      </Button>
    </div>
  );
}

/** Editable list of {label,value} statistics. */
export function StatsField({
  label,
  values,
  onChange,
}: {
  label: string;
  values: { label: string; value: string }[];
  onChange: (v: { label: string; value: string }[]) => void;
}) {
  return (
    <Field label={label} hint="e.g. “200+” / “Engineers”">
      <div className="space-y-2">
        {values.map((stat, i) => (
          <div key={i} className="flex gap-2">
            <Input
              value={stat.value}
              onChange={(e) => onChange(values.map((s, j) => (j === i ? { ...s, value: e.target.value } : s)))}
              placeholder="200+"
              className="w-28"
            />
            <Input
              value={stat.label}
              onChange={(e) => onChange(values.map((s, j) => (j === i ? { ...s, label: e.target.value } : s)))}
              placeholder="Engineers"
            />
            <Button type="button" variant="ghost" size="icon" aria-label="Remove stat" onClick={() => onChange(values.filter((_, j) => j !== i))}>
              <X className="size-4" />
            </Button>
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={() => onChange([...values, { label: "", value: "" }])}>
          <Plus className="size-3.5" />
          Add statistic
        </Button>
      </div>
    </Field>
  );
}
