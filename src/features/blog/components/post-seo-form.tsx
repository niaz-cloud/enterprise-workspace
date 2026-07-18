"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Save, LoaderCircle, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MediaImageInput } from "@/features/media/components/media-image-input";
import type { BlogSeoModel } from "@/features/blog/types";
import { updatePostSeoAction } from "@/features/blog/actions/post-actions";

export function PostSeoForm({ postId, seo }: { postId: string; seo: BlogSeoModel | null }) {
  const router = useRouter();
  const [form, setForm] = useState({
    title: seo?.title ?? "",
    description: seo?.description ?? "",
    keywords: (seo?.keywords ?? []).join(", "),
    canonical: seo?.canonical ?? "",
    ogTitle: seo?.ogTitle ?? "",
    ogDescription: seo?.ogDescription ?? "",
    ogImageUrl: seo?.ogImageUrl ?? "",
    robots: seo?.robots ?? "",
  });
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  function field(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  function save() {
    setError(null);
    startTransition(async () => {
      const result = await updatePostSeoAction(postId, {
        ...form,
        keywords: form.keywords.split(",").map((k) => k.trim()).filter(Boolean),
      });
      if (result.ok) {
        setSaved(true);
        router.refresh();
      } else {
        setError(result.error ?? "Failed to save SEO.");
      }
    });
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h2 className="font-heading text-base font-semibold text-foreground">SEO &amp; metadata</h2>
      <p className="mt-1 text-sm text-muted-foreground">Search engine and social preview for this article.</p>

      <div className="mt-5 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="bseo-title">Meta title</Label>
          <Input id="bseo-title" value={form.title} onChange={(e) => field("title", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="bseo-desc">Meta description</Label>
          <Textarea id="bseo-desc" rows={3} value={form.description} onChange={(e) => field("description", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="bseo-keywords">Keywords (comma-separated)</Label>
          <Input id="bseo-keywords" value={form.keywords} onChange={(e) => field("keywords", e.target.value)} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="bseo-canonical">Canonical URL</Label>
            <Input id="bseo-canonical" value={form.canonical} onChange={(e) => field("canonical", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bseo-robots">Robots</Label>
            <Input id="bseo-robots" placeholder="index,follow" value={form.robots} onChange={(e) => field("robots", e.target.value)} />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Open Graph image</Label>
          <MediaImageInput
            value={form.ogImageUrl}
            onChange={(url) => field("ogImageUrl", url)}
            usage={{ entityType: "BlogPost", entityId: postId, field: "ogImage" }}
            label="Open Graph image"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="bseo-og-title">Open Graph title</Label>
            <Input id="bseo-og-title" value={form.ogTitle} onChange={(e) => field("ogTitle", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bseo-og-desc">Open Graph description</Label>
            <Input id="bseo-og-desc" value={form.ogDescription} onChange={(e) => field("ogDescription", e.target.value)} />
          </div>
        </div>
      </div>

      {error && <p className="mt-3 text-xs text-destructive">{error}</p>}

      <div className="mt-4 flex items-center gap-2">
        <Button size="sm" onClick={save} disabled={isPending}>
          {isPending ? <LoaderCircle className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
          Save SEO
        </Button>
        {saved && <span className="inline-flex items-center gap-1 text-xs text-success"><Check className="size-3.5" />Saved</span>}
      </div>
    </div>
  );
}
