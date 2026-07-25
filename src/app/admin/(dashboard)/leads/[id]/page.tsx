import type { Metadata } from "next";
import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import {
  ArrowLeft,
  Mail,
  Phone,
  History,
  Activity as ActivityIcon,
  StickyNote,
} from "lucide-react";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { leadService } from "@/features/leads/services/lead-service";
import { LeadStatusBadge } from "@/features/leads/components/lead-status-badge";
import { LeadStatusControl } from "@/features/leads/components/lead-status-control";
import { LeadAssignControl } from "@/features/leads/components/lead-assign-control";
import { LeadNoteForm } from "@/features/leads/components/lead-note-form";
import { LeadDangerActions } from "@/features/leads/components/lead-danger-actions";
import { formatDate, formatDateTime } from "@/features/leads/lib/format";
import { describeActivity } from "@/features/leads/lib/activity-format";
import { leadStatusLabel } from "@/features/leads/lib/constants";

export const metadata: Metadata = {
  title: "Lead",
  robots: { index: false, follow: false },
};

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-border py-2.5 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="text-sm text-foreground sm:text-right">{children || "—"}</dd>
    </div>
  );
}

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { authorized } = await checkPermission(PERMISSIONS.MANAGE_LEADS);
  if (!authorized) redirect("/admin");

  const { id } = await params;
  const [detail, users] = await Promise.all([
    leadService.getDetail(id),
    leadService.getAssignableUsers(),
  ]);

  if (!detail) notFound();
  const { lead, activities } = detail;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Breadcrumb */}
      <div>
        <Link
          href="/admin/leads"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Back to leads
        </Link>
      </div>

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-heading text-admin-title font-semibold tracking-tight text-foreground">
              {lead.companyName}
            </h1>
            <LeadStatusBadge status={lead.status} archived={lead.isArchived} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {lead.fullName} · Submitted {formatDate(lead.createdAt)} · via{" "}
            {lead.source}
          </p>
        </div>
        <LeadDangerActions leadId={lead.id} isArchived={lead.isArchived} />
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Status
          </p>
          <LeadStatusControl leadId={lead.id} status={lead.status} />
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Assigned to
          </p>
          <LeadAssignControl
            leadId={lead.id}
            assignedUserId={lead.assignedUserId}
            users={users}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: info + notes */}
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-xl border border-border bg-card p-6">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Lead Information
            </h2>
            <dl className="mt-4">
              <Detail label="Contact">{lead.fullName}</Detail>
              <Detail label="Email">
                <a href={`mailto:${lead.email}`} className="inline-flex items-center gap-1.5 text-primary hover:underline">
                  <Mail className="size-3.5" />
                  {lead.email}
                </a>
              </Detail>
              <Detail label="Phone">
                {lead.phone ? (
                  <a href={`tel:${lead.phone}`} className="inline-flex items-center gap-1.5 hover:text-primary">
                    <Phone className="size-3.5" />
                    {lead.phone}
                  </a>
                ) : null}
              </Detail>
              <Detail label="Country">{lead.country}</Detail>
              <Detail label="Company size">{lead.companySize}</Detail>
              <Detail label="Industry">{lead.industry}</Detail>
              <Detail label="Service interested">{lead.serviceInterested}</Detail>
              <Detail label="Estimated budget">{lead.estimatedBudget}</Detail>
              <Detail label="Project timeline">{lead.projectTimeline}</Detail>
            </dl>
            <div className="mt-4 border-t border-border pt-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Message
              </p>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                {lead.message}
              </p>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center gap-2">
              <StickyNote className="size-4.5 text-primary" strokeWidth={1.75} />
              <h2 className="font-heading text-base font-semibold text-foreground">
                Internal Notes
              </h2>
            </div>
            <div className="mt-4">
              <LeadNoteForm leadId={lead.id} />
            </div>
            <ul className="mt-5 space-y-4">
              {lead.notes.length === 0 && (
                <li className="text-sm text-muted-foreground">No notes yet.</li>
              )}
              {lead.notes.map((n) => (
                <li key={n.id} className="border-t border-border pt-4 first:border-0 first:pt-0">
                  <p className="whitespace-pre-line text-sm text-foreground/90">
                    {n.note}
                  </p>
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {n.author?.name ?? "System"} · {formatDateTime(n.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Right: status history + activity log */}
        <div className="space-y-6">
          <section className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center gap-2">
              <History className="size-4.5 text-primary" strokeWidth={1.75} />
              <h2 className="font-heading text-base font-semibold text-foreground">
                Status History
              </h2>
            </div>
            <ol className="mt-5 space-y-4">
              {lead.statusHistory.map((h) => (
                <li key={h.id} className="flex gap-3">
                  <span className="mt-1 size-2 shrink-0 rounded-full bg-primary" />
                  <div>
                    <p className="text-sm text-foreground">
                      {h.oldStatus
                        ? `${leadStatusLabel(h.oldStatus)} → ${leadStatusLabel(h.newStatus)}`
                        : leadStatusLabel(h.newStatus)}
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
              <h2 className="font-heading text-base font-semibold text-foreground">
                Activity Log
              </h2>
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
                      {describeActivity(a.action, a.metadata)}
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
