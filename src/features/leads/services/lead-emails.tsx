import { sendEmail } from "@/lib/email/client";
import { LeadConfirmationEmail } from "@/lib/email/templates/lead-confirmation";
import { LeadNotificationEmail } from "@/lib/email/templates/lead-notification";
import { siteConfig } from "@/lib/site-config";
import { logger } from "@/lib/logger";
import type { Lead } from "@/generated/prisma/client";

function adminBaseUrl(): string {
  return process.env.NEXTAUTH_URL || siteConfig.url;
}

function notifyAddress(): string {
  return process.env.LEADS_NOTIFY_EMAIL || siteConfig.email;
}

/**
 * Sends the visitor confirmation and the admin notification. Failures are
 * logged but never thrown — a lead is already saved before this runs, so an
 * email problem must not fail the submission.
 */
export async function sendLeadEmails(lead: Lead): Promise<void> {
  const adminEmail = notifyAddress();
  const adminUrl = `${adminBaseUrl()}/admin/leads/${lead.id}`;
  const companyName = lead.companyName || "Not provided";

  const [confirmation, notification] = await Promise.allSettled([
    sendEmail({
      to: lead.email,
      subject: "We've received your inquiry — Midvoy",
      replyTo: adminEmail,
      react: (
        <LeadConfirmationEmail
          fullName={lead.fullName}
          companyName={companyName}
          serviceInterested={lead.serviceInterested}
          message={lead.message}
        />
      ),
    }),
    sendEmail({
      to: adminEmail,
      subject: `New lead: ${companyName} — ${lead.fullName}`,
      replyTo: lead.email,
      react: (
        <LeadNotificationEmail
          fullName={lead.fullName}
          companyName={companyName}
          email={lead.email}
          phone={lead.phone}
          country={lead.country}
          industry={lead.industry}
          serviceInterested={lead.serviceInterested}
          estimatedBudget={lead.estimatedBudget}
          projectTimeline={lead.projectTimeline}
          message={lead.message}
          adminUrl={adminUrl}
        />
      ),
    }),
  ]);

  if (confirmation.status === "rejected") {
    logger.error("Lead confirmation email failed", { leadId: lead.id });
  }
  if (notification.status === "rejected") {
    logger.error("Lead notification email failed", { leadId: lead.id });
  }
}
