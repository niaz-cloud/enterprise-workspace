import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth-guard";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { opportunityService } from "@/features/sales/services/opportunity-service";
import { ProposalBuilder } from "@/features/sales/components/proposal-builder";

export const metadata: Metadata = { title: "New Proposal", robots: { index: false, follow: false } };

function firstValue(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function NewProposalPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, PERMISSIONS.MANAGE_PROPOSALS)) redirect("/admin/sales/proposals");
  const sp = await searchParams;
  const defaultOpportunityId = firstValue(sp.opportunityId);
  const board = await opportunityService.board();
  const opportunities = board.map((o) => ({ id: o.id, title: o.title }));

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">New proposal</h1>
        <p className="mt-1 text-sm text-muted-foreground">Build a full proposal with scope, timeline and pricing.</p>
      </div>
      <ProposalBuilder opportunities={opportunities} defaultOpportunityId={defaultOpportunityId} />
    </div>
  );
}
