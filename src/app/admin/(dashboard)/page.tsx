import type { Metadata } from "next";
import { Suspense } from "react";

import { getCurrentUser } from "@/lib/auth-guard";
import { resolveRange } from "@/features/analytics/lib/date-range";
import { DateRangePicker } from "@/features/analytics/components/date-range-picker";
import { KpiStrip, TrendAndActivity, ModuleGrid, ExportMenu } from "@/features/analytics/components/dashboard-overview";
import { KpiGridSkeleton, TrendAndActivitySkeleton, ModuleGridSkeleton } from "@/features/analytics/components/chart-skeleton";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

function firstValue(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const range = resolveRange({ preset: firstValue(sp.preset), from: firstValue(sp.from), to: firstValue(sp.to) });
  const user = await getCurrentUser();

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-admin-title font-semibold tracking-tight text-foreground">
            Dashboard{user?.name ? ` · ${user.name.split(" ")[0]}` : ""}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Company-wide snapshot · {range.label}.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DateRangePicker />
          <ExportMenu />
        </div>
      </div>

      <Suspense fallback={<KpiGridSkeleton count={6} />}>
        <KpiStrip range={range} />
      </Suspense>

      <Suspense fallback={<TrendAndActivitySkeleton />}>
        <TrendAndActivity range={range} />
      </Suspense>

      <Suspense fallback={<ModuleGridSkeleton />}>
        <ModuleGrid range={range} />
      </Suspense>
    </div>
  );
}
