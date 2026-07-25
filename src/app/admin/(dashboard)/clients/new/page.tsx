import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { ClientForm } from "@/features/projects/components/client-form";

export default async function NewClientPage() {
  const { authorized } = await checkPermission(PERMISSIONS.MANAGE_CLIENTS);
  if (!authorized) redirect("/admin");

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href="/admin/clients" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-3.5" /> Back to clients
        </Link>
        <h1 className="mt-3 font-heading text-admin-title font-semibold tracking-tight text-foreground">New client</h1>
      </div>
      <ClientForm />
    </div>
  );
}
