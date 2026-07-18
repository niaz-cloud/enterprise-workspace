import type { Metadata } from "next";
import Link from "next/link";
import { SearchX } from "lucide-react";

import { postService } from "@/features/blog/services/post-service";
import { PostCard } from "@/features/blog/components/post-card";
import { BlogPagination } from "@/features/blog/components/blog-pagination";
import { BlogSearchBox } from "@/features/blog/components/blog-search-box";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";

export const metadata: Metadata = {
  title: "Search",
  description: "Search the Nexora Tech Knowledge Center by title, topic, category, tag, or author.",
  // Search-result URLs shouldn't be indexed, but crawlers may follow links out.
  robots: { index: false, follow: true },
};

function firstValue(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function BlogSearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const query = firstValue(sp.q)?.trim() ?? "";
  const page = Number(firstValue(sp.page)) || 1;

  const result = query ? await postService.search(query, { page }) : null;

  const makeHref = (p: number) =>
    `/blog/search?q=${encodeURIComponent(query)}${p > 1 ? `&page=${p}` : ""}`;

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8 lg:py-16">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Knowledge Center", href: "/blog" },
          { label: "Search" },
        ]}
      />

      <header className="mx-auto mt-8 max-w-2xl text-center">
        <h1 className="text-balance font-heading text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          Search articles
        </h1>
        <p className="mt-4 text-muted-foreground">
          Find articles by title, topic, category, tag, or author.
        </p>
      </header>

      <div className="mx-auto mt-8 max-w-2xl">
        <BlogSearchBox initialQuery={query} />
      </div>

      {/* No query yet */}
      {!result && (
        <p className="mt-16 text-center text-muted-foreground">
          Start typing to search the Knowledge Center.
        </p>
      )}

      {/* No results */}
      {result && result.items.length === 0 && (
        <div className="mx-auto mt-16 max-w-md text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-muted">
            <SearchX className="size-6 text-muted-foreground" />
          </span>
          <h2 className="mt-5 font-heading text-xl font-semibold text-foreground">
            No results for “{query}”
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Try a different keyword, or browse the{" "}
            <Link href="/blog" className="text-primary hover:underline">
              full Knowledge Center
            </Link>
            .
          </p>
        </div>
      )}

      {/* Results */}
      {result && result.items.length > 0 && (
        <>
          <p className="mx-auto mt-10 max-w-6xl text-sm text-muted-foreground">
            {result.meta.total} {result.meta.total === 1 ? "result" : "results"} for “{query}”
          </p>
          <div className="mx-auto mt-6 grid max-w-6xl grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {result.items.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
          <BlogPagination meta={result.meta} makeHref={makeHref} />
        </>
      )}
    </div>
  );
}
