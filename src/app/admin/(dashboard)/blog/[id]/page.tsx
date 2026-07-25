import type { Metadata } from "next";
import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS, hasPermission } from "@/lib/permissions";
import { postService } from "@/features/blog/services/post-service";
import { authorService } from "@/features/blog/services/author-service";
import { categoryService } from "@/features/blog/services/category-service";
import { tagService } from "@/features/blog/services/tag-service";
import { PostEditor } from "@/features/blog/components/post-editor";

export const metadata: Metadata = {
  title: "Edit Article",
  robots: { index: false, follow: false },
};

export default async function EditBlogPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { user, authorized } = await checkPermission(PERMISSIONS.MANAGE_BLOG);
  if (!authorized || !user) redirect("/admin");

  const { id } = await params;
  const [post, authors, categories, tags] = await Promise.all([
    postService.getPost(id),
    authorService.list(),
    categoryService.list(),
    tagService.list(),
  ]);
  if (!post) notFound();

  const canPublish = hasPermission(user.role, PERMISSIONS.PUBLISH_BLOG);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <Link href="/admin/blog" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-3.5" />Back to articles
        </Link>
        <h1 className="mt-4 font-heading text-admin-title font-semibold tracking-tight text-foreground">{post.title}</h1>
      </div>
      <PostEditor post={post} authors={authors} categories={categories} tags={tags} canPublish={canPublish} />
    </div>
  );
}
