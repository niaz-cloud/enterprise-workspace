import Link from "next/link";
import { FileText, CheckCircle2, PenLine, CalendarClock, Eye, Users, FolderTree, TrendingUp } from "lucide-react";

import { StatCard } from "@/components/admin/stat-card";
import { cn } from "@/lib/utils";
import type { postService } from "@/features/blog/services/post-service";

type DashboardData = Awaited<ReturnType<typeof postService.dashboard>>;

const STATUS_STYLES: Record<string, string> = {
  PUBLISHED: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  DRAFT: "bg-muted text-muted-foreground",
  SCHEDULED: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  ARCHIVED: "bg-muted text-muted-foreground",
};

function Panel({ title, icon: Icon, children }: { title: string; icon: typeof Eye; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <Icon className="size-4 text-primary" strokeWidth={1.75} />
        {title}
      </h3>
      <div className="mt-4">{children}</div>
    </div>
  );
}

export function BlogDashboard({ data }: { data: DashboardData }) {
  const maxMonth = Math.max(...data.postsPerMonth.map((m) => m.count), 1);
  const maxCategory = Math.max(...data.categoryDistribution.map((c) => c.count), 1);

  return (
    <section className="space-y-6">
      {/* Totals */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={FileText} label="Total posts" value={String(data.total)} hint={`${data.featured} featured`} />
        <StatCard icon={CheckCircle2} label="Published" value={String(data.published)} />
        <StatCard icon={PenLine} label="Drafts" value={String(data.drafts)} />
        <StatCard icon={CalendarClock} label="Scheduled" value={String(data.scheduled)} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Posts per month */}
        <Panel title="Posts per month" icon={TrendingUp}>
          {data.postsPerMonth.every((m) => m.count === 0) ? (
            <p className="text-sm text-muted-foreground">No published posts in the last 12 months.</p>
          ) : (
            <div className="flex h-32 items-end gap-1.5">
              {data.postsPerMonth.map((m, i) => (
                <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                  <div className="flex w-full flex-1 items-end" title={`${m.count} post${m.count === 1 ? "" : "s"}`}>
                    <div
                      className="w-full rounded-t bg-primary/70 transition-all"
                      style={{ height: `${Math.max((m.count / maxMonth) * 100, m.count > 0 ? 6 : 0)}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-muted-foreground">{m.label}</span>
                </div>
              ))}
            </div>
          )}
        </Panel>

        {/* Category distribution */}
        <Panel title="Category distribution" icon={FolderTree}>
          {data.categoryDistribution.length === 0 ? (
            <p className="text-sm text-muted-foreground">No categories yet.</p>
          ) : (
            <ul className="space-y-2.5">
              {data.categoryDistribution.slice(0, 6).map((c) => (
                <li key={c.slug} className="flex items-center gap-3 text-sm">
                  <span className="w-28 shrink-0 truncate text-foreground">{c.name}</span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                    <span className="block h-full rounded-full bg-primary/70" style={{ width: `${(c.count / maxCategory) * 100}%` }} />
                  </span>
                  <span className="w-6 shrink-0 text-right text-xs text-muted-foreground">{c.count}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        {/* Top authors */}
        <Panel title="Top authors" icon={Users}>
          {data.topAuthors.length === 0 ? (
            <p className="text-sm text-muted-foreground">No authors yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {data.topAuthors.map((a) => (
                <li key={a.slug} className="flex items-center justify-between py-2 text-sm">
                  <span className="text-foreground">{a.name}</span>
                  <span className="text-xs text-muted-foreground">{a.count} {a.count === 1 ? "post" : "posts"}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        {/* Most viewed */}
        <Panel title="Most viewed" icon={Eye}>
          {data.mostViewed.length === 0 || data.mostViewed.every((p) => p.views === 0) ? (
            <p className="text-sm text-muted-foreground">No view data yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {data.mostViewed.map((p) => (
                <li key={p.slug} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <Link href={`/blog/${p.slug}`} className="truncate text-foreground hover:text-primary">{p.title}</Link>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                    <Eye className="size-3" />{p.views}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      {/* Recent posts */}
      <Panel title="Recent posts" icon={FileText}>
        {data.recentPosts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No posts yet.</p>
        ) : (
          <ul className="divide-y divide-border">
            {data.recentPosts.map((p) => (
              <li key={p.slug} className="flex items-center justify-between gap-3 py-2 text-sm">
                <span className="truncate text-foreground">{p.title}</span>
                <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium", STATUS_STYLES[p.status] ?? "bg-muted text-muted-foreground")}>
                  {p.status.toLowerCase()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </section>
  );
}
