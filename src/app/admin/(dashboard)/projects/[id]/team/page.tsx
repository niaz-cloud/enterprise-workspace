import { notFound } from "next/navigation";

import { getCurrentUser } from "@/lib/auth-guard";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { projectService } from "@/features/projects/services/project-service";
import { TeamManager } from "@/features/projects/components/team-manager";

export default async function ProjectTeamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  const canManage = user ? hasPermission(user.role, PERMISSIONS.MANAGE_PROJECTS) : false;

  const [project, users] = await Promise.all([projectService.getDetail(id), projectService.listAssignableUsers()]);
  if (!project) notFound();

  return <TeamManager projectId={id} members={project.members} users={users} canManage={canManage} />;
}
