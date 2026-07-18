import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import type { CompanySettingsModel } from "@/features/cms/types";

const SINGLETON_ID = "singleton";

function toModel(row: {
  companyName: string;
  legalName: string;
  tagline: string;
  description: string;
  email: string;
  phone: string;
  address: string;
  linkedin: string | null;
  twitter: string | null;
  github: string | null;
  facebook: string | null;
  instagram: string | null;
  behance: string | null;
  gaId: string | null;
  gtmId: string | null;
  footerTagline: string | null;
  copyright: string | null;
}): CompanySettingsModel {
  return {
    companyName: row.companyName,
    legalName: row.legalName,
    tagline: row.tagline,
    description: row.description,
    email: row.email,
    phone: row.phone,
    address: row.address,
    linkedin: row.linkedin,
    twitter: row.twitter,
    github: row.github,
    facebook: row.facebook,
    instagram: row.instagram,
    behance: row.behance,
    gaId: row.gaId,
    gtmId: row.gtmId,
    footerTagline: row.footerTagline,
    copyright: row.copyright,
  };
}

export const settingsRepository = {
  async get(): Promise<CompanySettingsModel | null> {
    const row = await db.companySetting.findUnique({ where: { id: SINGLETON_ID } });
    return row ? toModel(row) : null;
  },

  upsert(client: Prisma.TransactionClient, data: Omit<Prisma.CompanySettingCreateInput, "id">) {
    return client.companySetting.upsert({
      where: { id: SINGLETON_ID },
      update: data,
      create: { id: SINGLETON_ID, ...data },
    });
  },

  /* --------------------------- Office locations --------------------------- */

  listOffices(includeUnpublished = false) {
    return db.officeLocation.findMany({
      where: includeUnpublished ? {} : { isPublished: true },
      orderBy: { displayOrder: "asc" },
    });
  },
};
