import type { Metadata } from "next";
import { Fragment } from "react";

import { Hero } from "@/components/sections/hero";
import { Stats } from "@/components/sections/stats";
import { TrustedBy } from "@/components/sections/trusted-by";
import { TechStack } from "@/components/sections/tech-stack";
import { CtaBand } from "@/components/sections/cta-band";
import { pageService } from "@/features/cms/services/page-service";
import { SectionRenderer } from "@/features/cms/components/section-renderer";
import { buildPageMetadata } from "@/features/cms/lib/metadata";
import { postService } from "@/features/blog/services/post-service";
import { LatestArticles } from "@/features/blog/components/latest-articles";
import type { PublicPostSummary } from "@/features/blog/types";

const HOME_SLUG = "home";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata(HOME_SLUG);
}

/** Static markup used until the homepage is seeded into the CMS. */
function HomeFallback({ posts }: { posts: PublicPostSummary[] }) {
  return (
    <>
      <Hero />
      <Stats />
      <TrustedBy />
      <TechStack />
      <LatestArticles posts={posts} />
      <CtaBand />
    </>
  );
}

export default async function Home() {
  const [page, latest] = await Promise.all([
    pageService.getPublishedBySlug(HOME_SLUG),
    postService.listPublished({ pageSize: 3 }),
  ]);
  const posts = latest.items;

  if (page && page.sections.length > 0) {
    // Render the CMS sections, injecting the blog teaser right before the final
    // call-to-action (or at the end if the page has no CTA section). The CMS
    // module itself is untouched — this composition lives only on the homepage.
    const ctaIndex = page.sections.findIndex((s) => s.type === "CTA_BANNER");
    return (
      <>
        {page.sections.map((section, i) => (
          <Fragment key={section.id}>
            {i === ctaIndex && <LatestArticles posts={posts} />}
            <SectionRenderer section={section} />
          </Fragment>
        ))}
        {ctaIndex === -1 && <LatestArticles posts={posts} />}
      </>
    );
  }

  return <HomeFallback posts={posts} />;
}
