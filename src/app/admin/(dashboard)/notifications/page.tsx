import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Bell, Inbox, Settings } from "lucide-react";

import { getCurrentUser } from "@/lib/auth-guard";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/admin/stat-card";
import { DataPagination } from "@/components/admin/data-pagination";
import { notificationService } from "@/features/notifications/services/notification-service";
import { notificationFilterSchema } from "@/features/notifications/validation/schemas";
import { NotificationFilters } from "@/features/notifications/components/notification-filters";
import { NotificationList } from "@/features/notifications/components/notification-list";
import { MarkAllReadButton } from "@/features/notifications/components/mark-all-read-button";
import { BroadcastDialog } from "@/features/notifications/components/broadcast-dialog";

export const metadata: Metadata = {
  title: "Notifications",
  robots: { index: false, follow: false },
};

function firstValue(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");

  const sp = await searchParams;
  const flat = Object.fromEntries(Object.entries(sp).map(([k, v]) => [k, firstValue(v)]));
  const parsed = notificationFilterSchema.safeParse(flat);
  const filter = parsed.success ? parsed.data : {};

  const [{ items, meta }, unread] = await Promise.all([
    notificationService.listForUser(user.id, filter),
    notificationService.unreadCount(user.id),
  ]);

  const canBroadcast = hasPermission(user.role, PERMISSIONS.MANAGE_USERS);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-admin-title font-semibold tracking-tight text-foreground">Notifications</h1>
          <p className="mt-1 text-sm text-muted-foreground">Everything happening across your workspace.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canBroadcast && <BroadcastDialog />}
          <MarkAllReadButton disabled={unread === 0} />
          <Button variant="outline" size="sm" render={<Link href="/admin/notifications/preferences" />} nativeButton={false}>
            <Settings className="size-4" />
            Preferences
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <StatCard icon={Bell} label="Unread" value={String(unread)} />
        <StatCard icon={Inbox} label="In this view" value={String(meta.total)} />
      </div>

      <NotificationFilters />
      <NotificationList items={items} />
      <DataPagination meta={meta} noun="notification" />
    </div>
  );
}
