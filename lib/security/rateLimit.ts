// lib/security/rateLimit.ts
// Per-instance in-memory rate limiter.
// For multi-instance prod: swap store for Upstash Redis.

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
  retryAfterMs: number;
}

export function rateLimit(
  key: string,
  maxRequests: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || now > entry.resetAt) {
    const resetAt = now + windowMs;
    store.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: maxRequests - 1, resetAt, retryAfterMs: 0 };
  }

  if (entry.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: entry.resetAt,
      retryAfterMs: entry.resetAt - now,
    };
  }

  entry.count++;
  return {
    allowed: true,
    remaining: maxRequests - entry.count,
    resetAt: entry.resetAt,
    retryAfterMs: 0,
  };
}

// Cleanup stale entries every 5 min
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store.entries()) {
    if (now > entry.resetAt) store.delete(key);
  }
}, 5 * 60 * 1000);

// Gemini-specific: 10 RPM per user (Gemini free tier is 15 RPM globally)
export function geminiRateLimit(userId: string): RateLimitResult {
  return rateLimit(`gemini:${userId}`, 10, 60_000);
}

// Upload rate limit: 5 uploads per 10 minutes per user
export function uploadRateLimit(userId: string): RateLimitResult {
  return rateLimit(`upload:${userId}`, 5, 10 * 60_000);
}

// Tutor API: 30 messages per minute per user
export function tutorRateLimit(userId: string): RateLimitResult {
  return rateLimit(`tutor:${userId}`, 30, 60_000);
}
