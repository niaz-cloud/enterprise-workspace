import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { getCurrentUser } from "@/lib/auth-guard";
import { preferenceService } from "@/features/notifications/services/preference-service";
import { PreferencesForm } from "@/features/notifications/components/preferences-form";

export const metadata: Metadata = {
  title: "Notification preferences",
  robots: { index: false, follow: false },
};

export default async function NotificationPreferencesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");

  const preferences = await preferenceService.get(user.id);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          href="/admin/notifications"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Back to notifications
        </Link>
        <h1 className="mt-3 font-heading text-admin-title font-semibold tracking-tight text-foreground">
          Notification preferences
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Control which modules can notify you and how you’re reached.
        </p>
      </div>

      <PreferencesForm initial={preferences} />
    </div>
  );
}
