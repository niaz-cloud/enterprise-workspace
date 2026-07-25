import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { JobForm } from "@/features/careers/components/job-form";

export const metadata: Metadata = {
  title: "New Job",
  robots: { index: false, follow: false },
};

export default async function NewJobPage() {
  const { authorized } = await checkPermission(PERMISSIONS.MANAGE_CAREERS);
  if (!authorized) redirect("/admin");

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          href="/admin/jobs"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Back to jobs
        </Link>
        <h1 className="mt-4 font-heading text-admin-title font-semibold tracking-tight text-foreground">
          New job
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Draft a role, then publish it when you&apos;re ready for it to appear
          on the careers page.
        </p>
      </div>

      <JobForm mode="create" />
    </div>
  );
}
