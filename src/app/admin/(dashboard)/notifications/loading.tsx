import { Skeleton } from "@/components/ui/skeleton";
import { NotificationListSkeleton } from "@/features/notifications/components/notification-skeleton";

export default function NotificationsLoading() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-9 w-32" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-24 rounded-xl" />
      </div>
      <NotificationListSkeleton rows={6} />
    </div>
  );
}
