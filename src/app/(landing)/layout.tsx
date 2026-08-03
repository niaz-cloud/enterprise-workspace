import { MaintenanceGate } from "@/features/settings/components/maintenance-gate";
import { MadeInFramerBadge } from "@/components/landing/made-in-framer-badge";

/**
 * Render every page in this group per request rather than prerendering it.
 *
 * Two reasons, both load-bearing:
 *
 * 1. Correctness. These pages read their copy and imagery from the CMS. Static
 *    prerendering bakes a snapshot at build time, so an admin's edit would not
 *    reach the live site until the next deploy — which defeats the point of the
 *    CMS. On-demand `revalidatePath` covers the common case, but only for a
 *    server that was built against the same database.
 *
 * 2. Hermetic builds. `MaintenanceGate` below queries the database on every
 *    page in this group, so prerendering forces `next build` to depend on a
 *    live Postgres. Container images must build without one.
 *
 * The cost is one small query per request, which is negligible against a
 * co-located database. If this ever needs edge caching, the move is ISR
 * (`export const revalidate = N`) plus the existing `revalidatePath` calls in
 * the CMS actions — not going back to build-time prerendering.
 */
export const dynamic = "force-dynamic";

export default function LandingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <MaintenanceGate>
      {children}
      <MadeInFramerBadge />
    </MaintenanceGate>
  );
}
