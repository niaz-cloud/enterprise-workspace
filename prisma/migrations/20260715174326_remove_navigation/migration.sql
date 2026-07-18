-- Navigation is now configuration-driven (src/config/navigation.ts).
-- Drop the CMS-managed navigation table; no other table references it.
DROP TABLE "navigation_items";
