/**
 * Minimal in-memory sliding-window rate limiter. Suitable for a single
 * instance / local dev. For multi-instance production this should be backed by
 * Redis or a shared store — see the Phase 2 limitations note.
 */
type Bucket = { count: number; resetAt: number };

const globalForRateLimit = globalThis as unknown as {
  __leadRateLimitStore?: Map<string, Bucket>;
};

const store =
  globalForRateLimit.__leadRateLimitStore ??
  (globalForRateLimit.__leadRateLimitStore = new Map<string, Bucket>());

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
};

export function rateLimit(
  key: string,
  { limit = 5, windowMs = 10 * 60 * 1000 } = {},
  now = Date.now()
): RateLimitResult {
  const bucket = store.get(key);

  if (!bucket || now >= bucket.resetAt) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, retryAfterMs: 0 };
  }

  if (bucket.count >= limit) {
    return { allowed: false, remaining: 0, retryAfterMs: bucket.resetAt - now };
  }

  bucket.count += 1;
  return { allowed: true, remaining: limit - bucket.count, retryAfterMs: 0 };
}
