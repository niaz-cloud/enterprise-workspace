import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export function CaseStudyCover({
  icon: Icon,
  className,
}: {
  icon: LucideIcon;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden bg-secondary",
        className
      )}
    >
      <div className="pointer-events-none absolute inset-0 bg-grid" />
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          background:
            "radial-gradient(circle at 30% 30%, var(--primary) 0%, transparent 60%)",
        }}
      />
      <Icon className="relative size-12 text-primary" strokeWidth={1.25} />
    </div>
  );
}
