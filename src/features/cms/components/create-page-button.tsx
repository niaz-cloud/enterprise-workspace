"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, LoaderCircle, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createPageAction } from "@/features/cms/actions/page-actions";

export function CreatePageButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function submit() {
    setError(null);
    startTransition(async () => {
      const result = await createPageAction({ title, slug: slug || undefined });
      if (!result.ok) {
        setError(result.error ?? "Failed to create page.");
        return;
      }
      setOpen(false);
      setTitle("");
      setSlug("");
      if (result.id) router.push(`/admin/cms/pages/${result.id}`);
    });
  }

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)}>
        <Plus className="size-4" />
        New page
      </Button>
    );
  }

  return (
    <div className="w-full rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-base font-semibold text-foreground">New page</h2>
        <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Cancel">
          <X className="size-4" />
        </Button>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="new-page-title">Title</Label>
          <Input
            id="new-page-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="About Us"
            autoFocus
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="new-page-slug">Slug (optional)</Label>
          <Input
            id="new-page-slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="about"
          />
        </div>
      </div>
      {error && <p className="mt-3 text-xs text-destructive">{error}</p>}
      <div className="mt-4 flex gap-2">
        <Button onClick={submit} disabled={isPending || title.trim().length < 2}>
          {isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Plus className="size-4" />}
          Create page
        </Button>
        <Button variant="outline" onClick={() => setOpen(false)} disabled={isPending}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
