import type { PageStatus } from "@/generated/prisma/client";

export type { PageStatus };

/** A section as consumed by renderers and the editor. `content` is validated JSON. */
export type SectionModel = {
  id: string;
  pageId: string;
  type: string;
  displayOrder: number;
  isPublished: boolean;
  content: Record<string, unknown>;
};

export type SeoModel = {
  title: string | null;
  description: string | null;
  keywords: string[];
  canonical: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImageUrl: string | null;
  twitterCard: string | null;
  robots: string | null;
};

/** Full page with ordered sections + SEO — used by the admin editor. */
export type PageModel = {
  id: string;
  slug: string;
  title: string;
  status: PageStatus;
  isSystem: boolean;
  sections: SectionModel[];
  seo: SeoModel | null;
  createdAt: Date;
  updatedAt: Date;
};

/** Row in the admin pages list. */
export type PageListItem = {
  id: string;
  slug: string;
  title: string;
  status: PageStatus;
  isSystem: boolean;
  sectionCount: number;
  updatedAt: Date;
};

/** Published page + only its published sections — used by public renderers. */
export type PublicPage = {
  slug: string;
  title: string;
  sections: SectionModel[];
  seo: SeoModel | null;
};

export type CompanySettingsModel = {
  companyName: string;
  legalName: string;
  tagline: string;
  description: string;
  email: string;
  phone: string;
  address: string;
  linkedin: string | null;
  twitter: string | null;
  github: string | null;
  facebook: string | null;
  instagram: string | null;
  behance: string | null;
  gaId: string | null;
  gtmId: string | null;
  footerTagline: string | null;
  copyright: string | null;
};
