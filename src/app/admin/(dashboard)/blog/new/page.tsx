import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { CreatePostForm } from "@/features/blog/components/create-post-form";

export const metadata: Metadata = {
  title: "New Article",
  robots: { index: false, follow: false },
};

export default async function NewBlogPostPage() {
  const { authorized } = await checkPermission(PERMISSIONS.MANAGE_BLOG);
  if (!authorized) redirect("/admin");

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href="/admin/blog" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-3.5" />Back to articles
        </Link>
        <h1 className="mt-4 font-heading text-admin-title font-semibold tracking-tight text-foreground">New article</h1>
        <p className="mt-1 text-sm text-muted-foreground">Give it a title to start writing. Everything else is set in the editor.</p>
      </div>
      <CreatePostForm />
    </div>
  );
}
