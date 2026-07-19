import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth-guard";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { proposalService } from "@/features/sales/services/proposal-service";
import { opportunityService } from "@/features/sales/services/opportunity-service";
import { ProposalBuilder } from "@/features/sales/components/proposal-builder";

export const metadata: Metadata = { title: "Edit Proposal", robots: { index: false, follow: false } };

export default async function EditProposalPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, PERMISSIONS.MANAGE_PROPOSALS)) redirect("/admin/sales/proposals");
  const { id } = await params;
  const [proposal, board] = await Promise.all([proposalService.getDetail(id), opportunityService.board()]);
  if (!proposal) notFound();
  const opportunities = board.map((o) => ({ id: o.id, title: o.title }));

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">Edit proposal</h1>
        <p className="mt-1 text-sm text-muted-foreground">{proposal.number} · {proposal.title}</p>
      </div>
      <ProposalBuilder proposal={proposal} opportunities={opportunities} />
    </div>
  );
}
