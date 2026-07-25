import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { folderService } from "@/features/media/services/folder-service";
import { mediaService } from "@/features/media/services/media-service";
import { MediaManager } from "@/features/media/components/media-manager";

export const metadata: Metadata = {
  title: "Media Library",
  robots: { index: false, follow: false },
};

export default async function AdminMediaPage() {
  const { authorized } = await checkPermission(PERMISSIONS.MEDIA_VIEW);
  if (!authorized) redirect("/admin");

  const [folders, stats] = await Promise.all([
    folderService.list(),
    mediaService.stats(),
  ]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="font-heading text-admin-title font-semibold tracking-tight text-foreground">
          Media Library
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Central asset manager. Upload once, reference everywhere.
          {stats.total > 0 && ` ${stats.total} file${stats.total === 1 ? "" : "s"}.`}
        </p>
      </div>

      <MediaManager folders={folders} trashedCount={stats.trashed} />
    </div>
  );
}
