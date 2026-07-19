import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth-guard";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { salesActivityService } from "@/features/sales/services/sales-activity-service";
import { ActivitiesView } from "@/features/sales/components/activities-view";

export const metadata: Metadata = { title: "Sales Activities", robots: { index: false, follow: false } };

export default async function ActivitiesPage() {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, PERMISSIONS.VIEW_SALES)) redirect("/admin");
  const canManage = hasPermission(user.role, PERMISSIONS.VIEW_SALES);

  const [activities, upcomingActivities, upcomingMeetings] = await Promise.all([
    salesActivityService.listActivities(),
    salesActivityService.upcomingActivities(7),
    salesActivityService.upcomingMeetings(7),
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">Activities & meetings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Calls, follow-ups and scheduled meetings across all deals.</p>
      </div>
      <ActivitiesView activities={activities} upcomingActivities={upcomingActivities} upcomingMeetings={upcomingMeetings} canManage={canManage} />
    </div>
  );
}
