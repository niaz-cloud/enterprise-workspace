import type { Metadata } from "next";
import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { pageService } from "@/features/cms/services/page-service";
import { PageEditor } from "@/features/cms/components/page-editor";

export const metadata: Metadata = {
  title: "Edit Page",
  robots: { index: false, follow: false },
};

export default async function EditCmsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { authorized } = await checkPermission(PERMISSIONS.MANAGE_PAGES);
  if (!authorized) redirect("/admin");

  const { id } = await params;
  const page = await pageService.getPage(id);
  if (!page) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          href="/admin/cms/pages"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Back to pages
        </Link>
        <h1 className="mt-4 font-heading text-admin-title font-semibold tracking-tight text-foreground">
          {page.title}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Compose this page from content sections, then publish when ready.
        </p>
      </div>

      <PageEditor page={page} />
    </div>
  );
}
