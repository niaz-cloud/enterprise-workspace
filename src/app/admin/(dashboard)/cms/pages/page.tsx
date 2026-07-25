import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { DataPagination } from "@/components/admin/data-pagination";
import { pageService } from "@/features/cms/services/page-service";
import { pageFilterSchema } from "@/features/cms/validation/schemas";
import { PagesTable } from "@/features/cms/components/pages-table";
import { CreatePageButton } from "@/features/cms/components/create-page-button";

export const metadata: Metadata = {
  title: "Pages",
  robots: { index: false, follow: false },
};

function firstValue(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function AdminCmsPagesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { authorized } = await checkPermission(PERMISSIONS.MANAGE_PAGES);
  if (!authorized) redirect("/admin");

  const sp = await searchParams;
  const flat = Object.fromEntries(Object.entries(sp).map(([k, v]) => [k, firstValue(v)]));
  const parsed = pageFilterSchema.safeParse(flat);
  const filter = parsed.success ? parsed.data : {};

  const { items, meta } = await pageService.listPages(filter);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-admin-title font-semibold tracking-tight text-foreground">
            Pages
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Build pages from reusable content sections. Publish when ready.
          </p>
        </div>
        <CreatePageButton />
      </div>

      <PagesTable items={items} />
      <DataPagination meta={meta} noun="page" />
    </div>
  );
}
