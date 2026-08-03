import type { Metadata } from "next";

import { ProductFeaturesHeader } from "@/components/product-features/header";
import { ProductFeaturesFooter } from "@/components/product-features/footer";
import { BlogHero } from "@/components/blog/hero";
import { BlogPostCard, type BlogPostContent } from "@/components/blog/post-card";
import { BlogNewsletter } from "@/components/blog/newsletter";
import { postService } from "@/features/blog/services/post-service";
import { FIGMA_BLOG_POSTS, presentPost } from "@/features/blog/lib/figma-presentation";
import { getLandingSections } from "@/features/cms/services/landing-service";
import { buildPageMetadata } from "@/features/cms/lib/metadata";
import { rows, str } from "@/features/cms/lib/content";

const defaultMetadata: Metadata = {
  title: "Learn and grow",
  description: "Here are all our essential tips to empower you to embark on your entrepreneurial journey.",
  alternates: { canonical: "/blog" },
};

export async function generateMetadata(): Promise<Metadata> {
  return { ...defaultMetadata, ...(await buildPageMetadata("blog")) };
}

export default async function BlogIndexPage() {
  const [sections, published] = await Promise.all([
    getLandingSections("blog"),
    postService.listPublished({ pageSize: 48 }).catch(() => null),
  ]);
  const publishedBySlug = new Map(published?.items.map((post) => [post.slug, post]) ?? []);
  const selectedSlugs = rows(sections.BLOG_POST_GRID ?? {}, "posts").map((item) => str(item, "slug")).filter(Boolean);
  const hasSixValidSlots = selectedSlugs.length === 6 && selectedSlugs.every(
    (slug) => publishedBySlug.has(slug) || FIGMA_BLOG_POSTS.some((post) => post.slug === slug)
  );
  const slotSlugs = hasSixValidSlots ? selectedSlugs : FIGMA_BLOG_POSTS.map((post) => post.slug);
  const posts: BlogPostContent[] = slotSlugs.map((slug) => {
    const publishedPost = publishedBySlug.get(slug);
    return publishedPost
      ? presentPost(publishedPost)
      : { ...FIGMA_BLOG_POSTS.find((post) => post.slug === slug)!, href: `/blog/${slug}` };
  });
  return (
    <>
      <ProductFeaturesHeader content={sections.PF_HEADER} variant="blog" />
      <main className="bg-white">
        <BlogHero content={sections.BLOG_HERO} />

        <section className="flex flex-col items-center bg-white px-6 pb-[80px] lg:pb-[112px]">
          <div className="w-full max-w-[880px]">
            <div className="grid grid-cols-1 gap-x-[24px] gap-y-[48px] sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <BlogPostCard key={post.title + post.date} post={post} />
              ))}
            </div>
          </div>
        </section>

        <BlogNewsletter content={sections.BLOG_NEWSLETTER} />
      </main>
      <ProductFeaturesFooter content={sections.PF_FOOTER} variant="blog" />
    </>
  );
}
