"use client";

import { ChevronUp, ChevronDown, Copy, Trash2, GripVertical } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MediaImageInput } from "@/features/media/components/media-image-input";
import { blockLabel, CALLOUT_VARIANTS, type Block } from "@/features/blog/lib/blocks";
import { str, strList } from "@/features/blog/lib/content";

type Data = Record<string, unknown>;

export function BlockCard({
  block,
  index,
  total,
  onChange,
  onMove,
  onDuplicate,
  onDelete,
}: {
  block: Block;
  index: number;
  total: number;
  onChange: (data: Data) => void;
  onMove: (index: number, dir: -1 | 1) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const set = (patch: Data) => onChange({ ...block.data, ...patch });

  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2">
        <div className="flex items-center gap-2">
          <div className="flex flex-col text-muted-foreground">
            <button type="button" aria-label="Move up" disabled={index === 0} onClick={() => onMove(index, -1)} className="hover:text-foreground disabled:opacity-30">
              <ChevronUp className="size-4" />
            </button>
            <button type="button" aria-label="Move down" disabled={index === total - 1} onClick={() => onMove(index, 1)} className="hover:text-foreground disabled:opacity-30">
              <ChevronDown className="size-4" />
            </button>
          </div>
          <GripVertical className="size-4 text-muted-foreground/40" />
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{blockLabel(block.type)}</span>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Duplicate block" onClick={onDuplicate}>
            <Copy className="size-3.5" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Delete block" onClick={onDelete} className="text-destructive hover:text-destructive">
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>

      <div className="space-y-3 p-3">
        <BlockFields block={block} set={set} />
      </div>
    </div>
  );
}

function BlockFields({ block, set }: { block: Block; set: (patch: Data) => void }) {
  const d = block.data;
  switch (block.type) {
    case "heading":
      return (
        <div className="flex gap-2">
          <Select value={String(typeof d.level === "number" ? d.level : 2)} onValueChange={(v) => v && set({ level: Number(v) })}>
            <SelectTrigger className="w-24 shrink-0">
              <SelectValue>{(v: string | null) => (v ? `H${v}` : "H2")}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {[2, 3, 4].map((l) => (
                <SelectItem key={l} value={String(l)}>H{l}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input value={str(d, "text")} onChange={(e) => set({ text: e.target.value })} placeholder="Heading text" />
        </div>
      );

    case "paragraph":
      return <Textarea rows={3} value={str(d, "text")} onChange={(e) => set({ text: e.target.value })} placeholder="Write a paragraph…" />;

    case "list":
      return (
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <input type="checkbox" checked={d.ordered === true} onChange={(e) => set({ ordered: e.target.checked })} />
            Numbered list
          </label>
          <Textarea
            rows={4}
            value={strList(d, "items").join("\n")}
            onChange={(e) => set({ items: e.target.value.split(/\r?\n/).map((x) => x.trim()).filter(Boolean) })}
            placeholder="One item per line"
          />
        </div>
      );

    case "quote":
      return (
        <div className="space-y-2">
          <Textarea rows={2} value={str(d, "text")} onChange={(e) => set({ text: e.target.value })} placeholder="Quote text" />
          <Input value={str(d, "cite")} onChange={(e) => set({ cite: e.target.value })} placeholder="Attribution (optional)" />
        </div>
      );

    case "callout":
      return (
        <div className="space-y-2">
          <Select value={str(d, "variant", "info")} onValueChange={(v) => v && set({ variant: v })}>
            <SelectTrigger className="w-40">
              <SelectValue>{(v: string | null) => (v ? v[0].toUpperCase() + v.slice(1) : "Info")}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {CALLOUT_VARIANTS.map((variant) => (
                <SelectItem key={variant} value={variant}>{variant[0].toUpperCase() + variant.slice(1)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input value={str(d, "title")} onChange={(e) => set({ title: e.target.value })} placeholder="Callout title (optional)" />
          <Textarea rows={2} value={str(d, "text")} onChange={(e) => set({ text: e.target.value })} placeholder="Callout text" />
        </div>
      );

    case "code":
      return (
        <div className="space-y-2">
          <Input value={str(d, "language", "ts")} onChange={(e) => set({ language: e.target.value })} placeholder="Language (e.g. ts, bash)" className="w-40" />
          <Textarea rows={6} value={str(d, "code")} onChange={(e) => set({ code: e.target.value })} placeholder="Paste code…" className="font-mono text-xs" />
        </div>
      );

    case "image":
      return (
        <div className="space-y-2">
          <MediaImageInput value={str(d, "url")} onChange={(url) => set({ url })} label="Image" />
          <Input value={str(d, "alt")} onChange={(e) => set({ alt: e.target.value })} placeholder="Alt text" />
          <Input value={str(d, "caption")} onChange={(e) => set({ caption: e.target.value })} placeholder="Caption (optional)" />
        </div>
      );

    case "video":
      return (
        <div className="space-y-2">
          <Input value={str(d, "url")} onChange={(e) => set({ url: e.target.value })} placeholder="YouTube/Vimeo URL or file URL" />
          <Input value={str(d, "caption")} onChange={(e) => set({ caption: e.target.value })} placeholder="Caption (optional)" />
        </div>
      );

    case "button":
      return (
        <div className="grid grid-cols-2 gap-2">
          <Input value={str(d, "label")} onChange={(e) => set({ label: e.target.value })} placeholder="Button label" />
          <Input value={str(d, "href")} onChange={(e) => set({ href: e.target.value })} placeholder="Link URL" />
        </div>
      );

    case "embed":
      return <Input value={str(d, "url")} onChange={(e) => set({ url: e.target.value })} placeholder="Embed URL (iframe)" />;

    case "table":
      return <TableEditor data={d} set={set} />;

    case "hr":
      return <p className="text-xs text-muted-foreground">A horizontal divider will render here.</p>;

    default:
      return null;
  }
}

function TableEditor({ data, set }: { data: Data; set: (patch: Data) => void }) {
  const headers = strList(data, "headers");
  const rows: string[][] = Array.isArray(data.rows)
    ? (data.rows as unknown[]).map((r) => (Array.isArray(r) ? r.map((c) => (typeof c === "string" ? c : "")) : []))
    : [];
  const cols = Math.max(headers.length, 1);

  function setHeader(i: number, v: string) {
    const next = headers.slice();
    next[i] = v;
    set({ headers: next });
  }
  function setCell(r: number, c: number, v: string) {
    const next = rows.map((row) => row.slice());
    while (next[r].length < cols) next[r].push("");
    next[r][c] = v;
    set({ rows: next });
  }
  function addRow() {
    set({ rows: [...rows, Array.from({ length: cols }, () => "")] });
  }
  function addCol() {
    set({ headers: [...headers, `Column ${cols + 1}`], rows: rows.map((r) => [...r, ""]) });
  }

  return (
    <div className="space-y-2 overflow-x-auto">
      <div className="flex gap-2">
        {headers.map((h, i) => (
          <Input key={i} value={h} onChange={(e) => setHeader(i, e.target.value)} className="min-w-32" placeholder={`Header ${i + 1}`} />
        ))}
      </div>
      {rows.map((row, r) => (
        <div key={r} className="flex gap-2">
          {Array.from({ length: cols }).map((_, c) => (
            <Input key={c} value={row[c] ?? ""} onChange={(e) => setCell(r, c, e.target.value)} className="min-w-32" placeholder="" />
          ))}
        </div>
      ))}
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" onClick={addRow}>Add row</Button>
        <Button type="button" variant="outline" size="sm" onClick={addCol}>Add column</Button>
      </div>
    </div>
  );
}
