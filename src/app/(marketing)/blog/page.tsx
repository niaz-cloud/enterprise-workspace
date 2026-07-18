import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { postService } from "@/features/blog/services/post-service";
import { categoryService } from "@/features/blog/services/category-service";
import { PostCard } from "@/features/blog/components/post-card";
import { BlogPagination } from "@/features/blog/components/blog-pagination";

export const metadata: Metadata = {
  title: "Knowledge Center",
  description:
    "Engineering articles, technical deep-dives, company news, and technology insights from the Nexora Tech team.",
  alternates: { canonical: "/blog" },
};

// Refresh the published listing hourly (ISR); still dynamic when filtered.
export const revalidate = 3600;

function firstValue(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const search = firstValue(sp.search)?.trim() || undefined;
  const categorySlug = firstValue(sp.category)?.trim() || undefined;
  const page = Number(firstValue(sp.page)) || 1;

  const categories = await categoryService.list();
  const activeCategory = categorySlug ? categories.find((c) => c.slug === categorySlug) : undefined;

  const [{ items, meta }, featured] = await Promise.all([
    postService.listPublished({ search, categoryId: activeCategory?.id, page }),
    !search && !categorySlug && page === 1 ? postService.listFeatured(1) : Promise.resolve([]),
  ]);

  const buildHref = (p: number) => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (categorySlug) params.set("category", categorySlug);
    if (p > 1) params.set("page", String(p));
    return `/blog${params.toString() ? `?${params.toString()}` : ""}`;
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">
      <header className="mx-auto max-w-2xl text-center">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Knowledge Center</span>
        <h1 className="mt-3 text-balance font-heading text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          Insights from our engineers
        </h1>
        <p className="mt-4 text-balance text-muted-foreground">
          Deep-dives on engineering, cloud, AI, and how we build reliable software for enterprises.
        </p>
      </header>

      {/* Search (routes to the dedicated search page) + category filters */}
      <div className="mx-auto mt-10 max-w-2xl">
        <form action="/blog/search" role="search" className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input name="q" defaultValue={search ?? ""} placeholder="Search articles…" className="h-11 pl-10" aria-label="Search articles" />
        </form>
        {categories.length > 0 && (
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Link
              href="/blog"
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${!categorySlug ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-muted"}`}
            >
              All
            </Link>
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/blog/category/${c.slug}`}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${categorySlug === c.slug ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-muted"}`}
              >
                {c.name}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Featured */}
      {featured.length > 0 && (
        <div className="mt-14">
          <PostCard post={featured[0]} featured />
        </div>
      )}

      {/* Grid */}
      {items.length === 0 ? (
        <p className="mt-16 text-center text-muted-foreground">
          {search || categorySlug ? "No articles match your search." : "No articles published yet. Check back soon."}
        </p>
      ) : (
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {items.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      )}

      <BlogPagination meta={meta} makeHref={buildHref} />
    </div>
  );
}
