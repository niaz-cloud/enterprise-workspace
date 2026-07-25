import { afterEach, describe, expect, it, vi } from "vitest";

const queryRawMock = vi.fn();

vi.mock("@/lib/db", () => ({
  db: {
    $queryRaw: (...args: unknown[]) => queryRawMock(...args),
  },
}));

describe("GET /api/ready (readiness)", () => {
  afterEach(() => {
    queryRawMock.mockReset();
  });

  it("returns 200 when the database responds", async () => {
    queryRawMock.mockResolvedValueOnce([{ "?column?": 1 }]);
    const { GET } = await import("@/app/api/ready/route");

    const response = await GET();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "ready" });
  });

  it("returns 503 without leaking details when the database is unreachable", async () => {
    queryRawMock.mockRejectedValueOnce(new Error("connect ECONNREFUSED 10.0.0.5:5432"));
    const { GET } = await import("@/app/api/ready/route");

    const response = await GET();
    expect(response.status).toBe(503);

    const body = await response.json();
    expect(body).toEqual({ status: "not_ready" });
    const text = JSON.stringify(body);
    expect(text).not.toMatch(/ECONNREFUSED/);
    expect(text).not.toMatch(/10\.0\.0\.5/);
  });
});
