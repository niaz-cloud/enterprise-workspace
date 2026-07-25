import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { clientService } from "@/features/projects/services/client-service";
import { projectService } from "@/features/projects/services/project-service";
import { ProjectForm } from "@/features/projects/components/project-form";

export default async function NewProjectPage() {
  const { authorized } = await checkPermission(PERMISSIONS.MANAGE_PROJECTS);
  if (!authorized) redirect("/admin");

  const [clients, users] = await Promise.all([clientService.listSelectable(), projectService.listAssignableUsers()]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href="/admin/projects" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-3.5" /> Back to projects
        </Link>
        <h1 className="mt-3 font-heading text-admin-title font-semibold tracking-tight text-foreground">New project</h1>
      </div>
      {clients.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-card/50 p-6 text-sm text-muted-foreground">
          Create a <Link href="/admin/clients/new" className="text-primary hover:underline">client</Link> first.
        </p>
      ) : (
        <ProjectForm clients={clients} users={users} />
      )}
    </div>
  );
}
