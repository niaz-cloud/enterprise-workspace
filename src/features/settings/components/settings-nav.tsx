"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  Info,
  Palette,
  Share2,
  Search,
  Mail,
  Shield,
  Globe,
  Plug,
  MapPin,
  Server,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

const SECTIONS: { slug: string; label: string; icon: LucideIcon }[] = [
  { slug: "", label: "General", icon: Building2 },
  { slug: "company", label: "Company profile", icon: Info },
  { slug: "branding", label: "Branding", icon: Palette },
  { slug: "social", label: "Social media", icon: Share2 },
  { slug: "seo", label: "SEO", icon: Search },
  { slug: "email", label: "Email", icon: Mail },
  { slug: "security", label: "Security", icon: Shield },
  { slug: "localization", label: "Localization", icon: Globe },
  { slug: "integrations", label: "Integrations", icon: Plug },
  { slug: "offices", label: "Office locations", icon: MapPin },
  { slug: "system", label: "System", icon: Server },
];

export function SettingsNav() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
      {SECTIONS.map((s) => {
        const href = s.slug ? `/admin/settings/${s.slug}` : "/admin/settings";
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <s.icon className="size-4 shrink-0" strokeWidth={1.75} />
            {s.label}
          </Link>
        );
      })}
    </nav>
  );
}
