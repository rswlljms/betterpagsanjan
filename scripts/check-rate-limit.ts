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
import { POST as correctionsPost } from "../app/api/corrections/route";
import { services } from "../data/services";
import { canSummarize } from "../lib/ask";
import { summarizeService } from "../lib/ask-summary";
import { clientIp, createRateLimiter } from "../lib/rate-limit";

const passed: string[] = [];

async function check(name: string, fn: () => void | Promise<void>) {
  await fn();
  passed.push(name);
}

function ask(body: object, ip: string) {
  return askPost(
    new Request("https://betterpagsanjan.test/api/ask", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": ip },
      body: JSON.stringify(body),
    }),
  );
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

  const service = services.find((item) => item.id === "senior-citizen-id");
  assert.ok(service);
  await check("summaries require a verified, sourced, dated section", () => {
    assert.ok(canSummarize(service, "requirements"));
    assert.ok(!canSummarize({ ...service, requirements: [] }, "requirements"));
    assert.ok(
      !canSummarize({ ...service, requirements: [" "] }, "requirements"),
    );
    const unlisted = { ...service.verification, sourceId: "missing" };
    assert.ok(
      !canSummarize({ ...service, verification: unlisted }, "overview"),
    );
    for (const missing of ["verifiedAt", "sourceId", "sourceUrl"]) {
      const verification = { ...service.verification, [missing]: undefined };
      assert.ok(!canSummarize({ ...service, verification }, "overview"));
    }
  });

  const prevKey = process.env.LLM_API_KEY;
  const prevModel = process.env.LLM_MODEL;
  const prevVercel = process.env.VERCEL;
  const originalFetch = globalThis.fetch;
  const calls: string[] = [];
  const summary = {
    serviceId: service.id,
    section: "requirements",
    language: "fil",
  };
  const filipino = "Ihanda ang mga dokumentong nakalista sa gabay.";
  const english = "Prepare the documents listed in the guide.";
  let reply = filipino;
  let finishReason = "STOP";
  // Exercise the real SDK serialization without sending questions or using an API key.
  const provider: typeof fetch = async (url, init) => {
    calls.push(String(init?.body));
    return Response.json({
      modelVersion: String(url).match(/models\/([^:]+)/)?.[1],
      candidates: [
        {
          content: { role: "model", parts: [{ text: reply }] },
          finishReason,
        },
      ],
    });
  };
  try {
    globalThis.fetch = provider;
    // Exercise the default model even if the developer has a local override.
    delete process.env.LLM_MODEL;
    delete process.env.VERCEL;
    await check(
      "only explicit service summary requests can reach Gemini",
      async () => {
        const send = (body: object) => ask(body, "203.0.113.43");
        delete process.env.LLM_API_KEY;
        const noKey = await send(summary);
        assert.equal((await noKey.json()).reply, null);
        process.env.LLM_API_KEY = "offline-test";
        for (const body of [
          { message: "Emergency hotlines" },
          { message: "I need a birth certificate" },
          { message: "What do I need for a barangay clearance?" },
          { ...summary, serviceId: "barangay-clearance", section: "overview" },
        ]) {
          const response = await send(body);
          assert.equal(response.status, 200);
          assert.equal((await response.json()).reply, null);
        }
        for (const body of [
          { ...summary, message: "Emergency hotlines" },
          { ...summary, transcript: [] },
          { ...summary, serviceId: "missing" },
          { ...summary, section: "office" },
          { ...summary, language: "invalid" },
        ]) {
          assert.equal((await send(body)).status, 400);
        }
        assert.equal(calls.length, 0);
      },
    );

    await check(
      "conditional checklists stay local even if a model swaps qualifiers",
      async () => {
        reply = "Bring authorization if available and a copy if applicable.";
        for (const serviceId of [
          "birth-certificate",
          "death-certificate",
          "marriage-certificate",
          "business-permit-new",
          "business-permit-renewal",
          "building-permit",
          "real-property-tax",
          "health-services",
        ]) {
          const response = await ask(
            { ...summary, serviceId, language: "en" },
            "203.0.113.47",
          );
          assert.equal(response.status, 200);
          assert.equal((await response.json()).mode, "fallback");
        }
        assert.equal(calls.length, 0);
        reply = filipino;
      },
    );
    await check(
      "Gemini receives only the selected public section and title",
      async () => {
        const response = await ask(summary, "203.0.113.44");
        const result = await response.json();
        assert.equal(result.mode, "ai");
        assert.equal(result.modelVersion, "gemini-3.5-flash-lite");
        assert.equal(result.reply, reply);
        assert.equal(calls.length, 1);
        const request = JSON.parse(calls[0]);
        assert.equal(
          request.generationConfig.thinkingConfig.thinkingLevel,
          "minimal",
        );
        assert.match(JSON.stringify(request.systemInstruction), /Filipino/);
        assert.deepEqual(JSON.parse(request.contents[0].parts[0].text), {
          title: service.title,
          requirements: service.requirements,
        });
      },
    );

    await check(
      "only matching public sections with current evidence reuse a summary",
      async () => {
        const signal = new AbortController().signal;
        const get = async (guide = service) =>
          (await summarizeService(guide, "requirements", "fil", signal))
            ?.reply ?? null;
        const hit = await ask(summary, "203.0.113.52");
        const cached = await hit.json();
        assert.equal(cached.reply, filipino);
        assert.equal(cached.modelVersion, "gemini-3.5-flash-lite");
        assert.equal(calls.length, 1);
        delete process.env.LLM_API_KEY;
        assert.equal(await get(), null);
        process.env.LLM_API_KEY = "offline-test";
        assert.equal(
          await get({ ...service, verification: { status: "pending" } }),
          null,
        );
        assert.equal(calls.length, 1);

        reply = "Check the guide for the application steps.";
        assert.equal(
          (await summarizeService(service, "steps", "fil", signal))?.reply,
          reply,
        );
        assert.equal(await get(), filipino);
        assert.equal(calls.length, 2);
        reply = english;
        assert.equal(
          (await summarizeService(service, "requirements", "en", signal))
            ?.reply,
          english,
        );
        assert.equal(calls.length, 3);

        reply = filipino;
        const revised = {
          ...service,
          verification: { ...service.verification, verifiedAt: "2026-12-01" },
        };
        assert.equal(await get(revised), filipino);
        const edited = {
          ...revised,
          requirements: service.requirements?.slice(1),
        };
        assert.equal(await get(edited), filipino);
        assert.equal(calls.length, 5);
        process.env.LLM_MODEL = "gemini-3.6-flash";
        assert.equal(await get(edited), filipino);
        assert.equal(calls.length, 6);
        delete process.env.LLM_MODEL;
      },
    );

    await check(
      "Vercel uses Flash-Lite even with the old chat model configured",
      async () => {
        process.env.VERCEL = "1";
        process.env.LLM_MODEL = "gemini-3.6-flash";
        const response = await ask(summary, "203.0.113.54");
        const result = await response.json();
        assert.equal(result.mode, "ai");
        assert.equal(result.modelVersion, "gemini-3.5-flash-lite");
        delete process.env.VERCEL;
        delete process.env.LLM_MODEL;
      },
    );

    await check("a saved reply expires after one hour", async () => {
      const now = Date.now;
      const start = calls.length;
      const signal = new AbortController().signal;
      const read = async () =>
        (await summarizeService(service, "steps", "en", signal))?.reply;
      try {
        const time = now();
        Date.now = () => time;
        reply = "Follow the steps in the guide.";
        assert.equal(await read(), reply);
        Date.now = () => time + 3_599_999;
        assert.equal(await read(), reply);
        assert.equal(calls.length, start + 1);
        Date.now = () => time + 3_600_000;
        assert.equal(await read(), reply);
        assert.equal(calls.length, start + 2);
      } finally {
        Date.now = now;
      }
    });

    await check(
      "simultaneous readers share a call and one can cancel independently",
      async () => {
        const first = new AbortController();
        const second = new AbortController();
        const start = calls.length;
        reply = "Consult the Local Civil Registry Office for a local copy.";
        const a = summarizeService(service, "overview", "en", first.signal);
        const b = summarizeService(service, "overview", "en", second.signal);
        first.abort();
        assert.deepEqual(await Promise.all([a, b]), [
          null,
          { reply, modelVersion: "gemini-3.5-flash-lite" },
        ]);
        assert.equal(calls.length, start + 1);
        assert.equal(
          (await summarizeService(service, "overview", "en", second.signal))
            ?.reply,
          reply,
        );
        assert.equal(calls.length, start + 1);
      },
    );

    await check(
      "leaving the last chat cancels generation without caching a reply",
      async () => {
        const started = Promise.withResolvers<AbortSignal>();
        const finish = Promise.withResolvers<Response>();
        const controller = new AbortController();
        globalThis.fetch = (_, init) => {
          started.resolve(init!.signal!);
          return finish.promise;
        };
        const pending = summarizeService(
          service,
          "fees",
          "en",
          controller.signal,
        );
        const upstream = await started.promise;
        controller.abort();
        assert.equal(upstream.aborted, true);
        globalThis.fetch = provider;
        reply = "Discard this late response.";
        finish.resolve(await provider("https://example.test"));
        assert.equal(await pending, null);
        reply = "Check the guide for the certified copy fee.";
        assert.equal(
          (
            await summarizeService(
              service,
              "fees",
              "en",
              new AbortController().signal,
            )
          )?.reply,
          reply,
        );
      },
    );

    await check(
      "a temporary provider error retries once, then reuses the complete reply",
      async () => {
        let attempts = 0;
        globalThis.fetch = async (...args) => {
          if (++attempts === 1) {
            return Response.json(
              {
                error: {
                  code: 503,
                  message: "Unavailable",
                  status: "UNAVAILABLE",
                },
              },
              { status: 503, headers: { "retry-after": "0" } },
            );
          }
          return provider(...args);
        };
        const request = { ...summary, section: "overview", language: "fil" };
        reply = "Sumangguni sa Local Civil Registry Office.";
        for (let i = 0; i < 2; i++) {
          const response = await ask(request, "203.0.113.53");
          assert.equal((await response.json()).reply, reply);
        }
        assert.equal(attempts, 2);
        globalThis.fetch = provider;
      },
    );

    await check(
      "truncated or unsafe output and provider failures fall back to the guide",
      async () => {
        const request = {
          ...summary,
          serviceId: "death-certificate",
          section: "overview",
        };
        const send = async () => {
          const response = await ask(request, "203.0.113.45");
          const result = await response.json();
          assert.equal(result.mode, "fallback");
          assert.equal(result.reply, null);
          assert.equal(result.modelVersion, undefined);
          assert.deepEqual(
            result.matches.map((item: { href: string }) => item.href),
            ["/services/death-certificate"],
          );
        };
        reply = filipino;
        finishReason = "MAX_TOKENS";
        await send();
        finishReason = "STOP";
        for (reply of [
          " ",
          `${filipino} Ihanda rin ang bayarin.`,
          "NO_SUMMARY",
          `${filipino} ₱123`,
          `${filipino} 123456789`,
          `${filipino} https://example.test`,
        ]) {
          await send();
        }
        globalThis.fetch = async () => {
          throw new Error("Provider unavailable");
        };
        await send();
        globalThis.fetch = provider;
        reply = filipino;
        const recovered = await ask(request, "203.0.113.46");
        assert.equal((await recovered.json()).reply, filipino);
      },
    );

    await check(
      "POST /api/corrections validates origins, sizes, honeypot, delivery, and rate limits",
      async () => {
        const prevToken = process.env.GITHUB_CORRECTIONS_TOKEN;
        const prevRepo = process.env.GITHUB_CORRECTIONS_REPO;
        const githubCalls: { url: string; init?: RequestInit }[] = [];
        let issueNumber = 77;
        globalThis.fetch = async (url, init) => {
          githubCalls.push({ url: String(url), init });
          return Response.json(
            {
              number: issueNumber++,
              html_url: "https://github.com/rswlljms/betterpagsanjan/issues/77",
            },
            { status: 201 },
          );
        };

        try {
          const crossOrigin = await correctionsPost(
            new Request("https://betterpagsanjan.test/api/corrections", {
              method: "POST",
              headers: {
                "content-type": "application/json",
                origin: "https://evil.example",
                "sec-fetch-site": "cross-site",
              },
              body: JSON.stringify({
                subject: "Barangay Clearance",
                details: "Updated fee posted on the hall bulletin board.",
              }),
            }),
          );
          assert.equal(crossOrigin.status, 403);

          const forgedForm = await correctionsPost(
            new Request("https://betterpagsanjan.test/api/corrections", {
              method: "POST",
              headers: {
                "content-type": "application/x-www-form-urlencoded",
              },
              body: "subject=Test&details=Cross+site+form+forged+without+origin",
            }),
          );
          assert.equal(forgedForm.status, 403);

          const badMedia = await correctionsPost(
            new Request("https://betterpagsanjan.test/api/corrections", {
              method: "POST",
              headers: { "content-type": "text/plain" },
              body: "hello",
            }),
          );
          assert.equal(badMedia.status, 415);

          const oversized = await correctionsPost(
            new Request("https://betterpagsanjan.test/api/corrections", {
              method: "POST",
              headers: {
                "content-type": "application/json",
                origin: "https://betterpagsanjan.test",
                "x-forwarded-for": "203.0.113.80",
              },
              body: JSON.stringify({
                subject: "Barangay Clearance",
                details: "a".repeat(9_000),
              }),
            }),
          );
          assert.equal(oversized.status, 413);

          delete process.env.GITHUB_CORRECTIONS_TOKEN;
          const unconfigured = await correctionsPost(
            new Request("https://betterpagsanjan.test/api/corrections", {
              method: "POST",
              headers: {
                "content-type": "application/json",
                origin: "https://betterpagsanjan.test",
                "x-forwarded-for": "203.0.113.81",
              },
              body: JSON.stringify({
                subject: "Barangay Clearance",
                details: "Official notice lists updated office hours.",
              }),
            }),
          );
          assert.equal(unconfigured.status, 503);

          process.env.GITHUB_CORRECTIONS_TOKEN = "test-github-token";
          process.env.GITHUB_CORRECTIONS_REPO = "rswlljms/betterpagsanjan";

          const honeypot = await correctionsPost(
            new Request("https://betterpagsanjan.test/api/corrections", {
              method: "POST",
              headers: {
                "content-type": "application/json",
                origin: "https://betterpagsanjan.test",
                "x-forwarded-for": "203.0.113.82",
              },
              body: JSON.stringify({
                subject: "Spam",
                details: "Spam payload filled honeypot.",
                website: "https://spam.example",
              }),
            }),
          );
          assert.equal(honeypot.status, 200);
          assert.equal(githubCalls.length, 0);

          const jsonOk = await correctionsPost(
            new Request("https://betterpagsanjan.test/api/corrections", {
              method: "POST",
              headers: {
                "content-type": "application/json",
                origin: "https://betterpagsanjan.test",
                "sec-fetch-site": "same-origin",
                "x-forwarded-for": "203.0.113.83",
              },
              body: JSON.stringify({
                kind: "verification",
                subject: "Barangay Clearance",
                pagePath: "/services/barangay-clearance",
                details:
                  "Verified office schedule posted at the barangay hall.",
                sourceUrl: "https://www.pagsanjanlaguna.com/citizenscharter",
              }),
            }),
          );
          assert.equal(jsonOk.status, 201);
          const jsonBody = await jsonOk.json();
          assert.deepEqual(jsonBody, { ok: true, reference: "BP-77" });
          assert.equal(githubCalls.length, 1);
          assert.equal(
            githubCalls[0].url,
            "https://api.github.com/repos/rswlljms/betterpagsanjan/issues",
          );

          const formOk = await correctionsPost(
            new Request("https://betterpagsanjan.test/api/corrections", {
              method: "POST",
              headers: {
                "content-type": "application/x-www-form-urlencoded",
                origin: "https://betterpagsanjan.test",
                "sec-fetch-site": "same-origin",
                "x-forwarded-for": "203.0.113.84",
              },
              body: new URLSearchParams({
                kind: "correction",
                subject: "Municipal Treasurer",
                pagePath: "/government#office-municipal-treasurer",
                details: "Office phone number updated in posted charter.",
              }).toString(),
            }),
          );
          assert.equal(formOk.status, 303);
          assert.match(
            formOk.headers.get("location") ?? "",
            /^\/suggest\?.*status=submitted.*ref=BP-78/,
          );

          // Five requests allowed per IP in 10 minutes; the sixth returns 429.
          for (let i = 0; i < 5; i++) {
            const res = await correctionsPost(
              new Request("https://betterpagsanjan.test/api/corrections", {
                method: "POST",
                headers: {
                  "content-type": "application/json",
                  origin: "https://betterpagsanjan.test",
                  "x-forwarded-for": "203.0.113.85",
                },
                body: JSON.stringify({
                  subject: "Test rate limit",
                  details:
                    "Checking sliding window enforcement on corrections.",
                }),
              }),
            );
            assert.equal(res.status, 201);
          }
          const throttled = await correctionsPost(
            new Request("https://betterpagsanjan.test/api/corrections", {
              method: "POST",
              headers: {
                "content-type": "application/json",
                origin: "https://betterpagsanjan.test",
                "x-forwarded-for": "203.0.113.85",
              },
              body: JSON.stringify({
                subject: "Test rate limit",
                details: "Sixth submission should be rate limited.",
              }),
            }),
          );
          assert.equal(throttled.status, 429);
          assert.ok(Number(throttled.headers.get("retry-after")) >= 1);
        } finally {
          globalThis.fetch = provider;
          if (prevToken === undefined)
            delete process.env.GITHUB_CORRECTIONS_TOKEN;
          else process.env.GITHUB_CORRECTIONS_TOKEN = prevToken;
          if (prevRepo === undefined)
            delete process.env.GITHUB_CORRECTIONS_REPO;
          else process.env.GITHUB_CORRECTIONS_REPO = prevRepo;
        }
      },
    );
  } finally {
    globalThis.fetch = originalFetch;
    if (prevKey === undefined) delete process.env.LLM_API_KEY;
    else process.env.LLM_API_KEY = prevKey;
    if (prevModel === undefined) delete process.env.LLM_MODEL;
    else process.env.LLM_MODEL = prevModel;
    if (prevVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = prevVercel;
  }

  console.log("Assistant rate-limit check");
  for (const name of passed) console.log(`  ok  ${name}`);
  console.log(`\n${passed.length} check(s) passed.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
