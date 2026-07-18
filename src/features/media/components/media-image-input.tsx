"use client";

import Image from "next/image";
import { useState } from "react";
import { ImagePlus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { MediaPicker } from "@/features/media/components/media-picker";
import { setMediaUsageAction } from "@/features/media/actions/media-actions";
import type { MediaPickerItem } from "@/features/media/types";

export type UsageRef = { entityType: string; entityId: string; field: string };

/**
 * A form field that references a media asset by URL. Picking an asset fills the
 * URL and (when `usage` is provided) records a MediaUsage row so the media
 * library's usage panel and "unused" filter stay accurate — without changing the
 * host schema, which keeps storing a plain URL string.
 */
export function MediaImageInput({
  value,
  onChange,
  usage,
  label = "Image",
}: {
  value: string;
  onChange: (url: string) => void;
  usage?: UsageRef;
  label?: string;
}) {
  const [open, setOpen] = useState(false);

  function handleSelect(item: MediaPickerItem) {
    onChange(item.secureUrl);
    if (usage) {
      void setMediaUsageAction({ mediaId: item.id, ...usage });
    }
  }

  function handleClear() {
    onChange("");
    if (usage) {
      void setMediaUsageAction({ mediaId: null, ...usage });
    }
  }

  return (
    <div className="space-y-2">
      {value ? (
        <div className="flex items-center gap-3">
          <div className="relative size-16 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
            <Image src={value} alt={label} fill sizes="64px" className="object-cover" />
          </div>
          <div className="flex flex-1 flex-col gap-1.5">
            <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
              <ImagePlus className="size-3.5" />
              Replace
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={handleClear} className="text-muted-foreground">
              <X className="size-3.5" />
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
          <ImagePlus className="size-3.5" />
          Choose from library
        </Button>
      )}

      <MediaPicker open={open} onClose={() => setOpen(false)} onSelect={handleSelect} imagesOnly />
    </div>
  );
}
