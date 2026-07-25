import { z } from "zod";

/**
 * Validated at import time so a missing/invalid required var fails fast with a
 * clear message instead of surfacing later as an obscure Prisma/Auth.js error.
 *
 * Production gets a stricter schema (see `productionSchema` below) that
 * rejects the kind of misconfiguration that would otherwise fail silently:
 * a localhost public URL, a placeholder/weak secret, default database
 * credentials, an untrusted reverse-proxy host, or ephemeral local media
 * storage where durable storage is required.
 */
// `next build` always runs with NODE_ENV=production while collecting page
// data, but at that point real production secrets (Cloudinary, a production
// DATABASE_URL, etc.) legitimately aren't available yet — they're supplied
// at deploy time, and the Docker build stage must never receive them (see
// Dockerfile / safety invariants). NEXT_PHASE distinguishes "building" from
// "actually serving traffic", so the strict schema only runs at the latter.
const isProductionRuntime =
  process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build";

const PLACEHOLDER_SECRETS = new Set([
  "",
  "changeme",
  "change-me",
  "change_me",
  "secret",
  "your-secret-here",
  "replace-me",
  "please-change-this",
  "test-auth-secret-not-used-for-anything-real", // tests/vitest.config.mts fixture
]);

const DEFAULT_DB_CREDENTIALS = ["postgres:postgres", "user:password", "postgres:password"];

const baseSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required (see .env.example)."),
  AUTH_SECRET: z.string().min(1, "AUTH_SECRET is required (see .env.example)."),
  NEXTAUTH_URL: z.url("NEXTAUTH_URL must be a valid URL (see .env.example)."),
});

const productionSchema = baseSchema.extend({
  AUTH_SECRET: z
    .string()
    .min(32, "AUTH_SECRET must be at least 32 characters in production — generate one with: node -e \"console.log(require('crypto').randomBytes(32).toString('base64'))\"")
    .refine((v) => !PLACEHOLDER_SECRETS.has(v.trim().toLowerCase()), {
      message: "AUTH_SECRET looks like a placeholder value — generate a real production secret.",
    }),
  NEXTAUTH_URL: z
    .url("NEXTAUTH_URL must be a valid URL (see .env.production.example).")
    .refine((v) => !/^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)([:/]|$)/i.test(v), {
      message: "NEXTAUTH_URL must be the public production domain, not localhost.",
    })
    .refine((v) => v.startsWith("https://"), {
      message: "NEXTAUTH_URL must use https:// in production.",
    }),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required.").refine(
    (v) => !DEFAULT_DB_CREDENTIALS.some((cred) => v.includes(cred)),
    { message: "DATABASE_URL is using default/example database credentials — set a strong production password." }
  ),
  // Auth.js v5 only trusts the incoming Host header in production when this
  // is set — required because the app sits behind the Caddy reverse proxy
  // (see compose.production.yml). Without it every request fails with
  // Auth.js's UntrustedHost error. See node_modules/@auth/core/src/lib/utils/env.ts.
  AUTH_TRUST_HOST: z.literal("true", {
    message: 'AUTH_TRUST_HOST must be "true" in production (self-hosted behind a reverse proxy).',
  }),
  // Durable media storage is required in production — the local `uploads/`
  // fallback in src/features/media/lib/storage.ts writes to the container's
  // ephemeral filesystem and is lost on every redeploy/restart.
  CLOUDINARY_CLOUD_NAME: z.string().min(1, "CLOUDINARY_CLOUD_NAME is required in production (durable media storage)."),
  CLOUDINARY_API_KEY: z.string().min(1, "CLOUDINARY_API_KEY is required in production (durable media storage)."),
  CLOUDINARY_API_SECRET: z.string().min(1, "CLOUDINARY_API_SECRET is required in production (durable media storage)."),
}).superRefine((data, ctx) => {
  const resendKey = process.env.RESEND_API_KEY;
  const emailFrom = process.env.EMAIL_FROM;
  const leadsNotify = process.env.LEADS_NOTIFY_EMAIL;
  const anyEmailVarSet = Boolean(resendKey || emailFrom || leadsNotify);
  if (anyEmailVarSet && !(resendKey && emailFrom && leadsNotify)) {
    ctx.addIssue({
      code: "custom",
      path: ["RESEND_API_KEY"],
      message:
        "RESEND_API_KEY, EMAIL_FROM, and LEADS_NOTIFY_EMAIL must be set together in production — partial email config sends from/to unexpected addresses.",
    });
  }
});

const schema = isProductionRuntime ? productionSchema : baseSchema;
const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  const issues = parsed.error.issues.map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`).join("\n");
  throw new Error(
    `Invalid environment configuration${isProductionRuntime ? " (production)" : ""}:\n${issues}\n\nCheck your ${
      isProductionRuntime ? ".env against .env.production.example" : ".env.local against .env.example"
    }.`
  );
}

// Optional integrations: warn so misconfiguration is visible at boot, but
// don't block startup in development — these features degrade gracefully
// without them. In production the fields above already enforce presence.
const OPTIONAL_VARS = [
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
  "RESEND_API_KEY",
  "EMAIL_FROM",
] as const;

if (!isProductionRuntime) {
  for (const key of OPTIONAL_VARS) {
    if (!process.env[key]) {
      console.warn(`[env] ${key} is not set — features depending on it will be disabled.`);
    }
  }
}

export const env = {
  ...parsed.data,
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  EMAIL_FROM: process.env.EMAIL_FROM,
  LEADS_NOTIFY_EMAIL: process.env.LEADS_NOTIFY_EMAIL,
};
