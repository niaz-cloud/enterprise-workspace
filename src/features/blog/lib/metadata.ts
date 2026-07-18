import type { Metadata } from "next";

import { postService } from "@/features/blog/services/post-service";

/** Builds Next.js Metadata for a published article from its SEO record. */
export async function buildPostMetadata(slug: string): Promise<Metadata> {
  const res = await postService.getSeoBySlug(slug);
  if (!res) return {};
  const { title: postTitle, excerpt, seo } = res;

  const title = seo?.title || postTitle;
  const description = seo?.description || excerpt || undefined;

  const metadata: Metadata = { title };
  if (description) metadata.description = description;
  if (seo?.keywords?.length) metadata.keywords = seo.keywords;
  if (seo?.canonical) metadata.alternates = { canonical: seo.canonical };
  if (seo?.robots) {
    const lowered = seo.robots.toLowerCase();
    metadata.robots = { index: !lowered.includes("noindex"), follow: !lowered.includes("nofollow") };
  }

  const ogTitle = seo?.ogTitle || title;
  const ogDescription = seo?.ogDescription || description;
  metadata.openGraph = {
    type: "article",
    title: ogTitle,
    ...(ogDescription ? { description: ogDescription } : {}),
    ...(seo?.ogImageUrl ? { images: [{ url: seo.ogImageUrl }] } : {}),
  };
  metadata.twitter = {
    card: (seo?.twitterCard as "summary" | "summary_large_image") || "summary_large_image",
    title: ogTitle,
    ...(ogDescription ? { description: ogDescription } : {}),
    ...(seo?.ogImageUrl ? { images: [seo.ogImageUrl] } : {}),
  };

  return metadata;
}
