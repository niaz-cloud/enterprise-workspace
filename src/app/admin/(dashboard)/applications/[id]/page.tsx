import type { Metadata } from "next";
import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import {
  ArrowLeft,
  Mail,
  Phone,
  FileText,
  Download,
  ExternalLink,
  StickyNote,
  History,
  Activity as ActivityIcon,
  CalendarClock,
} from "lucide-react";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import { applicationService } from "@/features/careers/services/application-service";
import { ApplicationStatusBadge } from "@/features/careers/components/application-status-badge";
import { ApplicationStatusControl } from "@/features/careers/components/application-status-control";
import { ApplicationNoteForm } from "@/features/careers/components/application-note-form";
import { ScheduleInterviewForm } from "@/features/careers/components/schedule-interview-form";
import { ApplicationDangerActions } from "@/features/careers/components/application-danger-actions";
import { formatDate, formatDateTime } from "@/features/careers/lib/format";
import { describeCareerActivity } from "@/features/careers/lib/activity-format";
import {
  applicationStatusLabel,
  labelEnum,
  INTERVIEW_TYPE_LABELS,
} from "@/features/careers/lib/constants";

export const metadata: Metadata = {
  title: "Application",
  robots: { index: false, follow: false },
};

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-border py-2.5 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="text-sm text-foreground sm:text-right">{children || "—"}</dd>
    </div>
  );
}

