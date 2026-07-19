import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth-guard";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { opportunityService } from "@/features/sales/services/opportunity-service";
import { OpportunityForm } from "@/features/sales/components/opportunity-form";

export const metadata: Metadata = { title: "New Opportunity", robots: { index: false, follow: false } };

export default async function NewOpportunityPage() {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, PERMISSIONS.MANAGE_SALES)) redirect("/admin/sales");
  const owners = await opportunityService.listOwners();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">New opportunity</h1>
        <p className="mt-1 text-sm text-muted-foreground">Add a deal to the pipeline.</p>
      </div>
      <OpportunityForm owners={owners} />
    </div>
  );
}
