/**
 * Primary site navigation.
 *
 * Navigation is part of this product's design system and brand identity — it
 * changes very rarely — so it is configuration-driven rather than stored in the
 * database. Edit this file to change the header menu; no CMS or migration
 * needed. (Footer links, by contrast, are content and remain CMS-managed.)
 */

export type NavLink = {
  label: string;
  href: string;
};

export const mainNav: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Industries", href: "/industries" },
  { label: "Case Studies", href: "/case-studies" },
  { label: "Blog", href: "/blog" },
  { label: "Careers", href: "/careers" },
  { label: "Contact", href: "/contact" },
];
