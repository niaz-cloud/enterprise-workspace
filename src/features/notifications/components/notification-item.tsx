import { cn } from "@/lib/utils";
import { MODULE_LABEL } from "@/features/notifications/lib/constants";
import { TYPE_ACCENT, timeAgo } from "@/features/notifications/lib/format";
import type { NotificationListItem } from "@/features/notifications/types";

/** Presentational notification row, shared by the bell dropdown and the page. */
export function NotificationItem({ item, className }: { item: NotificationListItem; className?: string }) {
  return (
    <div className={cn("flex gap-3", className)}>
      <span
        aria-hidden
        className={cn(
          "mt-1.5 size-2 shrink-0 rounded-full",
          item.isRead ? "border border-border bg-transparent" : TYPE_ACCENT[item.type]
        )}
      />
      <div className="min-w-0 flex-1">
        <p className={cn("truncate text-sm text-foreground", item.isRead ? "font-normal" : "font-semibold")}>
          {item.title}
        </p>
        <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{item.body}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground">
          <span className="rounded bg-muted px-1.5 py-0.5 font-medium">{MODULE_LABEL[item.module]}</span>
          {item.actorName && <span>· {item.actorName}</span>}
          <span>· {timeAgo(item.createdAt)}</span>
        </div>
      </div>
    </div>
  );
}
