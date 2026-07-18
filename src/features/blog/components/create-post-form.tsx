"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, PenLine } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createPostAction } from "@/features/blog/actions/post-actions";

export function CreatePostForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function submit() {
    setError(null);
    startTransition(async () => {
      const result = await createPostAction({ title, slug: slug || undefined });
      if (!result.ok) {
        setError(result.error ?? "Failed to create article.");
        return;
      }
      if (result.id) router.push(`/admin/blog/${result.id}`);
    });
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="new-title">Title</Label>
          <Input id="new-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="How we scaled our platform to 1M users" autoFocus />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="new-slug">Slug (optional)</Label>
          <Input id="new-slug" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="auto-generated from title" />
        </div>
      </div>
      {error && <p className="mt-3 text-xs text-destructive">{error}</p>}
      <div className="mt-5">
        <Button onClick={submit} disabled={isPending || title.trim().length < 2}>
          {isPending ? <LoaderCircle className="size-4 animate-spin" /> : <PenLine className="size-4" />}
          Create &amp; write
        </Button>
      </div>
    </div>
  );
}
