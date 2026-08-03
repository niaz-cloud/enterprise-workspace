import Image from "next/image";

import { str, type Content } from "@/features/cms/lib/content";
import { landingContent } from "@/features/cms/lib/landing-content";

export function ProductFeaturesBanner({ content }: { content?: Content }) {
  const c = landingContent("PF_BANNER", content);

  return (
    <div className="relative aspect-[1920/289] w-full overflow-hidden">
      <Image
        src={str(c, "image")}
        alt={str(c, "alt")}
        fill
        sizes="100vw"
        className="object-cover"
      />
    </div>
  );
}
