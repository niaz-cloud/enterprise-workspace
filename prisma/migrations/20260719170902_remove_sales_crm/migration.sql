-- AlterEnum
BEGIN;
CREATE TYPE "Role_new" AS ENUM ('SUPER_ADMIN', 'MARKETING', 'HR', 'CONTENT_EDITOR', 'PROJECT_MANAGER', 'TEAM_LEAD', 'DEVELOPER', 'QA', 'DESIGNER', 'BUSINESS_ANALYST', 'CLIENT');
ALTER TABLE "public"."users" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "users" ALTER COLUMN "role" TYPE "Role_new" USING ("role"::text::"Role_new");
ALTER TYPE "Role" RENAME TO "Role_old";
ALTER TYPE "Role_new" RENAME TO "Role";
DROP TYPE "public"."Role_old";
ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'CONTENT_EDITOR';
COMMIT;

-- DropForeignKey
ALTER TABLE "opportunity_stage_history" DROP CONSTRAINT "opportunity_stage_history_opportunityId_fkey";

-- DropForeignKey
ALTER TABLE "proposal_line_items" DROP CONSTRAINT "proposal_line_items_proposalId_fkey";

-- DropForeignKey
ALTER TABLE "proposals" DROP CONSTRAINT "proposals_opportunityId_fkey";

-- DropForeignKey
ALTER TABLE "sales_activities" DROP CONSTRAINT "sales_activities_opportunityId_fkey";

-- DropForeignKey
ALTER TABLE "sales_meetings" DROP CONSTRAINT "sales_meetings_opportunityId_fkey";

-- DropTable
DROP TABLE "contracts";

-- DropTable
DROP TABLE "opportunities";

-- DropTable
DROP TABLE "opportunity_stage_history";

-- DropTable
DROP TABLE "pricing_templates";

-- DropTable
DROP TABLE "proposal_line_items";

-- DropTable
DROP TABLE "proposals";

-- DropTable
DROP TABLE "sales_activities";

-- DropTable
DROP TABLE "sales_meetings";

-- DropEnum
DROP TYPE "ContractStatus";

-- DropEnum
DROP TYPE "LineItemType";

-- DropEnum
DROP TYPE "ProposalStatus";

-- DropEnum
DROP TYPE "SalesActivityType";

-- DropEnum
DROP TYPE "SalesPriority";

-- DropEnum
DROP TYPE "SalesStage";

