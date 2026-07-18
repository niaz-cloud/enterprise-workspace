import { Skeleton } from "@/components/ui/skeleton";

/** A single skeleton notification row. */
export function NotificationRowSkeleton() {
  return (
    <div className="flex gap-3 p-4">
      <Skeleton className="mt-1 size-2 rounded-full" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-24" />
      </div>
    </div>
  );
}

/** A list of skeleton rows for loading states. */
export function NotificationListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="divide-y divide-border rounded-xl border border-border bg-card">
      {Array.from({ length: rows }).map((_, i) => (
        <NotificationRowSkeleton key={i} />
      ))}
    </div>
  );
}
