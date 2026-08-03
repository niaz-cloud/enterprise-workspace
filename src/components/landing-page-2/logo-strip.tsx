import Image from "next/image";

import { num, rows, str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";

/**
 * Per-logo sizing treatment, fixed by the design and therefore deliberately NOT
 * editable: the fourth mark is a raster PNG on a dark plate, so Figma screens it
 * back and pins its height instead of letting it fill the 48px cap.
 */
const LOGO_CLASSNAMES = [
  "h-auto w-auto max-h-[48px]",
  "h-auto w-auto max-h-[48px]",
  "h-auto w-auto max-h-[48px]",
  "h-[40px] w-auto mix-blend-screen",
];

/** Logos beyond the design's four reuse the default cap rather than crashing. */
function classNameFor(index: number): string {
  return LOGO_CLASSNAMES[index] ?? LOGO_CLASSNAMES[0];
}

export function LandingPage2LogoStrip({ content }: { content?: Content }) {
  const c = landingContent("LP2_LOGO_STRIP", content);
  const logos = rows(c, "logos");

  return (
    <section className="bg-[#2563eb] pt-[75px] pb-[78px]">
      <div className="mx-auto grid max-w-[1338px] grid-cols-2 items-center gap-y-10 px-6 sm:grid-cols-4">
        {logos.map((logo, i) => (
          <div key={i} className="flex items-center justify-center">
            <Image
              src={str(logo, "image")}
              alt={str(logo, "alt")}
              width={num(str(logo, "width", "180")) || 180}
              height={num(str(logo, "height", "43")) || 43}
              className={classNameFor(i)}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
