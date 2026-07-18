import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth-guard";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { ThemeProvider } from "@/components/theme-provider";
import { clientService } from "@/features/projects/services/client-service";
import { PortalSignOut } from "@/features/projects/components/portal-signout";

export const metadata: Metadata = {
  title: "Client Portal",
  robots: { index: false, follow: false },
};

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login?callbackUrl=/portal");
  if (!hasPermission(user.role, PERMISSIONS.CLIENT_PORTAL)) redirect("/admin");

  const client = await clientService.forUser(user.id);

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <div className="flex min-h-screen flex-col bg-section">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-lg lg:px-8">
          <Link href="/portal" aria-label="Portal home">
            <Logo />
          </Link>
          <span className="ml-2 hidden text-sm text-muted-foreground sm:inline">
            {client?.companyName ?? "Client Portal"}
          </span>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <PortalSignOut />
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </ThemeProvider>
  );
}
