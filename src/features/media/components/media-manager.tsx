"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Folder,
  FolderPlus,
  Trash2,
  Layers,
  Images,
  FileText,
  FileType2,
  Film,
  Sparkles,
  CircleSlash,
  CircleCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { MediaThumb } from "@/features/media/components/media-thumb";
import { MediaUploader } from "@/features/media/components/media-uploader";
import { MediaDetails } from "@/features/media/components/media-details";
import { formatBytes } from "@/features/media/lib/mime";
import type { MediaModel, MediaFolderModel } from "@/features/media/types";
import type { MediaFilterKey } from "@/features/media/validation/schemas";
import {
  createFolderAction,
  deleteFolderAction,
} from "@/features/media/actions/media-actions";

const FILTERS: { key: MediaFilterKey; label: string; icon: typeof Images }[] = [
  { key: "all", label: "All", icon: Layers },
  { key: "images", label: "Images", icon: Images },
  { key: "documents", label: "Documents", icon: FileText },
  { key: "pdf", label: "PDF", icon: FileType2 },
  { key: "video", label: "Video", icon: Film },
  { key: "unused", label: "Unused", icon: CircleSlash },
  { key: "used", label: "In use", icon: CircleCheck },
  { key: "recent", label: "Recent", icon: Sparkles },
];

export function MediaManager({
  folders,
  trashedCount,
}: {
  folders: MediaFolderModel[];
  trashedCount: number;
}) {
  const router = useRouter();
  // `folders` comes straight from the server component; folder mutations call
  // router.refresh() so this stays current without a frozen local copy.
  const [filter, setFilter] = useState<MediaFilterKey>("all");
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [folderId, setFolderId] = useState<string | null>(null);
  const [trashed, setTrashed] = useState(false);
  const [items, setItems] = useState<MediaModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newFolder, setNewFolder] = useState("");
  const [showNewFolder, setShowNewFolder] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ pageSize: "60" });
    if (filter !== "all") params.set("filter", filter);
    if (debounced) params.set("search", debounced);
    if (folderId) params.set("folderId", folderId);
    if (trashed) params.set("trashed", "1");
    try {
      const res = await fetch(`/api/media?${params.toString()}`);
      const body = await res.json();
      if (body?.success) setItems(body.data.items);
      else setItems([]);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [filter, debounced, folderId, trashed]);

  useEffect(() => {
    // Data fetch on filter/search/folder change; load() manages its own
    // loading + results state (legitimate external-sync effect).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const selected = items.find((m) => m.id === selectedId) ?? null;

  function afterMutation() {
    load();
    router.refresh();
  }

  function createFolder() {
    if (!newFolder.trim()) return;
    createFolderAction({ name: newFolder }).then((r) => {
      if (r.ok) {
        setNewFolder("");
        setShowNewFolder(false);
        router.refresh();
      }
    });
  }

  return (
    <div className="flex gap-4">
      {/* Folder sidebar */}
      <div className="hidden w-52 shrink-0 space-y-1 lg:block">
        <button
          onClick={() => { setFolderId(null); setTrashed(false); }}
          className={cn(
            "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
            !folderId && !trashed ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted"
          )}
        >
          <Layers className="size-4" /> All files
        </button>

        {folders.map((f) => (
          <div key={f.id} className="group flex items-center">
            <button
              onClick={() => { setFolderId(f.id); setTrashed(false); }}
              className={cn(
                "flex flex-1 items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                folderId === f.id ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted"
              )}
            >
              <Folder className="size-4" />
              <span className="flex-1 truncate text-left">{f.name}</span>
              <span className="text-xs opacity-60">{f.mediaCount}</span>
            </button>
            <button
              aria-label={`Delete folder ${f.name}`}
              onClick={() => deleteFolderAction(f.id).then(() => { if (folderId === f.id) setFolderId(null); router.refresh(); })}
              className="ml-1 hidden text-muted-foreground hover:text-destructive group-hover:block"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        ))}

        {showNewFolder ? (
          <div className="flex items-center gap-1 px-1 pt-1">
            <Input
              value={newFolder}
              onChange={(e) => setNewFolder(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && createFolder()}
              placeholder="Folder name"
              className="h-8 text-sm"
              autoFocus
            />
            <Button size="icon" className="size-8" onClick={createFolder} aria-label="Create folder">
              <FolderPlus className="size-4" />
            </Button>
          </div>
        ) : (
          <button
            onClick={() => setShowNewFolder(true)}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted"
          >
            <FolderPlus className="size-4" /> New folder
          </button>
        )}

        <button
          onClick={() => { setTrashed(true); setFolderId(null); }}
          className={cn(
            "mt-2 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
            trashed ? "bg-destructive/10 text-destructive" : "text-muted-foreground hover:bg-muted"
          )}
        >
          <Trash2 className="size-4" /> Trash
          {trashedCount > 0 && <span className="ml-auto text-xs opacity-60">{trashedCount}</span>}
        </button>
      </div>

      {/* Main column */}
      <div className="min-w-0 flex-1 space-y-4">
        {!trashed && <MediaUploader folderId={folderId} onUploaded={() => afterMutation()} compact />}

        {/* toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-48 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search files…"
              className="pl-9"
              aria-label="Search files"
            />
          </div>
        </div>

        {!trashed && (
          <div className="flex flex-wrap gap-1.5">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                  filter === f.key
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:bg-muted"
                )}
              >
                <f.icon className="size-3.5" />
                {f.label}
              </button>
            ))}
          </div>
        )}

        {/* grid */}
        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-xl border border-border bg-card">
                <Skeleton className="aspect-square rounded-none" />
                <div className="space-y-1.5 p-2.5">
                  <Skeleton className="h-3 w-4/5" />
                  <Skeleton className="h-2.5 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card/50 py-20 text-center text-sm text-muted-foreground">
            {trashed ? "Trash is empty." : "No files here yet. Upload something to get started."}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {items.map((media) => (
              <button
                key={media.id}
                onClick={() => setSelectedId(media.id)}
                className={cn(
                  "group overflow-hidden rounded-xl border bg-card text-left transition-all hover:shadow-sm",
                  selectedId === media.id ? "border-primary ring-2 ring-primary/30" : "border-border"
                )}
              >
                <div className="aspect-square overflow-hidden bg-muted">
                  <MediaThumb kind={media.kind} thumbnailUrl={media.thumbnailUrl} secureUrl={media.secureUrl} alt={media.alt} />
                </div>
                <div className="p-2.5">
                  <p className="truncate text-xs font-medium text-foreground">{media.originalName}</p>
                  <p className="mt-0.5 text-[0.7rem] text-muted-foreground">
                    {formatBytes(media.size)}
                    {media.usageCount > 0 && ` · used ${media.usageCount}×`}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Details drawer */}
      {selected && (
        <div className="w-80 shrink-0">
          <div className="sticky top-4 max-h-[calc(100vh-2rem)]">
            <MediaDetails
              key={selected.id}
              media={selected}
              folders={folders}
              onClose={() => setSelectedId(null)}
              onChanged={afterMutation}
            />
          </div>
        </div>
      )}
    </div>
  );
}
