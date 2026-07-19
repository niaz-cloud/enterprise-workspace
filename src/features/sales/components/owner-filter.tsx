"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";

export function OwnerFilter({ owners }: { owners: { id: string; name: string }[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const current = params.get("ownerId") ?? "";

  function change(value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set("ownerId", value);
    else next.delete("ownerId");
    next.delete("page");
    router.push(`${pathname}?${next.toString()}`);
  }

  return (
    <select
      value={current}
      onChange={(e) => change(e.target.value)}
      className="h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
    >
      <option value="">All owners</option>
      {owners.map((o) => (
        <option key={o.id} value={o.id}>{o.name}</option>
      ))}
    </select>
  );
}
