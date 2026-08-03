/**
 * Seeds the CMS rows that back the approved Figma landing design.
 *
 * The locked components already fall back to their own `defaultContent`, so the
 * site renders correctly without this seed. Its job is to surface those
 * sections in the admin editor so the content becomes *editable* — the seeded
 * values are exactly the approved copy, which keeps the rendered page identical
 * before and after an admin first opens it.
 *
 * Idempotent, and deliberately non-destructive: a section that already exists is
 * left untouched, so re-running never overwrites an admin's edits.
 *
 * Run after `seed-cms.ts` — that script rebuilds the home page's sections from
 * scratch and would otherwise drop these.
 *
 *   npx tsx prisma/seed-landing.ts
 */

import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient, type Prisma } from "../src/generated/prisma/client";
import { LOCKED_SECTION_DEFINITIONS } from "../src/features/cms/lib/locked-sections";

const adapter = new PrismaPg(process.env.DATABASE_URL!);
const db = new PrismaClient({ adapter });

/** Section types per landing page, in the order the design stacks them. */
const LANDING_PAGES: { slug: string; title: string; sectionTypes: string[] }[] = [
  {
    slug: "home",
    title: "Home",
    sectionTypes: [
      "LANDING_HEADER",
      "LANDING_HERO",
      "LANDING_SERVICES",
      "LANDING_ABOUT",
      "LANDING_LOGO_STRIP",
      "LANDING_TESTIMONIALS",
      "LANDING_TEAM",
      "LANDING_FOOTER",
    ],
  },
  {
    slug: "pricing",
    title: "Pricing",
    sectionTypes: [
      "LANDING_HEADER",
      "PRICING_HERO",
      "PRICING_PLANS",
      "PRICING_FAQ",
      "PRICING_TESTIMONIALS",
      "PRICING_SUPPORT_CTA",
      "FEATURES_CTA",
      "LANDING_FOOTER",
    ],
  },
  {
    slug: "features",
    title: "Features",
    sectionTypes: ["LANDING_HEADER", "FEATURES_HERO", "FEATURES_ROWS", "FEATURES_GRID", "FEATURES_CTA", "LANDING_FOOTER"],
  },
  {
    slug: "contact",
    title: "Contact",
    sectionTypes: ["LANDING_HEADER", "CONTACT_HELP", "CONTACT_HERO", "CONTACT_FAQ", "FEATURES_CTA", "LANDING_FOOTER"],
  },
  {
    slug: "blog",
    title: "Blog",
    sectionTypes: ["PF_HEADER", "BLOG_HERO", "BLOG_POST_GRID", "BLOG_NEWSLETTER", "PF_FOOTER"],
  },
  {
    slug: "product-features",
    title: "Product Features",
    sectionTypes: ["PF_HEADER", "PF_HERO", "PF_FEATURE_ROWS", "PF_FEATURES_GRID", "PF_BANNER", "FEATURES_CTA", "PF_FOOTER"],
  },
  {
    slug: "landing-page-2",
    title: "Landing Page 2",
    sectionTypes: ["PF_HEADER", "LP2_HERO", "LP2_SERVICES", "LP2_ABOUT", "LP2_LOGO_STRIP", "LP2_TESTIMONIALS", "LP2_TEAM", "PF_FOOTER"],
  },
];

const PAGE_SEO: Record<string, { title: string; description: string; canonical: string }> = {
  home: { title: "Midvoy", description: "Build and scale dedicated software engineering teams with Midvoy.", canonical: "/" },
  features: { title: "Features", description: "Explore the capabilities that help teams hire, collaborate, and scale with Midvoy.", canonical: "/features" },
  pricing: { title: "Pricing", description: "Explore flexible Midvoy plans for teams at every stage.", canonical: "/pricing" },
  contact: { title: "Here to help", description: "Have a question or want to learn more about Midvoy? Get in touch with our team.", canonical: "/contact" },
  blog: { title: "Learn and grow", description: "Essential tips to empower your entrepreneurial journey.", canonical: "/blog" },
  "product-features": { title: "Who is Midvoy?", description: "A Midvoy team is a seamless, long-term extension of your internal engineering team.", canonical: "/product-features" },
  "landing-page-2": { title: "Scale Your Engineering Capabilities Effortlessly", description: "Scale with dedicated services and engineering teams from Midvoy.", canonical: "/landing-page-2" },
};

async function main() {
  console.log("Seeding landing-page CMS sections…\n");

  for (const spec of LANDING_PAGES) {
    const page = await db.cmsPage.upsert({
      where: { slug: spec.slug },
      update: {},
      create: {
        slug: spec.slug,
        title: spec.title,
        status: "PUBLISHED",
        isSystem: true,
      },
    });

    const seo = PAGE_SEO[spec.slug];
    if (seo) {
      await db.cmsSeo.upsert({
        where: { pageId: page.id },
        update: {},
        create: { pageId: page.id, ...seo, twitterCard: "summary_large_image", robots: "index,follow" },
      });
    }

    // The approved blog frame uses the compact product-features chrome. Remove
    // only the two superseded blog rows so the admin exposes one header/footer
    // source of truth and all other page content remains untouched.
    if (spec.slug === "blog") {
      await db.cmsSection.deleteMany({
        where: {
          pageId: page.id,
          type: { in: ["LANDING_HEADER", "LANDING_FOOTER"] },
        },
      });
    }

    const existing = await db.cmsSection.findMany({
      where: { pageId: page.id },
      select: { type: true, displayOrder: true },
    });
    const existingTypes = new Set(existing.map((s) => s.type));
    let nextOrder = existing.reduce((max, s) => Math.max(max, s.displayOrder), -1) + 1;

    let created = 0;
    for (const type of spec.sectionTypes) {
      if (existingTypes.has(type)) continue;

      const def = LOCKED_SECTION_DEFINITIONS[type as keyof typeof LOCKED_SECTION_DEFINITIONS];
      if (!def) {
        console.warn(`  ! Unknown section type "${type}" — skipped`);
        continue;
      }

      await db.cmsSection.create({
        data: {
          pageId: page.id,
          type,
          displayOrder: nextOrder,
          isPublished: true,
          content: def.defaultContent as Prisma.InputJsonValue,
        },
      });
      nextOrder += 1;
      created += 1;
    }

    const skipped = spec.sectionTypes.length - created;
    console.log(
      `✓ /${spec.slug === "home" ? "" : spec.slug} — ${created} section(s) created` +
        (skipped > 0 ? `, ${skipped} already present` : "")
    );
  }

  console.log("\nLanding seed complete.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
