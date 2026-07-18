"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Save, LoaderCircle, Check, Eye, EyeOff, Archive, ArchiveRestore, ExternalLink } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageStatusBadge } from "@/features/cms/components/page-status-badge";
import type { PageModel } from "@/features/cms/types";
import {
  updatePageAction,
  publishPageAction,
  unpublishPageAction,
  archivePageAction,
  restorePageAction,
} from "@/features/cms/actions/page-actions";

export function PageMetaForm({ page }: { page: PageModel }) {
  const router = useRouter();
  const [title, setTitle] = useState(page.title);
  const [slug, setSlug] = useState(page.slug);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  const publicHref = page.slug === "home" ? "/" : `/${page.slug}`;

  function save() {
    setError(null);
    startTransition(async () => {
      const result = await updatePageAction(page.id, { title, slug });
      if (result.ok) {
        setSaved(true);
        router.refresh();
      } else {
        setError(result.error ?? "Failed to save.");
      }
    });
  }

  function lifecycle(fn: () => Promise<{ ok: boolean; error?: string }>) {
    setError(null);
    startTransition(async () => {
      const result = await fn();
      if (result.ok) router.refresh();
      else setError(result.error ?? "Action failed.");
    });
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="font-heading text-base font-semibold text-foreground">Page details</h2>
          <PageStatusBadge status={page.status} />
        </div>
        <div className="flex flex-wrap gap-2">
          {page.status === "PUBLISHED" ? (
            <Button variant="outline" size="sm" disabled={isPending} onClick={() => lifecycle(() => unpublishPageAction(page.id))}>
              <EyeOff className="size-3.5" />
              Unpublish
            </Button>
          ) : (
            <Button variant="outline" size="sm" disabled={isPending} onClick={() => lifecycle(() => publishPageAction(page.id))}>
              <Eye className="size-3.5" />
              Publish
            </Button>
          )}
          {page.status === "ARCHIVED" ? (
            <Button variant="outline" size="sm" disabled={isPending} onClick={() => lifecycle(() => restorePageAction(page.id))}>
              <ArchiveRestore className="size-3.5" />
              Restore
            </Button>
          ) : (
            <Button variant="outline" size="sm" disabled={isPending} onClick={() => lifecycle(() => archivePageAction(page.id))}>
              <Archive className="size-3.5" />
              Archive
            </Button>
          )}
          <Button variant="outline" size="sm" render={<Link href={publicHref} target="_blank" />} nativeButton={false}>
            <ExternalLink className="size-3.5" />
            {page.status === "PUBLISHED" ? "View live" : "Preview"}
          </Button>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="page-title">Title</Label>
          <Input id="page-title" value={title} onChange={(e) => { setTitle(e.target.value); setSaved(false); }} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="page-slug">Slug</Label>
          <Input
            id="page-slug"
            value={slug}
            disabled={page.isSystem}
            onChange={(e) => { setSlug(e.target.value); setSaved(false); }}
          />
          {page.isSystem && (
            <p className="text-xs text-muted-foreground">System page — slug is locked.</p>
          )}
        </div>
      </div>

      {error && <p className="mt-3 text-xs text-destructive">{error}</p>}

      <div className="mt-4 flex items-center gap-2">
        <Button size="sm" onClick={save} disabled={isPending}>
          {isPending ? <LoaderCircle className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
          Save details
        </Button>
        {saved && (
          <span className="inline-flex items-center gap-1 text-xs text-success">
            <Check className="size-3.5" />
            Saved
          </span>
        )}
      </div>
    </div>
  );
}
