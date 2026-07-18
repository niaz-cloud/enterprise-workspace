import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { FaLinkedinIn, FaXTwitter, FaGithub } from "react-icons/fa6";

import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site-config";
import { footerColumns as configFooterColumns, footerLegalLinks } from "@/config/footer";

type FooterLink = { label: string; href: string; isExternal?: boolean };
type FooterColumn = { title: string; links: FooterLink[] };

type FooterSettings = {
  legalName: string;
  description: string;
  email: string;
  phone: string;
  address: string;
  linkedin: string | null;
  twitter: string | null;
  github: string | null;
  copyright: string | null;
};

type FooterProps = {
  columns?: FooterColumn[];
  legal?: FooterLink[];
  settings?: FooterSettings;
};

const DEFAULT_COLUMNS: FooterColumn[] = configFooterColumns;

const DEFAULT_SETTINGS: FooterSettings = {
  legalName: siteConfig.legalName,
  description: siteConfig.description,
  email: siteConfig.email,
  phone: siteConfig.phone,
  address: siteConfig.address,
  linkedin: siteConfig.social.linkedin,
  twitter: siteConfig.social.twitter,
  github: siteConfig.social.github,
  copyright: null,
};

export function Footer({
  columns = DEFAULT_COLUMNS,
  legal = footerLegalLinks,
  settings = DEFAULT_SETTINGS,
}: FooterProps) {
  const s = settings;
  const year = 2026;

  return (
    <footer className="border-t border-border bg-section text-foreground">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              {s.description}
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-muted-foreground">
              <li className="flex items-center gap-2.5">
                <Mail className="size-4 shrink-0 text-primary" />
                <a href={`mailto:${s.email}`} className="hover:text-foreground">
                  {s.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="size-4 shrink-0 text-primary" />
                <a href={`tel:${s.phone.replace(/\s+/g, "")}`} className="hover:text-foreground">
                  {s.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>{s.address}</span>
              </li>
            </ul>
            <div className="mt-6 flex items-center gap-2">
              {s.linkedin && (
                <Button
                  variant="ghost"
                  size="icon"
                  nativeButton={false}
                  render={<a href={s.linkedin} aria-label="LinkedIn" target="_blank" rel="noreferrer" />}
                  className="text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <FaLinkedinIn className="size-4" />
                </Button>
              )}
              {s.twitter && (
                <Button
                  variant="ghost"
                  size="icon"
                  nativeButton={false}
                  render={<a href={s.twitter} aria-label="Twitter" target="_blank" rel="noreferrer" />}
                  className="text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <FaXTwitter className="size-4" />
                </Button>
              )}
              {s.github && (
                <Button
                  variant="ghost"
                  size="icon"
                  nativeButton={false}
                  render={<a href={s.github} aria-label="GitHub" target="_blank" rel="noreferrer" />}
                  className="text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <FaGithub className="size-4" />
                </Button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            {columns.map((col) => (
              <div key={col.title}>
                <h3 className="text-sm font-semibold text-foreground">{col.title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((item) => (
                    <li key={`${item.label}-${item.href}`}>
                      <Link
                        href={item.href}
                        {...(item.isExternal ? { target: "_blank", rel: "noreferrer" } : {})}
                        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            {s.copyright ?? `© ${year} ${s.legalName}. All rights reserved.`}
          </p>
          <div className="flex gap-6">
            {legal.map((item) => (
              <Link
                key={`${item.label}-${item.href}`}
                href={item.href}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
