import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { projectRepository } from "@/features/projects/repository/project-repository";
import { clientService } from "@/features/projects/services/client-service";
import { projectService } from "@/features/projects/services/project-service";
import { ProjectForm } from "@/features/projects/components/project-form";

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { authorized } = await checkPermission(PERMISSIONS.MANAGE_PROJECTS);
  if (!authorized) redirect("/admin");

  const { id } = await params;
  const [project, clients, users] = await Promise.all([
    projectRepository.findRaw(id),
    clientService.listSelectable(),
    projectService.listAssignableUsers(),
  ]);
  if (!project) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href={`/admin/projects/${id}`} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-3.5" /> Back to project
        </Link>
        <h1 className="mt-3 font-heading text-admin-title font-semibold tracking-tight text-foreground">Edit project</h1>
      </div>
      <ProjectForm project={project} clients={clients} users={users} />
    </div>
  );
}
