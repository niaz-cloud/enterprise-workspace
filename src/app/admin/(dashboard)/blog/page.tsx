import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus, Users, Tags } from "lucide-react";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS, hasPermission } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import { DataPagination } from "@/components/admin/data-pagination";
import { postService } from "@/features/blog/services/post-service";
import { postFilterSchema } from "@/features/blog/validation/schemas";
import { PostsTable } from "@/features/blog/components/posts-table";
import { BlogToolbar } from "@/features/blog/components/blog-toolbar";
import { BlogDashboard } from "@/features/blog/components/blog-dashboard";

export const metadata: Metadata = {
  title: "Knowledge Center",
  robots: { index: false, follow: false },
};

function firstValue(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function AdminBlogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { user, authorized } = await checkPermission(PERMISSIONS.MANAGE_BLOG);
  if (!authorized || !user) redirect("/admin");

  const sp = await searchParams;
  const flat = Object.fromEntries(Object.entries(sp).map(([k, v]) => [k, firstValue(v)]));
  const parsed = postFilterSchema.safeParse(flat);
  const filter = parsed.success ? parsed.data : {};

  const [{ items, meta }, dashboard] = await Promise.all([
    postService.listPosts(filter),
    postService.dashboard(),
  ]);
  const canPublish = hasPermission(user.role, PERMISSIONS.PUBLISH_BLOG);
  const canDelete = hasPermission(user.role, PERMISSIONS.DELETE_BLOG);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-admin-title font-semibold tracking-tight text-foreground">Knowledge Center</h1>
          <p className="mt-1 text-sm text-muted-foreground">Articles, technical blogs, and company news.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" render={<Link href="/admin/blog/authors" />} nativeButton={false}>
            <Users className="size-4" />Authors
          </Button>
          <Button variant="outline" render={<Link href="/admin/blog/taxonomy" />} nativeButton={false}>
            <Tags className="size-4" />Categories &amp; Tags
          </Button>
          <Button render={<Link href="/admin/blog/new" />} nativeButton={false}>
            <Plus className="size-4" />New article
          </Button>
        </div>
      </div>

      <BlogDashboard data={dashboard} />

      <BlogToolbar current={{ search: filter.search, status: filter.status }} />
      <PostsTable items={items} canPublish={canPublish} canDelete={canDelete} />
      <DataPagination meta={meta} noun="article" />
    </div>
  );
}