export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { authorized } = await checkPermission(PERMISSIONS.MANAGE_CAREERS);
  if (!authorized) redirect("/admin");

  const { id } = await params;
  const data = await applicationService.getDetail(id);
  if (!data) notFound();
  const { application, activities } = data;
  const resume = application.attachments.find((a) => a.kind === "RESUME");
  const isPdf = resume?.mimeType === "application/pdf";

  const links = [
    application.portfolio && { label: "Portfolio", href: application.portfolio },
    application.github && { label: "GitHub", href: application.github },
    application.linkedin && { label: "LinkedIn", href: application.linkedin },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <Link
          href="/admin/applications"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Back to applications
        </Link>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-heading text-admin-title font-semibold tracking-tight text-foreground">
              {application.firstName} {application.lastName}
            </h1>
            <ApplicationStatusBadge status={application.status} archived={application.isArchived} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Applied for{" "}
            <Link href={`/admin/jobs/${application.job.id}`} className="text-primary hover:underline">
              {application.job.title}
            </Link>{" "}
            · {formatDate(application.createdAt)}
          </p>
        </div>
        <ApplicationDangerActions applicationId={application.id} isArchived={application.isArchived} />
      </div>

      {/* Status control */}
      <div className="rounded-xl border border-border bg-card p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Pipeline status
        </p>
        <div className="mt-1.5">
          <ApplicationStatusControl applicationId={application.id} status={application.status} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left */}
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-xl border border-border bg-card p-6">
            <h2 className="font-heading text-base font-semibold text-foreground">Candidate Information</h2>
            <dl className="mt-4">
              <Detail label="Email">
                <a href={`mailto:${application.email}`} className="inline-flex items-center gap-1.5 text-primary hover:underline">
                  <Mail className="size-3.5" />
                  {application.email}
                </a>
              </Detail>
              <Detail label="Phone">
                {application.phone ? (
                  <a href={`tel:${application.phone}`} className="inline-flex items-center gap-1.5 hover:text-primary">
                    <Phone className="size-3.5" />
                    {application.phone}
                  </a>
                ) : null}
              </Detail>
              <Detail label="Country">{application.country}</Detail>
              <Detail label="Years of experience">{application.yearsOfExperience}</Detail>
              <Detail label="Expected salary">{application.expectedSalary}</Detail>
              <Detail label="Notice period">{application.noticePeriod}</Detail>
              <Detail label="Education">{application.education}</Detail>
              {links.length > 0 && (
                <Detail label="Links">
                  <span className="flex flex-wrap justify-end gap-3">
                    {links.map((l) => (
                      <a
                        key={l.label}
                        href={l.href}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-primary hover:underline"
                      >
                        {l.label}
                        <ExternalLink className="size-3" />
                      </a>
                    ))}
                  </span>
                </Detail>
              )}
            </dl>
          </section>

          {/* Resume */}
          <section className="rounded-xl border border-border bg-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FileText className="size-4.5 text-primary" strokeWidth={1.75} />
                <h2 className="font-heading text-base font-semibold text-foreground">Resume</h2>
              </div>
              {resume && (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    render={<a href={`/api/applications/${application.id}/resume`} target="_blank" rel="noreferrer" />}
                    nativeButton={false}
                  >
                    <ExternalLink className="size-3.5" />
                    Open
                  </Button>
                  <Button
                    size="sm"
                    render={<a href={`/api/applications/${application.id}/resume?download=1`} />}
                    nativeButton={false}
                  >
                    <Download className="size-3.5" />
                    Download
                  </Button>
                </div>
              )}
            </div>
            {resume ? (
              <>
                <p className="mt-2 text-sm text-muted-foreground">{resume.filename}</p>
                {isPdf ? (
                  <iframe
                    src={`/api/applications/${application.id}/resume`}
                    title="Resume preview"
                    className="mt-4 h-[520px] w-full rounded-lg border border-border"
                  />
                ) : (
                  <p className="mt-4 rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                    Inline preview is available for PDF resumes. Use Download to open
                    this file.
                  </p>
                )}
              </>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">No resume on file.</p>
            )}
          </section>

          {/* Cover letter */}
          {application.coverLetter && (
            <section className="rounded-xl border border-border bg-card p-6">
              <h2 className="font-heading text-base font-semibold text-foreground">Cover Letter</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                {application.coverLetter}
              </p>
            </section>
          )}

          {/* Notes */}
          <section className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center gap-2">
              <StickyNote className="size-4.5 text-primary" strokeWidth={1.75} />
              <h2 className="font-heading text-base font-semibold text-foreground">Internal Notes</h2>
            </div>
            <div className="mt-4">
              <ApplicationNoteForm applicationId={application.id} />
            </div>
            <ul className="mt-5 space-y-4">
              {application.notes.length === 0 && (
                <li className="text-sm text-muted-foreground">No notes yet.</li>
              )}
              {application.notes.map((n) => (
                <li key={n.id} className="border-t border-border pt-4 first:border-0 first:pt-0">
                  <p className="whitespace-pre-line text-sm text-foreground/90">{n.note}</p>
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {n.author?.name ?? "System"} · {formatDateTime(n.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Right */}
        <div className="space-y-6">
          <section className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center gap-2">
              <CalendarClock className="size-4.5 text-primary" strokeWidth={1.75} />
              <h2 className="font-heading text-base font-semibold text-foreground">Schedule Interview</h2>
            </div>
            <div className="mt-4">
              <ScheduleInterviewForm applicationId={application.id} />
            </div>
            {application.interviews.length > 0 && (
              <ul className="mt-5 space-y-3 border-t border-border pt-4">
                {application.interviews.map((iv) => (
                  <li key={iv.id} className="text-sm">
                    <p className="font-medium text-foreground">
                      {labelEnum(INTERVIEW_TYPE_LABELS, iv.type)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDateTime(iv.scheduledAt)} · {iv.durationMinutes}m
                      {iv.location ? ` · ${iv.location}` : ""}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center gap-2">
              <History className="size-4.5 text-primary" strokeWidth={1.75} />
              <h2 className="font-heading text-base font-semibold text-foreground">Status History</h2>
            </div>
            <ol className="mt-5 space-y-4">
              {application.statusHistory.map((h) => (
                <li key={h.id} className="flex gap-3">
                  <span className="mt-1 size-2 shrink-0 rounded-full bg-primary" />
                  <div>
                    <p className="text-sm text-foreground">
                      {h.oldStatus
                        ? `${applicationStatusLabel(h.oldStatus)} → ${applicationStatusLabel(h.newStatus)}`
                        : applicationStatusLabel(h.newStatus)}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {h.changedBy?.name ?? "System"} · {formatDateTime(h.createdAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center gap-2">
              <ActivityIcon className="size-4.5 text-primary" strokeWidth={1.75} />
              <h2 className="font-heading text-base font-semibold text-foreground">Activity Log</h2>
            </div>
            <ol className="mt-5 space-y-4">
              {activities.length === 0 && (
                <li className="text-sm text-muted-foreground">No activity yet.</li>
              )}
              {activities.map((a) => (
                <li key={a.id} className="flex gap-3">
                  <span className="mt-1 size-2 shrink-0 rounded-full bg-muted-foreground/40" />
                  <div>
                    <p className="text-sm text-foreground">
                      {describeCareerActivity(a.action, a.metadata)}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {a.user?.name ?? "System"} · {formatDateTime(a.createdAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
