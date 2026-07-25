import { afterEach, describe, expect, it, vi } from "vitest";

const submitPublicLeadMock = vi.fn();

// The service layer owns the DB write + notification email; mocking it here
// keeps this test off the real database and never sends a real email, per
// the test-safety rules (no dev DB, no live Resend/Cloudinary calls).
vi.mock("@/features/leads/services/lead-service", () => ({
  leadService: {
    submitPublicLead: (...args: unknown[]) => submitPublicLeadMock(...args),
  },
}));

const validInput = {
  fullName: "Ada Lovelace",
  companyName: "Analytical Engines Ltd",
  email: "ada@example.com",
  message: "We'd like to discuss a multi-year engineering engagement.",
  consent: true,
};

describe("processPublicLead — public contact-form pipeline", () => {
  afterEach(() => {
    submitPublicLeadMock.mockReset();
  });

  it("rejects invalid input with field-level validation errors and never calls the service", async () => {
    const { processPublicLead } = await import("@/features/leads/services/public-submission");

    const result = await processPublicLead({ ...validInput, email: "not-an-email" }, "203.0.113.10");

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(422);
      expect(result.fieldErrors?.email).toBeDefined();
    }
    expect(submitPublicLeadMock).not.toHaveBeenCalled();
  });

  it("silently accepts (without persisting) when the honeypot field is filled", async () => {
    const { processPublicLead } = await import("@/features/leads/services/public-submission");

    const result = await processPublicLead({ ...validInput, website: "https://spam.example" }, "203.0.113.11");

    expect(result).toEqual({ ok: true, deduped: false });
    expect(submitPublicLeadMock).not.toHaveBeenCalled();
  });

  it("persists a valid submission through the lead service", async () => {
    submitPublicLeadMock.mockResolvedValueOnce({ deduped: false });
    const { processPublicLead } = await import("@/features/leads/services/public-submission");

    const result = await processPublicLead(validInput, "203.0.113.12");

    expect(result).toEqual({ ok: true, deduped: false });
    expect(submitPublicLeadMock).toHaveBeenCalledWith(
      expect.objectContaining({ email: "ada@example.com" }),
      { ipAddress: "203.0.113.12" }
    );
  });

  it("rate-limits repeated submissions from the same IP", async () => {
    submitPublicLeadMock.mockResolvedValue({ deduped: false });
    const { processPublicLead } = await import("@/features/leads/services/public-submission");
    const ip = "203.0.113.13";

    let lastResult;
    for (let i = 0; i < 6; i++) {
      lastResult = await processPublicLead(validInput, ip);
    }

    expect(lastResult).toMatchObject({ ok: false, status: 429 });
  });

  it("returns a generic 500 without leaking internal error details when the service throws", async () => {
    submitPublicLeadMock.mockRejectedValueOnce(new Error("connection to database failed at 10.0.0.9"));
    const { processPublicLead } = await import("@/features/leads/services/public-submission");

    const result = await processPublicLead(validInput, "203.0.113.14");

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(500);
      expect(result.error).not.toMatch(/10\.0\.0\.9/);
      expect(result.error).not.toMatch(/database/i);
    }
  });
});
