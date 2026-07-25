import { afterEach, describe, expect, it, vi } from "vitest";

/**
 * src/lib/env.ts validates process.env at import time, so each scenario needs
 * a fresh module instance (vi.resetModules) with process.env patched first.
 */
describe("env validation", () => {
  const ORIGINAL_ENV = { ...process.env };

  afterEach(() => {
    process.env = { ...ORIGINAL_ENV };
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("loads successfully with all required vars present", async () => {
    process.env.DATABASE_URL = "postgresql://user:pass@localhost:5432/db";
    process.env.AUTH_SECRET = "a-sufficiently-long-secret";
    process.env.NEXTAUTH_URL = "http://localhost:3000";

    const { env } = await import("@/lib/env");
    expect(env.DATABASE_URL).toBe("postgresql://user:pass@localhost:5432/db");
    expect(env.AUTH_SECRET).toBe("a-sufficiently-long-secret");
  });

  it("throws a clear error when DATABASE_URL is missing", async () => {
    delete process.env.DATABASE_URL;
    process.env.AUTH_SECRET = "a-sufficiently-long-secret";
    process.env.NEXTAUTH_URL = "http://localhost:3000";

    await expect(import("@/lib/env")).rejects.toThrow(/DATABASE_URL/);
  });

  it("throws when AUTH_SECRET is missing", async () => {
    process.env.DATABASE_URL = "postgresql://user:pass@localhost:5432/db";
    delete process.env.AUTH_SECRET;
    process.env.NEXTAUTH_URL = "http://localhost:3000";

    await expect(import("@/lib/env")).rejects.toThrow(/AUTH_SECRET/);
  });

  it("throws when NEXTAUTH_URL is not a valid URL", async () => {
    process.env.DATABASE_URL = "postgresql://user:pass@localhost:5432/db";
    process.env.AUTH_SECRET = "a-sufficiently-long-secret";
    process.env.NEXTAUTH_URL = "not-a-url";

    await expect(import("@/lib/env")).rejects.toThrow(/NEXTAUTH_URL/);
  });

  describe("production hardening", () => {
    function setValidProductionEnv() {
      vi.stubEnv("NODE_ENV", "production");
      process.env.DATABASE_URL = "postgresql://app_user:S0m3StrongPass@postgres:5432/midvoy";
      process.env.AUTH_SECRET = "a-generated-production-secret-that-is-long-enough";
      process.env.NEXTAUTH_URL = "https://app.example.com";
      process.env.AUTH_TRUST_HOST = "true";
      process.env.CLOUDINARY_CLOUD_NAME = "demo";
      process.env.CLOUDINARY_API_KEY = "123456";
      process.env.CLOUDINARY_API_SECRET = "abcdef";
      delete process.env.RESEND_API_KEY;
      delete process.env.EMAIL_FROM;
      delete process.env.LEADS_NOTIFY_EMAIL;
    }

    it("boots with a fully valid production configuration", async () => {
      setValidProductionEnv();
      const { env } = await import("@/lib/env");
      expect(env.NEXTAUTH_URL).toBe("https://app.example.com");
    });

    it("rejects a localhost NEXTAUTH_URL in production", async () => {
      setValidProductionEnv();
      process.env.NEXTAUTH_URL = "http://localhost:3000";
      await expect(import("@/lib/env")).rejects.toThrow(/localhost/);
    });

    it("rejects a non-https NEXTAUTH_URL in production", async () => {
      setValidProductionEnv();
      process.env.NEXTAUTH_URL = "http://app.example.com";
      await expect(import("@/lib/env")).rejects.toThrow(/https/);
    });

    it("rejects a short/placeholder AUTH_SECRET in production", async () => {
      setValidProductionEnv();
      process.env.AUTH_SECRET = "changeme";
      await expect(import("@/lib/env")).rejects.toThrow(/AUTH_SECRET/);
    });

    it("rejects default database credentials in production", async () => {
      setValidProductionEnv();
      process.env.DATABASE_URL = "postgresql://postgres:postgres@postgres:5432/midvoy";
      await expect(import("@/lib/env")).rejects.toThrow(/DATABASE_URL/);
    });

    it("requires AUTH_TRUST_HOST=true in production", async () => {
      setValidProductionEnv();
      delete process.env.AUTH_TRUST_HOST;
      await expect(import("@/lib/env")).rejects.toThrow(/AUTH_TRUST_HOST/);
    });

    it("requires Cloudinary (durable storage) in production", async () => {
      setValidProductionEnv();
      delete process.env.CLOUDINARY_CLOUD_NAME;
      await expect(import("@/lib/env")).rejects.toThrow(/CLOUDINARY_CLOUD_NAME/);
    });

    it("rejects a partially-configured email provider in production", async () => {
      setValidProductionEnv();
      process.env.RESEND_API_KEY = "re_123";
      // EMAIL_FROM and LEADS_NOTIFY_EMAIL deliberately left unset.
      await expect(import("@/lib/env")).rejects.toThrow(/RESEND_API_KEY/);
    });

    it("allows a fully-configured email provider in production", async () => {
      setValidProductionEnv();
      process.env.RESEND_API_KEY = "re_123";
      process.env.EMAIL_FROM = "Midvoy <hello@example.com>";
      process.env.LEADS_NOTIFY_EMAIL = "sales@example.com";
      const { env } = await import("@/lib/env");
      expect(env.RESEND_API_KEY).toBe("re_123");
    });
  });
});
