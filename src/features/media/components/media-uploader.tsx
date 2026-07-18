"use client";

import { useRef, useState } from "react";
import { UploadCloud, LoaderCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import { useMediaUpload } from "@/features/media/hooks/use-media-upload";
import type { MediaModel } from "@/features/media/types";

export function MediaUploader({
  folderId,
  onUploaded,
  compact = false,
}: {
  folderId?: string | null;
  onUploaded: (media: MediaModel[]) => void;
  compact?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const { upload, uploading, progress, error } = useMediaUpload();

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    try {
      const created = await upload(Array.from(files), { folderId });
      onUploaded(created);
    } catch {
      /* error surfaced via hook state */
    }
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        disabled={uploading}
        className={cn(
          "flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-card/50 text-center transition-colors hover:border-primary/40 hover:bg-primary/5",
          compact ? "px-4 py-4" : "px-6 py-10",
          dragging && "border-primary bg-primary/10",
          uploading && "pointer-events-none opacity-80"
        )}
      >
        {uploading ? (
          <>
            <LoaderCircle className="size-6 animate-spin text-primary" />
            <span className="text-sm text-muted-foreground">Uploading… {progress}%</span>
          </>
        ) : (
          <>
            <UploadCloud className={cn("text-primary", compact ? "size-5" : "size-8")} />
            <span className="text-sm font-medium text-foreground">
              Drag &amp; drop files, or click to browse
            </span>
            {!compact && (
              <span className="text-xs text-muted-foreground">
                Images, PDF, DOCX, ZIP, SVG, video — up to 25MB each
              </span>
            )}
          </>
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        multiple
        hidden
        onChange={(e) => handleFiles(e.target.files)}
        accept="image/*,application/pdf,.doc,.docx,.zip,.svg,video/*"
      />
      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
    </div>
  );
}
