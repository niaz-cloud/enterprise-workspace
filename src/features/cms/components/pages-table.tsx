"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MoreHorizontal,
  Pencil,
  Eye,
  EyeOff,
  Copy,
  Archive,
  ArchiveRestore,
  Trash2,
  ExternalLink,
  LoaderCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { PageStatusBadge } from "@/features/cms/components/page-status-badge";
import type { PageListItem } from "@/features/cms/types";
import {
  publishPageAction,
  unpublishPageAction,
  archivePageAction,
  restorePageAction,
  duplicatePageAction,
  deletePageAction,
} from "@/features/cms/actions/page-actions";

type ActionResult = { ok: boolean; error?: string; id?: string };

function publicHref(slug: string) {
  return slug === "home" ? "/" : `/${slug}`;
}

export function PagesTable({ items }: { items: PageListItem[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PageListItem | null>(null);

  function run(fn: () => Promise<ActionResult>, onOk?: (id?: string) => void) {
    setError(null);
    startTransition(async () => {
      const result = await fn();
      if (result.ok) {
        onOk?.(result.id);
        router.refresh();
      } else {
        setError(result.error ?? "Action failed.");
      }
    });
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card/50 p-10 text-center">
        <p className="text-sm text-muted-foreground">
          No pages yet. Create your first page to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      {error && (
        <p className="border-b border-border bg-destructive/5 px-4 py-2 text-xs text-destructive">
          {error}
        </p>
      )}
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
            <th className="px-4 py-3 font-medium">Title</th>
            <th className="px-4 py-3 font-medium">Slug</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Sections</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody>
          {items.map((page) => (
            <tr key={page.id} className="border-b border-border last:border-0 hover:bg-muted/40">
              <td className="px-4 py-3">
                <Link
                  href={`/admin/cms/pages/${page.id}`}
                  className="font-medium text-foreground hover:text-primary"
                >
                  {page.title}
                </Link>
                {page.isSystem && (
                  <span className="ml-2 rounded bg-muted px-1.5 py-0.5 text-[0.65rem] text-muted-foreground">
                    System
                  </span>
                )}
              </td>
              <td className="px-4 py-3 font-mono text-xs text-muted-foreground">/{page.slug}</td>
              <td className="px-4 py-3">
                <PageStatusBadge status={page.status} />
              </td>
              <td className="px-4 py-3 text-muted-foreground">{page.sectionCount}</td>
              <td className="px-4 py-3 text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={<Button variant="ghost" size="icon" aria-label="Actions" disabled={isPending} />}
                  >
                    {isPending ? (
                      <LoaderCircle className="size-4 animate-spin" />
                    ) : (
                      <MoreHorizontal className="size-4" />
                    )}
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem render={<Link href={`/admin/cms/pages/${page.id}`} />}>
                      <Pencil className="size-3.5" />
                      Edit
                    </DropdownMenuItem>
                    {page.status === "PUBLISHED" && (
                      <DropdownMenuItem render={<Link href={publicHref(page.slug)} target="_blank" />}>
                        <ExternalLink className="size-3.5" />
                        View live
                      </DropdownMenuItem>
                    )}
                    {!page.isSystem && <DropdownMenuSeparator />}
                    {!page.isSystem && (page.status === "PUBLISHED" ? (
                      <DropdownMenuItem onClick={() => run(() => unpublishPageAction(page.id))}>
                        <EyeOff className="size-3.5" />
                        Unpublish
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem onClick={() => run(() => publishPageAction(page.id))}>
                        <Eye className="size-3.5" />
                        Publish
                      </DropdownMenuItem>
                    ))}
                    {!page.isSystem && <DropdownMenuItem
                      onClick={() =>
                        run(
                          () => duplicatePageAction(page.id),
                          (id) => id && router.push(`/admin/cms/pages/${id}`)
                        )
                      }
                    >
                      <Copy className="size-3.5" />
                      Duplicate
                    </DropdownMenuItem>}
                    {!page.isSystem && (page.status === "ARCHIVED" ? (
                      <DropdownMenuItem onClick={() => run(() => restorePageAction(page.id))}>
                        <ArchiveRestore className="size-3.5" />
                        Restore
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem onClick={() => run(() => archivePageAction(page.id))}>
                        <Archive className="size-3.5" />
                        Archive
                      </DropdownMenuItem>
                    ))}
                    {!page.isSystem && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => setDeleteTarget(page)}
                        >
                          <Trash2 className="size-3.5" />
                          Delete
                        </DropdownMenuItem>
                      </>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{deleteTarget?.title}”?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the page and all its sections. This cannot be undone.
              Consider archiving instead.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel render={<Button variant="outline" size="sm" />}>
              Cancel
            </AlertDialogCancel>
            <Button
              variant="destructive"
              size="sm"
              disabled={isPending}
              onClick={() => {
                const id = deleteTarget?.id;
                setDeleteTarget(null);
                if (id) run(() => deletePageAction(id));
              }}
            >
              {isPending ? <LoaderCircle className="size-3.5 animate-spin" /> : "Delete page"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
