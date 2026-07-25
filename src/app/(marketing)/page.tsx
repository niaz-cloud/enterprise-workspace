import type { Metadata } from "next";
import { Fragment } from "react";

import { Hero } from "@/components/sections/hero";
import { Stats } from "@/components/sections/stats";
import { TechStack } from "@/components/sections/tech-stack";
import { CtaBand } from "@/components/sections/cta-band";
import { FeaturedCaseStudy } from "@/components/sections/featured-case-study";
import { DeliverySystem } from "@/components/sections/delivery-system";
import { pageService } from "@/features/cms/services/page-service";
import { SectionRenderer } from "@/features/cms/components/section-renderer";
import { buildPageMetadata } from "@/features/cms/lib/metadata";
import { postService } from "@/features/blog/services/post-service";
import { LatestArticles } from "@/features/blog/components/latest-articles";
import type { PublicPostSummary } from "@/features/blog/types";
import { clientService } from "@/features/projects/services/client-service";
import { TrustedByClients } from "@/components/sections/trusted-by-clients";
import type { HomepageClient } from "@/features/projects/types";

const HOME_SLUG = "home";

// The homepage renders live, admin-managed content (CMS sections, latest blog
// posts, and the published Client Showcase). Rendering it dynamically ensures
// changes made in the Admin Panel — e.g. publishing a new showcase client —
// appear immediately, instead of being frozen into static HTML at build time.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata(HOME_SLUG);
}

/** Static markup used until the homepage is seeded into the CMS. */
function HomeFallback({ posts, homepageClients }: { posts: PublicPostSummary[]; homepageClients: HomepageClient[] }) {
  return (
    <>
      <Hero />
      <TrustedByClients clients={homepageClients} />
      <FeaturedCaseStudy />
      <Stats />
      <TechStack />
      <DeliverySystem />
      <LatestArticles posts={posts} />
      <CtaBand />
    </>
  );
}

export default async function Home() {
  const [page, latest, homepageClients] = await Promise.all([
    pageService.getPublishedBySlug(HOME_SLUG),
    postService.listPublished({ pageSize: 3 }),
    clientService.listForHomepage(),
  ]);
  const posts = latest.items;

  if (page && page.sections.length > 0) {
    // Compose the CMS sections, but replace the legacy placeholder logo marquee
    // with the real, admin-managed "Trusted by" clients section rendered right
    // after the hero (Hero → Trusted by → Statistics). The blog teaser is
    // injected before the final CTA. The CMS module itself is untouched.
    const ctaIndex = page.sections.findIndex((s) => s.type === "CTA_BANNER");
    return (
      <>
        {page.sections.map((section, i) => {
          // The hardcoded LOGO_MARQUEE placeholder is replaced by real clients.
          if (section.type === "LOGO_MARQUEE") return null;
          return (
            <Fragment key={section.id}>
              {i === ctaIndex && (
                <>
                  <DeliverySystem />
                  <LatestArticles posts={posts} />
                </>
              )}
              <SectionRenderer section={section} />
              {section.type === "HERO" && (
                <>
                  <TrustedByClients clients={homepageClients} />
                  <FeaturedCaseStudy />
                </>
              )}
            </Fragment>
          );
        })}
        {ctaIndex === -1 && (
          <>
            <DeliverySystem />
            <LatestArticles posts={posts} />
          </>
        )}
      </>
    );
  }

  return <HomeFallback posts={posts} homepageClients={homepageClients} />;
}
