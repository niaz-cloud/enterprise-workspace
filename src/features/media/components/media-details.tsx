"use client";

import { useEffect, useState, useTransition } from "react";
import {
  Check,
  Download,
  Trash2,
  RefreshCw,
  ArchiveRestore,
  Save,
  LoaderCircle,
  X,
  Link2,
  Hash,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MediaThumb } from "@/features/media/components/media-thumb";
import { useMediaUpload } from "@/features/media/hooks/use-media-upload";
import { formatBytes, MEDIA_KIND_LABELS } from "@/features/media/lib/mime";
import type { MediaModel, MediaFolderModel, MediaUsageModel } from "@/features/media/types";
import {
  updateMediaAction,
  moveMediaAction,
  setMediaTagsAction,
  deleteMediaAction,
  restoreMediaAction,
  purgeMediaAction,
} from "@/features/media/actions/media-actions";

const NO_FOLDER = "__none__";

export function MediaDetails({
  media,
  folders,
  onClose,
  onChanged,
}: {
  media: MediaModel;
  folders: MediaFolderModel[];
  onClose: () => void;
  onChanged: () => void;
}) {
  const [filename, setFilename] = useState(media.filename);
  const [alt, setAlt] = useState(media.alt ?? "");
  const [caption, setCaption] = useState(media.caption ?? "");
  const [tags, setTags] = useState(media.tags.map((t) => t.name).join(", "));
  const [usage, setUsage] = useState<MediaUsageModel[]>([]);
  const [copied, setCopied] = useState<"url" | "id" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();
  const { upload, uploading, progress } = useMediaUpload();

  // The parent remounts this component per selection (key={media.id}), so the
  // useState initializers above stay in sync with props. This effect only loads
  // the usage list asynchronously.
  useEffect(() => {
    let active = true;
    fetch(`/api/media/${media.id}`)
      .then((r) => r.json())
      .then((b) => {
        if (active && b?.success) setUsage(b.data.usage ?? []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [media.id]);

  function run(fn: () => Promise<{ ok: boolean; error?: string }>, onOk?: () => void) {
    setError(null);
    startTransition(async () => {
      const result = await fn();
      if (result.ok) {
        onOk?.();
        onChanged();
      } else {
        setError(result.error ?? "Action failed.");
      }
    });
  }

  function copy(text: string, which: "url" | "id") {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(which);
      setTimeout(() => setCopied(null), 1500);
    });
  }

  async function replace(files: FileList | null) {
    if (!files || !files[0]) return;
    setError(null);
    try {
      await upload([files[0]], { targetId: media.id });
      onChanged();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Replace failed.");
    }
  }

  return (
    <aside className="flex h-full w-full flex-col overflow-y-auto border-l border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h2 className="font-heading text-sm font-semibold text-foreground">File details</h2>
        <Button variant="ghost" size="icon" aria-label="Close details" onClick={onClose}>
          <X className="size-4" />
        </Button>
      </div>

      <div className="space-y-5 p-4">
        <div className="aspect-video overflow-hidden rounded-lg border border-border bg-muted">
          <MediaThumb kind={media.kind} thumbnailUrl={media.thumbnailUrl} secureUrl={media.secureUrl} alt={media.alt} />
        </div>

        {/* quick facts */}
        <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
          <dt className="text-muted-foreground">Type</dt>
          <dd className="text-right font-medium text-foreground">{MEDIA_KIND_LABELS[media.kind]}</dd>
          <dt className="text-muted-foreground">Size</dt>
          <dd className="text-right font-medium text-foreground">{formatBytes(media.size)}</dd>
          {media.width && media.height ? (
            <>
              <dt className="text-muted-foreground">Dimensions</dt>
              <dd className="text-right font-medium text-foreground">{media.width} × {media.height}</dd>
            </>
          ) : null}
          <dt className="text-muted-foreground">Format</dt>
          <dd className="text-right font-medium text-foreground uppercase">{media.extension || media.mimeType}</dd>
          <dt className="text-muted-foreground">Uploaded by</dt>
          <dd className="text-right font-medium text-foreground">{media.uploadedBy?.name ?? "—"}</dd>
          <dt className="text-muted-foreground">Storage</dt>
          <dd className="text-right font-medium text-foreground capitalize">{media.provider}</dd>
        </dl>

        {/* copy url / id */}
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" size="sm" onClick={() => copy(media.secureUrl, "url")}>
            {copied === "url" ? <Check className="size-3.5" /> : <Link2 className="size-3.5" />}
            Copy URL
          </Button>
          <Button variant="outline" size="sm" onClick={() => copy(media.id, "id")}>
            {copied === "id" ? <Check className="size-3.5" /> : <Hash className="size-3.5" />}
            Copy ID
          </Button>
        </div>

        {/* editable metadata */}
        {!media.deletedAt && (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="md-filename">Filename</Label>
              <Input id="md-filename" value={filename} onChange={(e) => { setFilename(e.target.value); setSaved(false); }} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="md-alt">Alt text</Label>
              <Input id="md-alt" value={alt} onChange={(e) => { setAlt(e.target.value); setSaved(false); }} placeholder="Describe the image" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="md-caption">Caption</Label>
              <Textarea id="md-caption" rows={2} value={caption} onChange={(e) => { setCaption(e.target.value); setSaved(false); }} />
            </div>
            <Button
              size="sm"
              disabled={isPending}
              onClick={() =>
                run(() => updateMediaAction(media.id, { filename, alt, caption }), () => setSaved(true))
              }
            >
              {isPending ? <LoaderCircle className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
              Save
            </Button>
            {saved && <span className="ml-2 text-xs text-success">Saved</span>}

            {/* tags */}
            <div className="space-y-1.5 border-t border-border pt-4">
              <Label htmlFor="md-tags">Tags (comma-separated)</Label>
              <Input id="md-tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="brand, hero, 2026" />
              <Button
                variant="outline"
                size="sm"
                disabled={isPending}
                onClick={() =>
                  run(() => setMediaTagsAction(media.id, { tags: tags.split(",").map((t) => t.trim()).filter(Boolean) }))
                }
              >
                Save tags
              </Button>
            </div>

            {/* move folder */}
            <div className="space-y-1.5 border-t border-border pt-4">
              <Label>Folder</Label>
              <Select
                value={media.folderId ?? NO_FOLDER}
                onValueChange={(v) => {
                  if (!v) return;
                  run(() => moveMediaAction(media.id, { folderId: v === NO_FOLDER ? null : v }));
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue>
                    {(v: string | null) =>
                      !v || v === NO_FOLDER ? "No folder" : folders.find((f) => f.id === v)?.name ?? "No folder"
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_FOLDER}>No folder</SelectItem>
                  {folders.map((f) => (
                    <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {/* usage */}
        <div className="space-y-1.5 border-t border-border pt-4">
          <Label>Usage</Label>
          {usage.length === 0 ? (
            <p className="text-xs text-muted-foreground">Not referenced anywhere yet.</p>
          ) : (
            <ul className="space-y-1 text-xs text-muted-foreground">
              {usage.map((u) => (
                <li key={u.id} className="rounded bg-muted px-2 py-1">
                  {u.entityType}
                  {u.field ? ` · ${u.field}` : ""} <span className="opacity-60">({u.entityId.slice(0, 8)})</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {error && <p className="text-xs text-destructive">{error}</p>}

        {/* actions */}
        <div className="flex flex-wrap gap-2 border-t border-border pt-4">
          <Button variant="outline" size="sm" nativeButton={false} render={<a href={media.secureUrl} target="_blank" rel="noreferrer" download />}>
            <Download className="size-3.5" />
            Download
          </Button>

          {!media.deletedAt ? (
            <>
              <label className="inline-flex">
                <Button variant="outline" size="sm" nativeButton onClick={(e) => (e.currentTarget.nextElementSibling as HTMLInputElement)?.click()} disabled={uploading}>
                  {uploading ? <LoaderCircle className="size-3.5 animate-spin" /> : <RefreshCw className="size-3.5" />}
                  {uploading ? `${progress}%` : "Replace"}
                </Button>
                <input type="file" hidden onChange={(e) => replace(e.target.files)} />
              </label>
              <Button variant="destructive" size="sm" disabled={isPending} onClick={() => run(() => deleteMediaAction(media.id), onClose)}>
                <Trash2 className="size-3.5" />
                Delete
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" size="sm" disabled={isPending} onClick={() => run(() => restoreMediaAction(media.id))}>
                <ArchiveRestore className="size-3.5" />
                Restore
              </Button>
              <Button variant="destructive" size="sm" disabled={isPending} onClick={() => run(() => purgeMediaAction(media.id), onClose)}>
                <Trash2 className="size-3.5" />
                Delete forever
              </Button>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
