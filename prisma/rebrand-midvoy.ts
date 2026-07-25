/**
 * One-time, idempotent data migration: Nexora Tech → Midvoy.
 *
 * Scope: the CompanySetting singleton row, OfficeLocation contact emails, and
 * the CMS-managed "home" page's SEO record + HERO section copy (all seeded by
 * prisma/seed-cms.ts). It never touches Lead.companyName, Client.companyName,
 * or any other customer/prospect data — those fields describe customers, not
 * this site's own brand.
 *
 * Safety: for every field, the OLD Nexora default is checked with an EXACT
 * match before writing the NEW Midvoy default. If an administrator already
 * edited a field away from the seeded default (including having already
 * cleared it), that customization is left untouched. Running this script
 * twice is a no-op the second time.
 *
 * This script does not run automatically as part of any build, deploy, or
 * seed step, and it does not touch a database it hasn't been explicitly
 * pointed at via DATABASE_URL. Review the planned changes it prints before
 * confirming you want them applied to a given environment.
 *
 * Usage:
 *   npx tsx prisma/rebrand-midvoy.ts          # dry run — prints planned changes only
 *   npx tsx prisma/rebrand-midvoy.ts --apply   # writes the changes
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient, type Prisma } from "../src/generated/prisma/client";

const adapter = new PrismaPg(process.env.DATABASE_URL!);
const db = new PrismaClient({ adapter });

const APPLY = process.argv.includes("--apply");

/** Old value → new value, applied only on an exact match. */
const COMPANY_SETTING_MIGRATIONS: [field: string, oldValue: string, newValue: string][] = [
  ["companyName", "Nexora Tech", "Midvoy"],
  ["legalName", "Nexora Technologies Ltd.", "Midvoy"],
  [
    "description",
    "Nexora Tech builds and scales dedicated software engineering teams for companies across Germany, the UK, Norway, and the wider EU — enterprise-grade delivery, European work culture, offshore economics.",
    "Midvoy builds and scales dedicated software engineering teams for companies across Germany, the UK, Norway, and the wider EU — enterprise-grade delivery, European work culture, offshore economics.",
  ],
  [
    "footerTagline",
    "Nexora Tech builds and scales dedicated software engineering teams for companies across Germany, the UK, Norway, and the wider EU.",
    "Midvoy builds and scales dedicated software engineering teams for companies across Germany, the UK, Norway, and the wider EU.",
  ],
  ["email", "hello@nexoratech.com", "hello@midvoy.com"],
  ["websiteUrl", "https://www.nexoratech.com", "https://midvoy.com"],
  ["websiteUrl", "https://nexoratech.com", "https://midvoy.com"],
  ["seoCanonicalBase", "https://www.nexoratech.com", "https://midvoy.com"],
  ["seoCanonicalBase", "https://nexoratech.com", "https://midvoy.com"],
  [
    "seoDefaultTitle",
    "Nexora Tech — Dedicated software teams for international enterprises",
    "Midvoy — Dedicated software teams for international enterprises",
  ],
  [
    "seoDescription",
    "Nexora Tech builds and scales dedicated software engineering teams for companies across Germany, the UK, Norway, and the wider EU — enterprise-grade delivery, European work culture, offshore economics.",
    "Midvoy builds and scales dedicated software engineering teams for companies across Germany, the UK, Norway, and the wider EU — enterprise-grade delivery, European work culture, offshore economics.",
  ],
  // Unverified Nexora social profiles — cleared rather than replaced with a
  // guessed Midvoy handle. Left blank until real profile URLs are supplied.
  ["linkedin", "https://www.linkedin.com/company/nexoratech", ""],
  ["twitter", "https://twitter.com/nexoratech", ""],
  ["github", "https://github.com/nexoratech", ""],
  ["facebook", "https://www.facebook.com/nexoratech", ""],
  ["instagram", "https://www.instagram.com/nexoratech", ""],
  ["behance", "https://www.behance.net/nexoratech", ""],
];

const OFFICE_EMAIL_MIGRATIONS: [oldValue: string, newValue: string][] = [
  ["hello@nexoratech.com", "hello@midvoy.com"],
  ["eu@nexoratech.com", "eu@midvoy.com"],
  ["sales@nexoratech.com", "sales@midvoy.com"],
  ["support@nexoratech.com", "support@midvoy.com"],
  ["partnerships@nexoratech.com", "partnerships@midvoy.com"],
  ["careers@nexoratech.com", "careers@midvoy.com"],
];

