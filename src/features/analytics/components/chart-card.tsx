import { BarChart3 } from "lucide-react";

import { cn } from "@/lib/utils";

export function ChartCard({
  title,
  description,
  children,
  action,
  empty,
  emptyLabel = "No data for this period.",
  className,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  empty?: boolean;
  emptyLabel?: string;
  className?: string;
}) {
  return (
    <section className={cn("rounded-xl border border-border bg-card p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
          {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
        </div>
        {action}
      </div>
      <div className="mt-4">
        {empty ? (
          <div className="flex h-56 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border text-sm text-muted-foreground">
            <BarChart3 className="size-6 opacity-50" />
            {emptyLabel}
          </div>
        ) : (
          children
        )}
      </div>
    </section>
  );
}
