"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { UserPlus, Trash2, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { addMemberAction, removeMemberAction } from "@/features/projects/actions/project-actions";
import { MEMBER_ROLE_LABEL } from "@/features/projects/lib/constants";
import type { MemberView } from "@/features/projects/types";

const selectClass = "h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground";
const ROLES = ["PROJECT_MANAGER", "TEAM_LEAD", "DEVELOPER", "QA", "DESIGNER", "BUSINESS_ANALYST"] as const;

export function TeamManager({
  projectId,
  members,
  users,
  canManage,
}: {
  projectId: string;
  members: MemberView[];
  users: { id: string; name: string }[];
  canManage: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, start] = useTransition();
  const [userId, setUserId] = useState("");
  const [role, setRole] = useState<(typeof ROLES)[number]>("DEVELOPER");

  const available = users.filter((u) => !members.some((m) => m.userId === u.id));

  function add() {
    if (!userId) return;
    start(async () => {
      const r = await addMemberAction(projectId, { userId, role });
      toast({ title: r.ok ? (r.message ?? "Added") : r.error, variant: r.ok ? "success" : "error" });
      if (r.ok) {
        setUserId("");
        router.refresh();
      }
    });
  }

  function remove(memberId: string) {
    start(async () => {
      const r = await removeMemberAction(memberId, projectId);
      toast({ title: r.ok ? "Removed" : r.error, variant: r.ok ? "success" : "error" });
      if (r.ok) router.refresh();
    });
  }

  return (
    <div className="space-y-5">
      {canManage && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-4">
          <select value={userId} onChange={(e) => setUserId(e.target.value)} className={selectClass}>
            <option value="">Select a user…</option>
            {available.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
          <select value={role} onChange={(e) => setRole(e.target.value as typeof role)} className={selectClass}>
            {ROLES.map((r) => <option key={r} value={r}>{MEMBER_ROLE_LABEL[r]}</option>)}
          </select>
          <Button size="sm" onClick={add} disabled={pending || !userId}>
            {pending ? <LoaderCircle className="size-4 animate-spin" /> : <UserPlus className="size-4" />}
            Add member
          </Button>
        </div>
      )}

      {members.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card/50 py-12 text-center text-sm text-muted-foreground">No team members yet.</div>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {members.map((m) => (
            <li key={m.id} className="flex items-center justify-between gap-3 p-4">
              <span className="flex items-center gap-3">
                <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{m.name.charAt(0)}</span>
                <span>
                  <span className="block text-sm font-medium text-foreground">{m.name}</span>
                  <span className="text-xs text-muted-foreground">{MEMBER_ROLE_LABEL[m.role]}</span>
                </span>
              </span>
              <span className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">{m.openTasks} open</span>
                {canManage && (
                  <Button variant="ghost" size="icon" aria-label="Remove" onClick={() => remove(m.id)} disabled={pending}>
                    <Trash2 className="size-4 text-muted-foreground" />
                  </Button>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
