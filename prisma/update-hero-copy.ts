/**
 * One-time, idempotent content update: refreshes the homepage HERO section's
 * badge/title/description to the "Engineering progress you can see" voice
 * introduced with the Delivery Signal brand system — same safety pattern as
 * prisma/rebrand-midvoy.ts. Only overwrites fields that still hold their
 * OLD seeded value exactly; anything an admin has already customized is left
 * untouched. Does not run automatically and does not touch any other content.
 *
 * Usage:
 *   npx tsx prisma/update-hero-copy.ts          # dry run
 *   npx tsx prisma/update-hero-copy.ts --apply  # write the change
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient, type Prisma } from "../src/generated/prisma/client";

const adapter = new PrismaPg(process.env.DATABASE_URL!);
const db = new PrismaClient({ adapter });

const APPLY = process.argv.includes("--apply");

const FIELD_MIGRATIONS: [field: string, oldValue: string, newValue: string][] = [
  ["badge", "Offshore engineering partner for EU & UK enterprises", "Engineering progress you can see"],
  ["title", "Build Dedicated Software Teams That Scale Your Business", "Software delivery you can track from day one to release."],
  [
    "description",
    "Midvoy embeds senior engineers into your organization — enterprise-grade delivery, transparent process, and a European work culture, backed by Bangladesh's deepest technical talent pool.",
    "Midvoy embeds senior engineering teams into your organization — clear architecture decisions, documented quality gates, and a delivery process your team can see move, sprint after sprint.",
  ],
  ["secondaryLabel", "View Case Studies", "View case studies"],
];

async function main() {
  console.log(APPLY ? "Applying hero-copy update...\n" : "Dry run (pass --apply to write changes)...\n");

  const home = await db.cmsPage.findUnique({ where: { slug: "home" } });
  if (!home) {
    console.log('CmsPage "home" not found — nothing to update.');
    return;
  }

  const hero = await db.cmsSection.findFirst({ where: { pageId: home.id, type: "HERO" } });
  if (!hero) {
    console.log('No HERO section on "home" — nothing to update.');
    return;
  }

  const content = hero.content as Record<string, unknown>;
  const update: Record<string, string> = {};
  for (const [field, oldValue, newValue] of FIELD_MIGRATIONS) {
    if (content[field] === oldValue) {
      update[field] = newValue;
      console.log(`  HERO.${field}: matches old default → will update`);
    } else {
      console.log(`  HERO.${field}: already customized or already migrated → left as-is`);
    }
  }

  if (Object.keys(update).length === 0) {
    console.log("\nNothing to change.");
    return;
  }

  console.log(`\n${Object.keys(update).length} field(s) ${APPLY ? "updated" : "would be updated (dry run)"}.`);
  if (APPLY) {
    await db.cmsSection.update({
      where: { id: hero.id },
      data: { content: { ...content, ...update } as Prisma.InputJsonValue },
    });
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
