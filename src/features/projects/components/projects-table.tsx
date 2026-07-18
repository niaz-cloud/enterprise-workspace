"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Archive, ArchiveRestore } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { ProjectStatusBadge, PriorityBadge, ProgressBar } from "@/features/projects/components/badges";
import { archiveProjectAction } from "@/features/projects/actions/project-actions";
import type { ProjectListItem } from "@/features/projects/types";

function fmtDate(d: Date | null) {
  return d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";
}

function Row({ project, canManage }: { project: ProjectListItem; canManage: boolean }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, start] = useTransition();

  return (
    <tr className="border-t border-border transition-colors hover:bg-muted/30">
      <td className="px-4 py-3">
        <Link href={`/admin/projects/${project.id}`} className="font-medium text-foreground hover:text-primary">
          {project.name}
        </Link>
        <p className="text-xs text-muted-foreground">{project.clientName}</p>
      </td>
      <td className="px-4 py-3"><ProjectStatusBadge status={project.status} /></td>
      <td className="px-4 py-3"><PriorityBadge priority={project.priority} /></td>
      <td className="px-4 py-3"><ProgressBar value={project.progress} /></td>
      <td className="px-4 py-3 text-sm text-muted-foreground">{project.manager?.name ?? "—"}</td>
      <td className="px-4 py-3 text-center text-sm tabular-nums text-muted-foreground">{project.taskCount}</td>
      <td className="px-4 py-3 text-sm text-muted-foreground">{fmtDate(project.endDate)}</td>
      {canManage && (
        <td className="px-4 py-3 text-right">
          <Button
            variant="ghost"
            size="icon"
            aria-label={project.isArchived ? "Restore" : "Archive"}
            disabled={pending}
            onClick={() =>
              start(async () => {
                const r = await archiveProjectAction(project.id, !project.isArchived);
                toast({ title: r.ok ? (r.message ?? "Updated") : r.error, variant: r.ok ? "success" : "error" });
                if (r.ok) router.refresh();
              })
            }
          >
            {project.isArchived ? <ArchiveRestore className="size-4" /> : <Archive className="size-4" />}
          </Button>
        </td>
      )}
    </tr>
  );
}

export function ProjectsTable({ items, canManage }: { items: ProjectListItem[]; canManage: boolean }) {
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card/50 py-16 text-center text-sm text-muted-foreground">
        No projects yet.
      </div>
    );
  }
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
            <th className="px-4 py-3 font-medium">Project</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Priority</th>
            <th className="px-4 py-3 font-medium">Progress</th>
            <th className="px-4 py-3 font-medium">Manager</th>
            <th className="px-4 py-3 text-center font-medium">Tasks</th>
            <th className="px-4 py-3 font-medium">Due</th>
            {canManage && <th className="px-4 py-3" />}
          </tr>
        </thead>
        <tbody>
          {items.map((p) => (
            <Row key={p.id} project={p} canManage={canManage} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
