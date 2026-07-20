"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
  NavigationMenuLink,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { cn } from "@/lib/utils";
import { mainNav, type NavEntry, type NavLeaf } from "@/config/navigation";

/** Does the given href correspond to the current route? (ignores #anchors) */
function useIsActive() {
  const pathname = usePathname();
  return (href: string) => {
    const path = href.split("#")[0];
    if (path === "/") return pathname === "/";
    return path.length > 1 && (pathname === path || pathname.startsWith(`${path}/`));
  };
}

/** Is any destination within this entry the active route? */
function entryActive(entry: NavEntry, isActive: (href: string) => boolean): boolean {
  if (entry.kind === "link") return isActive(entry.href);
  const leaves = [...(entry.groups?.flatMap((g) => g.links) ?? []), ...(entry.cards ?? [])];
  if (entry.href && isActive(entry.href)) return true;
  return leaves.some((l) => isActive(l.href));
}

function ColumnsPanel({ entry }: { entry: Extract<NavEntry, { kind: "mega" }> }) {
  return (
    <div className="w-[min(56rem,90vw)] p-5">
      <div className="grid grid-cols-2 gap-x-6 gap-y-6 md:grid-cols-4">
        {entry.groups?.map((group) => (
          <div key={group.heading}>
            <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              {group.heading}
            </p>
            <ul className="space-y-0.5">
              {group.links.map((leaf) => (
                <li key={leaf.href}>
                  <NavigationMenuLink
                    render={<Link href={leaf.href} />}
                    className="block rounded-md px-2 py-1.5 text-sm text-foreground/80 hover:text-foreground"
                  >
                    {leaf.label}
                  </NavigationMenuLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function CardsPanel({ entry }: { entry: Extract<NavEntry, { kind: "mega" }> }) {
  const cards = entry.cards ?? [];
  return (
    <div className="w-[min(48rem,90vw)] p-4">
      <div className={cn("grid gap-2", cards.length >= 4 ? "grid-cols-2" : "grid-cols-1 sm:grid-cols-3")}>
        {cards.map((leaf: NavLeaf) => {
          const Icon = leaf.icon;
          return (
            <NavigationMenuLink
              key={leaf.href}
              render={<Link href={leaf.href} />}
              className="group/card flex items-start gap-3 rounded-xl p-3 hover:bg-muted"
            >
              {Icon && (
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover/card:bg-primary group-hover/card:text-primary-foreground">
                  <Icon className="size-4.5" strokeWidth={1.75} />
                </span>
              )}
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-foreground">{leaf.label}</span>
                {leaf.description && (
                  <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{leaf.description}</span>
                )}
              </span>
            </NavigationMenuLink>
          );
        })}
      </div>
    </div>
  );
}

export function DesktopNav() {
  const isActive = useIsActive();

  return (
    <NavigationMenu className="hidden lg:flex" delay={100} closeDelay={150}>
      <NavigationMenuList className="gap-0.5">
        {mainNav.map((entry) => {
          const active = entryActive(entry, isActive);

          if (entry.kind === "link") {
            return (
              <NavigationMenuItem key={entry.label}>
                <NavigationMenuLink
                  render={<Link href={entry.href} />}
                  className={cn(
                    navigationMenuTriggerStyle(),
                    "font-medium",
                    active ? "text-primary" : "text-foreground/80"
                  )}
                >
                  {entry.label}
                </NavigationMenuLink>
              </NavigationMenuItem>
            );
          }

          return (
            <NavigationMenuItem key={entry.label}>
              <NavigationMenuTrigger className={cn("font-medium", active ? "text-primary" : "text-foreground/80")}>
                {entry.label}
              </NavigationMenuTrigger>
              <NavigationMenuContent>
                {entry.variant === "columns" ? <ColumnsPanel entry={entry} /> : <CardsPanel entry={entry} />}
              </NavigationMenuContent>
            </NavigationMenuItem>
          );
        })}
      </NavigationMenuList>
    </NavigationMenu>
  );
}
