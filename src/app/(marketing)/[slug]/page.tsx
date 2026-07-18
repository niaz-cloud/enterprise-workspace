import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { pageService } from "@/features/cms/services/page-service";
import { PageSections } from "@/features/cms/components/section-renderer";
import { buildPageMetadata } from "@/features/cms/lib/metadata";

/**
 * Renders any published CMS page by slug. Pages with a dedicated route
 * (/about, /services, /contact, …) take precedence — Next resolves those
 * static segments before this dynamic one — so this only serves CMS-only slugs.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return buildPageMetadata(slug);
}

export default async function CmsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await pageService.getPublishedBySlug(slug);
  if (!page || page.sections.length === 0) notFound();
  return <PageSections sections={page.sections} />;
}
