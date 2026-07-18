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
  Star,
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
import { PostStatusBadge } from "@/features/blog/components/post-status-badge";
import type { PostListItem } from "@/features/blog/types";
import {
  publishPostAction,
  unpublishPostAction,
  archivePostAction,
  restorePostAction,
  duplicatePostAction,
  deletePostAction,
} from "@/features/blog/actions/post-actions";

type Result = { ok: boolean; error?: string; id?: string };

export function PostsTable({
  items,
  canPublish,
  canDelete,
}: {
  items: PostListItem[];
  canPublish: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PostListItem | null>(null);

  function run(fn: () => Promise<Result>, onOk?: (id?: string) => void) {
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
        <p className="text-sm text-muted-foreground">No articles yet. Write your first one.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      {error && <p className="border-b border-border bg-destructive/5 px-4 py-2 text-xs text-destructive">{error}</p>}
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
            <th className="px-4 py-3 font-medium">Title</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Author</th>
            <th className="px-4 py-3 font-medium">Views</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody>
          {items.map((post) => (
            <tr key={post.id} className="border-b border-border last:border-0 hover:bg-muted/40">
              <td className="px-4 py-3">
                <Link href={`/admin/blog/${post.id}`} className="font-medium text-foreground hover:text-primary">
                  {post.title}
                </Link>
                {post.isFeatured && <Star className="ml-1.5 inline size-3 fill-primary text-primary" />}
                <div className="mt-0.5 flex flex-wrap gap-1">
                  {post.categories.map((c) => (
                    <span key={c.id} className="rounded bg-muted px-1.5 py-0.5 text-[0.65rem] text-muted-foreground">{c.name}</span>
                  ))}
                </div>
              </td>
              <td className="px-4 py-3"><PostStatusBadge status={post.status} /></td>
              <td className="px-4 py-3 text-muted-foreground">{post.author?.name ?? "—"}</td>
              <td className="px-4 py-3 text-muted-foreground">{post.viewCount}</td>
              <td className="px-4 py-3 text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="Actions" disabled={isPending} />}>
                    {isPending ? <LoaderCircle className="size-4 animate-spin" /> : <MoreHorizontal className="size-4" />}
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem render={<Link href={`/admin/blog/${post.id}`} />}>
                      <Pencil className="size-3.5" />Edit
                    </DropdownMenuItem>
                    {post.status === "PUBLISHED" && (
                      <DropdownMenuItem render={<Link href={`/blog/${post.slug}`} target="_blank" />}>
                        <ExternalLink className="size-3.5" />View live
                      </DropdownMenuItem>
                    )}
                    {canPublish && (
                      <>
                        <DropdownMenuSeparator />
                        {post.status === "PUBLISHED" ? (
                          <DropdownMenuItem onClick={() => run(() => unpublishPostAction(post.id))}>
                            <EyeOff className="size-3.5" />Unpublish
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem onClick={() => run(() => publishPostAction(post.id))}>
                            <Eye className="size-3.5" />Publish
                          </DropdownMenuItem>
                        )}
                        {post.status === "ARCHIVED" ? (
                          <DropdownMenuItem onClick={() => run(() => restorePostAction(post.id))}>
                            <ArchiveRestore className="size-3.5" />Restore
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem onClick={() => run(() => archivePostAction(post.id))}>
                            <Archive className="size-3.5" />Archive
                          </DropdownMenuItem>
                        )}
                      </>
                    )}
                    <DropdownMenuItem onClick={() => run(() => duplicatePostAction(post.id), (id) => id && router.push(`/admin/blog/${id}`))}>
                      <Copy className="size-3.5" />Duplicate
                    </DropdownMenuItem>
                    {canDelete && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive" onClick={() => setDeleteTarget(post)}>
                          <Trash2 className="size-3.5" />Delete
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
              This permanently removes the article and its revisions. This cannot be undone. Consider archiving instead.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel render={<Button variant="outline" size="sm" />}>Cancel</AlertDialogCancel>
            <Button
              variant="destructive"
              size="sm"
              disabled={isPending}
              onClick={() => {
                const id = deleteTarget?.id;
                setDeleteTarget(null);
                if (id) run(() => deletePostAction(id));
              }}
            >
              {isPending ? <LoaderCircle className="size-3.5 animate-spin" /> : "Delete article"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
