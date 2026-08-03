import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { checkPermission } from "@/lib/auth-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { DataPagination } from "@/components/admin/data-pagination";
import { SubscriberTable } from "@/features/newsletter/components/subscriber-table";
import { newsletterService } from "@/features/newsletter/services/newsletter-service";
import { newsletterFilterSchema } from "@/features/newsletter/validation/schemas";

export const metadata: Metadata = { title: "Newsletter", robots: { index: false, follow: false } };

export default async function NewsletterPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { authorized } = await checkPermission(PERMISSIONS.MANAGE_NEWSLETTER);
  if (!authorized) redirect("/admin");
  const raw = await searchParams;
  const flat = Object.fromEntries(Object.entries(raw).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]));
  const parsed = newsletterFilterSchema.safeParse(flat);
  const result = await newsletterService.list(parsed.success ? parsed.data : {});
  return <div className="mx-auto max-w-6xl space-y-6"><div><h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">Newsletter</h1><p className="mt-1 text-sm text-muted-foreground">Manage subscriptions collected by the website newsletter form.</p></div><SubscriberTable items={result.items} /><DataPagination meta={result.meta} noun="subscriber" /></div>;
}
