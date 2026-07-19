import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { getCurrentUser } from "@/lib/auth-guard";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { proposalService } from "@/features/sales/services/proposal-service";
import { formatMoney } from "@/features/sales/lib/format";
import { ProposalStatusBadge } from "@/features/sales/components/badges";
import { ProposalToolbar } from "@/features/sales/components/proposal-toolbar";

export const metadata: Metadata = { title: "Proposal", robots: { index: false, follow: false } };

export default async function ProposalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || !hasPermission(user.role, PERMISSIONS.VIEW_SALES)) redirect("/admin");
  const canManage = hasPermission(user.role, PERMISSIONS.MANAGE_PROPOSALS);

  const { id } = await params;
  const p = await proposalService.getDetail(id);
  if (!p) notFound();

  const discountAmt = p.subtotal - (p.subtotal - Math.round((p.subtotal * p.discountPct) / 100));
  const afterDiscount = p.subtotal - discountAmt;
  const taxAmt = Math.round((afterDiscount * p.taxPct) / 100);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Print styling: hide the app chrome, show only the document. */}
      <style>{`@media print { body * { visibility: hidden !important; } #proposal-doc, #proposal-doc * { visibility: visible !important; } #proposal-doc { position: absolute; left: 0; top: 0; width: 100%; padding: 0 !important; border: none !important; } .no-print { display: none !important; } }`}</style>

      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/sales/proposals" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" />
          Proposals
        </Link>
        <ProposalToolbar id={p.id} status={p.status} canManage={canManage} />
      </div>

      <div id="proposal-doc" className="space-y-8 rounded-xl border border-border bg-card p-8">
        {/* Header */}
        <div className="flex items-start justify-between gap-6 border-b border-border pb-6">
          <div>
            {p.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.logoUrl} alt="Logo" className="mb-3 h-12 w-auto object-contain" />
            ) : null}
            <h1 className="font-heading text-2xl font-semibold text-foreground">{p.title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{p.number} · Version {p.version}</p>
          </div>
          <div className="text-right text-sm">
            <ProposalStatusBadge status={p.status} />
            <p className="mt-2 text-muted-foreground">Prepared for</p>
            <p className="font-medium text-foreground">{p.clientName}</p>
            {p.contactPerson && <p className="text-muted-foreground">{p.contactPerson}</p>}
            {p.clientEmail && <p className="text-muted-foreground">{p.clientEmail}</p>}
          </div>
        </div>

        {p.executiveSummary && <Section title="Executive summary"><p className="whitespace-pre-wrap">{p.executiveSummary}</p></Section>}
        {p.scopeOfWork && <Section title="Scope of work"><p className="whitespace-pre-wrap">{p.scopeOfWork}</p></Section>}

        {p.deliverables.length > 0 && (
          <Section title="Deliverables">
            <ul className="list-disc space-y-1 pl-5">
              {p.deliverables.map((d, i) => <li key={i}>{d}</li>)}
            </ul>
          </Section>
        )}

        {p.timelineText && <Section title="Timeline"><p className="whitespace-pre-wrap">{p.timelineText}</p></Section>}

        {p.techStack.length > 0 && (
          <Section title="Technology stack">
            <div className="flex flex-wrap gap-2">
              {p.techStack.map((t, i) => <span key={i} className="rounded-full bg-muted px-2.5 py-1 text-xs text-foreground">{t}</span>)}
            </div>
          </Section>
        )}

        {/* Pricing */}
        <Section title="Pricing">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="py-2 font-medium">Description</th>
                  <th className="py-2 font-medium">Type</th>
                  <th className="py-2 text-right font-medium">Qty</th>
                  <th className="py-2 text-right font-medium">Unit</th>
                  <th className="py-2 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {p.lineItems.map((li) => (
                  <tr key={li.id}>
                    <td className="py-2 text-foreground">{li.description}</td>
                    <td className="py-2 text-muted-foreground">{li.type === "HOURLY" ? "Hourly" : "Fixed"}</td>
                    <td className="py-2 text-right text-muted-foreground">{li.quantity}</td>
                    <td className="py-2 text-right text-muted-foreground">{formatMoney(li.unitPrice, p.currency)}</td>
                    <td className="py-2 text-right font-medium text-foreground">{formatMoney(Math.round(li.quantity * li.unitPrice), p.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-col items-end gap-1 text-sm">
            <Row label="Subtotal" value={formatMoney(p.subtotal, p.currency)} />
            {p.discountPct > 0 && <Row label={`Discount (${p.discountPct}%)`} value={`−${formatMoney(discountAmt, p.currency)}`} />}
            {p.taxPct > 0 && <Row label={`Tax (${p.taxPct}%)`} value={formatMoney(taxAmt, p.currency)} />}
            <div className="mt-1 flex w-full max-w-xs items-center justify-between gap-6 border-t border-border pt-2">
              <span className="font-semibold text-foreground">Grand total</span>
              <span className="font-heading text-lg font-semibold text-foreground">{formatMoney(p.total, p.currency)}</span>
            </div>
          </div>
        </Section>

        {p.paymentSchedule && <Section title="Payment schedule"><p className="whitespace-pre-wrap">{p.paymentSchedule}</p></Section>}
        {p.terms && <Section title="Terms & conditions"><p className="whitespace-pre-wrap text-xs">{p.terms}</p></Section>}

        {/* Acceptance */}
        <div className="grid gap-8 border-t border-border pt-8 sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted-foreground">Accepted by (Client)</p>
            <div className="mt-8 border-t border-border pt-1 text-xs text-muted-foreground">Signature & date</div>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Authorized by</p>
            <div className="mt-8 border-t border-border pt-1 text-xs text-muted-foreground">Signature & date</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">{title}</h2>
      <div className="text-sm text-foreground">{children}</div>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex w-full max-w-xs items-center justify-between gap-6">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-foreground">{value}</span>
    </div>
  );
}
