-- CreateTable
CREATE TABLE "client_showcase" (
    "id" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "logoUrl" TEXT,
    "industry" TEXT,
    "country" TEXT,
    "website" TEXT,
    "description" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "client_showcase_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "client_showcase_slug_key" ON "client_showcase"("slug");

-- CreateIndex
CREATE INDEX "client_showcase_isPublished_idx" ON "client_showcase"("isPublished");

-- CreateIndex
CREATE INDEX "client_showcase_displayOrder_idx" ON "client_showcase"("displayOrder");

