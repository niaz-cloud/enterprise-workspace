import Image from "next/image";
import Link from "next/link";
import { Clock, Star } from "lucide-react";

import { cn } from "@/lib/utils";
import type { PublicPostSummary } from "@/features/blog/types";

function formatDate(date: Date | null): string {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

export function PostCard({ post, featured = false }: { post: PublicPostSummary; featured?: boolean }) {
  return (
    <article className={cn("group flex flex-col", featured && "md:flex-row md:gap-8")}>
      <Link
        href={`/blog/${post.slug}`}
        className={cn(
          "relative block overflow-hidden rounded-xl bg-muted",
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
            <span className="font-heading text-lg font-semibold text-primary/40">Midvoy</span>
          </div>
        )}

        {post.isFeatured && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-foreground/90 px-3 py-1 text-xs font-medium text-background backdrop-blur-sm">
            <Star className="size-3.5 fill-current" />
            Featured
          </span>
        )}
      </Link>

      <div className={cn("flex flex-1 flex-col pt-5", featured && "md:justify-center md:pt-0")}>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {post.categories.slice(0, 2).map((c) => (
            <Link key={c.slug} href={`/blog/category/${c.slug}`} className="rounded-full bg-primary/10 px-2.5 py-0.5 font-medium text-primary hover:bg-primary/20">
              {c.name}
            </Link>
          ))}
        </div>

        {post.author && (
          <p className="mt-3 text-sm">
            <span className="text-muted-foreground">Written by: </span>
            <span className="font-medium text-primary">{post.author.name}</span>
          </p>
        )}

        <h3 className={cn("mt-2 font-heading font-semibold tracking-tight text-foreground", featured ? "text-2xl" : "text-lg")}>
          <Link href={`/blog/${post.slug}`} className="hover:text-primary">{post.title}</Link>
        </h3>

        {post.excerpt && (
          <p className={cn("mt-2 text-sm leading-relaxed text-muted-foreground", featured ? "line-clamp-3" : "line-clamp-2")}>
            {post.excerpt}
          </p>
        )}

        <div className="mt-4 flex items-center gap-3 text-xs text-muted-foreground">
          {post.publishedAt && <span>{formatDate(post.publishedAt)}</span>}
          <span className="inline-flex items-center gap-1"><Clock className="size-3" />{post.readingTime} min</span>
        </div>
      </div>
    </article>
  );
}
