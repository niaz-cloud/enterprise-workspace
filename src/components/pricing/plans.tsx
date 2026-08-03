import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";
import { montserrat } from "@/components/landing/fonts";
import { PricingPill } from "./pill";
import { rows, str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";

type Plan = {
  badge: string;
  price: string;
  features: string[];
  variant: "light" | "dark";
};

/** Features are authored one per line so a plan stays a single repeater row. */
function toPlan(row: Content): Plan {
  return {
    badge: str(row, "badge"),
    price: str(row, "price"),
    variant: str(row, "variant") === "dark" ? "dark" : "light",
    features: str(row, "features")
      .split(/\r?\n/)
      .map((f) => f.trim())
      .filter(Boolean),
  };
}

function PlanCard({
  plan,
  includedLabel,
  ctaLabel,
  ctaHref,
  priceSuffix,
}: {
  plan: Plan;
  includedLabel: string;
  ctaLabel: string;
  ctaHref: string;
  priceSuffix: string;
}) {
  const isDark = plan.variant === "dark";

  return (
    <div
      className={cn(
        "flex w-full flex-col items-start gap-[24px] rounded-[16px] p-[40px] lg:w-[372px] lg:shrink-0",
        isDark ? "bg-[#2563eb]" : "bg-white"
      )}
    >
      <PricingPill
        label={plan.badge}
        className={isDark ? "bg-white text-[#2563eb]" : "bg-[#2563eb] text-white"}
      />

      <div className="flex w-full flex-col items-start gap-[32px]">
        <div className="flex w-full flex-col items-start gap-[15px]">
          <div className="flex items-end">
            <span
              className={cn(
                "font-[family-name:var(--font-midvoy-nav)] text-[55px] leading-[55px] font-medium tracking-[-3px]",
                isDark ? "text-white" : "text-[#0a1b33]"
              )}
            >
              {plan.price}
            </span>
            <span
              className={cn(
                "font-[family-name:var(--font-midvoy-nav)] text-[38px] leading-[38px] font-medium tracking-[-1.5px]",
                isDark ? "text-white" : "text-[#0a1b33]"
              )}
            >
              {priceSuffix}
            </span>
          </div>

          <p
            className={cn(
              "font-[family-name:var(--font-midvoy-nav)] text-[16px] leading-[21.6px] font-medium tracking-[-0.32px]",
              isDark ? "text-white/50" : "text-[#64748b]"
            )}
          >
            {includedLabel}
          </p>

          <ul className="flex w-full flex-col items-start gap-[8px]">
            {plan.features.map((feature) => (
              <li key={feature} className="flex w-full items-center gap-[8px]">
                <span className="flex size-[32px] shrink-0 items-center justify-center">
                  <Image
                    src={isDark ? "/brand/pricing/check-white.svg" : "/brand/pricing/check-dark.svg"}
                    alt=""
                    width={26}
                    height={26}
                  />
                </span>
                <span
                  className={cn(
                    "font-[family-name:var(--font-midvoy-nav)] text-[18px] leading-[24.3px] font-medium tracking-[-0.36px]",
                    isDark ? "text-white" : "text-[#0a1b33]"
                  )}
                >
                  {feature}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <Link
          href={ctaHref}
          className={cn(
            "inline-flex w-full items-center justify-center gap-[6px] rounded-[8px] py-[11px] pr-[12px] pl-[24px]",
            isDark ? "bg-white" : "border border-[#2563eb]"
          )}
        >
          <span className="font-[family-name:var(--font-midvoy-nav)] text-[16px] leading-[21.6px] font-medium tracking-[-0.48px] text-[#2563eb]">
            {ctaLabel}
          </span>
          <span className="flex h-[27px] w-[34px] items-center justify-center overflow-hidden">
            <Image
              src="/brand/external-link-arrow.svg"
              alt=""
              width={15}
              height={15}
              className="h-[15.19px] w-[15.19px]"
            />
          </span>
        </Link>
      </div>
    </div>
  );
}

export function PricingPlans({ content }: { content?: Content }) {
  const c = landingContent("PRICING_PLANS", content);
  const plans = rows(c, "plans").map(toPlan);
  const includedLabel = str(c, "includedLabel");
  const ctaLabel = str(c, "ctaLabel");
  const ctaHref = str(c, "ctaHref", "#");
  const priceSuffix = str(c, "priceSuffix");

  return (
    <section className={cn("flex flex-col items-center bg-[#ecf1f7] px-6 pt-[60px] pb-[40px] lg:px-[60px]", montserrat.variable)}>
      <div className="flex w-full max-w-[1180px] flex-col items-stretch gap-8 lg:flex-row lg:gap-[32px]">
        {plans.map((plan, i) => (
          <PlanCard
            key={i}
            plan={plan}
            includedLabel={includedLabel}
            ctaLabel={ctaLabel}
            ctaHref={ctaHref}
            priceSuffix={priceSuffix}
          />
        ))}
      </div>
    </section>
  );
}
