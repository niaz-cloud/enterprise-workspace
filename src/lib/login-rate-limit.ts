/**
 * Progressive in-memory lockout for failed login attempts. Adapted from the
 * sliding-window limiter in src/features/leads/lib/rate-limit.ts, but tracks
 * a per-key failure count with an escalating lockout delay instead of a fixed
 * per-window cap — each additional failure costs progressively more time,
 * which is the appropriate shape for brute-forcing a single account.
 *
 * Single-instance / in-memory: suitable for local dev and a single Node
 * process. For multi-instance production this should be backed by Redis or a
 * shared store — same limitation already noted on the leads limiter.
 */
type Attempt = {
  failCount: number;
  lockedUntil: number;
  lastAttemptAt: number;
};

const globalForLoginRateLimit = globalThis as unknown as {
  __loginAttemptStore?: Map<string, Attempt>;
};

const store =
  globalForLoginRateLimit.__loginAttemptStore ??
  (globalForLoginRateLimit.__loginAttemptStore = new Map<string, Attempt>());

/** A key's failure count resets after this long without any attempt. */
const INACTIVITY_RESET_MS = 30 * 60 * 1000; // 30 minutes
/** Failures allowed before any lockout kicks in. */
const FREE_ATTEMPTS = 4;
/** Escalating lockout durations once FREE_ATTEMPTS is exceeded; the last value repeats for further failures. */
const LOCKOUT_SCHEDULE_MS = [30_000, 60_000, 2 * 60_000, 5 * 60_000, 15 * 60_000];

function delayForFailCount(failCount: number): number {
  const overage = failCount - FREE_ATTEMPTS;
  if (overage <= 0) return 0;
  const idx = Math.min(overage - 1, LOCKOUT_SCHEDULE_MS.length - 1);
  return LOCKOUT_SCHEDULE_MS[idx];
}

export type LoginLockStatus = { locked: false } | { locked: true; retryAfterMs: number };

/** Check lock status without recording an attempt. Call before authenticating. */
export function checkLoginLock(key: string, now = Date.now()): LoginLockStatus {
  const attempt = store.get(key);
  if (!attempt) return { locked: false };
  if (now - attempt.lastAttemptAt > INACTIVITY_RESET_MS) {
    store.delete(key);
    return { locked: false };
  }
  return now < attempt.lockedUntil ? { locked: true, retryAfterMs: attempt.lockedUntil - now } : { locked: false };
}

/** Record a failed attempt and return the resulting lock status. */
export function recordLoginFailure(key: string, now = Date.now()): LoginLockStatus {
  const existing = store.get(key);
  const stale = !!existing && now - existing.lastAttemptAt > INACTIVITY_RESET_MS;
  const failCount = (!existing || stale ? 0 : existing.failCount) + 1;
  const lockedUntil = now + delayForFailCount(failCount);
  store.set(key, { failCount, lockedUntil, lastAttemptAt: now });
  return lockedUntil > now ? { locked: true, retryAfterMs: lockedUntil - now } : { locked: false };
}

/** Clear the failure counter for a key on successful authentication. */
export function clearLoginAttempts(key: string): void {
  store.delete(key);
}
