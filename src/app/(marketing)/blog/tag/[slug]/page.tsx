import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Tag as TagIcon } from "lucide-react";

import { tagService } from "@/features/blog/services/tag-service";
import { postService } from "@/features/blog/services/post-service";
import { PostCard } from "@/features/blog/components/post-card";
import { BlogPagination } from "@/features/blog/components/blog-pagination";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";

export const revalidate = 3600;

export async function generateStaticParams() {
  const tags = await tagService.list();
  return tags.map((t) => ({ slug: t.slug }));
}

function firstValue(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tag = await tagService.getBySlug(slug);
  if (!tag) return {};

  const title = `#${tag.name} — Knowledge Center`;
  const description = `Articles tagged “${tag.name}” from the Nexora Tech engineering team.`;
  const canonical = `/blog/tag/${tag.slug}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { type: "website", title, description, url: canonical },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function BlogTagPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const page = Number(firstValue((await searchParams).page)) || 1;

  const tag = await tagService.getBySlug(slug);
  if (!tag) notFound();

  const { items, meta } = await postService.listPublished({ tagId: tag.id, page });

  const makeHref = (p: number) => (p > 1 ? `/blog/tag/${slug}?page=${p}` : `/blog/tag/${slug}`);

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8 lg:py-16">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Knowledge Center", href: "/blog" },
          { label: `#${tag.name}` },
        ]}
      />

      <header className="mx-auto mt-8 max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          <TagIcon className="size-3.5" />
          Tag
        </span>
        <h1 className="mt-3 text-balance font-heading text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          #{tag.name}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          {meta.total} related {meta.total === 1 ? "article" : "articles"}
        </p>
      </header>

      {items.length === 0 ? (
        <p className="mt-16 text-center text-muted-foreground">
          No articles with this tag yet. Check back soon.
        </p>
      ) : (
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {items.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      )}

      <BlogPagination meta={meta} makeHref={makeHref} />
    </div>
  );
}
