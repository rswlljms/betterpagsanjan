import {
  formatCorrectionIssue,
  isCorrectionKind,
  resolveCorrectionsRepo,
  sanitizeSingleLine,
  sanitizeSitePath,
  validateCorrectionSubmission,
  CORRECTION_LIMITS,
} from "@/lib/corrections";
import { clientIp, createRateLimiter } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const maxDuration = 15;

const MAX_BODY_BYTES = 8_192;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1_000;
const RATE_LIMIT_MAX = 5;
const GITHUB_TIMEOUT_MS = 10_000;

/**
 * Per-instance submission limiter (AGENTS.md §47): five submissions per IP
 * every ten minutes. See lib/rate-limit.ts for the serverless caveat.
 */
const rateLimiter = createRateLimiter({
  windowMs: RATE_LIMIT_WINDOW_MS,
  max: RATE_LIMIT_MAX,
});

type RequestMode = "json" | "form";

function detectRequestMode(request: Request): RequestMode | null {
  const raw = request.headers.get("content-type")?.trim().toLowerCase();
  if (!raw) return null;
  const mediaType = raw.split(";")[0]?.trim();
  if (mediaType === "application/json") return "json";
  if (mediaType === "application/x-www-form-urlencoded") return "form";
  return null;
}

function isAllowedOrigin(request: Request, mode: RequestMode): boolean {
  const fetchSite = request.headers.get("sec-fetch-site")?.trim().toLowerCase();
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return false;
  }

  const origin = request.headers.get("origin")?.trim();
  if (!origin) {
    // Form-encoded POSTs are CORS simple requests; require either Origin or
    // Sec-Fetch-Site: same-origin so cross-site HTML forms cannot forge them.
    return mode === "json" || fetchSite === "same-origin";
  }

  let originUrl: URL;
  try {
    originUrl = new URL(origin);
  } catch {
    return false;
  }

  const expectedHost = (
    request.headers.get("x-forwarded-host")?.split(",")[0] ??
    request.headers.get("host") ??
    new URL(request.url).host
  )
    .trim()
    .toLowerCase();

  return Boolean(expectedHost) && originUrl.host.toLowerCase() === expectedHost;
}

async function readBoundedText(
  request: Request,
): Promise<
  { status: "ok"; text: string } | { status: "too_large" | "invalid" }
> {
  const contentLength = request.headers.get("content-length");
  if (contentLength !== null) {
    const declared = Number(contentLength);
    if (
      !Number.isFinite(declared) ||
      declared < 0 ||
      declared > MAX_BODY_BYTES
    ) {
      return { status: "too_large" };
    }
  }

  if (!request.body) return { status: "invalid" };

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_BODY_BYTES) {
        await reader.cancel().catch(() => {});
        return { status: "too_large" };
      }
      chunks.push(value);
    }
  } catch {
    return { status: "invalid" };
  }

  const combined = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(combined);
    return { status: "ok", text };
  } catch {
    return { status: "invalid" };
  }
}

function parsePayload(text: string, mode: RequestMode): unknown {
  if (mode === "json") {
    try {
      return JSON.parse(text) as unknown;
    } catch {
      return null;
    }
  }

  const params = new URLSearchParams(text);
  return {
    kind: params.get("kind") ?? "",
    subject: params.get("subject") ?? "",
    pagePath: params.get("pagePath") ?? "",
    details: params.get("details") ?? "",
    sourceName: params.get("sourceName") ?? "",
    sourceUrl: params.get("sourceUrl") ?? "",
    website: params.get("website") ?? "",
  };
}

function redirectToSuggest(
  params: Record<string, string | undefined>,
  headers?: HeadersInit,
): Response {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  const location =
    search.size > 0 ? `/suggest?${search.toString()}` : "/suggest";
  const responseHeaders = new Headers(headers);
  responseHeaders.set("Location", location);
  return new Response(null, { status: 303, headers: responseHeaders });
}

function contextParams(raw: unknown): Record<string, string | undefined> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const record = raw as Record<string, unknown>;
  const subject = sanitizeSingleLine(
    record.subject,
    CORRECTION_LIMITS.maxSubject,
  );
  const path = sanitizeSitePath(record.pagePath);
  const kind = isCorrectionKind(record.kind) ? record.kind : undefined;
  return {
    subject: subject || undefined,
    path,
    kind: kind && kind !== "correction" ? kind : undefined,
  };
}

/**
 * POST /api/corrections — receives on-site suggestions and corrections from
 * `/suggest` and files a formatted maintainer issue via the GitHub Issues API.
 * Residents stay on BetterPagsanjan and never need a GitHub account.
 *
 * Env (server-side only, never NEXT_PUBLIC_):
 *   GITHUB_CORRECTIONS_TOKEN  Fine-grained PAT with Issues: Read & write
 *   GITHUB_CORRECTIONS_REPO   Optional `owner/repo` (defaults to site.repository)
 */
