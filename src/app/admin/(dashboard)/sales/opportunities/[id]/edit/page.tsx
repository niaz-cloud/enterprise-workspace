import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth-guard";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { opportunityService } from "@/features/sales/services/opportunity-service";
import { OpportunityForm } from "@/features/sales/components/opportunity-form";

export const metadata: Metadata = { title: "Edit Opportunity", robots: { index: false, follow: false } };

export default async function EditOpportunityPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, PERMISSIONS.MANAGE_SALES)) redirect("/admin/sales");
  const { id } = await params;
  const [opportunity, owners] = await Promise.all([opportunityService.getDetail(id), opportunityService.listOwners()]);
  if (!opportunity) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">Edit opportunity</h1>
        <p className="mt-1 text-sm text-muted-foreground">{opportunity.title}</p>
      </div>
      <OpportunityForm opportunity={opportunity} owners={owners} />
    </div>
  );
}
