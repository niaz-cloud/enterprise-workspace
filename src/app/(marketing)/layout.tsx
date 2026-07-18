import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { getSiteData } from "@/features/cms/services/site-service";
import { getCurrentUser } from "@/lib/auth-guard";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { settingsService } from "@/features/settings/services/settings-service";
import { MaintenanceScreen } from "@/features/settings/components/maintenance-screen";

export default async function MarketingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { settings, footerColumns, legal } = await getSiteData();

  // Maintenance mode gates public visitors; admins keep full access.
  const platform = await settingsService.get();
  if (platform.maintenanceMode) {
    const user = await getCurrentUser();
    const isAdmin = user ? hasPermission(user.role, PERMISSIONS.ACCESS_DASHBOARD) : false;
    if (!isAdmin) return <MaintenanceScreen companyName={platform.companyName} />;
  }

  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer
        columns={footerColumns.map((c) => ({
          title: c.title,
          links: c.links.map((l) => ({
            label: l.label,
            href: l.href,
            isExternal: l.isExternal,
          })),
        }))}
        legal={legal}
        settings={{
          legalName: settings.legalName,
          description: settings.footerTagline ?? settings.description,
          email: settings.email,
          phone: settings.phone,
          address: settings.address,
          linkedin: settings.linkedin,
          twitter: settings.twitter,
          github: settings.github,
          copyright: settings.copyright,
        }}
      />
    </>
  );
}
