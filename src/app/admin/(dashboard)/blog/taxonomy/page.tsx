import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { categoryService } from "@/features/blog/services/category-service";
import { tagService } from "@/features/blog/services/tag-service";
import { TaxonomyManager } from "@/features/blog/components/taxonomy-manager";

export const metadata: Metadata = {
  title: "Categories & Tags",
  robots: { index: false, follow: false },
};

export default async function BlogTaxonomyPage() {
  const { authorized } = await checkPermission(PERMISSIONS.MANAGE_BLOG);
  if (!authorized) redirect("/admin");

  const [categories, tags] = await Promise.all([categoryService.list(), tagService.list()]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <Link href="/admin/blog" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-3.5" />Back to articles
        </Link>
        <h1 className="mt-4 font-heading text-admin-title font-semibold tracking-tight text-foreground">Categories &amp; Tags</h1>
        <p className="mt-1 text-sm text-muted-foreground">Organize articles into categories and tags.</p>
      </div>
      <TaxonomyManager categories={categories} tags={tags} />
    </div>
  );
}