export async function POST(request: Request) {
  const mode = detectRequestMode(request);
  if (!mode) {
    return Response.json(
      {
        ok: false,
        code: "unsupported_media_type",
        error: "Unsupported format.",
      },
      { status: 415 },
    );
  }

  if (!isAllowedOrigin(request, mode)) {
    return Response.json(
      {
        ok: false,
        code: "forbidden",
        error: "Cross-site requests are blocked.",
      },
      { status: 403 },
    );
  }

  const limit = rateLimiter(clientIp(request));
  if (!limit.allowed) {
    const retryHeaders = { "Retry-After": String(limit.retryAfterSeconds) };
    if (mode === "form") {
      return redirectToSuggest({ status: "rate_limited" }, retryHeaders);
    }
    return Response.json(
      {
        ok: false,
        code: "rate_limited",
        error:
          "Too many submissions from this connection. Please wait a few minutes and try again.",
      },
      { status: 429, headers: retryHeaders },
    );
  }

  const rawBody = await readBoundedText(request);
  if (rawBody.status === "too_large") {
    if (mode === "form") {
      return redirectToSuggest({ status: "invalid", field: "details" });
    }
    return Response.json(
      {
        ok: false,
        code: "too_large",
        error: "Submission is too large. Keep details under 2,000 characters.",
      },
      { status: 413 },
    );
  }
  if (rawBody.status !== "ok") {
    if (mode === "form") {
      return redirectToSuggest({ status: "invalid" });
    }
    return Response.json(
      { ok: false, code: "invalid", error: "Invalid request payload." },
      { status: 400 },
    );
  }

  const parsed = parsePayload(rawBody.text, mode);
  const context = contextParams(parsed);
  const validation = validateCorrectionSubmission(parsed);
  if (!validation.ok) {
    if (mode === "form") {
      return redirectToSuggest({
        ...context,
        status: "invalid",
        field: validation.field,
      });
    }
    return Response.json(
      {
        ok: false,
        code: "invalid",
        field: validation.field,
        error: validation.error,
      },
      { status: 400 },
    );
  }

  if (validation.spam) {
    if (mode === "form") {
      return redirectToSuggest({ ...context, status: "submitted" });
    }
    return Response.json({ ok: true, reference: "BP-RECEIVED" });
  }

  const token = process.env.GITHUB_CORRECTIONS_TOKEN?.trim();
  if (!token) {
    if (mode === "form") {
      return redirectToSuggest({ ...context, status: "unavailable" });
    }
    return Response.json(
      {
        ok: false,
        code: "not_configured",
        error: "Online form delivery is not enabled on this deployment yet.",
      },
      { status: 503 },
    );
  }

  const repo = resolveCorrectionsRepo(process.env.GITHUB_CORRECTIONS_REPO);
  const issue = formatCorrectionIssue(validation.data);
  const signal =
    typeof AbortSignal.any === "function"
      ? AbortSignal.any([
          request.signal,
          AbortSignal.timeout(GITHUB_TIMEOUT_MS),
        ])
      : AbortSignal.timeout(GITHUB_TIMEOUT_MS);

  try {
    const upstream = await fetch(
      `https://api.github.com/repos/${repo}/issues`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          "Content-Type": "application/json",
          "User-Agent": "BetterPagsanjan-Corrections",
        },
        body: JSON.stringify({ title: issue.title, body: issue.body }),
        signal,
      },
    );

    if (!upstream.ok) {
      if (mode === "form") {
        return redirectToSuggest({ ...context, status: "error" });
      }
      return Response.json(
        {
          ok: false,
          code: "delivery_failed",
          error:
            "Could not deliver your suggestion right now. Please try again in a moment.",
        },
        { status: 502 },
      );
    }

    const created = (await upstream.json().catch(() => null)) as {
      number?: unknown;
    } | null;
    const reference =
      typeof created?.number === "number" && Number.isInteger(created.number)
        ? `BP-${created.number}`
        : undefined;

    if (mode === "form") {
      return redirectToSuggest({
        ...context,
        status: "submitted",
        ref: reference,
      });
    }
    return Response.json({ ok: true, reference }, { status: 201 });
  } catch {
    if (mode === "form") {
      return redirectToSuggest({ ...context, status: "error" });
    }
    return Response.json(
      {
        ok: false,
        code: "delivery_failed",
        error:
          "Could not deliver your suggestion right now. Please try again in a moment.",
      },
      { status: 502 },
    );
  }
}
