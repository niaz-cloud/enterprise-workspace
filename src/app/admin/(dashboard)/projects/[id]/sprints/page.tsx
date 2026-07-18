import { notFound } from "next/navigation";

import { getCurrentUser } from "@/lib/auth-guard";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { projectService } from "@/features/projects/services/project-service";
import { SprintManager } from "@/features/projects/components/sprint-manager";

export default async function ProjectSprintsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  const canManage = user ? hasPermission(user.role, PERMISSIONS.MANAGE_PROJECTS) : false;

  const project = await projectService.getDetail(id);
  if (!project) notFound();

  return <SprintManager projectId={id} sprints={project.sprints} canManage={canManage} />;
}
