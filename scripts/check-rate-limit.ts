/**
 * Rate-limit check for the assistant API (AGENTS.md §47).
 *
 * The limiter is the one piece of request handling that is pure logic and
 * easy to regress: a rejected request must not extend its own penalty, the
 * key store must stay bounded on a long-lived process, and `Retry-After`
 * must be a real number. Run with:
 *
 *   npm run check:rate-limit
 *
 * Offline and deterministic, so CI can run it on every push.
 */

import assert from "node:assert/strict";
import { POST as askPost } from "../app/api/ask/route";
import { clientIp, createRateLimiter } from "../lib/rate-limit";

const passed: string[] = [];

async function check(name: string, fn: () => void | Promise<void>) {
  await fn();
  passed.push(name);
}

async function main() {
  await check("allows up to the limit, then rejects", () => {
    const limit = createRateLimiter({ windowMs: 1_000, max: 3 });
    const start = 0;

    assert.equal(limit("a", start).allowed, true);
    assert.equal(limit("a", start + 100).allowed, true);
    assert.equal(limit("a", start + 200).allowed, true);
    assert.equal(limit("a", start + 300).allowed, false);
  });

  await check("rejections do not extend the penalty window", () => {
    const limit = createRateLimiter({ windowMs: 1_000, max: 2 });

    assert.equal(limit("a", 0).allowed, true);
    assert.equal(limit("a", 100).allowed, true);
    assert.equal(limit("a", 200).allowed, false);
    // Retrying every 100ms must not push the reset further out.
    assert.equal(limit("a", 300).allowed, false);
    assert.equal(limit("a", 400).allowed, false);
    // The window started at t=0, so t=1000 frees a slot.
    assert.equal(limit("a", 1_000).allowed, true);
  });

  await check("reports a usable Retry-After", () => {
    const limit = createRateLimiter({ windowMs: 60_000, max: 1 });

    assert.equal(limit("a", 0).allowed, true);
    const rejected = limit("a", 15_000);

    assert.equal(rejected.allowed, false);
    assert.ok(rejected.retryAfterSeconds >= 1);
    assert.ok(rejected.retryAfterSeconds <= 45);
    assert.equal(Number.isInteger(rejected.retryAfterSeconds), true);
  });

  await check("keys are counted separately", () => {
    const limit = createRateLimiter({ windowMs: 1_000, max: 1 });

    assert.equal(limit("a", 0).allowed, true);
    assert.equal(limit("b", 0).allowed, true);
    assert.equal(limit("a", 10).allowed, false);
    assert.equal(limit("b", 10).allowed, false);
  });

  await check("bounded key storage evicts least-recently-used key", () => {
    const limit = createRateLimiter({ windowMs: 60_000, max: 2, maxKeys: 3 });

    assert.equal(limit("a", 0).allowed, true);
    assert.equal(limit("b", 0).allowed, true);
    assert.equal(limit("c", 0).allowed, true);
    // Refresh "a" so "b" becomes least-recently-used.
    assert.equal(limit("a", 10).allowed, true);
    // A fourth distinct address evicts "b", keeping active "a" throttled.
    assert.equal(limit("d", 20).allowed, true);
    assert.equal(limit("a", 30).allowed, false);
    assert.equal(limit("b", 30).allowed, true);
  });

  await check("expired windows are swept instead of accumulating", () => {
    const limit = createRateLimiter({ windowMs: 1_000, max: 1, maxKeys: 2 });

    assert.equal(limit("a", 0).allowed, true);
    assert.equal(limit("b", 0).allowed, true);
    // Past one window, the sweep clears both buckets.
    assert.equal(limit("c", 5_000).allowed, true);
    assert.equal(limit("d", 5_000).allowed, true);
    assert.equal(limit("e", 5_000).allowed, true);
  });

  await check(
    "client address validates IP syntax and prefers rightmost x-forwarded-for over spoofed x-real-ip",
    () => {
      const spoofedRealIp = new Request("https://example.test/api/ask", {
        headers: {
          "x-real-ip": "198.51.100.99",
          "x-forwarded-for": "10.9.9.9, 203.0.113.7",
        },
      });
      assert.equal(clientIp(spoofedRealIp), "203.0.113.7");

      const realIpOnly = new Request("https://example.test/api/ask", {
        headers: { "x-real-ip": "203.0.113.7" },
      });
      assert.equal(clientIp(realIpOnly), "203.0.113.7");

      const invalidHeader = new Request("https://example.test/api/ask", {
        headers: {
          "x-real-ip": "not-an-ip-".repeat(20),
          "x-forwarded-for": "garbage, also-invalid",
        },
      });
      assert.equal(clientIp(invalidHeader), "unknown");

      const none = new Request("https://example.test/api/ask");
      assert.equal(clientIp(none), "unknown");
    },
  );

  await check(
    "POST /api/ask rejects cross-site origins, non-JSON types, and oversized bodies",
    async () => {
      const prevKey = process.env.LLM_API_KEY;
      delete process.env.LLM_API_KEY;
      try {
        const crossOrigin = await askPost(
          new Request("https://betterpagsanjan.test/api/ask", {
            method: "POST",
            headers: {
              "content-type": "application/json",
              origin: "https://evil.example",
              "sec-fetch-site": "cross-site",
            },
            body: JSON.stringify({ message: "business permit" }),
          }),
        );
        assert.equal(crossOrigin.status, 403);

        const textPlain = await askPost(
          new Request("https://betterpagsanjan.test/api/ask", {
            method: "POST",
            headers: {
              "content-type": "text/plain",
              origin: "https://betterpagsanjan.test",
              "sec-fetch-site": "same-origin",
            },
            body: JSON.stringify({ message: "business permit" }),
          }),
        );
        assert.equal(textPlain.status, 415);

        const oversized = await askPost(
          new Request("https://betterpagsanjan.test/api/ask", {
            method: "POST",
            headers: {
              "content-type": "application/json",
              origin: "https://betterpagsanjan.test",
              "sec-fetch-site": "same-origin",
            },
            body: JSON.stringify({ message: "a".repeat(5_000) }),
          }),
        );
        assert.equal(oversized.status, 413);

        const valid = await askPost(
          new Request("https://betterpagsanjan.test/api/ask", {
            method: "POST",
            headers: {
              "content-type": "application/json",
              origin: "https://betterpagsanjan.test",
              "sec-fetch-site": "same-origin",
              "x-forwarded-for": "203.0.113.42",
            },
            body: JSON.stringify({ message: "business permit" }),
          }),
        );
        assert.equal(valid.status, 200);
      } finally {
        if (prevKey !== undefined) process.env.LLM_API_KEY = prevKey;
      }
    },
  );

  console.log("Assistant rate-limit check");
  for (const name of passed) console.log(`  ok  ${name}`);
  console.log(`\n${passed.length} check(s) passed.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
