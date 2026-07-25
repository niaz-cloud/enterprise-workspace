import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { ArrowLeft, Pencil } from "lucide-react";

import { getCurrentUser } from "@/lib/auth-guard";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import { projectService } from "@/features/projects/services/project-service";
import { ProjectTabs } from "@/features/projects/components/project-tabs";
import { ProjectStatusBadge, PriorityBadge, ProgressBar } from "@/features/projects/components/badges";

export default async function ProjectDetailLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, PERMISSIONS.VIEW_PROJECTS)) redirect("/admin");

  const { id } = await params;
  const project = await projectService.getDetail(id);
  if (!project) notFound();
  const canManage = hasPermission(user.role, PERMISSIONS.MANAGE_PROJECTS);

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <Link href="/admin/projects" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" /> Projects
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-admin-title font-semibold tracking-tight text-foreground">{project.name}</h1>
            <ProjectStatusBadge status={project.status} />
            <PriorityBadge priority={project.priority} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{project.client.companyName}</p>
          <div className="mt-3 max-w-xs"><ProgressBar value={project.progress} /></div>
        </div>
        {canManage && (
          <Button variant="outline" size="sm" render={<Link href={`/admin/projects/${id}/edit`} />} nativeButton={false}>
            <Pencil className="size-4" /> Edit
          </Button>
        )}
      </div>

      <ProjectTabs projectId={id} />
      <div>{children}</div>
    </div>
  );
}
