import Image from "next/image";

import { num, rows, str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";

/** Every logo is rendered at a fixed 48px height; only the width varies. */
const LOGO_HEIGHT = 48;

export function LandingLogoStrip({ content }: { content?: Content }) {
  const c = landingContent("LANDING_LOGO_STRIP", content);
  /** Figma lays these out as six equal 215.11px columns, each logo centred in its cell. */
  const logos = rows(c, "logos");

  return (
    <section className="bg-[#2563eb] pt-[75px] pb-[78px]">
      <div className="mx-auto grid max-w-[1338px] grid-cols-2 gap-y-10 px-6 sm:grid-cols-3 lg:grid-cols-6 lg:gap-y-0">
        {logos.map((logo, i) => (
          <div key={i} className="flex items-center justify-center">
            <Image
              src={str(logo, "image")}
              alt={str(logo, "alt")}
              width={num(str(logo, "width", "160")) || 160}
              height={LOGO_HEIGHT}
              className="h-[48px] w-auto"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
