import { sendEmail, isEmailConfigured } from "@/lib/email/client";
import { siteConfig } from "@/lib/site-config";
import { logger } from "@/lib/logger";
import { NotificationEmail } from "@/features/notifications/emails/notification-email";
import { MODULE_LABEL } from "@/features/notifications/lib/constants";
import type { EmitInput } from "@/features/notifications/types";

function baseUrl(): string {
  return process.env.NEXTAUTH_URL || siteConfig.url;
}

/**
 * Sends the email copy of a notification to recipients who have email delivery
 * enabled. Never throws — email failures must not affect in-app delivery.
 */
export async function sendNotificationEmails(
  payload: EmitInput,
  contacts: { email: string; name: string }[]
): Promise<void> {
  if (!isEmailConfigured() || contacts.length === 0) return;

  const actionUrl = `${baseUrl()}${payload.url ?? "/admin/notifications"}`;
  const moduleLabel = MODULE_LABEL[payload.module];

  const results = await Promise.allSettled(
    contacts.map((contact) =>
      sendEmail({
        to: contact.email,
        subject: `[${moduleLabel}] ${payload.title}`,
        react: (
          <NotificationEmail
            recipientName={contact.name}
            title={payload.title}
            body={payload.body}
            moduleLabel={moduleLabel}
            priority={payload.priority ?? "MEDIUM"}
            actionUrl={actionUrl}
          />
        ),
      })
    )
  );

  const failed = results.filter((r) => r.status === "rejected").length;
  if (failed > 0) logger.error("Some notification emails failed", { failed, module: payload.module });
}
