import {
  FaLinkedinIn,
  FaGithub,
  FaFacebookF,
  FaXTwitter,
  FaInstagram,
  FaBehance,
} from "react-icons/fa6";

import { siteConfig } from "@/lib/site-config";

const links = [
  { icon: FaLinkedinIn, label: "LinkedIn", href: siteConfig.social.linkedin },
  { icon: FaGithub, label: "GitHub", href: siteConfig.social.github },
  { icon: FaFacebookF, label: "Facebook", href: siteConfig.social.facebook },
  { icon: FaXTwitter, label: "X", href: siteConfig.social.twitter },
  { icon: FaInstagram, label: "Instagram", href: siteConfig.social.instagram },
  { icon: FaBehance, label: "Behance", href: siteConfig.social.behance },
].filter((link) => link.href);

export function SocialLinks() {
  // No verified Midvoy social profiles are configured yet — render nothing
  // rather than a row of links that all 404.
  if (links.length === 0) return null;

  return (
    <section className="border-t border-border bg-section py-14">
      <div className="mx-auto max-w-3xl px-6 text-center lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Follow {siteConfig.name}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              aria-label={link.label}
              className="flex size-11 items-center justify-center rounded-xl border border-border bg-card text-foreground/70 transition-colors hover:border-primary/30 hover:text-primary"
            >
              <link.icon className="size-4.5" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
