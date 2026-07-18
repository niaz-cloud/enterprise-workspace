import type { Metadata } from "next";

import { pageService } from "@/features/cms/services/page-service";

/**
 * Builds Next.js Metadata for a published CMS page from its SEO record. Returns
 * an empty object when the page or SEO isn't set, so callers can spread it over
 * their own defaults without overriding them with nulls.
 */
export async function buildPageMetadata(slug: string): Promise<Metadata> {
  const result = await pageService.getSeoBySlug(slug);
  if (!result) return {};

  const { title: pageTitle, seo } = result;
  const title = seo?.title || pageTitle;
  const description = seo?.description || undefined;

  const metadata: Metadata = {};
  if (title) metadata.title = title;
  if (description) metadata.description = description;
  if (seo?.keywords?.length) metadata.keywords = seo.keywords;
  if (seo?.canonical) metadata.alternates = { canonical: seo.canonical };
  if (seo?.robots) {
    const lowered = seo.robots.toLowerCase();
    metadata.robots = { index: !lowered.includes("noindex"), follow: !lowered.includes("nofollow") };
  }

  const ogTitle = seo?.ogTitle || title;
  const ogDescription = seo?.ogDescription || description;
  if (ogTitle || ogDescription || seo?.ogImageUrl) {
    metadata.openGraph = {
      ...(ogTitle ? { title: ogTitle } : {}),
      ...(ogDescription ? { description: ogDescription } : {}),
      ...(seo?.ogImageUrl ? { images: [{ url: seo.ogImageUrl }] } : {}),
    };
  }

  if (seo?.twitterCard || ogTitle || ogDescription) {
    metadata.twitter = {
      card: (seo?.twitterCard as "summary" | "summary_large_image") || "summary_large_image",
      ...(ogTitle ? { title: ogTitle } : {}),
      ...(ogDescription ? { description: ogDescription } : {}),
      ...(seo?.ogImageUrl ? { images: [seo.ogImageUrl] } : {}),
    };
  }

  return metadata;
}
