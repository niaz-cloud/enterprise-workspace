"use client";

import { useCallback, useEffect, useState } from "react";
import { X, Search, LoaderCircle, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { MediaThumb } from "@/features/media/components/media-thumb";
import { MediaUploader } from "@/features/media/components/media-uploader";
import type { MediaModel, MediaPickerItem } from "@/features/media/types";

/**
 * Reusable asset picker. Opens over the current page, lists the library
 * (images-first by default), supports inline upload + search, and returns the
 * chosen asset. Used by CMS image fields and any future upload site.
 */
export function MediaPicker({
  open,
  onClose,
  onSelect,
  imagesOnly = true,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (item: MediaPickerItem) => void;
  imagesOnly?: boolean;
}) {
  const [items, setItems] = useState<MediaModel[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [selected, setSelected] = useState<MediaPickerItem | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ pageSize: "60" });
    if (imagesOnly) params.set("filter", "images");
    if (debounced) params.set("search", debounced);
    try {
      const res = await fetch(`/api/media?${params.toString()}`);
      const body = await res.json();
      setItems(body?.success ? body.data.items : []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [imagesOnly, debounced]);

  useEffect(() => {
    // Load the library when the picker opens (external-sync fetch effect).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (open) load();
  }, [open, load]);

  if (!open) return null;

  function choose(media: MediaModel | MediaPickerItem) {
    setSelected({
      id: media.id,
      kind: media.kind,
      secureUrl: media.secureUrl,
      thumbnailUrl: media.thumbnailUrl,
      originalName: media.originalName,
      alt: media.alt,
    });
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden />
      <div className="relative z-10 flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <h2 className="font-heading text-base font-semibold text-foreground">Select media</h2>
          <Button variant="ghost" size="icon" aria-label="Close" onClick={onClose}>
            <X className="size-4" />
          </Button>
        </div>

        <div className="space-y-3 border-b border-border p-4">
          <MediaUploader onUploaded={(created) => { if (created[0]) { load(); choose(created[0]); } }} compact />
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search media…" className="pl-9" />
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex items-center justify-center py-16 text-muted-foreground">
              <LoaderCircle className="size-5 animate-spin" />
            </div>
          ) : items.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">No media found. Upload a file above.</p>
          ) : (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {items.map((media) => (
                <button
                  key={media.id}
                  onClick={() => choose(media)}
                  className={cn(
                    "group relative overflow-hidden rounded-lg border bg-muted transition-all",
                    selected?.id === media.id ? "border-primary ring-2 ring-primary/40" : "border-border hover:border-primary/40"
                  )}
                >
                  <div className="aspect-square">
                    <MediaThumb kind={media.kind} thumbnailUrl={media.thumbnailUrl} secureUrl={media.secureUrl} alt={media.alt} />
                  </div>
                  {selected?.id === media.id && (
                    <span className="absolute right-1.5 top-1.5 rounded-full bg-primary p-0.5 text-primary-foreground">
                      <Check className="size-3" />
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-border px-5 py-3.5">
          <Button variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button size="sm" disabled={!selected} onClick={() => { if (selected) { onSelect(selected); onClose(); } }}>
            Use selected
          </Button>
        </div>
      </div>
    </div>
  );
}
