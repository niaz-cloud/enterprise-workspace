import { notFound } from "next/navigation";

import { getCurrentUser } from "@/lib/auth-guard";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { projectService } from "@/features/projects/services/project-service";
import { taskService } from "@/features/projects/services/task-service";
import { KanbanBoard } from "@/features/projects/components/kanban-board";

export default async function ProjectBoardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  const canManage = user ? hasPermission(user.role, PERMISSIONS.MANAGE_TASKS) : false;

  const [project, tasks] = await Promise.all([projectService.getDetail(id), taskService.board(id)]);
  if (!project) notFound();

  const members = project.members.map((m) => ({ id: m.userId, name: m.name }));
  const sprints = project.sprints.map((s) => ({ id: s.id, name: s.name }));

  return <KanbanBoard projectId={id} tasks={tasks} members={members} sprints={sprints} canManage={canManage} />;
}
