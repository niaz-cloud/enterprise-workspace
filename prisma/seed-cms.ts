import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient, type Prisma } from "../src/generated/prisma/client";

const adapter = new PrismaPg(process.env.DATABASE_URL!);
const db = new PrismaClient({ adapter });

/* ----------------------------- Content data ----------------------------- */

const HOME_SECTIONS: { type: string; content: Record<string, unknown> }[] = [
  {
    type: "HERO",
    content: {
      badge: "Engineering progress you can see",
      title: "Software delivery you can track from day one to release.",
      description:
        "Midvoy embeds senior engineering teams into your organization — clear architecture decisions, documented quality gates, and a delivery process your team can see move, sprint after sprint.",
      primaryLabel: "Book a Discovery Call",
      primaryHref: "/contact",
      secondaryLabel: "View case studies",
      secondaryHref: "/case-studies",
      // Retained for older CMS-content readers; the current HeroRenderer no
      // longer displays a checkmark benefit row (see delivery-signal.tsx).
      checks: [
        "Senior engineers, embedded in your team",
        "European time-zone overlap, every day",
        "Security-first, audit-ready delivery",
      ],
    },
  },
  {
    type: "STAT_GRID",
    content: {
      stats: [
        { value: "8", suffix: "+", label: "Years in business" },
        { value: "120", suffix: "+", label: "Projects delivered" },
        { value: "12", suffix: "+", label: "Countries served" },
        { value: "98", suffix: "%", label: "Client satisfaction" },
      ],
    },
  },
  {
    type: "LOGO_MARQUEE",
    content: {
      eyebrow: "Trusted by teams across regulated, high-growth industries",
      items: [
        "Public Sector Agency",
        "FinTech Platform",
        "E-commerce Retailer",
        "Healthcare Provider",
        "Logistics Network",
        "Manufacturing Group",
        "EdTech Platform",
        "Telecom Operator",
      ],
    },
  },
  {
    type: "TECH_GRID",
    content: {
      eyebrow: "Technology",
      title: "An enterprise-grade stack, chosen for longevity",
      description:
        "We standardize on proven, well-supported technologies so the systems we build are maintainable for years, not just for launch day.",
      technologies: [
        "React",
        "Next.js",
        "TypeScript",
        "Tailwind CSS",
        "Node.js",
        "Python",
        "Go",
        "GraphQL",
        "AWS",
        "Docker",
        "Kubernetes",
        "Terraform",
        "PostgreSQL",
        "MongoDB",
        "Redis",
        "MySQL",
      ],
    },
  },
  {
    type: "CTA_BANNER",
    content: {
      title: "Let's scope your first sprint",
      description:
        "Tell us about your product and timeline. We'll come back with a concrete team composition, delivery plan, and a discovery call in less than 48 hours.",
      primaryLabel: "Book a Discovery Call",
      primaryHref: "/contact",
      secondaryLabel: "View Case Studies",
      secondaryHref: "/case-studies",
    },
  },
];

const OFFICES = [
  {
    city: "Dhaka",
    type: "Headquarters",
    address: "Gulshan Avenue, Dhaka 1212, Bangladesh",
    phone: "+880 2 5566 7788",
    email: "hello@midvoy.com",
    displayOrder: 0,
  },
  {
    city: "Berlin",
    type: "EU Client Office",
    address: "Friedrichstraße 68, 10117 Berlin, Germany",
    email: "eu@midvoy.com",
    displayOrder: 1,
  },
];

async function main() {
  /* --------------------------- Company settings --------------------------- */
  await db.companySetting.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      companyName: "Midvoy",
      legalName: "Midvoy",
      tagline: "Dedicated software teams for international enterprises",
      description:
        "Midvoy builds and scales dedicated software engineering teams for companies across Germany, the UK, Norway, and the wider EU — enterprise-grade delivery, European work culture, offshore economics.",
      email: "hello@midvoy.com",
      phone: "+880 2 5566 7788",
      address: "Gulshan Avenue, Dhaka 1212, Bangladesh",
      // No verified Midvoy social profiles exist yet — left unset rather than
      // carrying over the old Nexora handles (see siteConfig.social).
      footerTagline:
        "Midvoy builds and scales dedicated software engineering teams for companies across Germany, the UK, Norway, and the wider EU.",
    },
  });
  console.log("✓ Company settings");

  /* ------------------------------- Offices ------------------------------- */
  if ((await db.officeLocation.count()) === 0) {
    for (const office of OFFICES) {
      await db.officeLocation.create({ data: { ...office, isPublished: true } });
    }
    console.log(`✓ Offices (${OFFICES.length})`);
  } else {
    console.log("• Offices already present — skipped");
  }

  /* ----------------------------- Home page ----------------------------- */
  const home = await db.cmsPage.upsert({
    where: { slug: "home" },
    update: { title: "Home", status: "PUBLISHED", isSystem: true },
    create: { slug: "home", title: "Home", status: "PUBLISHED", isSystem: true },
  });

  // Rebuild sections so re-seeding refreshes the flagship content.
  await db.cmsSection.deleteMany({ where: { pageId: home.id } });
  for (let i = 0; i < HOME_SECTIONS.length; i += 1) {
    const s = HOME_SECTIONS[i];
    await db.cmsSection.create({
      data: {
        pageId: home.id,
        type: s.type,
        displayOrder: i,
        isPublished: true,
        content: s.content as Prisma.InputJsonValue,
      },
    });
  }

  await db.cmsSeo.upsert({
    where: { pageId: home.id },
    update: {},
    create: {
      pageId: home.id,
      title: "Midvoy — Dedicated software teams for international enterprises",
      description:
        "Midvoy builds and scales dedicated software engineering teams for companies across Germany, the UK, Norway, and the wider EU — enterprise-grade delivery, European work culture, offshore economics.",
      keywords: [
        "dedicated development team",
        "offshore software development",
        "nearshore engineering team Europe",
      ],
      robots: "index,follow",
      twitterCard: "summary_large_image",
    },
  });
  console.log(`✓ Home page (${HOME_SECTIONS.length} sections + SEO)`);

  console.log("\nCMS seed complete.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
