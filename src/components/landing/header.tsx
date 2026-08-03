"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { rows, str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";
import { montserrat, beVietnamPro } from "./fonts";

export function LandingHeader({ content }: { content?: Content }) {
  const [open, setOpen] = useState(false);
  const c = landingContent("LANDING_HEADER", content);
  const navLinks = rows(c, "navLinks");
  const logo = str(c, "logo");
  const logoAlt = str(c, "logoAlt");
  const ctaLabel = str(c, "ctaLabel");
  const ctaHref = str(c, "ctaHref");

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full bg-white/95 backdrop-blur-[6px]",
        montserrat.variable,
        beVietnamPro.variable
      )}
    >
      <div className="relative mx-auto flex h-[83px] max-w-[1920px] items-center justify-between px-6 sm:px-[45.5px]">
        <Link href="/" className="shrink-0" aria-label="Midvoy home">
          <Image
            src={logo}
            alt={logoAlt}
            width={219}
            height={31}
            className="h-[31px] w-auto"
            priority
          />
        </Link>

        <nav className="absolute top-1/2 left-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-10 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={str(link, "label")}
              href={str(link, "href")}
              className={cn(
                "font-[family-name:var(--font-midvoy-nav)] text-base leading-[21.6px] tracking-[-0.48px] whitespace-nowrap",
                str(link, "label") === "Features"
                  ? "font-semibold text-[#2563eb]"
                  : "font-medium text-[#0a1b33]"
              )}
            >
              {str(link, "label")}
            </Link>
          ))}
        </nav>

        <a
          href={ctaHref}
          className="hidden items-center gap-[11px] rounded-lg border border-[#2563eb] px-3 py-[13px] font-[family-name:var(--font-midvoy-cta)] text-base leading-[21.6px] tracking-[-0.48px] text-[#2563eb] lg:flex"
        >
          {ctaLabel}
          <Image
            src="/brand/external-link-arrow.svg"
            alt=""
            width={15}
            height={15}
            className="size-[15px]"
          />
        </a>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                aria-label="Open menu"
                className="lg:hidden"
              />
            }
          >
            <Menu className="size-5 text-[#0a1b33]" />
          </SheetTrigger>
          <SheetContent side="right" className="flex w-full flex-col p-0 sm:max-w-sm">
            <SheetHeader className="border-b border-border px-4">
              <SheetTitle>
                <Image
                  src={logo}
                  alt={logoAlt}
                  width={140}
                  height={20}
                  className="h-5 w-auto"
                />
              </SheetTitle>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto px-3 py-3">
              {navLinks.map((link) => (
                <SheetClose
                  key={str(link, "label")}
                  render={<Link href={str(link, "href")} />}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "block rounded-lg px-3 py-2.5 font-[family-name:var(--font-midvoy-nav)] text-base",
                    str(link, "label") === "Features"
                      ? "font-semibold text-[#2563eb]"
                      : "font-medium text-[#0a1b33]"
                  )}
                >
                  {str(link, "label")}
                </SheetClose>
              ))}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
