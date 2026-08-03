"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronUp,
  ChevronDown,
  Eye,
  EyeOff,
  Copy,
  Trash2,
  Save,
  LoaderCircle,
  Check,
  Plus,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  getSectionDefinition,
  sectionLabel,
  type SectionField,
} from "@/features/cms/lib/sections";
import { MediaImageInput } from "@/features/media/components/media-image-input";
import type { SectionModel } from "@/features/cms/types";
import {
  updateSectionAction,
  setSectionPublishedAction,
  duplicateSectionAction,
  deleteSectionAction,
} from "@/features/cms/actions/page-actions";

type Content = Record<string, unknown>;

function asString(v: unknown): string {
  return typeof v === "string" ? v : "";
}
function asList(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
}
function asRows(v: unknown): Content[] {
  return Array.isArray(v) ? v.filter((x): x is Content => !!x && typeof x === "object") : [];
}

export function SectionCard({
  section,
  index,
  total,
  onMove,
  structureLocked = false,
}: {
  section: SectionModel;
  index: number;
  total: number;
  onMove: (index: number, dir: -1 | 1) => void;
  structureLocked?: boolean;
}) {
  const router = useRouter();
  const def = getSectionDefinition(section.type);
  const [content, setContent] = useState<Content>(section.content);
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function setField(key: string, value: unknown) {
    setContent((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
    setSaved(false);
  }

  function save() {
    setError(null);
    startTransition(async () => {
      const result = await updateSectionAction(section.id, content);
      if (result.ok) {
        setDirty(false);
        setSaved(true);
        router.refresh();
      } else {
        setError(result.error ?? "Failed to save.");
      }
    });
  }

  function lifecycle(fn: () => Promise<{ ok: boolean; error?: string }>) {
    setError(null);
    startTransition(async () => {
      const result = await fn();
      if (result.ok) router.refresh();
      else setError(result.error ?? "Action failed.");
    });
  }

  if (!def) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card p-4 text-sm text-muted-foreground">
        Unknown section type: {section.type}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          {!structureLocked && <div className="flex flex-col">
            <button
              type="button"
              aria-label="Move up"
              disabled={index === 0 || isPending}
              onClick={() => onMove(index, -1)}
              className="text-muted-foreground hover:text-foreground disabled:opacity-30"
            >
              <ChevronUp className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Move down"
              disabled={index === total - 1 || isPending}
              onClick={() => onMove(index, 1)}
              className="text-muted-foreground hover:text-foreground disabled:opacity-30"
            >
              <ChevronDown className="size-4" />
            </button>
          </div>}
          <div>
            <p className="text-sm font-semibold text-foreground">{sectionLabel(section.type)}</p>
            <p className="text-xs text-muted-foreground">
              {def.description}
              {!section.isPublished && (
                <span className="ml-2 rounded bg-muted px-1.5 py-0.5 text-[0.65rem]">Hidden</span>
              )}
            </p>
          </div>
        </div>
        {!structureLocked && <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label={section.isPublished ? "Hide section" : "Show section"}
            disabled={isPending}
            onClick={() =>
              lifecycle(() => setSectionPublishedAction(section.id, !section.isPublished))
            }
          >
            {section.isPublished ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Duplicate section"
            disabled={isPending}
            onClick={() => lifecycle(() => duplicateSectionAction(section.id))}
          >
            <Copy className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Delete section"
            disabled={isPending}
            onClick={() => lifecycle(() => deleteSectionAction(section.id))}
            className="text-destructive hover:text-destructive"
          >
            <Trash2 className="size-4" />
          </Button>
        </div>}
      </div>

      <div className="space-y-4 p-4">
        {def.fields.map((field) => (
          <FieldEditor
            key={field.key}
            field={field}
            content={content}
            setField={setField}
            sectionId={section.id}
          />
        ))}

        {error && <p className="text-xs text-destructive">{error}</p>}

        <div className="flex items-center gap-2">
          <Button size="sm" onClick={save} disabled={isPending || !dirty}>
            {isPending ? (
              <LoaderCircle className="size-3.5 animate-spin" />
            ) : (
              <Save className="size-3.5" />
            )}
            Save section
          </Button>
          {saved && !dirty && (
            <span className="inline-flex items-center gap-1 text-xs text-success">
              <Check className="size-3.5" />
              Saved
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function FieldEditor({
  field,
  content,
  setField,
  sectionId,
}: {
  field: SectionField;
  content: Content;
  setField: (key: string, value: unknown) => void;
  sectionId: string;
}) {
  if (field.type === "image") {
    return (
      <div className="space-y-1.5">
        <Label>{field.label}</Label>
        <MediaImageInput
          value={asString(content[field.key])}
          onChange={(url) => setField(field.key, url)}
          usage={{ entityType: "CmsSection", entityId: sectionId, field: field.key }}
          label={field.label}
        />
      </div>
    );
  }

  if (field.type === "repeater") {
    const items = asRows(content[field.key]);
    return (
      <div className="space-y-2">
        <Label>{field.label}</Label>
        <div className="space-y-3">
          {items.map((row, i) => (
            <div key={i} className="rounded-lg border border-border bg-background p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  {field.itemLabel} {i + 1}
                </span>
                <button
                  type="button"
                  aria-label="Remove item"
                  onClick={() => {
                    const next = items.slice();
                    next.splice(i, 1);
                    setField(field.key, next);
                  }}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <X className="size-4" />
                </button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {field.fields.map((sub) => (
                  <div key={sub.key} className="space-y-1">
                    <Label className="text-xs">{sub.label}</Label>
                    {sub.type === "image" ? (
                      <MediaImageInput
                        value={asString(row[sub.key])}
                        onChange={(url) => {
                          const next = items.slice();
                          next[i] = { ...next[i], [sub.key]: url };
                          setField(field.key, next);
                        }}
                        usage={{
                          entityType: "CmsSection",
                          entityId: sectionId,
                          field: `${field.key}.${i}.${sub.key}`,
                        }}
                        label={sub.label}
                      />
                    ) : sub.type === "textarea" ? (
                      <Textarea
                        rows={2}
                        value={asString(row[sub.key])}
                        placeholder={sub.placeholder}
                        onChange={(e) => {
                          const next = items.slice();
                          next[i] = { ...next[i], [sub.key]: e.target.value };
                          setField(field.key, next);
                        }}
                      />
                    ) : (
                      <Input
                        value={asString(row[sub.key])}
                        placeholder={sub.placeholder}
                        onChange={(e) => {
                          const next = items.slice();
                          next[i] = { ...next[i], [sub.key]: e.target.value };
                          setField(field.key, next);
                        }}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setField(field.key, [...items, {}])}
        >
          <Plus className="size-3.5" />
          Add {field.itemLabel.toLowerCase()}
        </Button>
      </div>
    );
  }

  if (field.type === "list") {
    const value = asList(content[field.key]).join("\n");
    return (
      <div className="space-y-1.5">
        <Label htmlFor={field.key}>{field.label}</Label>
        <Textarea
          id={field.key}
          rows={4}
          value={value}
          placeholder="One item per line"
          onChange={(e) =>
            setField(
              field.key,
              e.target.value.split(/\r?\n/).map((x) => x.trim()).filter(Boolean)
            )
          }
        />
        {field.help && <p className="text-xs text-muted-foreground">{field.help}</p>}
      </div>
    );
  }

  const isMultiline = field.type === "textarea" || field.type === "richtext";
  return (
    <div className="space-y-1.5">
      <Label htmlFor={field.key}>{field.label}</Label>
      {isMultiline ? (
        <Textarea
          id={field.key}
          rows={field.type === "richtext" ? 6 : 3}
          value={asString(content[field.key])}
          placeholder={field.placeholder}
          onChange={(e) => setField(field.key, e.target.value)}
        />
      ) : (
        <Input
          id={field.key}
          value={asString(content[field.key])}
          placeholder={field.placeholder}
          onChange={(e) => setField(field.key, e.target.value)}
        />
      )}
      {field.help && <p className="text-xs text-muted-foreground">{field.help}</p>}
    </div>
  );
}
