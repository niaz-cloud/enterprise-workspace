import Image from "next/image";
import { FileText, FileArchive, Film, File as FileIcon, FileType2 } from "lucide-react";

import { cn } from "@/lib/utils";
import type { MediaKind } from "@/features/media/types";

const ICONS: Record<Exclude<MediaKind, "IMAGE">, typeof FileText> = {
  VIDEO: Film,
  PDF: FileType2,
  DOCUMENT: FileText,
  ARCHIVE: FileArchive,
  OTHER: FileIcon,
};

/** Renders an image thumbnail for images, or a type icon for everything else. */
export function MediaThumb({
  kind,
  thumbnailUrl,
  secureUrl,
  alt,
  className,
}: {
  kind: MediaKind;
  thumbnailUrl: string | null;
  secureUrl: string;
  alt?: string | null;
  className?: string;
}) {
  if (kind === "IMAGE") {
    return (
      <span className={cn("relative block h-full w-full", className)}>
        <Image
          src={thumbnailUrl || secureUrl}
          alt={alt || ""}
          fill
          sizes="(max-width: 768px) 40vw, 240px"
          className="object-cover"
        />
      </span>
    );
  }
  const Icon = ICONS[kind] ?? FileIcon;
  return (
    <div className={cn("flex h-full w-full items-center justify-center bg-muted", className)}>
      <Icon className="size-8 text-muted-foreground" strokeWidth={1.5} />
    </div>
  );
}
