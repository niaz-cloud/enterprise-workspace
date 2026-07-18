import type { ReactElement } from "react";
import { Resend } from "resend";

import { logger } from "@/lib/logger";

const apiKey = process.env.RESEND_API_KEY;
const defaultFrom = process.env.EMAIL_FROM || "Nexora Tech <onboarding@resend.dev>";

// Instantiated only when a key is present, so local dev without a key never
// crashes — sends are logged and skipped instead (see graceful degradation).
const resend = apiKey ? new Resend(apiKey) : null;

export function isEmailConfigured(): boolean {
  return resend !== null;
}

export type SendEmailInput = {
  to: string | string[];
  subject: string;
  react: ReactElement;
  replyTo?: string;
};

export type SendEmailResult =
  | { ok: true; skipped: true }
  | { ok: true; skipped: false; id?: string }
  | { ok: false; error: string };

export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  if (!resend) {
    logger.warn("Email skipped — RESEND_API_KEY not configured", {
      to: input.to,
      subject: input.subject,
    });
    return { ok: true, skipped: true };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: defaultFrom,
      to: input.to,
      subject: input.subject,
      react: input.react,
      replyTo: input.replyTo,
    });

    if (error) {
      logger.error("Email send failed", { subject: input.subject, error: String(error) });
      return { ok: false, error: String(error) };
    }

    return { ok: true, skipped: false, id: data?.id };
  } catch (error) {
    logger.error("Email send threw", { subject: input.subject, error: String(error) });
    return { ok: false, error: String(error) };
  }
}
