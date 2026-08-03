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
import { montserrat, beVietnamPro } from "@/components/landing/fonts";
import { rows, str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";

export function ProductFeaturesHeader({
  content,
  variant = "default",
}: {
  content?: Content;
  variant?: "default" | "blog";
}) {
  const c = landingContent("PF_HEADER", content);
  const navLinks = rows(c, "navLinks");
  const [open, setOpen] = useState(false);
  const isBlog = variant === "blog";

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full bg-white/95 backdrop-blur-[6px]",
        montserrat.variable,
        beVietnamPro.variable
      )}
    >
      <div
        className={cn(
          "relative mx-auto flex items-center justify-between px-6",
          isBlog
            ? "h-[64px] max-w-[1440px] sm:px-10"
            : "h-[83px] max-w-[1920px] sm:px-[45.5px]"
        )}
      >
        <Link href="/" className="shrink-0" aria-label={`${str(c, "logoAlt", "Midvoy")} home`}>
          <Image
            src={str(c, "logo", "/brand/midvoy-logo.svg")}
            alt={str(c, "logoAlt", "Midvoy")}
            width={219}
            height={31}
            className={cn("w-auto", isBlog ? "h-[16px]" : "h-[31px]")}
            priority
          />
        </Link>

        <nav
          className={cn(
            "absolute top-1/2 left-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center lg:flex",
            isBlog ? "gap-7" : "gap-10"
          )}
        >
          {navLinks.map((link, i) =>
            str(link, "href") ? (
              <Link
                key={i}
                href={str(link, "href")}
                className={cn(
                  "font-[family-name:var(--font-midvoy-nav)] tracking-[-0.03em] whitespace-nowrap",
                  isBlog ? "text-[11px] leading-[15px]" : "text-base leading-[21.6px]",
                  str(link, "label") === "Product Features"
                    ? "font-semibold text-[#2563eb]"
                    : "font-medium text-[#0a1b33]"
                )}
              >
                {str(link, "label")}
              </Link>
            ) : (
              <span
                key={i}
                className={cn(
                  "font-[family-name:var(--font-midvoy-nav)] font-medium tracking-[-0.03em] whitespace-nowrap text-[#0a1b33]",
                  isBlog ? "text-[11px] leading-[15px]" : "text-base leading-[21.6px]"
                )}
              >
                {str(link, "label")}
              </span>
            )
          )}
        </nav>

        <a
          href={str(c, "ctaHref", "#")}
          className={cn(
            "hidden items-center rounded-lg border border-[#2563eb] font-[family-name:var(--font-midvoy-cta)] tracking-[-0.03em] text-[#2563eb] lg:flex",
            isBlog
              ? "gap-[7px] px-[9px] py-[7px] text-[11px] leading-[15px]"
              : "gap-[11px] px-3 py-[13px] text-base leading-[21.6px]"
          )}
        >
          {str(c, "ctaLabel")}
          <Image
            src="/brand/external-link-arrow.svg"
            alt=""
            width={15}
            height={15}
            className={isBlog ? "size-[10px]" : "size-[15px]"}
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
                  src={str(c, "logo", "/brand/midvoy-logo.svg")}
                  alt={str(c, "logoAlt", "Midvoy")}
                  width={140}
                  height={20}
                  className="h-5 w-auto"
                />
              </SheetTitle>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto px-3 py-3">
              {navLinks.map((link, i) =>
                str(link, "href") ? (
                  <SheetClose
                    key={i}
                    render={<Link href={str(link, "href")} />}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "block rounded-lg px-3 py-2.5 font-[family-name:var(--font-midvoy-nav)] text-base",
                      str(link, "label") === "Product Features"
                        ? "font-semibold text-[#2563eb]"
                        : "font-medium text-[#0a1b33]"
                    )}
                  >
                    {str(link, "label")}
                  </SheetClose>
                ) : (
                  <span
                    key={i}
                    className="block rounded-lg px-3 py-2.5 font-[family-name:var(--font-midvoy-nav)] text-base font-medium text-[#0a1b33]"
                  >
                    {str(link, "label")}
                  </span>
                )
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
