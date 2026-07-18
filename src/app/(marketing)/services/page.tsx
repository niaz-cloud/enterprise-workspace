import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { ServicesList } from "@/components/sections/services-list";
import { DeliveryProcess } from "@/components/sections/delivery-process";
import { CtaBand } from "@/components/sections/cta-band";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Dedicated development teams, custom software, cloud, DevOps, QA, AI/ML, data engineering, and more — delivered by senior engineers under one consistent process.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Services"
        title="Engineering services built around your roadmap"
        description="From a single embedded engineer to a full delivery team — thirteen service lines, one consistent process, no vendor hand-offs."
      />
      <ServicesList />
      <DeliveryProcess />
      <CtaBand />
    </>
  );
}
