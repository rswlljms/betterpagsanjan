import { services } from "@/data/services";
import { findAskMatches } from "@/lib/ask-search";
import { summarizeService } from "@/lib/ask-summary";
import { clientIp, createRateLimiter } from "@/lib/rate-limit";
import { searchIndex } from "@/lib/search";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const MAX_MESSAGE_LENGTH = 500;
const MAX_BODY_BYTES = 4_096;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 10;

const fallback = {
  mode: "fallback",
  emergency: false,
  matches: [],
  reply: null,
};

/**
 * Per-instance rate limit, sized for the Vercel deployment: ten questions
 * a minute from one address, with memory bounded so a long-lived instance
 * cannot grow a bucket per visitor. See lib/rate-limit.ts for why this is
 * not a global quota on serverless.
 */
const rateLimiter = createRateLimiter({
  windowMs: RATE_LIMIT_WINDOW_MS,
  max: RATE_LIMIT_MAX,
});

function isAllowedOrigin(request: Request): boolean {
  const fetchSite = request.headers.get("sec-fetch-site")?.trim().toLowerCase();
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return false;
  }

  const origin = request.headers.get("origin")?.trim();
  if (!origin) return true;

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

function isJsonContentType(request: Request): boolean {
  const raw = request.headers.get("content-type")?.trim().toLowerCase();
  if (!raw) return false;
  const mediaType = raw.split(";")[0]?.trim();
  return mediaType === "application/json";
}

async function readBoundedJson(
  request: Request,
): Promise<
  { status: "ok"; data: unknown } | { status: "too_large" | "invalid" }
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
    return { status: "ok", data: JSON.parse(text) as unknown };
  } catch {
    return { status: "invalid" };
  }
}

/**
 * POST /api/ask — local message lookup or an explicit Gemini summary of a
 * selected service. Only the second form may contact a provider.
 *
 * Env (never committed, see .gitignore):
 *   LLM_API_KEY  Google AI Studio key (required for AI mode)
 *   LLM_MODEL    e.g. gemini-3.5-flash-lite (default)
 *
 * Both forms return { mode, emergency, matches, reply }. The client keeps
 * local results visible while a summary is pending or unavailable.
 */
export async function POST(request: Request) {
  // Reject cross-site browser requests and non-JSON simple POSTs before
  // consuming rate-limit slots or buffering request bodies.
  if (!isAllowedOrigin(request)) {
    return Response.json(fallback, { status: 403 });
  }
  if (!isJsonContentType(request)) {
    return Response.json(fallback, { status: 415 });
  }

  const limit = rateLimiter(clientIp(request));
  if (!limit.allowed) {
    return Response.json(fallback, {
      status: 429,
      headers: { "Retry-After": String(limit.retryAfterSeconds) },
    });
  }

  const parsed = await readBoundedJson(request);
  if (parsed.status === "too_large") {
    return Response.json(fallback, { status: 413 });
  }
  if (
    parsed.status !== "ok" ||
    !parsed.data ||
    typeof parsed.data !== "object"
  ) {
    return Response.json(fallback, { status: 400 });
  }
  const body = parsed.data as Record<string, unknown>;
  const fieldCount = Object.keys(body).length;

  // Use the same relevance threshold as the offline suggestions. Emergency
  // replies use the local contact list only, even with a configured model.
  if (fieldCount === 1 && typeof body.message === "string") {
    const message = body.message
      .replace(/[\r\n\u0000-\u001f]+/g, " ")
      .trim()
      .slice(0, MAX_MESSAGE_LENGTH);
    if (!message) return Response.json(fallback, { status: 400 });
    return Response.json({ ...fallback, ...findAskMatches(message) });
  }

  // Reject mixed message/summary bodies. Resolve the content locally so
  // neither the user's question nor a client-supplied guide reaches Gemini.
  const { serviceId, section, language } = body;
  if (
    fieldCount !== 3 ||
    typeof serviceId !== "string" ||
    (section !== "overview" &&
      section !== "requirements" &&
      section !== "steps" &&
      section !== "fees") ||
    (language !== "en" && language !== "fil")
  ) {
    return Response.json(fallback, { status: 400 });
  }
  const service = services.find((item) => item.id === serviceId);
  if (!service) return Response.json(fallback, { status: 400 });

  const matches = searchIndex.filter(
    (record) => record.id === `service-${service.id}`,
  );
  const local = { ...fallback, matches };
  const summary = await summarizeService(
    service,
    section,
    language,
    request.signal,
  );
  return Response.json(summary ? { ...local, mode: "ai", ...summary } : local);
}
