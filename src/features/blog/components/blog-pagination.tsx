import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";
import type { PaginationMeta } from "@/lib/pagination";

/** Builds a compact, windowed list of page numbers with ellipses. */
function pageWindow(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | "ellipsis")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push("ellipsis");
  for (let p = start; p <= end; p += 1) pages.push(p);
  if (end < total - 1) pages.push("ellipsis");
  pages.push(total);
  return pages;
}

const linkBase =
  "inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-medium transition-colors";

/**
 * URL-based numbered pagination (Previous · 1 2 … N · Next) for public blog
 * listings. `makeHref` turns a page number into an href, preserving filters.
 * A server component — safe to receive a function from its server parent.
 */
export function BlogPagination({
  meta,
  makeHref,
}: {
  meta: PaginationMeta;
  makeHref: (page: number) => string;
}) {
  if (meta.totalPages <= 1) return null;
  const pages = pageWindow(meta.page, meta.totalPages);

  return (
    <nav aria-label="Pagination" className="mt-14 flex flex-wrap items-center justify-center gap-1.5">
      {meta.hasPrev ? (
        <Link href={makeHref(meta.page - 1)} rel="prev" className={cn(linkBase, "border-border text-foreground hover:bg-muted")}>
          <ChevronLeft className="size-4" />
          <span className="sr-only sm:not-sr-only sm:ml-1">Previous</span>
        </Link>
      ) : (
        <span className={cn(linkBase, "cursor-not-allowed border-border/60 text-muted-foreground/50")}>
          <ChevronLeft className="size-4" />
          <span className="sr-only sm:not-sr-only sm:ml-1">Previous</span>
        </span>
      )}

      {pages.map((p, i) =>
        p === "ellipsis" ? (
          <span key={`e-${i}`} className="inline-flex h-9 min-w-9 items-center justify-center text-sm text-muted-foreground">
            …
          </span>
        ) : p === meta.page ? (
          <span
            key={p}
            aria-current="page"
            className={cn(linkBase, "border-primary bg-primary text-primary-foreground")}
          >
            {p}
          </span>
        ) : (
          <Link key={p} href={makeHref(p)} className={cn(linkBase, "border-border text-foreground hover:bg-muted")}>
            {p}
          </Link>
        )
      )}

      {meta.hasNext ? (
        <Link href={makeHref(meta.page + 1)} rel="next" className={cn(linkBase, "border-border text-foreground hover:bg-muted")}>
          <span className="sr-only sm:not-sr-only sm:mr-1">Next</span>
          <ChevronRight className="size-4" />
        </Link>
      ) : (
        <span className={cn(linkBase, "cursor-not-allowed border-border/60 text-muted-foreground/50")}>
          <span className="sr-only sm:not-sr-only sm:mr-1">Next</span>
          <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  );
}
