import Image from "next/image";
import Link from "next/link";
import { Clock } from "lucide-react";

import { cn } from "@/lib/utils";
import type { PublicPostSummary } from "@/features/blog/types";

function formatDate(date: Date | null): string {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

export function PostCard({ post, featured = false }: { post: PublicPostSummary; featured?: boolean }) {
  return (
    <article
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all hover:border-primary/30 hover:shadow-sm",
        featured && "md:flex-row"
      )}
    >
      <Link
        href={`/blog/${post.slug}`}
        className={cn(
          "relative block overflow-hidden bg-muted",
          featured ? "aspect-[16/10] md:aspect-auto md:w-1/2" : "aspect-[16/9]"
        )}
      >
        {post.featuredImageUrl ? (
          <Image
            src={post.featuredImageUrl}
            alt={post.title}
            fill
            sizes={featured ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"}
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/10 to-secondary">
            <span className="font-heading text-lg font-semibold text-primary/40">Nexora</span>
          </div>
        )}
      </Link>

      <div className={cn("flex flex-1 flex-col p-5", featured && "md:justify-center md:p-8")}>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {post.categories.slice(0, 2).map((c) => (
            <Link key={c.slug} href={`/blog/category/${c.slug}`} className="rounded-full bg-primary/10 px-2.5 py-0.5 font-medium text-primary hover:bg-primary/20">
              {c.name}
            </Link>
          ))}
        </div>

        <h3 className={cn("mt-3 font-heading font-semibold tracking-tight text-foreground", featured ? "text-2xl" : "text-lg")}>
          <Link href={`/blog/${post.slug}`} className="hover:text-primary">{post.title}</Link>
        </h3>

        {post.excerpt && (
          <p className={cn("mt-2 text-sm leading-relaxed text-muted-foreground", featured ? "line-clamp-3" : "line-clamp-2")}>
            {post.excerpt}
          </p>
        )}

        <div className="mt-4 flex items-center gap-3 text-xs text-muted-foreground">
          {post.author && <span className="font-medium text-foreground/80">{post.author.name}</span>}
          {post.publishedAt && <span>{formatDate(post.publishedAt)}</span>}
          <span className="inline-flex items-center gap-1"><Clock className="size-3" />{post.readingTime} min</span>
        </div>
      </div>
    </article>
  );
}
