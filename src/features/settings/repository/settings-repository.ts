import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

const ID = "singleton";

export const settingsRepository = {
  getRaw() {
    return db.companySetting.findUnique({ where: { id: ID } });
  },

  /** Create the singleton with required defaults if it doesn't exist yet. */
  ensureExists(
    create: Pick<
      Prisma.CompanySettingCreateInput,
      "companyName" | "legalName" | "tagline" | "description" | "email" | "phone" | "address"
    >
  ) {
    return db.companySetting.upsert({ where: { id: ID }, update: {}, create: { id: ID, ...create } });
  },

  update(data: Prisma.CompanySettingUpdateInput) {
    return db.companySetting.update({ where: { id: ID }, data });
  },

  /* --------------------------- Office locations -------------------------- */

  listOffices() {
    return db.officeLocation.findMany({
      orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }, { createdAt: "asc" }],
    });
  },
  getOffice(id: string) {
    return db.officeLocation.findUnique({ where: { id } });
  },
  createOffice(data: Prisma.OfficeLocationCreateInput) {
    return db.officeLocation.create({ data });
  },
  updateOffice(id: string, data: Prisma.OfficeLocationUpdateInput) {
    return db.officeLocation.update({ where: { id }, data });
  },
  deleteOffice(id: string) {
    return db.officeLocation.delete({ where: { id } });
  },
  clearPrimary(exceptId?: string) {
    return db.officeLocation.updateMany({
      where: exceptId ? { id: { not: exceptId } } : {},
      data: { isPrimary: false },
    });
  },
};
