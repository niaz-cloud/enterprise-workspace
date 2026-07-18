import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function GlassCard({
  children,
  className,
  dark = false,
}: {
  children: ReactNode;
  className?: string;
  dark?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border backdrop-blur-xl",
        dark
          ? "border-white/10 bg-white/[0.04] shadow-2xl shadow-black/30"
          : "border-white/40 bg-white/60 shadow-xl shadow-black/5 dark:border-white/10 dark:bg-white/[0.04]",
        className
      )}
    >
      {children}
    </div>
  );
}
