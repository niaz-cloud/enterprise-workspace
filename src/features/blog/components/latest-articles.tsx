import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { PostCard } from "@/features/blog/components/post-card";
import type { PublicPostSummary } from "@/features/blog/types";

/**
 * Homepage teaser for the Knowledge Center: a heading + the three most recent
 * published articles + a link to the full blog. Rendered only when there are
 * published posts, so an empty blog never shows a hollow section.
 */
export function LatestArticles({ posts }: { posts: PublicPostSummary[] }) {
  if (posts.length === 0) return null;

  return (
    <section className="border-t border-border bg-background py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Knowledge Center</span>
            <h2 className="mt-3 text-balance font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Insights from our engineers
            </h2>
            <p className="mt-3 max-w-xl text-muted-foreground">
              Engineering deep-dives, cloud and AI insights, and lessons from building reliable software.
            </p>
          </div>
          <Link
            href="/blog"
            className="group inline-flex items-center gap-1.5 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
          >
            View all articles
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          {posts.slice(0, 3).map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      </div>
    </section>
  );
}