async function main() {
  console.log(APPLY ? "Applying Nexora → Midvoy data migration...\n" : "Dry run (pass --apply to write changes)...\n");

  const setting = await db.companySetting.findUnique({ where: { id: "singleton" } });
  if (!setting) {
    console.log("No CompanySetting row found — nothing to migrate. A fresh install will be");
    console.log("seeded directly with Midvoy values via prisma/seed-cms.ts.");
  } else {
    const update: Record<string, string> = {};
    for (const [field, oldValue, newValue] of COMPANY_SETTING_MIGRATIONS) {
      const current = (setting as unknown as Record<string, string | null>)[field];
      if (current === oldValue) {
        update[field] = newValue;
        console.log(`  CompanySetting.${field}: matches old default → will update`);
      } else {
        console.log(`  CompanySetting.${field}: already customized or already migrated → left as-is`);
      }
    }

    if (Object.keys(update).length === 0) {
      console.log("\nCompanySetting: nothing to change.");
    } else if (APPLY) {
      await db.companySetting.update({ where: { id: "singleton" }, data: update });
      console.log(`\nCompanySetting: updated ${Object.keys(update).length} field(s).`);
    } else {
      console.log(`\nCompanySetting: ${Object.keys(update).length} field(s) would be updated (dry run).`);
    }
  }

  console.log("");

  const offices = await db.officeLocation.findMany();
  let officeChanges = 0;
  for (const office of offices) {
    const match = OFFICE_EMAIL_MIGRATIONS.find(([oldValue]) => oldValue === office.email);
    if (!match) continue;
    officeChanges += 1;
    console.log(`  OfficeLocation "${office.city}" email ${match[0]} → ${match[1]}`);
    if (APPLY) {
      await db.officeLocation.update({ where: { id: office.id }, data: { email: match[1] } });
    }
  }
  if (officeChanges === 0) {
    console.log("OfficeLocation: no matching old-domain emails found.");
  } else {
    console.log(`OfficeLocation: ${officeChanges} email(s) ${APPLY ? "updated" : "would be updated (dry run)"}.`);
  }

  console.log("");

  /* ---------------------- CMS "home" page (seed-cms.ts) --------------------- */

  const homePage = await db.cmsPage.findUnique({ where: { slug: "home" } });
  if (!homePage) {
    console.log('CmsPage "home": not found — nothing to migrate.');
  } else {
    const seo = await db.cmsSeo.findUnique({ where: { pageId: homePage.id } });
    const seoUpdate: Record<string, string> = {};
    const SEO_MIGRATIONS: [field: "title" | "description", oldValue: string, newValue: string][] = [
      [
        "title",
        "Nexora Tech — Dedicated software teams for international enterprises",
        "Midvoy — Dedicated software teams for international enterprises",
      ],
      [
        "description",
        "Nexora Tech builds and scales dedicated software engineering teams for companies across Germany, the UK, Norway, and the wider EU — enterprise-grade delivery, European work culture, offshore economics.",
        "Midvoy builds and scales dedicated software engineering teams for companies across Germany, the UK, Norway, and the wider EU — enterprise-grade delivery, European work culture, offshore economics.",
      ],
    ];
    if (!seo) {
      console.log('CmsSeo for "home": not found — nothing to migrate.');
    } else {
      for (const [field, oldValue, newValue] of SEO_MIGRATIONS) {
        if (seo[field] === oldValue) {
          seoUpdate[field] = newValue;
          console.log(`  CmsSeo.${field}: matches old default → will update`);
        } else {
          console.log(`  CmsSeo.${field}: already customized or already migrated → left as-is`);
        }
      }
      if (Object.keys(seoUpdate).length === 0) {
        console.log('CmsSeo for "home": nothing to change.');
      } else if (APPLY) {
        await db.cmsSeo.update({ where: { pageId: homePage.id }, data: seoUpdate });
        console.log(`CmsSeo for "home": updated ${Object.keys(seoUpdate).length} field(s).`);
      } else {
        console.log(`CmsSeo for "home": ${Object.keys(seoUpdate).length} field(s) would be updated (dry run).`);
      }
    }

    console.log("");

    const heroSection = await db.cmsSection.findFirst({ where: { pageId: homePage.id, type: "HERO" } });
    const OLD_HERO_DESCRIPTION =
      "Nexora Tech embeds senior engineers into your organization — enterprise-grade delivery, transparent process, and a European work culture, backed by Bangladesh's deepest technical talent pool.";
    const NEW_HERO_DESCRIPTION =
      "Midvoy embeds senior engineers into your organization — enterprise-grade delivery, transparent process, and a European work culture, backed by Bangladesh's deepest technical talent pool.";
    if (!heroSection) {
      console.log('CmsSection HERO on "home": not found — nothing to migrate.');
    } else {
      const content = heroSection.content as Record<string, unknown>;
      if (content.description === OLD_HERO_DESCRIPTION) {
        console.log("  CmsSection HERO content.description: matches old default → will update");
        if (APPLY) {
          await db.cmsSection.update({
            where: { id: heroSection.id },
            data: { content: { ...content, description: NEW_HERO_DESCRIPTION } as Prisma.InputJsonValue },
          });
          console.log("CmsSection HERO: updated.");
        } else {
          console.log("CmsSection HERO: would be updated (dry run).");
        }
      } else {
        console.log("  CmsSection HERO content.description: already customized or already migrated → left as-is");
      }
    }
  }

  console.log("\nDone." + (APPLY ? "" : " Re-run with --apply to write these changes."));
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
