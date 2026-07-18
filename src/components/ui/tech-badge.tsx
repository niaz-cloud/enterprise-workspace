import type { IconType } from "react-icons";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export type TechTag = { label: string; icon?: IconType | LucideIcon };

export function TechBadge({
  tech,
  className,
}: {
  tech: TechTag;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground/75",
        className
      )}
    >
      {tech.icon && <tech.icon className="size-3.5" />}
      {tech.label}
    </span>
  );
}
