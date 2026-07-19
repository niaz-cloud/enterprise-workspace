import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Pencil, FileText, ArrowLeft } from "lucide-react";

import { getCurrentUser } from "@/lib/auth-guard";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import { opportunityService } from "@/features/sales/services/opportunity-service";
import { formatMoney } from "@/features/sales/lib/format";
import { STAGE_LABEL } from "@/features/sales/lib/constants";
import { StageBadge, PriorityBadge, ProposalStatusBadge } from "@/features/sales/components/badges";
import { OpportunityActivities } from "@/features/sales/components/opportunity-activities";
import { OpportunityDeleteButton } from "@/features/sales/components/opportunity-delete-button";

export const metadata: Metadata = { title: "Opportunity", robots: { index: false, follow: false } };

export default async function OpportunityDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, PERMISSIONS.VIEW_SALES)) redirect("/admin");
  const canManage = hasPermission(user.role, PERMISSIONS.MANAGE_SALES);
  const canProposals = hasPermission(user.role, PERMISSIONS.MANAGE_PROPOSALS);

  const { id } = await params;
  const o = await opportunityService.getDetail(id);
  if (!o) notFound();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Link href="/admin/sales/opportunities" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" />
        Opportunities
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">{o.title}</h1>
          <p className="text-sm text-muted-foreground">{o.companyName}{o.contactPerson && ` · ${o.contactPerson}`}</p>
          <div className="flex flex-wrap items-center gap-2">
            <StageBadge stage={o.stage} />
            <PriorityBadge priority={o.priority} />
            <span className="text-sm text-muted-foreground">{o.probability}% probability</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {canProposals && (
            <Button variant="outline" render={<Link href={`/admin/sales/proposals/new?opportunityId=${o.id}`} />} nativeButton={false}>
              <FileText className="size-4" />
              New proposal
            </Button>
          )}
          {canManage && (
            <>
              <Button variant="outline" render={<Link href={`/admin/sales/opportunities/${o.id}/edit`} />} nativeButton={false}>
                <Pencil className="size-4" />
                Edit
              </Button>
              <OpportunityDeleteButton id={o.id} title={o.title} />
            </>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Deal value</p>
          <p className="mt-1 font-heading text-xl font-semibold text-foreground">{formatMoney(o.value, o.currency)}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Owner</p>
          <p className="mt-1 text-sm font-medium text-foreground">{o.ownerName ?? "Unassigned"}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Expected close</p>
          <p className="mt-1 text-sm font-medium text-foreground">{o.expectedCloseDate ? new Date(o.expectedCloseDate).toLocaleDateString("en-US", { dateStyle: "medium" }) : "—"}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Source</p>
          <p className="mt-1 text-sm font-medium text-foreground">{o.source ?? "—"}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {o.notes && (
            <div className="rounded-xl border border-border bg-card p-5">
              <h2 className="text-sm font-semibold text-foreground">Notes</h2>
              <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{o.notes}</p>
            </div>
          )}

          <OpportunityActivities opportunityId={o.id} activities={o.activities} meetings={o.meetings} canManage={canManage} />

          <div className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold text-foreground">Proposals</h2>
            {o.proposals.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">No proposals linked to this deal.</p>
            ) : (
              <ul className="mt-3 divide-y divide-border">
                {o.proposals.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-3 py-2">
                    <Link href={`/admin/sales/proposals/${p.id}`} className="flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary">
                      <span className="text-xs text-muted-foreground">{p.number}</span>
                      {p.title}
                    </Link>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-muted-foreground">{formatMoney(p.total, p.currency)}</span>
                      <ProposalStatusBadge status={p.status} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold text-foreground">Stage history</h2>
          {o.stageHistory.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">No stage changes yet.</p>
          ) : (
            <ol className="mt-3 space-y-3">
              {o.stageHistory.map((h) => (
                <li key={h.id} className="flex gap-3 text-sm">
                  <span className="mt-1 size-2 shrink-0 rounded-full bg-primary" />
                  <div>
                    <p className="text-foreground">
                      {h.fromStage ? `${STAGE_LABEL[h.fromStage]} → ` : "Created as "}
                      <span className="font-medium">{STAGE_LABEL[h.toStage]}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">{new Date(h.createdAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}
