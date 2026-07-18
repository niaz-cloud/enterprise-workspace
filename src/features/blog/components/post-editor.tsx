"use client";

import { useCallback, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Save,
  LoaderCircle,
  EyeOff,
  Archive,
  ArchiveRestore,
  ExternalLink,
  Send,
  Plus,
  Clock,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { BlockEditor } from "@/features/blog/components/block-editor";
import { FeaturedImageField } from "@/features/blog/components/featured-image-field";
import { PostSeoForm } from "@/features/blog/components/post-seo-form";
import { PostStatusBadge } from "@/features/blog/components/post-status-badge";
import { useAutosave } from "@/features/blog/hooks/use-autosave";
import { slugify } from "@/features/blog/lib/slug";
import { blocksToText } from "@/features/blog/lib/content";
import { readingTimeFromText } from "@/features/blog/lib/reading-time";
import type { Block } from "@/features/blog/lib/blocks";
import type { PostModel, AuthorModel, CategoryModel, TagModel } from "@/features/blog/types";
import {
  updatePostAction,
  publishPostAction,
  unpublishPostAction,
  archivePostAction,
  restorePostAction,
} from "@/features/blog/actions/post-actions";
import { createTagAction } from "@/features/blog/actions/taxonomy-actions";

const NO_AUTHOR = "__none__";

const FIELD_LABELS: Record<string, string> = {
  title: "Title",
  slug: "Slug",
  excerpt: "Excerpt",
  content: "Content",
  featuredImageId: "Featured image",
  authorId: "Author",
  categoryIds: "Categories",
  tagIds: "Tags",
};

/** Turns Zod fieldErrors into a readable, field-labelled message. */
function describeFieldErrors(fieldErrors: Record<string, string[] | undefined>): string {
  const parts = Object.entries(fieldErrors)
    .filter(([, msgs]) => msgs && msgs.length)
    .map(([key, msgs]) => `${FIELD_LABELS[key] ?? key}: ${msgs![0]}`);
  return parts.join(" · ");
}

export function PostEditor({
  post,
  authors,
  categories,
  tags,
  canPublish,
}: {
  post: PostModel;
  authors: AuthorModel[];
  categories: CategoryModel[];
  tags: TagModel[];
  canPublish: boolean;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(post.title);
  const [slug, setSlug] = useState(post.slug);
  const [slugEdited, setSlugEdited] = useState(true);
  const [excerpt, setExcerpt] = useState(post.excerpt ?? "");
  const [blocks, setBlocks] = useState<Block[]>(post.content);
  const [featuredId, setFeaturedId] = useState<string | null>(post.featuredImageId);
  const [featuredUrl, setFeaturedUrl] = useState<string | null>(post.featuredImageUrl);
  const [authorId, setAuthorId] = useState<string | null>(post.authorId);
  const [categoryIds, setCategoryIds] = useState<string[]>(post.categoryIds);
  const [tagIds, setTagIds] = useState<string[]>(post.tagIds);
  const [isFeatured, setIsFeatured] = useState(post.isFeatured);
  const [newTag, setNewTag] = useState("");
  const [scheduleAt, setScheduleAt] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({});
  const [isPending, startTransition] = useTransition();

  const EXCERPT_MAX = 500;
  const excerptOver = excerpt.length > EXCERPT_MAX;

  const effectiveSlug = slugEdited ? slug : slugify(title) || slug;
  const readingTime = useMemo(() => readingTimeFromText(blocksToText(blocks)), [blocks]);

  const payload = useMemo(
    () => ({
      title,
      slug: effectiveSlug,
      excerpt,
      content: blocks,
      featuredImageId: featuredId,
      authorId,
      categoryIds,
      tagIds,
      isFeatured,
    }),
    [title, effectiveSlug, excerpt, blocks, featuredId, authorId, categoryIds, tagIds, isFeatured]
  );

  const snapshot = useMemo(() => JSON.stringify(payload), [payload]);

  const save = useCallback(async (): Promise<boolean> => {
    // Fail fast on a known client-side issue instead of round-tripping the server.
    if (payload.excerpt.length > EXCERPT_MAX) {
      setFieldErrors({ excerpt: [`Must be ${EXCERPT_MAX} characters or fewer.`] });
      setError(`Excerpt is too long (${payload.excerpt.length}/${EXCERPT_MAX}). Move the article body into the Content blocks.`);
      return false;
    }
    const result = await updatePostAction(post.id, payload);
    if (!result.ok) {
      const fErrors = "fieldErrors" in result ? result.fieldErrors ?? {} : {};
      setFieldErrors(fErrors);
      const detail = describeFieldErrors(fErrors);
      setError(detail || result.error || "Failed to save.");
      return false;
    }
    setError(null);
    setFieldErrors({});
    return true;
  }, [post.id, payload]);

  const saveState = useAutosave(snapshot, save);

  function manualSave() {
    setError(null);
    startTransition(async () => {
      await save();
      router.refresh();
    });
  }

  function runLifecycle(fn: () => Promise<{ ok: boolean; error?: string }>) {
    setError(null);
    startTransition(async () => {
      await save();
      const result = await fn();
      if (result.ok) router.refresh();
      else setError(result.error ?? "Action failed.");
    });
  }

  function publish() {
    runLifecycle(() => publishPostAction(post.id, scheduleAt ? { publishedAt: new Date(scheduleAt).toISOString() } : {}));
  }

  function addTag() {
    const name = newTag.trim();
    if (!name) return;
    startTransition(async () => {
      const result = await createTagAction({ name });
      if (!result.ok) {
        setError(result.error ?? "Failed to add tag.");
        return;
      }
      if (result.id) {
        const id = result.id;
        setTagIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
      }
      setNewTag("");
      router.refresh();
    });
  }

  const publicHref = `/blog/${effectiveSlug}`;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_20rem]">
      {/* Main column */}
      <div className="min-w-0 space-y-6">
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="post-title">Title</Label>
              <Input
                id="post-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Article title"
                className="text-lg font-medium"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="post-slug">Slug</Label>
                <Input
                  id="post-slug"
                  value={effectiveSlug}
                  onChange={(e) => { setSlug(e.target.value); setSlugEdited(true); }}
                  aria-invalid={!!fieldErrors.slug}
                />
                {fieldErrors.slug?.[0] && <p className="text-xs text-destructive">{fieldErrors.slug[0]}</p>}
              </div>
              <div className="space-y-1.5">
                <Label>Reading time</Label>
                <div className="flex h-9 items-center rounded-md border border-border bg-muted/40 px-3 text-sm text-muted-foreground">
                  {readingTime} min read
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="post-excerpt">Excerpt</Label>
                <span className={cn("text-xs", excerptOver ? "font-medium text-destructive" : "text-muted-foreground")}>
                  {excerpt.length}/{EXCERPT_MAX}
                </span>
              </div>
              <Textarea
                id="post-excerpt"
                rows={2}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Short summary shown in listings and search results"
                className={cn((excerptOver || fieldErrors.excerpt) && "border-destructive focus-visible:ring-destructive/30")}
                aria-invalid={excerptOver || !!fieldErrors.excerpt}
              />
              {excerptOver ? (
                <p className="text-xs text-destructive">
                  Excerpt is too long by {excerpt.length - EXCERPT_MAX} characters. Move the article body into the Content blocks below.
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  A short summary for cards and search results. Write the full article in the{" "}
                  <span className="font-medium">Content</span> blocks below.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="font-heading text-base font-semibold text-foreground">Content</h2>
          <BlockEditor value={blocks} onChange={setBlocks} />
        </div>

        <PostSeoForm postId={post.id} seo={post.seo} />
      </div>

      {/* Sidebar */}
      <div className="space-y-4">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <PostStatusBadge status={post.status} />
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              {saveState === "saving" && <><LoaderCircle className="size-3 animate-spin" />Saving…</>}
              {saveState === "saved" && "Saved"}
              {saveState === "error" && <span className="text-destructive">Save failed</span>}
            </span>
          </div>

          <div className="mt-4 flex flex-col gap-2">
            <Button size="sm" onClick={manualSave} disabled={isPending}>
              {isPending ? <LoaderCircle className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
              Save
            </Button>

            {canPublish ? (
              <>
                {post.status === "PUBLISHED" ? (
                  <Button variant="outline" size="sm" disabled={isPending} onClick={() => runLifecycle(() => unpublishPostAction(post.id))}>
                    <EyeOff className="size-3.5" />
                    Unpublish
                  </Button>
                ) : (
                  <>
                    <div className="space-y-1.5">
                      <Label htmlFor="post-schedule" className="text-xs">Schedule (optional)</Label>
                      <Input id="post-schedule" type="datetime-local" value={scheduleAt} onChange={(e) => setScheduleAt(e.target.value)} />
                    </div>
                    <Button size="sm" disabled={isPending} onClick={publish}>
                      {scheduleAt ? <Clock className="size-3.5" /> : <Send className="size-3.5" />}
                      {scheduleAt ? "Schedule" : "Publish"}
                    </Button>
                  </>
                )}
                {post.status === "ARCHIVED" ? (
                  <Button variant="outline" size="sm" disabled={isPending} onClick={() => runLifecycle(() => restorePostAction(post.id))}>
                    <ArchiveRestore className="size-3.5" />
                    Restore
                  </Button>
                ) : (
                  <Button variant="outline" size="sm" disabled={isPending} onClick={() => runLifecycle(() => archivePostAction(post.id))}>
                    <Archive className="size-3.5" />
                    Archive
                  </Button>
                )}
              </>
            ) : (
              <p className="text-xs text-muted-foreground">You can draft and edit. Publishing requires an editor.</p>
            )}

            <Button variant="ghost" size="sm" nativeButton={false} render={<Link href={publicHref} target="_blank" />}>
              <ExternalLink className="size-3.5" />
              {post.status === "PUBLISHED" ? "View live" : "Preview"}
            </Button>
          </div>
          {error && <p className="mt-3 text-xs text-destructive">{error}</p>}
        </div>

        {/* Featured image */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold text-foreground">Featured image</h3>
          <div className="mt-3">
            <FeaturedImageField
              postId={post.id}
              imageId={featuredId}
              imageUrl={featuredUrl}
              onChange={(id, url) => { setFeaturedId(id); setFeaturedUrl(url); }}
            />
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />
            Mark as featured article
          </label>
        </div>

        {/* Author */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold text-foreground">Author</h3>
          <Select value={authorId ?? NO_AUTHOR} onValueChange={(v) => { if (v) setAuthorId(v === NO_AUTHOR ? null : v); }}>
            <SelectTrigger className="mt-3 w-full">
              <SelectValue>
                {(v: string | null) => (!v || v === NO_AUTHOR ? "No author" : authors.find((a) => a.id === v)?.name ?? "No author")}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NO_AUTHOR}>No author</SelectItem>
              {authors.map((a) => (
                <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {authors.length === 0 && (
            <p className="mt-2 text-xs text-muted-foreground">
              No authors yet. <Link href="/admin/blog/authors" className="text-primary hover:underline">Create one</Link>.
            </p>
          )}
        </div>

        {/* Categories */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold text-foreground">Categories</h3>
          <div className="mt-3 space-y-1.5">
            {categories.length === 0 && <p className="text-xs text-muted-foreground">No categories yet.</p>}
            {categories.map((c) => (
              <label key={c.id} className="flex items-center gap-2 text-sm text-muted-foreground">
                <input
                  type="checkbox"
                  checked={categoryIds.includes(c.id)}
                  onChange={(e) => setCategoryIds((prev) => (e.target.checked ? [...prev, c.id] : prev.filter((x) => x !== c.id)))}
                />
                {c.name}
              </label>
            ))}
          </div>
        </div>

        {/* Tags */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold text-foreground">Tags</h3>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {tags.map((t) => {
              const active = tagIds.includes(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTagIds((prev) => (active ? prev.filter((x) => x !== t.id) : [...prev, t.id]))}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                    active ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-muted"
                  )}
                >
                  {t.name}
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex gap-1.5">
            <Input value={newTag} onChange={(e) => setNewTag(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())} placeholder="New tag" className="h-8 text-sm" />
            <Button size="icon" variant="outline" className="size-8" onClick={addTag} disabled={isPending} aria-label="Add tag">
              <Plus className="size-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
