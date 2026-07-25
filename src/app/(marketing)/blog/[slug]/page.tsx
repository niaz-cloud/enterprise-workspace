import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, Calendar, Mail } from "lucide-react";
import { FaLinkedinIn, FaGithub } from "react-icons/fa6";

import { siteConfig } from "@/lib/site-config";
import { safeJsonLd } from "@/lib/json-ld";
import { postService } from "@/features/blog/services/post-service";
import { blocksToToc } from "@/features/blog/lib/content";
import { buildPostMetadata } from "@/features/blog/lib/metadata";
import { BlockRenderer } from "@/features/blog/components/block-renderer";
import { BlogToc } from "@/features/blog/components/blog-toc";
import { ShareButtons } from "@/features/blog/components/share-buttons";
import { PostCard } from "@/features/blog/components/post-card";
import { ViewTracker } from "@/features/blog/components/view-tracker";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";

// Statically generate published articles and revalidate hourly (ISR).
export const revalidate = 3600;

export async function generateStaticParams() {
  const slugs = await postService.listPublishedSlugs();
  return slugs.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return buildPostMetadata(slug);
}

function formatDate(date: Date | null): string {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await postService.getPublishedBySlug(slug);
  if (!post) notFound();

  const toc = blocksToToc(post.content);
  const related = await postService.listRelated(post.id, 3);
  const primaryCategory = post.categories[0];

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt ?? undefined,
    image: post.featuredImageUrl ?? undefined,
    datePublished: post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined,
    author: post.author
      ? { "@type": "Person", name: post.author.name }
      : { "@type": "Organization", name: siteConfig.name },
    publisher: { "@type": "Organization", name: siteConfig.legalName },
    mainEntityOfPage: `${siteConfig.url}/blog/${post.slug}`,
  };

  return (
    <article className="mx-auto max-w-7xl px-6 py-12 lg:px-8 lg:py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(articleJsonLd) }} />
      <ViewTracker slug={post.slug} />

      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Knowledge Center", href: "/blog" },
          ...(primaryCategory ? [{ label: primaryCategory.name, href: `/blog/category/${primaryCategory.slug}` }] : []),
          { label: post.title },
        ]}
      />

      <Link href="/blog" className="mt-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" />Back to Knowledge Center
      </Link>

      {/* Header */}
      <header className="mx-auto mt-6 max-w-3xl">
        <div className="flex flex-wrap gap-2">
          {post.categories.map((c) => (
            <Link key={c.slug} href={`/blog/category/${c.slug}`} className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary hover:bg-primary/20">
              {c.name}
            </Link>
          ))}
        </div>
        <h1 className="mt-4 text-balance font-heading text-4xl font-semibold leading-tight tracking-tight text-foreground sm:text-5xl">
          {post.title}
        </h1>
        {post.excerpt && <p className="mt-4 text-balance text-lg text-muted-foreground">{post.excerpt}</p>}
        <div className="mt-6 flex flex-wrap items-center gap-4 border-y border-border py-4">
          {post.author && (
            <div className="flex items-center gap-3">
              {post.author.photoUrl ? (
                <Image src={post.author.photoUrl} alt={post.author.name} width={40} height={40} className="size-10 rounded-full object-cover" />
              ) : (
                <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                  {post.author.name.charAt(0)}
                </span>
              )}
              <div>
                <p className="text-sm font-semibold text-foreground">{post.author.name}</p>
                {post.author.position && <p className="text-xs text-muted-foreground">{post.author.position}</p>}
              </div>
            </div>
          )}
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            {post.publishedAt && <span className="inline-flex items-center gap-1"><Calendar className="size-3.5" />{formatDate(post.publishedAt)}</span>}
            <span className="inline-flex items-center gap-1"><Clock className="size-3.5" />{post.readingTime} min read</span>
          </div>
          <div className="ml-auto">
            <ShareButtons title={post.title} path={`/blog/${post.slug}`} />
          </div>
        </div>
      </header>

      {/* Featured image */}
      {post.featuredImageUrl && (
        <div className="relative mx-auto mt-8 aspect-[16/9] max-w-4xl overflow-hidden rounded-2xl border border-border">
          <Image src={post.featuredImageUrl} alt={post.title} fill priority sizes="(max-width: 896px) 100vw, 896px" className="object-cover" />
        </div>
      )}

      {/* Body + TOC */}
      <div className="mx-auto mt-10 grid max-w-6xl grid-cols-1 gap-10 lg:grid-cols-[1fr_16rem]">
        <div className="min-w-0 lg:max-w-3xl lg:justify-self-center">
          <BlockRenderer blocks={post.content} />

          {post.tags.length > 0 && (
            <div className="mt-12 flex flex-wrap gap-2 border-t border-border pt-6">
              {post.tags.map((t) => (
                <Link key={t.slug} href={`/blog/tag/${t.slug}`} className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground hover:border-primary/40 hover:text-primary">
                  #{t.name}
                </Link>
              ))}
            </div>
          )}

          {/* Author bio */}
          {post.author && post.authorBio && (
            <div className="mt-10 flex gap-4 rounded-2xl border border-border bg-card p-6">
              {post.author.photoUrl ? (
                <Image src={post.author.photoUrl} alt={post.author.name} width={56} height={56} className="size-14 shrink-0 rounded-full object-cover" />
              ) : (
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-semibold text-primary">
                  {post.author.name.charAt(0)}
                </span>
              )}
              <div>
                <p className="font-semibold text-foreground">{post.author.name}</p>
                {post.author.position && <p className="text-xs text-muted-foreground">{post.author.position}</p>}
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{post.authorBio}</p>
                {post.authorLinks && (
                  <div className="mt-3 flex gap-2">
                    {post.authorLinks.linkedin && (
                      <a href={post.authorLinks.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="text-muted-foreground hover:text-primary"><FaLinkedinIn className="size-4" /></a>
                    )}
                    {post.authorLinks.github && (
                      <a href={post.authorLinks.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="text-muted-foreground hover:text-primary"><FaGithub className="size-4" /></a>
                    )}
                    {post.authorLinks.email && (
                      <a href={`mailto:${post.authorLinks.email}`} aria-label="Email" className="text-muted-foreground hover:text-primary"><Mail className="size-4" /></a>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {toc.length >= 2 && (
          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <BlogToc entries={toc} />
            </div>
          </aside>
        )}
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mx-auto mt-20 max-w-6xl border-t border-border pt-12">
          <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground">Related articles</h2>
          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
            {related.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
