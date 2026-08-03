CREATE TYPE "NewsletterStatus" AS ENUM ('ACTIVE', 'UNSUBSCRIBED');

CREATE TABLE "newsletter_subscribers" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "status" "NewsletterStatus" NOT NULL DEFAULT 'ACTIVE',
    "source" TEXT NOT NULL DEFAULT 'Website blog',
    "subscribedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "unsubscribedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "newsletter_subscribers_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "newsletter_subscribers_email_key" ON "newsletter_subscribers"("email");
CREATE INDEX "newsletter_subscribers_status_subscribedAt_idx" ON "newsletter_subscribers"("status", "subscribedAt");

INSERT INTO "newsletter_subscribers" ("id", "email", "status", "source", "subscribedAt", "createdAt", "updatedAt")
SELECT 'migrated-' || "id", lower("email"), 'ACTIVE'::"NewsletterStatus", 'Legacy newsletter lead', "createdAt", "createdAt", "updatedAt"
FROM "leads"
WHERE "source" = 'Newsletter'
ON CONFLICT ("email") DO NOTHING;
