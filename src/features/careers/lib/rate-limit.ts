/**
 * In-memory sliding-window rate limiter (single instance / dev). Back with a
 * shared store (Redis) for multi-instance production — see limitations note.
 */
type Bucket = { count: number; resetAt: number };

const globalForRateLimit = globalThis as unknown as {
  __careerRateLimitStore?: Map<string, Bucket>;
};

const store =
  globalForRateLimit.__careerRateLimitStore ??
  (globalForRateLimit.__careerRateLimitStore = new Map<string, Bucket>());

export function rateLimit(
  key: string,
  { limit = 5, windowMs = 10 * 60 * 1000 } = {},
  now = Date.now()
): { allowed: boolean; retryAfterMs: number } {
  const bucket = store.get(key);
  if (!bucket || now >= bucket.resetAt) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterMs: 0 };
  }
  if (bucket.count >= limit) {
    return { allowed: false, retryAfterMs: bucket.resetAt - now };
  }
  bucket.count += 1;
  return { allowed: true, retryAfterMs: 0 };
}
