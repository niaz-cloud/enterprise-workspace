import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg(process.env.DATABASE_URL!);
const db = new PrismaClient({ adapter });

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
    update: {
      companyName: "Midvoy",
      legalName: "Midvoy",
      email: "hello@midvoy.com",
      emailSenderName: "Midvoy",
    },
    create: {
      id: "singleton",
      companyName: "Midvoy",
      legalName: "Midvoy",
      tagline: "Dedicated software teams for international enterprises",
      description:
        "Midvoy builds and scales dedicated software engineering teams for companies across Germany, the UK, Norway, and the wider EU — enterprise-grade delivery, European work culture, offshore economics.",
      email: "hello@midvoy.com",
      emailSenderName: "Midvoy",
      phone: "+880 2 5566 7788",
      address: "Gulshan Avenue, Dhaka 1212, Bangladesh",
      linkedin: "https://www.linkedin.com/company/midvoy",
      twitter: "https://twitter.com/midvoy",
      github: "https://github.com/midvoy",
      facebook: "https://www.facebook.com/midvoy",
      instagram: "https://www.instagram.com/midvoy",
      behance: "https://www.behance.net/midvoy",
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
  console.log("✓ Home page SEO (Figma sections are managed by seed-landing.ts)");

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
