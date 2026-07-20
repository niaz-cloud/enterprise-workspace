-- AlterTable
ALTER TABLE "clients" ADD COLUMN     "displayOrder" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "published" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "shortDescription" TEXT,
ADD COLUMN     "showOnHomepage" BOOLEAN NOT NULL DEFAULT false;

-- DropTable
DROP TABLE "client_showcase";

-- CreateIndex
CREATE INDEX "clients_showOnHomepage_published_idx" ON "clients"("showOnHomepage", "published");

