import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { DataPagination } from "@/components/admin/data-pagination";
import { activityService } from "@/features/notifications/services/activity-service";
import { activityFilterSchema } from "@/features/notifications/validation/schemas";
import { ActivityFeed } from "@/features/notifications/components/activity-feed";
import { ActivityFilters } from "@/features/notifications/components/activity-filters";

export const metadata: Metadata = {
  title: "Activity",
  robots: { index: false, follow: false },
};

function firstValue(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { authorized } = await checkPermission(PERMISSIONS.ACCESS_DASHBOARD);
  if (!authorized) redirect("/admin");

  const sp = await searchParams;
  const flat = Object.fromEntries(Object.entries(sp).map(([k, v]) => [k, firstValue(v)]));
  const parsed = activityFilterSchema.safeParse(flat);
  const filter = parsed.success ? parsed.data : {};

  const [{ items, meta }, actors] = await Promise.all([
    activityService.list(filter),
    activityService.listActors(),
  ]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-heading text-admin-title font-semibold tracking-tight text-foreground">Activity timeline</h1>
        <p className="mt-1 text-sm text-muted-foreground">A unified audit trail across every module.</p>
      </div>

      <ActivityFilters actors={actors} />
      <ActivityFeed items={items} />
      <DataPagination meta={meta} noun="event" />
    </div>
  );
}
