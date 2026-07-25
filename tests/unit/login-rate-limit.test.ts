import { describe, expect, it } from "vitest";

import { checkLoginLock, clearLoginAttempts, recordLoginFailure } from "@/lib/login-rate-limit";

describe("login-rate-limit — brute-force lockout", () => {
  it("allows the first few failures without locking", () => {
    const key = `test:${crypto.randomUUID()}`;
    let now = 1_000_000;
    for (let i = 0; i < 4; i++) {
      const status = recordLoginFailure(key, now);
      expect(status.locked).toBe(false);
      now += 1000;
    }
    expect(checkLoginLock(key, now).locked).toBe(false);
  });

  it("locks out after exceeding the free-attempt threshold", () => {
    const key = `test:${crypto.randomUUID()}`;
    let now = 2_000_000;
    let lastStatus;
    for (let i = 0; i < 5; i++) {
      lastStatus = recordLoginFailure(key, now);
      now += 100;
    }
    expect(lastStatus?.locked).toBe(true);
    expect(checkLoginLock(key, now).locked).toBe(true);
  });

  it("escalates lockout duration with repeated failures", () => {
    const key = `test:${crypto.randomUUID()}`;
    let now = 3_000_000;
    for (let i = 0; i < 5; i++) {
      recordLoginFailure(key, now);
      now += 100;
    }
    const firstLock = recordLoginFailure(key, now);
    now += 100;
    for (let i = 0; i < 3; i++) {
      recordLoginFailure(key, now);
      now += 100;
    }
    const laterLock = recordLoginFailure(key, now);

    expect(firstLock.locked && laterLock.locked).toBe(true);
    if (firstLock.locked && laterLock.locked) {
      expect(laterLock.retryAfterMs).toBeGreaterThan(firstLock.retryAfterMs);
    }
  });

  it("clears the lockout on successful authentication", () => {
    const key = `test:${crypto.randomUUID()}`;
    let now = 4_000_000;
    for (let i = 0; i < 5; i++) {
      recordLoginFailure(key, now);
      now += 100;
    }
    expect(checkLoginLock(key, now).locked).toBe(true);

    clearLoginAttempts(key);
    expect(checkLoginLock(key, now).locked).toBe(false);
  });

  it("resets the failure count after a long period of inactivity", () => {
    const key = `test:${crypto.randomUUID()}`;
    recordLoginFailure(key, 5_000_000);
    // 31 minutes later — past the 30-minute inactivity reset window.
    const muchLater = 5_000_000 + 31 * 60 * 1000;
    expect(checkLoginLock(key, muchLater).locked).toBe(false);
  });
});
