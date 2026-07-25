import { describe, expect, it } from "vitest";

import { authConfig } from "@/auth.config";

/**
 * authConfig.callbacks.authorized is the edge gate (src/proxy.ts, matcher
 * "/admin/:path*") that rejects unauthenticated requests to the admin area
 * before any page or Server Action runs. It's a pure function of
 * {auth, request}, so it's directly unit-testable without booting Next.
 */
function mockRequest(pathname: string) {
  return { nextUrl: new URL(`http://localhost:3000${pathname}`) } as never;
}

describe("admin route guard (authConfig.callbacks.authorized)", () => {
  it("rejects an unauthenticated request to an admin route", () => {
    const result = authConfig.callbacks!.authorized!({
      auth: null,
      request: mockRequest("/admin/leads"),
    } as never);
    expect(result).toBe(false);
  });

  it("allows an authenticated request to an admin route", () => {
    const result = authConfig.callbacks!.authorized!({
      auth: { user: { id: "u1", role: "SUPER_ADMIN" }, expires: "" } as never,
      request: mockRequest("/admin/leads"),
    } as never);
    expect(result).toBe(true);
  });

  it("lets an unauthenticated visitor reach the login page", () => {
    const result = authConfig.callbacks!.authorized!({
      auth: null,
      request: mockRequest("/admin/login"),
    } as never);
    expect(result).toBe(true);
  });

  it("redirects an already-authenticated user away from the login page", () => {
    const result = authConfig.callbacks!.authorized!({
      auth: { user: { id: "u1", role: "SUPER_ADMIN" }, expires: "" } as never,
      request: mockRequest("/admin/login"),
    } as never);
    expect(result).not.toBe(true);
    expect(result).toBeInstanceOf(Response);
    if (result instanceof Response) {
      expect(result.status).toBe(302);
      expect(result.headers.get("location")).toContain("/admin");
    }
  });

  it("allows unauthenticated access to non-admin routes", () => {
    const result = authConfig.callbacks!.authorized!({
      auth: null,
      request: mockRequest("/contact"),
    } as never);
    expect(result).toBe(true);
  });
});
