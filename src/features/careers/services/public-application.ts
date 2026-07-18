import { ApiError } from "@/lib/api-error";
import { logger } from "@/lib/logger";
import { publicApplicationSchema } from "@/features/careers/validation/application-schemas";
import {
  applicationService,
  type ResumeUpload,
} from "@/features/careers/services/application-service";
import { rateLimit } from "@/features/careers/lib/rate-limit";

export type ApplicationSubmitResult =
  | { ok: true; deduped: boolean }
  | {
      ok: false;
      status: number;
      error: string;
      fieldErrors?: Record<string, string[] | undefined>;
    };

export async function processPublicApplication(
  rawInput: unknown,
  resume: ResumeUpload | null,
  ip: string
): Promise<ApplicationSubmitResult> {
  const parsed = publicApplicationSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      status: 422,
      error: "Please correct the highlighted fields and try again.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }
  const data = parsed.data;

  if (data.website) {
    logger.warn("Application honeypot triggered — submission ignored");
    return { ok: true, deduped: false };
  }

  const rl = rateLimit(`apply:${ip}`);
  if (!rl.allowed) {
    return {
      ok: false,
      status: 429,
      error: "You've submitted several applications recently. Please try again later.",
    };
  }

  try {
    const result = await applicationService.submitApplication(data, resume, {
      ipAddress: ip === "unknown" ? null : ip,
    });
    return { ok: true, deduped: result.deduped };
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false, status: error.statusCode, error: error.message };
    }
    logger.error("Application submission failed", { error: String(error) });
    return { ok: false, status: 500, error: "Something went wrong submitting your application." };
  }
}

export function clientIpFromHeaders(headers: Headers): string {
  return (
    headers.get("x-forwarded-for")?.split(",")[0] ??
    headers.get("x-real-ip") ??
    "unknown"
  ).trim();
}
