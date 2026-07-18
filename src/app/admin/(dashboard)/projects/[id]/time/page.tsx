import { getCurrentUser } from "@/lib/auth-guard";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { taskService } from "@/features/projects/services/task-service";
import { TimeTracker } from "@/features/projects/components/time-tracker";

export default async function ProjectTimePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  const canManage = user ? hasPermission(user.role, PERMISSIONS.MANAGE_TASKS) : false;

  const [entries, summary, tasks] = await Promise.all([
    taskService.listTimeEntries(id),
    taskService.timeSummary(id),
    taskService.board(id),
  ]);

  return (
    <TimeTracker
      projectId={id}
      entries={entries}
      summary={summary}
      tasks={tasks.map((t) => ({ id: t.id, title: t.title }))}
      canManage={canManage}
    />
  );
}
