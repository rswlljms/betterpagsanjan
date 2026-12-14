import { isIP } from "node:net";

/**
 * Sliding-window rate limiter for the assistant API (AGENTS.md §47).
 *
 * shortcut: counters live in module memory (per-instance on Vercel serverless,
 * not a global quota); upgrade to a shared store (Upstash Redis / Vercel KV)
 * plus Vercel Firewall rate limiting when assistant traffic makes cross-instance
 * enforcement matter.
 */

export interface RateLimitResult {
  allowed: boolean;
  /** Seconds until the caller may retry. 0 when allowed. */
  retryAfterSeconds: number;
}

export interface RateLimiterOptions {
  windowMs: number;
  /** Requests allowed per key per window. */
  max: number;
  /**
   * Upper bound on tracked keys. Module memory outlives requests in a
   * long-lived process, so the map must not grow with every address seen.
   */
  maxKeys?: number;
}

const DEFAULT_MAX_KEYS = 5_000;
const MAX_KEY_LENGTH = 64;

/**
 * Creates a limiter that never records a rejected request, so a caller
 * cannot extend its own penalty window by retrying.
 */
export function createRateLimiter({
  windowMs,
  max,
  maxKeys = DEFAULT_MAX_KEYS,
}: RateLimiterOptions): (key: string, now?: number) => RateLimitResult {
  const buckets = new Map<string, number[]>();
  let lastSweep = 0;

  function sweep(now: number) {
    lastSweep = now;
    for (const [key, hits] of buckets) {
      const live = hits.filter((time) => now - time < windowMs);
      if (live.length === 0) buckets.delete(key);
      else if (live.length !== hits.length) buckets.set(key, live);
    }
  }

  return function check(key, now = Date.now()) {
    // Lazy cleanup instead of a timer: serverless instances may be frozen
    // between requests, so an interval would not fire reliably.
    if (now - lastSweep >= windowMs) sweep(now);

    const normalizedKey = key.slice(0, MAX_KEY_LENGTH);
    const hits = (buckets.get(normalizedKey) ?? []).filter(
      (time) => now - time < windowMs,
    );

    if (hits.length >= max) {
      const oldest = hits[0] ?? now;
      return {
        allowed: false,
        retryAfterSeconds: Math.max(
          1,
          Math.ceil((windowMs - (now - oldest)) / 1000),
        ),
      };
    }

    hits.push(now);
    // Delete-then-set refreshes Map insertion order so eviction is LRU rather
    // than dropping the first-seen active caller.
    buckets.delete(normalizedKey);
    buckets.set(normalizedKey, hits);

    // Evict the least-recently-used key rather than refusing new callers: a
    // flood of distinct addresses must not lock out everyone else.
    if (buckets.size > maxKeys) {
      const oldestKey = buckets.keys().next().value;
      if (oldestKey !== undefined && oldestKey !== normalizedKey) {
        buckets.delete(oldestKey);
      }
    }

    return { allowed: true, retryAfterSeconds: 0 };
  };
}

function parseIp(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let value = raw.trim();
  if (!value || value.length > MAX_KEY_LENGTH) return null;
  // Unwrap bracketed IPv6 literals with optional port (e.g. "[2001:db8::1]:443").
  if (value.startsWith("[")) {
    const end = value.indexOf("]");
    if (end > 1) value = value.slice(1, end);
  }
  return isIP(value) !== 0 ? value : null;
}

function lastForwardedIp(header: string | null): string | null {
  if (!header) return null;
  const hops = header.split(",");
  for (let i = hops.length - 1; i >= 0; i -= 1) {
    const ip = parseIp(hops[i]);
    if (ip) return ip;
  }
  return null;
}

/**
 * Best-effort client address for rate limiting.
 *
 * Only accepts syntactically valid IP literals (via node:net isIP) to prevent
 * arbitrary oversized or forged non-IP bucket keys. On Vercel, prefers Vercel's
 * edge-populated `x-vercel-forwarded-for` / `x-real-ip`. Behind generic proxies,
 * prefers the rightmost `x-forwarded-for` hop appended by the reverse proxy over
 * an unstripped client-supplied `x-real-ip`. This identifier meters a free
 * assistant and is not an authorization boundary.
 */
export function clientIp(request: Request): string {
  if (process.env.VERCEL) {
    const vercelIp =
      lastForwardedIp(request.headers.get("x-vercel-forwarded-for")) ??
      parseIp(request.headers.get("x-real-ip"));
    if (vercelIp) return vercelIp;
  }

  const forwardedIp = lastForwardedIp(request.headers.get("x-forwarded-for"));
  if (forwardedIp) return forwardedIp;

  const realIp = parseIp(request.headers.get("x-real-ip"));
  if (realIp) return realIp;

  return "unknown";
}
