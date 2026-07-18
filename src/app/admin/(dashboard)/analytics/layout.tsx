import type { Metadata } from "next";

import { AnalyticsTabs } from "@/features/analytics/components/analytics-tabs";
import { DateRangePicker } from "@/features/analytics/components/date-range-picker";

export const metadata: Metadata = {
  title: "Analytics",
  robots: { index: false, follow: false },
};

export default function AnalyticsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
            Analytics &amp; Business Intelligence
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">Executive insight across every module.</p>
        </div>
        <DateRangePicker />
      </div>

      <AnalyticsTabs />

      {children}
    </div>
  );
}
