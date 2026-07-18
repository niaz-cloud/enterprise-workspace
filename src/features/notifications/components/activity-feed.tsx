import { MODULE_LABEL } from "@/features/notifications/lib/constants";
import { entityNoun } from "@/features/notifications/lib/activity-format";
import { timeAgo } from "@/features/notifications/lib/format";
import type { ActivityItem } from "@/features/notifications/types";

function initials(name: string | null): string {
  if (!name) return "SY";
  return name
    .split(" ")
    .map((p) => p.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function ActivityFeed({ items }: { items: ActivityItem[] }) {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card/50 py-16 text-center">
        <p className="text-sm font-medium text-foreground">No activity yet</p>
        <p className="mt-1 text-sm text-muted-foreground">Actions across the platform will appear here.</p>
      </div>
    );
  }

  return (
    <ol className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
      {items.map((item) => (
        <li key={item.id} className="flex gap-3 p-4">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
            {initials(item.actorName)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm text-foreground">
              <span className="font-medium">{item.actorName ?? "System"}</span> {item.label}{" "}
              <span className="text-muted-foreground">{entityNoun(item.entity)}</span>
            </p>
            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground">
              <span className="rounded bg-muted px-1.5 py-0.5 font-medium">
                {item.module === "OTHER" ? "System" : MODULE_LABEL[item.module]}
              </span>
              <span>· {timeAgo(item.createdAt)}</span>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
