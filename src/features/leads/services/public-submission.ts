import { logger } from "@/lib/logger";
import { publicLeadSchema } from "@/features/leads/validation/lead-schemas";
import { leadService } from "@/features/leads/services/lead-service";
import { rateLimit } from "@/features/leads/lib/rate-limit";

export type PublicSubmitResult =
  | { ok: true; deduped: boolean }
  | {
      ok: false;
      status: number;
      error: string;
      fieldErrors?: Record<string, string[] | undefined>;
    };

/**
 * Shared public lead-submission pipeline used by both the Server Action and the
 * POST /api/leads route: validate → honeypot → rate-limit → persist + email.
 */
export async function processPublicLead(
  rawInput: unknown,
  ip: string
): Promise<PublicSubmitResult> {
  const parsed = publicLeadSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      status: 422,
      error: "Please correct the highlighted fields and try again.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }
  const data = parsed.data;

  // Honeypot: a filled hidden field means a bot — pretend success, save nothing.
  if (data.website) {
    logger.warn("Lead honeypot triggered — submission ignored");
    return { ok: true, deduped: false };
  }

  const rl = rateLimit(`lead:${ip}`);
  if (!rl.allowed) {
    return {
      ok: false,
      status: 429,
      error: "You've sent several messages recently. Please try again in a few minutes.",
    };
  }

  try {
    const result = await leadService.submitPublicLead(data, {
      ipAddress: ip === "unknown" ? null : ip,
    });
    return { ok: true, deduped: result.deduped };
  } catch (error) {
    logger.error("Lead submission failed", { error: String(error) });
    return {
      ok: false,
      status: 500,
      error: "Something went wrong sending your message. Please try again.",
    };
  }
}

/** Extracts the best-effort client IP from request headers. */
export function clientIpFromHeaders(headers: Headers): string {
  return (
    headers.get("x-forwarded-for")?.split(",")[0] ??
    headers.get("x-real-ip") ??
    "unknown"
  ).trim();
}
