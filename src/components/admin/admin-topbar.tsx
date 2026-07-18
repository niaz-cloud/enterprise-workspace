"use client";

import { Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { AdminUserMenu } from "@/components/admin/admin-user-menu";
import { NotificationBell } from "@/features/notifications/components/notification-bell";

export function AdminTopbar({
  user,
  onMenuClick,
}: {
  user: { name?: string | null; email?: string | null; role: string };
  onMenuClick: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-lg supports-backdrop-filter:bg-background/70 lg:px-6">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Open navigation menu"
        onClick={onMenuClick}
        className="lg:hidden"
      >
        <Menu className="size-5" />
      </Button>

      <div className="ml-auto flex items-center gap-1">
        <NotificationBell />
        <ThemeToggle />
        <AdminUserMenu user={user} />
      </div>
    </header>
  );
}
