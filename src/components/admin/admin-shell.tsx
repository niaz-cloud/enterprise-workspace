"use client";

import { useState } from "react";
import Link from "next/link";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Logo } from "@/components/layout/logo";
import { ToastProvider } from "@/components/ui/toast";
import { AdminNavList } from "@/components/admin/admin-nav-list";
import { AdminTopbar } from "@/components/admin/admin-topbar";

export function AdminShell({
  user,
  children,
}: {
  user: { name?: string | null; email?: string | null; role: string };
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <ToastProvider>
    <div className="flex min-h-screen bg-section">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border bg-background lg:flex">
        <div className="flex h-16 items-center border-b border-border px-6">
          <Link href="/admin" aria-label="Admin home">
            <Logo />
          </Link>
        </div>
        <div className="flex flex-1 flex-col overflow-y-auto py-4">
          <AdminNavList role={user.role} />
        </div>
        <div className="border-t border-border px-4 py-3 text-xs text-muted-foreground">
          Midvoy Admin
        </div>
      </aside>

      {/* Mobile drawer */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 p-0 sm:max-w-72">
          <SheetHeader className="h-16 justify-center border-b border-border">
            <SheetTitle>
              <Logo />
            </SheetTitle>
          </SheetHeader>
          <div className="py-4">
            <AdminNavList role={user.role} onNavigate={() => setMobileOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopbar user={user} onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
    </ToastProvider>
  );
}
