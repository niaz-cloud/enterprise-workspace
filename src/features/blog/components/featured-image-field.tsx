"use client";

import Image from "next/image";
import { useState } from "react";
import { ImagePlus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { MediaPicker } from "@/features/media/components/media-picker";
import { setMediaUsageAction } from "@/features/media/actions/media-actions";
import type { MediaPickerItem } from "@/features/media/types";

/**
 * Featured-image field. Reuses the Media Library's MediaPicker (unmodified) and
 * stores the media ID (BlogPost.featuredImageId) plus its URL for preview. Also
 * records a MediaUsage row so the library's usage panel stays accurate.
 */
export function FeaturedImageField({
  postId,
  imageId,
  imageUrl,
  onChange,
}: {
  postId: string;
  imageId: string | null;
  imageUrl: string | null;
  onChange: (id: string | null, url: string | null) => void;
}) {
  const [open, setOpen] = useState(false);

  function handleSelect(item: MediaPickerItem) {
    onChange(item.id, item.secureUrl);
    void setMediaUsageAction({ mediaId: item.id, entityType: "BlogPost", entityId: postId, field: "featuredImage" });
  }
  function clear() {
    onChange(null, null);
    void setMediaUsageAction({ mediaId: null, entityType: "BlogPost", entityId: postId, field: "featuredImage" });
  }

  return (
    <div className="space-y-2">
      {imageUrl ? (
        <>
          <div className="relative aspect-video overflow-hidden rounded-lg border border-border bg-muted">
            <Image src={imageUrl} alt="Featured" fill sizes="(max-width: 768px) 100vw, 400px" className="object-cover" />
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
              <ImagePlus className="size-3.5" />
              Replace
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={clear} className="text-muted-foreground">
              <X className="size-3.5" />
              Remove
            </Button>
          </div>
        </>
      ) : (
        <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)} className="w-full">
          <ImagePlus className="size-3.5" />
          Set featured image
        </Button>
      )}
      {imageId && !imageUrl && <p className="text-xs text-muted-foreground">Image #{imageId.slice(0, 8)}</p>}

      <MediaPicker open={open} onClose={() => setOpen(false)} onSelect={handleSelect} imagesOnly />
    </div>
  );
}
