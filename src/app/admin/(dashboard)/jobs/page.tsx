import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import { DataPagination } from "@/components/admin/data-pagination";
import { jobService } from "@/features/careers/services/job-service";
import { jobFilterSchema } from "@/features/careers/validation/job-schemas";
import { JobsToolbar } from "@/features/careers/components/jobs-toolbar";
import { JobsTable } from "@/features/careers/components/jobs-table";

export const metadata: Metadata = {
  title: "Jobs",
  robots: { index: false, follow: false },
};

function firstValue(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function AdminJobsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { authorized } = await checkPermission(PERMISSIONS.MANAGE_CAREERS);
  if (!authorized) redirect("/admin");

  const sp = await searchParams;
  const flat = Object.fromEntries(Object.entries(sp).map(([k, v]) => [k, firstValue(v)]));
  const parsed = jobFilterSchema.safeParse(flat);
  const filter = parsed.success ? parsed.data : {};

  const [{ items, meta }, departments] = await Promise.all([
    jobService.listJobs(filter),
    jobService.listAllDepartments(),
  ]);

  const tableParams: Record<string, string | undefined> = {
    search: filter.search,
    view: filter.view,
    department: filter.department,
    employmentType: filter.employmentType,
    experienceLevel: filter.experienceLevel,
    workMode: filter.workMode,
    sort: filter.sort,
    order: filter.order,
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-admin-title font-semibold tracking-tight text-foreground">
            Jobs
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create, publish, and manage every role across the careers site.
          </p>
        </div>
        <Button render={<Link href="/admin/jobs/new" />} nativeButton={false}>
          <Plus className="size-4" />
          New job
        </Button>
      </div>

      <JobsToolbar departments={departments} />
      <JobsTable items={items} params={tableParams} />
      <DataPagination meta={meta} noun="job" />
    </div>
  );
}
