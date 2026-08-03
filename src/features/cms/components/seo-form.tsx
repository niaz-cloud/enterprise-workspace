"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Save, LoaderCircle, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MediaImageInput } from "@/features/media/components/media-image-input";
import type { SeoModel } from "@/features/cms/types";
import { updateSeoAction } from "@/features/cms/actions/page-actions";

export function SeoForm({ pageId, seo }: { pageId: string; seo: SeoModel | null }) {
  const router = useRouter();
  const [form, setForm] = useState({
    title: seo?.title ?? "",
    description: seo?.description ?? "",
    keywords: (seo?.keywords ?? []).join(", "),
    canonical: seo?.canonical ?? "",
    ogTitle: seo?.ogTitle ?? "",
    ogDescription: seo?.ogDescription ?? "",
    ogImageUrl: seo?.ogImageUrl ?? "",
    twitterCard: seo?.twitterCard ?? "summary_large_image",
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
      const result = await updateSeoAction(pageId, {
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
      <p className="mt-1 text-sm text-muted-foreground">
        Controls how this page appears in search results and social shares.
      </p>

      <div className="mt-5 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="seo-title">Meta title</Label>
          <Input id="seo-title" value={form.title} onChange={(e) => field("title", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="seo-description">Meta description</Label>
          <Textarea id="seo-description" rows={3} value={form.description} onChange={(e) => field("description", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="seo-keywords">Keywords (comma-separated)</Label>
          <Input id="seo-keywords" value={form.keywords} onChange={(e) => field("keywords", e.target.value)} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="seo-canonical">Canonical URL</Label>
            <Input id="seo-canonical" value={form.canonical} onChange={(e) => field("canonical", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="seo-robots">Robots</Label>
            <Input id="seo-robots" placeholder="index,follow" value={form.robots} onChange={(e) => field("robots", e.target.value)} />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="seo-og-title">Open Graph title</Label>
            <Input id="seo-og-title" value={form.ogTitle} onChange={(e) => field("ogTitle", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="seo-og-image">Open Graph image</Label>
            <MediaImageInput
              value={form.ogImageUrl}
              onChange={(url) => field("ogImageUrl", url)}
              usage={{ entityType: "CmsSeo", entityId: pageId, field: "ogImage" }}
              label="Open Graph image"
            />
            <Input
              id="seo-og-image"
              value={form.ogImageUrl}
              onChange={(e) => field("ogImageUrl", e.target.value)}
              placeholder="…or paste an image URL"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="seo-og-description">Open Graph description</Label>
          <Textarea id="seo-og-description" rows={2} value={form.ogDescription} onChange={(e) => field("ogDescription", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="seo-twitter-card">Twitter card</Label>
          <select
            id="seo-twitter-card"
            value={form.twitterCard}
            onChange={(e) => field("twitterCard", e.target.value)}
            className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm text-foreground"
          >
            <option value="summary_large_image">Large image</option>
            <option value="summary">Summary</option>
          </select>
        </div>
      </div>

      {error && <p className="mt-3 text-xs text-destructive">{error}</p>}

      <div className="mt-4 flex items-center gap-2">
        <Button size="sm" onClick={save} disabled={isPending}>
          {isPending ? <LoaderCircle className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
          Save SEO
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
