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
      badge: "Offshore engineering partner for EU & UK enterprises",
      title: "Build Dedicated Software Teams That Scale Your Business",
      description:
        "Nexora Tech embeds senior engineers into your organization — enterprise-grade delivery, transparent process, and a European work culture, backed by Bangladesh's deepest technical talent pool.",
      primaryLabel: "Book a Discovery Call",
      primaryHref: "/contact",
      secondaryLabel: "View Case Studies",
      secondaryHref: "/case-studies",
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
    email: "hello@nexoratech.com",
    displayOrder: 0,
  },
  {
    city: "Berlin",
    type: "EU Client Office",
    address: "Friedrichstraße 68, 10117 Berlin, Germany",
    email: "eu@nexoratech.com",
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
      companyName: "Nexora Tech",
      legalName: "Nexora Technologies Ltd.",
      tagline: "Dedicated software teams for international enterprises",
      description:
        "Nexora Tech builds and scales dedicated software engineering teams for companies across Germany, the UK, Norway, and the wider EU — enterprise-grade delivery, European work culture, offshore economics.",
      email: "hello@nexoratech.com",
      phone: "+880 2 5566 7788",
      address: "Gulshan Avenue, Dhaka 1212, Bangladesh",
      linkedin: "https://www.linkedin.com/company/nexoratech",
      twitter: "https://twitter.com/nexoratech",
      github: "https://github.com/nexoratech",
      facebook: "https://www.facebook.com/nexoratech",
      instagram: "https://www.instagram.com/nexoratech",
      behance: "https://www.behance.net/nexoratech",
      footerTagline:
        "Nexora Tech builds and scales dedicated software engineering teams for companies across Germany, the UK, Norway, and the wider EU.",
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
      title: "Nexora Tech — Dedicated software teams for international enterprises",
      description:
        "Nexora Tech builds and scales dedicated software engineering teams for companies across Germany, the UK, Norway, and the wider EU — enterprise-grade delivery, European work culture, offshore economics.",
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
