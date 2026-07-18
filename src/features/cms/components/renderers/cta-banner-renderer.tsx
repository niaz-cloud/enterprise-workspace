import { CtaBand } from "@/components/sections/cta-band";
import { str, type Content } from "@/features/cms/lib/content";

export function CtaBannerRenderer({ content }: { content: Content }) {
  return (
    <CtaBand
      title={str(content, "title") || undefined}
      description={str(content, "description") || undefined}
      primaryLabel={str(content, "primaryLabel") || undefined}
      primaryHref={str(content, "primaryHref") || undefined}
      secondaryLabel={str(content, "secondaryLabel")}
      secondaryHref={str(content, "secondaryHref") || "/"}
    />
  );
}
