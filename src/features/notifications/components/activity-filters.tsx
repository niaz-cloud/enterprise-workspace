"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";

import { NOTIFICATION_MODULES, MODULE_LABEL } from "@/features/notifications/lib/constants";

const selectClass = "h-9 rounded-lg border border-border bg-background px-3 text-sm text-foreground";

export function ActivityFilters({ actors }: { actors: { id: string; name: string }[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  function update(next: Record<string, string | undefined>) {
    const params = new URLSearchParams(sp.toString());
    for (const [key, value] of Object.entries(next)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        value={sp.get("module") ?? ""}
        onChange={(e) => update({ module: e.target.value || undefined })}
        className={selectClass}
        aria-label="Filter by module"
      >
        <option value="">All modules</option>
        {NOTIFICATION_MODULES.map((m) => (
          <option key={m} value={m}>
            {MODULE_LABEL[m]}
          </option>
        ))}
      </select>

      <select
        value={sp.get("userId") ?? ""}
        onChange={(e) => update({ userId: e.target.value || undefined })}
        className={selectClass}
        aria-label="Filter by user"
      >
        <option value="">All users</option>
        {actors.map((a) => (
          <option key={a.id} value={a.id}>
            {a.name}
          </option>
        ))}
      </select>

      <input
        type="date"
        value={sp.get("dateFrom") ?? ""}
        onChange={(e) => update({ dateFrom: e.target.value || undefined })}
        className={selectClass}
        aria-label="From date"
      />
      <input
        type="date"
        value={sp.get("dateTo") ?? ""}
        onChange={(e) => update({ dateTo: e.target.value || undefined })}
        className={selectClass}
        aria-label="To date"
      />
    </div>
  );
}
