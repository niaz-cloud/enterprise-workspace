"use client";

import { useTransition } from "react";

import { cn } from "@/lib/utils";
import { montserrat } from "@/components/landing/fonts";
import { str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";
import { subscribeNewsletterAction } from "@/features/newsletter/actions/newsletter-actions";

export function BlogNewsletter({ content }: { content?: Content }) {
  const c = landingContent("BLOG_NEWSLETTER", content);
  const [isPending, startTransition] = useTransition();
  return (
    <section className={cn("flex flex-col items-center bg-white px-6 pb-[80px]", montserrat.variable)}>
      <div className="flex w-full max-w-[880px] flex-col items-center gap-8 rounded-[10px] bg-[#f1f5f9] p-6 sm:p-10 lg:flex-row lg:gap-[52px] lg:px-[46px] lg:py-[44px]">
        <div className="flex w-full flex-col items-start gap-[18px] lg:flex-1">
          <h2 className="font-[family-name:var(--font-midvoy-nav)] text-[32px] leading-[1.05] font-semibold tracking-[-1.2px] text-[#2563eb] sm:text-[38px] sm:leading-[41px] sm:tracking-[-1.6px]">
            {str(c, "titleLine1")}
            <br /> {str(c, "titleLine2")}
          </h2>
          <p className="max-w-[330px] font-[family-name:var(--font-midvoy-nav)] text-[12px] leading-[17px] font-normal tracking-[-0.3px] text-[#0a1b33]">
            {str(c, "description")}
          </p>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const email = new FormData(form).get("email");
            if (typeof email !== "string") return;
            startTransition(async () => {
              const result = await subscribeNewsletterAction(email);
              if (result.ok) form.reset();
            });
          }}
          className="flex w-full items-center gap-[8px] lg:flex-1"
        >
          <input
            type="email"
            name="email"
            required
            placeholder={str(c, "placeholder")}
            aria-label="Email address"
            className="w-full flex-1 rounded-[6px] bg-white px-[13px] py-[12px] font-[family-name:var(--font-midvoy-nav)] text-[11px] text-[#0a1b33] placeholder:text-[#9ca3bd] focus:outline-none"
          />
          <button
            type="submit"
            disabled={isPending}
            className="shrink-0 rounded-[6px] px-[14px] py-[13px] font-[family-name:var(--font-midvoy-nav)] text-[11px] leading-[14px] font-medium tracking-[-0.22px] text-white"
            style={{ backgroundImage: "linear-gradient(151deg, #2563eb 0%, #06b6d4 100%)" }}
          >
            {str(c, "submitLabel")}
          </button>
        </form>
      </div>
    </section>
  );
}
