import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";

import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { siteConfig } from "@/lib/site-config";
import { safeJsonLd } from "@/lib/json-ld";
import { settingsService } from "@/features/settings/services/settings-service";

const FALLBACK_KEYWORDS = [
  "dedicated development team",
  "offshore software development",
  "custom software development Bangladesh",
  "nearshore engineering team Europe",
  "software outsourcing Germany",
];

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-heading",
  subsets: ["latin"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  // Global SEO defaults come from platform settings, with siteConfig as a
  // resilient fallback (never let metadata generation fail the render).
  let s: Awaited<ReturnType<typeof settingsService.get>> | null = null;
  try {
    s = await settingsService.get();
  } catch {
    s = null;
  }

  const name = s?.companyName || siteConfig.name;
  const tagline = s?.tagline || siteConfig.tagline;
  const defaultTitle = s?.seoDefaultTitle || `${name} — ${tagline}`;
  const template = s?.seoTitleTemplate || `%s | ${name}`;
  const description = s?.seoDescription || s?.description || siteConfig.description;
  const canonicalBase = s?.seoCanonicalBase || siteConfig.url;
  const ogImage = s?.ogImageUrl || undefined;
  const index = s?.seoRobotsIndex ?? true;
  const twitterCard = (s?.seoTwitterCard as "summary" | "summary_large_image" | null) || "summary_large_image";

  return {
    metadataBase: new URL(canonicalBase),
    title: { default: defaultTitle, template },
    description,
    keywords: s?.seoKeywords?.length ? s.seoKeywords : FALLBACK_KEYWORDS,
    openGraph: {
      type: "website",
      locale: siteConfig.locale,
      url: canonicalBase,
      siteName: name,
      title: defaultTitle,
      description,
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
    twitter: {
      card: twitterCard,
      title: defaultTitle,
      description,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
    robots: { index, follow: index },
    ...(s?.googleVerification || s?.bingVerification
      ? {
          verification: {
            ...(s.googleVerification ? { google: s.googleVerification } : {}),
            ...(s.bingVerification ? { other: { "msvalidate.01": s.bingVerification } } : {}),
          },
        }
      : {}),
  };
}

// No real /logo.png asset exists (the visible logo is text-based), so the
// field is omitted rather than pointing to a broken URL. Same reasoning for
// sameAs — only include social profiles that are actually configured.
const organizationSameAs = [
  siteConfig.social.linkedin,
  siteConfig.social.twitter,
  siteConfig.social.github,
  siteConfig.social.facebook,
  siteConfig.social.instagram,
  siteConfig.social.behance,
].filter(Boolean);

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: siteConfig.legalName,
  alternateName: siteConfig.name,
  url: siteConfig.url,
  description: siteConfig.description,
  email: siteConfig.email,
  telephone: siteConfig.phone,
  address: {
    "@type": "PostalAddress",
    streetAddress: siteConfig.address,
    addressCountry: "BD",
  },
  ...(organizationSameAs.length ? { sameAs: organizationSameAs } : {}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${manrope.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(organizationJsonLd) }}
        />
      </head>
      <body className="flex min-h-full flex-col antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
