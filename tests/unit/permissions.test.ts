import { describe, expect, it } from "vitest";

import { hasPermission, getRolePermissions, PERMISSIONS, ROLES } from "@/lib/permissions";

describe("permissions — role-based authorization", () => {
  it("grants SUPER_ADMIN every permission", () => {
    expect(hasPermission(ROLES.SUPER_ADMIN, PERMISSIONS.MANAGE_USERS)).toBe(true);
    expect(hasPermission(ROLES.SUPER_ADMIN, PERMISSIONS.CLIENT_PORTAL)).toBe(true);
  });

  it("grants HR no admin permissions (role exists but scope is empty)", () => {
    expect(getRolePermissions(ROLES.HR)).toEqual([]);
    expect(hasPermission(ROLES.HR, PERMISSIONS.MANAGE_LEADS)).toBe(false);
  });

  it("restricts CLIENT to the portal permission only — never admin permissions", () => {
    expect(hasPermission(ROLES.CLIENT, PERMISSIONS.CLIENT_PORTAL)).toBe(true);
    expect(hasPermission(ROLES.CLIENT, PERMISSIONS.MANAGE_USERS)).toBe(false);
    expect(hasPermission(ROLES.CLIENT, PERMISSIONS.ACCESS_DASHBOARD)).toBe(false);
  });

  it("denies CONTENT_EDITOR publish/delete permissions but allows drafting", () => {
    expect(hasPermission(ROLES.CONTENT_EDITOR, PERMISSIONS.MANAGE_BLOG)).toBe(true);
    expect(hasPermission(ROLES.CONTENT_EDITOR, PERMISSIONS.PUBLISH_BLOG)).toBe(false);
    expect(hasPermission(ROLES.CONTENT_EDITOR, PERMISSIONS.DELETE_BLOG)).toBe(false);
  });

  it("rejects an unknown/invalid role string entirely", () => {
    expect(hasPermission("NOT_A_REAL_ROLE", PERMISSIONS.ACCESS_DASHBOARD)).toBe(false);
    expect(getRolePermissions("NOT_A_REAL_ROLE")).toEqual([]);
  });
});
