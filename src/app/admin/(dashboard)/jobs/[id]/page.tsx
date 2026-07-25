import type { Metadata } from "next";
import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Users } from "lucide-react";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { jobService } from "@/features/careers/services/job-service";
import { JobForm, type JobFormValues } from "@/features/careers/components/job-form";
import { JobLifecycleActions } from "@/features/careers/components/job-lifecycle-actions";
import { JobStatusBadge } from "@/features/careers/components/job-status-badge";

export const metadata: Metadata = {
  title: "Edit Job",
  robots: { index: false, follow: false },
};

export default async function EditJobPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { authorized } = await checkPermission(PERMISSIONS.MANAGE_CAREERS);
  if (!authorized) redirect("/admin");

  const { id } = await params;
  const data = await jobService.getJobForEdit(id);
  if (!data) notFound();
  const { job, applicationCount } = data;

  const initial: Partial<JobFormValues> = {
    title: job.title,
    slug: job.slug,
    department: job.department?.name ?? "",
    employmentType: job.employmentType,
    experienceLevel: job.experienceLevel,
    workMode: job.workMode,
    location: job.location,
    salaryRange: job.salaryRange ?? "",
    technologyStack: job.technologyStack.join(", "),
    description: job.description,
    responsibilities: job.responsibilities.join("\n"),
    requirements: job.requirements.join("\n"),
    benefits: job.benefits.join("\n"),
    isPublished: job.isPublished,
  };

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
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-heading text-admin-title font-semibold tracking-tight text-foreground">
              {job.title}
            </h1>
            <JobStatusBadge job={job} />
          </div>
          <div className="flex flex-wrap gap-3 text-sm">
            <Link
              href={`/admin/applications?jobId=${job.id}`}
              className="inline-flex items-center gap-1.5 text-primary hover:underline"
            >
              <Users className="size-3.5" />
              {applicationCount} application{applicationCount === 1 ? "" : "s"}
            </Link>
            {job.isPublished && !job.isClosed && !job.isArchived && (
              <Link
                href={`/careers/${job.slug}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
              >
                <ExternalLink className="size-3.5" />
                View public
              </Link>
            )}
          </div>
        </div>
      </div>

      <JobLifecycleActions
        jobId={job.id}
        isPublished={job.isPublished}
        isClosed={job.isClosed}
        isArchived={job.isArchived}
        applicationCount={applicationCount}
      />

      <JobForm mode="edit" jobId={job.id} initial={initial} />
    </div>
  );
}
