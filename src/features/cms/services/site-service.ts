import { settingsService } from "@/features/cms/services/settings-service";
import { siteConfig } from "@/lib/site-config";
import { footerColumns as configFooterColumns, footerLegalLinks } from "@/config/footer";
import type { CompanySettingsModel } from "@/features/cms/types";

export type SiteFooterLink = { label: string; href: string; isExternal: boolean };
export type SiteFooterColumn = { title: string; links: SiteFooterLink[] };

export type SiteData = {
  settings: CompanySettingsModel;
  footerColumns: SiteFooterColumn[];
  legal: SiteFooterLink[];
};

/** Company-info fallback, used until Company Settings are seeded. */
const FALLBACK_SETTINGS: CompanySettingsModel = {
  companyName: siteConfig.name,
  legalName: siteConfig.legalName,
  tagline: siteConfig.tagline,
  description: siteConfig.description,
  email: siteConfig.email,
  phone: siteConfig.phone,
  address: siteConfig.address,
  linkedin: siteConfig.social.linkedin,
  twitter: siteConfig.social.twitter,
  github: siteConfig.social.github,
  facebook: siteConfig.social.facebook,
  instagram: siteConfig.social.instagram,
  behance: siteConfig.social.behance,
  gaId: null,
  gtmId: null,
  footerTagline: null,
  copyright: null,
};

function toLink(link: { label: string; href: string; isExternal?: boolean }): SiteFooterLink {
  return { label: link.label, href: link.href, isExternal: !!link.isExternal };
}

/**
 * Loads the data that drives the public chrome. Company information is dynamic
 * (Company Settings); footer link columns and legal links are configuration-
 * driven (src/config/footer.ts), as is the primary navigation
 * (src/config/navigation.ts).
 */
export async function getSiteData(): Promise<SiteData> {
  const settings = await settingsService.getSettings();

  return {
    settings: settings ?? FALLBACK_SETTINGS,
    footerColumns: configFooterColumns.map((c) => ({
      title: c.title,
      links: c.links.map(toLink),
    })),
    legal: footerLegalLinks.map(toLink),
  };
}
