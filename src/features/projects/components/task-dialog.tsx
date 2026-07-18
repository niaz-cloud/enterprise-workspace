"use client";

import { useEffect, useState, useTransition } from "react";
import { LoaderCircle, Trash2, Plus, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  createTaskAction,
  updateTaskAction,
  deleteTaskAction,
  getTaskDetailAction,
  addTaskCommentAction,
  updateChecklistAction,
} from "@/features/projects/actions/task-actions";
import { TASK_STATUS_LABEL, TASK_PRIORITY_LABEL } from "@/features/projects/lib/constants";
import type { ChecklistItem, TaskDetail } from "@/features/projects/types";

const selectClass = "h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground";
const STATUSES = ["BACKLOG", "TODO", "IN_PROGRESS", "CODE_REVIEW", "QA", "DONE"] as const;
const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;
const dstr = (d: Date | null | undefined) => (d ? new Date(d).toISOString().slice(0, 10) : "");

type Props = {
  projectId: string;
  members: { id: string; name: string }[];
  sprints: { id: string; name: string }[];
  open: boolean;
  taskId: string | null;
  initialStatus?: string;
  onClose: () => void;
  onChanged: () => void;
};

export function TaskDialog({ projectId, members, sprints, open, taskId, initialStatus, onClose, onChanged }: Props) {
  const { toast } = useToast();
  const [pending, start] = useTransition();
  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState<TaskDetail | null>(null);
  const [comment, setComment] = useState("");
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [newCheck, setNewCheck] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    status: (initialStatus ?? "BACKLOG") as string,
    priority: "MEDIUM" as string,
    storyPoints: "",
    dueDate: "",
    assigneeId: "",
    sprintId: "",
    labels: "",
  });

  useEffect(() => {
    if (!open) return;
    if (!taskId) {
      /* eslint-disable react-hooks/set-state-in-effect */
      setDetail(null);
      setChecklist([]);
      setForm({ title: "", description: "", status: initialStatus ?? "BACKLOG", priority: "MEDIUM", storyPoints: "", dueDate: "", assigneeId: "", sprintId: "", labels: "" });
      /* eslint-enable react-hooks/set-state-in-effect */
      return;
    }
    setLoading(true);
    getTaskDetailAction(taskId)
      .then((t) => {
        if (!t) return;
        setDetail(t);
        setChecklist(t.checklist);
        setForm({
          title: t.title,
          description: t.description ?? "",
          status: t.status,
          priority: t.priority,
          storyPoints: t.storyPoints != null ? String(t.storyPoints) : "",
          dueDate: dstr(t.dueDate),
          assigneeId: t.assignee?.id ?? "",
          sprintId: t.sprintId ?? "",
          labels: t.labels.join(", "),
        });
      })
      .finally(() => setLoading(false));
  }, [open, taskId, initialStatus]);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((p) => ({ ...p, [k]: v }));

  function payload() {
    return {
      ...form,
      labels: form.labels.split(",").map((s) => s.trim()).filter(Boolean),
    };
  }

  function save() {
    start(async () => {
      const result = taskId ? await updateTaskAction(taskId, projectId, payload()) : await createTaskAction(projectId, payload());
      if (result.ok) {
        toast({ title: result.message ?? "Saved", variant: "success" });
        onChanged();
        onClose();
      } else {
        toast({ title: result.error, variant: "error" });
      }
    });
  }

  function remove() {
    if (!taskId) return;
    start(async () => {
      const result = await deleteTaskAction(taskId, projectId);
      toast({ title: result.ok ? "Task deleted" : result.error, variant: result.ok ? "success" : "error" });
      if (result.ok) {
        onChanged();
        onClose();
      }
    });
  }

  function addComment() {
    if (!taskId || !comment.trim()) return;
    start(async () => {
      const result = await addTaskCommentAction(taskId, projectId, { body: comment });
      if (result.ok) {
        setComment("");
        const t = await getTaskDetailAction(taskId);
        if (t) setDetail(t);
        onChanged();
      } else {
        toast({ title: result.error, variant: "error" });
      }
    });
  }

  function persistChecklist(items: ChecklistItem[]) {
    setChecklist(items);
    if (!taskId) return;
    void updateChecklistAction(taskId, projectId, { items }).then(() => onChanged());
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>{taskId ? "Edit task" : "New task"}</SheetTitle>
        </SheetHeader>

        {loading ? (
          <div className="flex justify-center py-16"><LoaderCircle className="size-5 animate-spin text-muted-foreground" /></div>
        ) : (
          <div className="space-y-4 px-4 pb-6">
            <div className="space-y-1.5">
              <Label>Title</Label>
              <Input value={form.title} onChange={(e) => set("title", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Status</Label>
                <select value={form.status} onChange={(e) => set("status", e.target.value)} className={selectClass}>
                  {STATUSES.map((s) => <option key={s} value={s}>{TASK_STATUS_LABEL[s]}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Priority</Label>
                <select value={form.priority} onChange={(e) => set("priority", e.target.value)} className={selectClass}>
                  {PRIORITIES.map((p) => <option key={p} value={p}>{TASK_PRIORITY_LABEL[p]}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Assignee</Label>
                <select value={form.assigneeId} onChange={(e) => set("assigneeId", e.target.value)} className={selectClass}>
                  <option value="">Unassigned</option>
                  {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Sprint</Label>
                <select value={form.sprintId} onChange={(e) => set("sprintId", e.target.value)} className={selectClass}>
                  <option value="">Backlog</option>
                  {sprints.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Story points</Label>
                <Input type="number" min={0} value={form.storyPoints} onChange={(e) => set("storyPoints", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Due date</Label>
                <Input type="date" value={form.dueDate} onChange={(e) => set("dueDate", e.target.value)} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Labels (comma separated)</Label>
              <Input value={form.labels} onChange={(e) => set("labels", e.target.value)} placeholder="frontend, urgent" />
            </div>

            {/* Checklist */}
            {taskId && (
              <div className="space-y-2 border-t border-border pt-4">
                <Label>Checklist</Label>
                {checklist.map((item) => (
                  <label key={item.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={() => persistChecklist(checklist.map((c) => (c.id === item.id ? { ...c, done: !c.done } : c)))}
                    />
                    <span className={item.done ? "text-muted-foreground line-through" : "text-foreground"}>{item.text}</span>
                    <button type="button" className="ml-auto text-muted-foreground hover:text-destructive" onClick={() => persistChecklist(checklist.filter((c) => c.id !== item.id))}>
                      <Trash2 className="size-3.5" />
                    </button>
                  </label>
                ))}
                <div className="flex gap-2">
                  <Input value={newCheck} onChange={(e) => setNewCheck(e.target.value)} placeholder="Add item…" className="h-8" onKeyDown={(e) => { if (e.key === "Enter" && newCheck.trim()) { e.preventDefault(); persistChecklist([...checklist, { id: crypto.randomUUID(), text: newCheck.trim(), done: false }]); setNewCheck(""); } }} />
                  <Button type="button" variant="outline" size="icon" className="size-8" onClick={() => { if (newCheck.trim()) { persistChecklist([...checklist, { id: crypto.randomUUID(), text: newCheck.trim(), done: false }]); setNewCheck(""); } }}>
                    <Plus className="size-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* Comments */}
            {taskId && detail && (
              <div className="space-y-2 border-t border-border pt-4">
                <Label>Comments</Label>
                <ul className="space-y-2">
                  {detail.comments.map((c) => (
                    <li key={c.id} className="rounded-lg bg-muted/50 p-2.5 text-sm">
                      <p className="text-foreground">{c.body}</p>
                      <p className="mt-1 text-[11px] text-muted-foreground">{c.authorName ?? "System"} · {new Date(c.createdAt).toLocaleDateString()}</p>
                    </li>
                  ))}
                  {detail.comments.length === 0 && <p className="text-xs text-muted-foreground">No comments yet.</p>}
                </ul>
                <div className="flex gap-2">
                  <Input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Write a comment…" className="h-8" />
                  <Button type="button" variant="outline" size="icon" className="size-8" onClick={addComment} disabled={pending || !comment.trim()}>
                    <Send className="size-4" />
                  </Button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 border-t border-border pt-4">
              {taskId ? (
                <Button type="button" variant="ghost" size="sm" className="text-destructive" onClick={remove} disabled={pending}>
                  <Trash2 className="size-4" /> Delete
                </Button>
              ) : (
                <span />
              )}
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={onClose} disabled={pending}>Cancel</Button>
                <Button type="button" onClick={save} disabled={pending || !form.title.trim()}>
                  {pending && <LoaderCircle className="size-4 animate-spin" />}
                  {taskId ? "Save" : "Create"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
