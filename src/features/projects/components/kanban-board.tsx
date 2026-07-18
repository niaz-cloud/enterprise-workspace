"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, MessageSquare, CheckSquare } from "lucide-react";

import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import { TaskDialog } from "@/features/projects/components/task-dialog";
import { BOARD_COLUMNS, PRIORITY_ACCENT } from "@/features/projects/lib/constants";
import { moveTaskAction } from "@/features/projects/actions/task-actions";
import type { TaskCard, TaskStatus } from "@/features/projects/types";

export function KanbanBoard({
  projectId,
  tasks: initialTasks,
  members,
  sprints,
  canManage,
}: {
  projectId: string;
  tasks: TaskCard[];
  members: { id: string; name: string }[];
  sprints: { id: string; name: string }[];
  canManage: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [, start] = useTransition();
  const [tasks, setTasks] = useState(initialTasks);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dialog, setDialog] = useState<{ open: boolean; taskId: string | null; status?: string }>({ open: false, taskId: null });

  useEffect(() => {
    // Sync with server truth after any revalidation.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTasks(initialTasks);
  }, [initialTasks]);

  function onDrop(status: TaskStatus) {
    const id = draggingId;
    setDraggingId(null);
    if (!id) return;
    const task = tasks.find((t) => t.id === id);
    if (!task || task.status === status) return;
    const boardOrder = tasks.filter((t) => t.status === status).reduce((m, t) => Math.max(m, t.boardOrder), 0) + 1;
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status, boardOrder } : t)));
    start(async () => {
      const r = await moveTaskAction(projectId, { id, status, boardOrder });
      if (!r.ok) {
        toast({ title: r.error, variant: "error" });
        router.refresh();
      }
    });
  }

  const byStatus = (status: TaskStatus) => tasks.filter((t) => t.status === status).sort((a, b) => a.boardOrder - b.boardOrder);

  return (
    <>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {BOARD_COLUMNS.map((col) => {
          const colTasks = byStatus(col.status);
          return (
            <div
              key={col.status}
              className="flex w-72 shrink-0 flex-col rounded-xl border border-border bg-muted/30"
              onDragOver={(e) => canManage && e.preventDefault()}
              onDrop={() => canManage && onDrop(col.status)}
            >
              <div className="flex items-center justify-between px-3 py-2.5">
                <span className="text-sm font-medium text-foreground">{col.label}</span>
                <span className="flex items-center gap-1.5">
                  <span className="rounded-full bg-background px-1.5 text-xs text-muted-foreground">{colTasks.length}</span>
                  {canManage && (
                    <button aria-label="Add task" onClick={() => setDialog({ open: true, taskId: null, status: col.status })} className="text-muted-foreground hover:text-foreground">
                      <Plus className="size-4" />
                    </button>
                  )}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-2 p-2">
                {colTasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    draggable={canManage}
                    onDragStart={() => setDraggingId(task.id)}
                    onDragEnd={() => setDraggingId(null)}
                    onClick={() => setDialog({ open: true, taskId: task.id })}
                    className={cn(
                      "group rounded-lg border border-border bg-card p-3 text-left shadow-sm transition-all hover:border-primary/40",
                      draggingId === task.id && "opacity-50"
                    )}
                  >
                    <div className="flex items-start gap-2">
                      <span className={cn("mt-1 h-3 w-1 shrink-0 rounded-full", PRIORITY_ACCENT[task.priority])} />
                      <p className="text-sm font-medium text-foreground">{task.title}</p>
                    </div>
                    {task.labels.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {task.labels.slice(0, 3).map((l) => (
                          <span key={l} className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">{l}</span>
                        ))}
                      </div>
                    )}
                    <div className="mt-2 flex items-center gap-2 text-[11px] text-muted-foreground">
                      {task.storyPoints != null && <span className="rounded bg-primary/10 px-1.5 text-primary">{task.storyPoints} pts</span>}
                      {task.dueDate && <span>{new Date(task.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>}
                      {task.checklistTotal > 0 && (
                        <span className="inline-flex items-center gap-0.5"><CheckSquare className="size-3" />{task.checklistDone}/{task.checklistTotal}</span>
                      )}
                      {task.commentCount > 0 && <span className="inline-flex items-center gap-0.5"><MessageSquare className="size-3" />{task.commentCount}</span>}
                      {task.assignee && (
                        <span className="ml-auto flex size-5 items-center justify-center rounded-full bg-primary/10 text-[9px] font-semibold text-primary">
                          {task.assignee.name.charAt(0)}
                        </span>
                      )}
                    </div>
                  </button>
                ))}
                {colTasks.length === 0 && <p className="px-2 py-6 text-center text-xs text-muted-foreground">Drop tasks here</p>}
              </div>
            </div>
          );
        })}
      </div>

      <TaskDialog
        projectId={projectId}
        members={members}
        sprints={sprints}
        open={dialog.open}
        taskId={dialog.taskId}
        initialStatus={dialog.status}
        onClose={() => setDialog({ open: false, taskId: null })}
        onChanged={() => router.refresh()}
      />
    </>
  );
}
