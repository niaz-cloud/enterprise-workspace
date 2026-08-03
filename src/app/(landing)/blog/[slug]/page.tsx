import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductFeaturesHeader } from "@/components/product-features/header";
import { ProductFeaturesFooter } from "@/components/product-features/footer";
import { ArticleHero } from "@/components/article/hero";
import { ArticleContent } from "@/components/article/content";
import { ArticleMoreArticles } from "@/components/article/more-articles";
import { BlogNewsletter } from "@/components/blog/newsletter";
import { getLandingSections } from "@/features/cms/services/landing-service";
import { buildPostMetadata } from "@/features/blog/lib/metadata";
import { FIGMA_ARTICLE_BLOCKS, FIGMA_BLOG_POSTS, figmaPost, presentPost } from "@/features/blog/lib/figma-presentation";
import { postService } from "@/features/blog/services/post-service";
import { ViewTracker } from "@/features/blog/components/view-tracker";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const metadata: Metadata = await buildPostMetadata(slug).catch(() => ({}));
  if (metadata.title) return metadata;
  const fallback = figmaPost(slug);
  return fallback
    ? { title: fallback.title, alternates: { canonical: `/blog/${slug}` } }
    : {};
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const [post, related, blogSections] = await Promise.all([
    postService.getPublishedBySlug(slug).catch(() => null),
    postService.getPublishedBySlug(slug).then((item) => item ? postService.listRelated(item.id, 3) : []).catch(() => []),
    getLandingSections("blog"),
  ]);
  const fallback = figmaPost(slug);
  if (!post && !fallback) notFound();

  const title = post?.title ?? fallback!.title;
  const category = post?.categories[0]?.name.toUpperCase() ?? fallback?.category ?? "ARTICLES";
  const date = post?.publishedAt?.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }) ?? (fallback?.date.replace(/^Apr /, "April ") || "");
  const image = post?.featuredImageUrl || fallback?.image || "/brand/blog/post-cac.png";
  const relatedCards = related.length
    ? related.map(presentPost)
    : FIGMA_BLOG_POSTS.slice(3).map((item) => ({ ...item, href: `/blog/${item.slug}` }));

  return (
    <>
      <ProductFeaturesHeader content={blogSections.PF_HEADER} />
      <main className="bg-white">
        {post ? <ViewTracker slug={slug} /> : null}
        <ArticleHero category={category} title={title} date={date} image={image} />
        <ArticleContent blocks={post?.content?.length ? post.content : FIGMA_ARTICLE_BLOCKS} />
        <ArticleMoreArticles posts={relatedCards} />
        <BlogNewsletter content={blogSections.BLOG_NEWSLETTER} />
      </main>
      <ProductFeaturesFooter content={blogSections.PF_FOOTER} />
    </>
  );
}
