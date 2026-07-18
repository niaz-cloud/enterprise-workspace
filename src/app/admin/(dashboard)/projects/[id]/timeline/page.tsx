import { getCurrentUser } from "@/lib/auth-guard";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { projectService } from "@/features/projects/services/project-service";
import { MilestoneManager } from "@/features/projects/components/milestone-manager";

export default async function ProjectTimelinePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  const canManage = user ? hasPermission(user.role, PERMISSIONS.MANAGE_PROJECTS) : false;

  const milestones = await projectService.listMilestones(id);

  return <MilestoneManager projectId={id} milestones={milestones} canManage={canManage} />;
}
