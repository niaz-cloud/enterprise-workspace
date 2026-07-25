import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { authorService } from "@/features/blog/services/author-service";
import { AuthorsManager } from "@/features/blog/components/authors-manager";

export const metadata: Metadata = {
  title: "Authors",
  robots: { index: false, follow: false },
};

export default async function BlogAuthorsPage() {
  const { authorized } = await checkPermission(PERMISSIONS.MANAGE_BLOG);
  if (!authorized) redirect("/admin");

  const authors = await authorService.list();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link href="/admin/blog" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-3.5" />Back to articles
        </Link>
        <h1 className="mt-4 font-heading text-admin-title font-semibold tracking-tight text-foreground">Authors</h1>
        <p className="mt-1 text-sm text-muted-foreground">Bylines shown on articles. Photos come from the Media Library.</p>
      </div>
      <AuthorsManager authors={authors} />
    </div>
  );
}
