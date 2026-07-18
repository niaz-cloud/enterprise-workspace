"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { NotificationItem } from "@/features/notifications/components/notification-item";
import { markAllReadAction, markReadAction } from "@/features/notifications/actions/notification-actions";
import type { NotificationListItem } from "@/features/notifications/types";

const POLL_MS = 30_000;

export function NotificationBell() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationListItem[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const ref = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      const body = await res.json();
      if (body?.success) {
        setItems(body.data.items);
        setUnread(body.data.unreadCount);
      }
    } catch {
      // Bell is best-effort; ignore transient failures.
    } finally {
      setLoading(false);
    }
  }, []);

  // Poll for new notifications (legitimate external-sync effect; load() owns
  // its own async state updates).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    const timer = setInterval(load, POLL_MS);
    return () => clearInterval(timer);
  }, [load]);

  // Close on outside click / Escape.
  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function toggle() {
    const next = !open;
    setOpen(next);
    if (next) void load();
  }

  function onItemClick(item: NotificationListItem) {
    setOpen(false);
    if (!item.isRead) {
      setUnread((u) => Math.max(0, u - 1));
      void markReadAction({ id: item.id });
    }
    if (item.url) router.push(item.url);
  }

  async function onMarkAll() {
    setUnread(0);
    setItems((prev) => prev.map((i) => ({ ...i, isRead: true })));
    await markAllReadAction();
    void load();
  }

  return (
    <div ref={ref} className="relative">
      <Button variant="ghost" size="icon" aria-label="Notifications" className="relative" onClick={toggle}>
        <Bell className="size-4.5" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground ring-2 ring-background">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </Button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 origin-top-right overflow-hidden rounded-xl border border-border bg-card shadow-lg animate-in fade-in zoom-in-95 sm:w-96">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <p className="text-sm font-semibold text-foreground">Notifications</p>
            {unread > 0 && (
              <button
                onClick={onMarkAll}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                <CheckCheck className="size-3.5" /> Mark all read
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-10 text-muted-foreground">
                <LoaderCircle className="size-5 animate-spin" />
              </div>
            ) : items.length === 0 ? (
              <div className="px-4 py-10 text-center text-sm text-muted-foreground">You’re all caught up.</div>
            ) : (
              items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onItemClick(item)}
                  className={cn(
                    "block w-full border-b border-border px-4 py-3 text-left transition-colors last:border-0 hover:bg-muted/60",
                    !item.isRead && "bg-primary/[0.03]"
                  )}
                >
                  <NotificationItem item={item} />
                </button>
              ))
            )}
          </div>

          <Link
            href="/admin/notifications"
            onClick={() => setOpen(false)}
            className="block border-t border-border px-4 py-2.5 text-center text-xs font-medium text-primary hover:bg-muted"
          >
            View all notifications
          </Link>
        </div>
      )}
    </div>
  );
}
