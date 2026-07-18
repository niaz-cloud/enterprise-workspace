import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { categoryService } from "@/features/blog/services/category-service";
import { postService } from "@/features/blog/services/post-service";
import { PostCard } from "@/features/blog/components/post-card";
import { BlogPagination } from "@/features/blog/components/blog-pagination";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";

// Revalidate the (query-less) first page hourly; paginated views render on demand.
export const revalidate = 3600;

export async function generateStaticParams() {
  const categories = await categoryService.list();
  return categories.map((c) => ({ slug: c.slug }));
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
  const category = await categoryService.getBySlug(slug);
  if (!category) return {};

  const title = `${category.name} — Knowledge Center`;
  const description = category.description || `Articles and technical deep-dives filed under ${category.name}.`;
  const canonical = `/blog/category/${category.slug}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { type: "website", title, description, url: canonical },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function BlogCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const page = Number(firstValue((await searchParams).page)) || 1;

  const category = await categoryService.getBySlug(slug);
  if (!category) notFound();

  const { items, meta } = await postService.listPublished({ categoryId: category.id, page });

  const featured = page === 1 ? items[0] : undefined;
  const rest = page === 1 ? items.slice(1) : items;

  const makeHref = (p: number) =>
    p > 1 ? `/blog/category/${slug}?page=${p}` : `/blog/category/${slug}`;

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8 lg:py-16">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Knowledge Center", href: "/blog" },
          { label: category.name },
        ]}
      />

      <header className="mx-auto mt-8 max-w-2xl text-center">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Category</span>
        <h1 className="mt-3 text-balance font-heading text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          {category.name}
        </h1>
        {category.description && (
          <p className="mt-4 text-balance text-muted-foreground">{category.description}</p>
        )}
        <p className="mt-3 text-sm text-muted-foreground">
          {meta.total} {meta.total === 1 ? "article" : "articles"}
        </p>
      </header>

      {items.length === 0 ? (
        <p className="mt-16 text-center text-muted-foreground">
          No articles in this category yet. Check back soon.
        </p>
      ) : (
        <>
          {featured && (
            <div className="mt-12">
              <PostCard post={featured} featured />
            </div>
          )}
          {rest.length > 0 && (
            <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {rest.map((post) => (
                <PostCard key={post.slug} post={post} />
              ))}
            </div>
          )}
        </>
      )}

      <BlogPagination meta={meta} makeHref={makeHref} />
    </div>
  );
}
