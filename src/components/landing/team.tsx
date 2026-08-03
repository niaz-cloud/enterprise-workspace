import Image from "next/image";
import Link from "next/link";

import { LandingEyebrow } from "./eyebrow";
import { montserrat } from "./fonts";
import { cn } from "@/lib/utils";
import { rows, str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";

export function LandingTeam({ content }: { content?: Content }) {
  const c = landingContent("LANDING_TEAM", content);
  const members = rows(c, "members");

  return (
    <section className={cn("relative overflow-hidden", montserrat.variable)}>
      <Image src="/brand/team/section-bg.png" alt="" fill className="-z-10 object-cover" />

      <div className="relative mx-auto max-w-[1338px] px-6 pt-[150px] pb-[164px]">
        <LandingEyebrow label={str(c, "eyebrow")} variant="light" bgClassName="bg-[#2563eb]" />

        <h2 className="mt-[62px] font-[family-name:var(--font-midvoy-nav)] text-[38px] leading-[1.08] font-semibold text-white sm:text-[50px] lg:text-[61px] lg:leading-[61px]">
          {str(c, "headingLine1")}
          <br />
          <span className="text-[#c8d5e1]">{str(c, "headingMuted")}</span>
        </h2>

        <div className="mt-[62px] grid grid-cols-2 gap-x-[38px] gap-y-[62px] sm:grid-cols-3 lg:grid-cols-5">
          {members.map((member, i) => (
            <div key={i} className="flex flex-col items-center text-center">
              <div className="relative size-[160px] overflow-hidden rounded-full">
                <Image src={str(member, "photo")} alt={str(member, "name")} fill className="object-cover" />
              </div>
              <p className="mt-[22px] font-[family-name:var(--font-midvoy-nav)] text-[21px] leading-[25.2px] font-semibold text-white">
                {str(member, "name")}
              </p>
              <p className="mt-[6px] font-[family-name:var(--font-midvoy-nav)] text-[14px] leading-[16.8px] font-medium text-[#c8d5e1]">
                {str(member, "role")}
              </p>
            </div>
          ))}

          <Link href={str(c, "ctaHref", "#")} className="flex flex-col items-center text-center">
            <span
              className="flex size-[160px] items-center justify-center rounded-full"
              style={{ backgroundImage: "linear-gradient(131deg, #2563eb 0%, #06b6d4 100%)" }}
            >
              <Image
                src="/brand/team/plus-icon.svg"
                alt=""
                width={36}
                height={36}
                className="size-9"
              />
            </span>
            <p className="mt-[22px] font-[family-name:var(--font-midvoy-nav)] text-[21px] leading-[25.2px] font-semibold text-white">
              {str(c, "ctaLabel")}
            </p>
          </Link>
        </div>
      </div>
    </section>
  );
}
