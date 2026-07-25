import { describe, expect, it } from "vitest";

import { GET as healthGet } from "@/app/api/health/route";

describe("GET /api/health (liveness)", () => {
  it("returns 200 with a minimal ok body", async () => {
    const response = await healthGet();
    expect(response.status).toBe(200);

    const body = await response.json();
    expect(body).toEqual({ status: "ok" });
  });

  it("never leaks secrets, stack traces, or a database URL", async () => {
    const response = await healthGet();
    const text = await response.text();
    expect(text).not.toMatch(/postgres(ql)?:\/\//i);
    expect(text).not.toMatch(/AUTH_SECRET/i);
    expect(text.length).toBeLessThan(200);
  });
});
