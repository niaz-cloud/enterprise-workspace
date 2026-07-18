"use client";

import { CoreValues } from "@/components/sections/core-values";
import { cultureValues } from "@/lib/careers-data";

export function OurCulture() {
  return (
    <CoreValues
      eyebrow="Our Culture"
      title="The values behind how we work"
      description="Not a poster on the wall — what we actually hold each other to, day to day."
      items={cultureValues}
    />
  );
}
