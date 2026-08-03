import Image from "next/image";

import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center", className)}>
      <Image
        src="/brand/midvoy-logo.svg"
        alt="Midvoy"
        width={140}
        height={20}
        className="h-5 w-auto"
      />
    </span>
  );
}
