"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { Logo } from "@/components/layout/logo";
import { cn } from "@/lib/utils";
import { mainNav, navCta, type NavLeaf } from "@/config/navigation";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const close = () => setOpen(false);

  const isActive = (href: string) => {
    const path = href.split("#")[0];
    if (path === "/") return pathname === "/";
    return path.length > 1 && (pathname === path || pathname.startsWith(`${path}/`));
  };

  const megaLeaves = (): { label: string; links: NavLeaf[] }[] =>
    mainNav
      .filter((e) => e.kind === "mega")
      .map((e) => {
        if (e.kind !== "mega") return { label: e.label, links: [] };
        const links = e.groups ? e.groups.flatMap((g) => g.links) : e.cards ?? [];
        return { label: e.label, links: e.href ? [{ label: `${e.label} overview`, href: e.href }, ...links] : links };
      });

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="ghost" size="icon" aria-label="Open menu" />}>
        <Menu className="size-5" />
      </SheetTrigger>
      <SheetContent side="right" className="flex w-full flex-col p-0 sm:max-w-sm">
        <SheetHeader className="border-b border-border px-4">
          <SheetTitle>
            <Logo />
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-3 py-3">
          {/* Home + any simple links */}
          {mainNav
            .filter((e) => e.kind === "link")
            .map((e) => (
              <SheetClose
                key={e.label}
                render={<Link href={e.kind === "link" ? e.href : "/"} />}
                onClick={close}
                className={cn(
                  "block rounded-lg px-3 py-2.5 text-base font-medium",
                  e.kind === "link" && isActive(e.href) ? "bg-primary/10 text-primary" : "text-foreground/85 hover:bg-muted"
                )}
              >
                {e.label}
              </SheetClose>
            ))}

          {/* Expandable accordion sections */}
          <Accordion className="mt-1">
            {megaLeaves().map((section) => (
              <AccordionItem key={section.label} value={section.label} className="border-none">
                <AccordionTrigger className="rounded-lg px-3 py-2.5 text-base font-medium hover:bg-muted hover:no-underline">
                  {section.label}
                </AccordionTrigger>
                <AccordionContent className="pb-1 pl-3">
                  <ul className="space-y-0.5 border-l border-border pl-3">
                    {section.links.map((leaf) => (
                      <li key={leaf.href}>
                        <SheetClose
                          render={<Link href={leaf.href} />}
                          onClick={close}
                          className={cn(
                            "block rounded-md px-3 py-2 text-sm",
                            isActive(leaf.href) ? "text-primary" : "text-foreground/75 hover:bg-muted hover:text-foreground"
                          )}
                        >
                          {leaf.label}
                        </SheetClose>
                      </li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        <div className="border-t border-border p-4">
          <Button render={<Link href={navCta.href} />} nativeButton={false} onClick={close} className="group w-full">
            {navCta.label}
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
