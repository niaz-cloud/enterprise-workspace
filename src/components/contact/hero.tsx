"use client";

import { useTransition } from "react";

import { cn } from "@/lib/utils";
import { montserrat } from "@/components/landing/fonts";
import { str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";
import { submitLeadAction } from "@/features/leads/actions/submit-lead";

export function ContactHero({ content }: { content?: Content }) {
  const c = landingContent("CONTACT_HERO", content);
  const [isPending, startTransition] = useTransition();

  function submit(formData: FormData, form: HTMLFormElement) {
    startTransition(async () => {
      const result = await submitLeadAction({
        fullName: formData.get("fullName"),
        companyName: "Website inquiry",
        email: formData.get("email"),
        message: formData.get("message"),
        consent: true,
      });
      if (result.ok) form.reset();
    });
  }

  return (
    <section className={cn("flex flex-col items-center bg-white pt-[120px] pb-[60px] lg:pt-[160px]", montserrat.variable)}>
      <div className="flex w-full flex-col items-center gap-[48px] px-6 lg:px-[60px]">
        <div className="mx-auto flex w-full max-w-[1180px] flex-col items-center gap-6 pb-[10px]">
          <span className="inline-flex items-center justify-center rounded-[16px] bg-[#e2e8f0] px-[14px] py-[8px] font-[family-name:var(--font-midvoy-nav)] text-[12px] leading-[13.2px] font-bold tracking-[0.24px] text-[#2563eb]">
            {str(c, "eyebrow")}
          </span>
          <h1 className="text-center font-[family-name:var(--font-midvoy-nav)] text-[40px] leading-[1.05] font-semibold tracking-[-1.6px] text-[#0a1b33] sm:text-[56px] sm:tracking-[-2.6px] lg:text-[72px] lg:leading-[75.6px] lg:tracking-[-3.6px]">
            {str(c, "title")}
          </h1>
          <p className="max-w-[708px] text-center font-[family-name:var(--font-midvoy-nav)] text-[18px] leading-[25px] font-medium tracking-[-0.5px] text-[#64748b] lg:text-[20px] lg:leading-[27px]">
            {str(c, "description")}
          </p>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            submit(new FormData(event.currentTarget), event.currentTarget);
          }}
          className="flex w-full max-w-[600px] flex-col items-start gap-[16px]"
        >
          <div className="flex w-full flex-col gap-[16px] sm:flex-row">
            <input
              type="text"
              name="fullName"
              required
              placeholder={str(c, "namePlaceholder")}
              aria-label={str(c, "namePlaceholder")}
              className="w-full flex-1 rounded-[8px] bg-[#ecf1f7] px-[16px] py-[17px] font-[family-name:var(--font-midvoy-nav)] text-[16px] text-[#0a1b33] placeholder:text-[#68708c] focus:outline-none"
            />
            <input
              type="email"
              name="email"
              required
              placeholder={str(c, "emailPlaceholder")}
              aria-label={str(c, "emailPlaceholder")}
              className="w-full flex-1 rounded-[8px] bg-[#ecf1f7] px-[16px] py-[17px] font-[family-name:var(--font-midvoy-nav)] text-[16px] text-[#0a1b33] placeholder:text-[#68708c] focus:outline-none"
            />
          </div>
          <textarea
            required
            name="message"
            placeholder={str(c, "messagePlaceholder")}
            aria-label={str(c, "messagePlaceholder")}
            rows={5}
            className="w-full resize-none rounded-[8px] bg-[#ecf1f7] p-[16px] font-[family-name:var(--font-midvoy-nav)] text-[16px] leading-[22.4px] text-[#0a1b33] placeholder:text-[#68708c] focus:outline-none"
          />
          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-[8px] py-[15.5px] font-[family-name:var(--font-midvoy-nav)] text-[16px] leading-[22.4px] font-semibold text-white"
            style={{ backgroundImage: "linear-gradient(174deg, #2563eb 0%, #06b6d4 100%)" }}
          >
            {str(c, "submitLabel")}
          </button>
        </form>
      </div>
    </section>
  );
}
