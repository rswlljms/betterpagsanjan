import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText } from "ai";
import { isEmergencyQuery } from "@/lib/ask";
import { clientIp, createRateLimiter } from "@/lib/rate-limit";
import {
  emergencyMatches,
  searchIndex,
  searchRecordsRanked,
} from "@/lib/search";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const MAX_MESSAGE_LENGTH = 500;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 10;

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

/**
 * Guardrail prompt (AGENTS.md §16, §48). The model answers ONLY from the
 * retrieved pages below — never from its own knowledge of Pagsanjan,
 * fees, officials, or procedures.
 */
const SYSTEM_PROMPT = `You answer questions about Pagsanjan, Laguna using ONLY the site pages given in each request.

Rules:
- Use only the provided pages. Never state fees, requirements, officials, phone numbers, deadlines, statistics, or procedures that are not in them.
- If the question is not about Pagsanjan civic information, or the pages do not answer it, refuse briefly: say it is outside what you cover and point to the site's Search page. Never answer off-topic questions from your own knowledge.
- Keep replies short (2-4 sentences) in plain language. Cite page titles by name so the UI can link them.
- Reply in the user's language (English or Filipino).
- Do not provide telephone numbers. Direct people to the linked source for contact details.`;

/**
 * POST /api/ask — grounded civic answers over Gemini (free tier).
 *
 * Env (never committed, see .gitignore):
 *   LLM_API_KEY  Google AI Studio key (required for AI mode)
 *   LLM_MODEL    e.g. gemini-3.6-flash (default)
 *
 * Valid requests respond with { mode, emergency, matches, reply } so the
 * widget can fall back to deterministic replies when the model is
 * unavailable, over quota, or unconfigured — users never see errors.
 */
export async function POST(request: Request) {
  const limit = rateLimiter(clientIp(request));
  if (!limit.allowed) {
    return Response.json(
      { mode: "fallback", emergency: false, matches: [], reply: null },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      },
    );
  }

  const body = (await request.json().catch(() => null)) as {
    message?: unknown;
  } | null;
  const message =
    typeof body?.message === "string"
      ? body.message.trim().slice(0, MAX_MESSAGE_LENGTH)
      : "";
  if (message === "") {
    return Response.json(
      { mode: "fallback", emergency: false, matches: [], reply: null },
      { status: 400 },
    );
  }

  const emergency = isEmergencyQuery(message);
  // Use the same relevance threshold as the offline suggestions.
  const matches = emergency
    ? emergencyMatches(message)
    : searchRecordsRanked(searchIndex, message, 4, 30);
  const context = matches.filter(
    (record) => record.verification?.status !== "pending",
  );

  // Emergency replies use the local contact list only, even with a configured model.
  if (emergency || context.length === 0) {
    return Response.json({ mode: "fallback", emergency, matches, reply: null });
  }

  const apiKey = process.env.LLM_API_KEY;
  if (!apiKey) {
    return Response.json({ mode: "fallback", emergency, matches, reply: null });
  }

  try {
    // The key is passed explicitly: the SDK's default env name
    // (GOOGLE_GENERATIVE_AI_API_KEY) differs from this project's
    // LLM_API_KEY, and the default must never silently win.
    const gemini = createGoogleGenerativeAI({ apiKey });
    const { text } = await generateText({
      model: gemini(process.env.LLM_MODEL ?? "gemini-3.6-flash"),
      system: SYSTEM_PROMPT,
      prompt: `Question: ${message}\n\nSite pages:\n${context.map((record) => `- ${record.title} (${record.href}): ${record.description}`).join("\n")}`,
      maxOutputTokens: 1024,
      temperature: 0,
    });
    return Response.json({
      mode: "ai",
      emergency,
      matches,
      reply: text.trim(),
    });
  } catch (error) {
    // Server terminal only — never sent to the client, since provider
    // errors can contain request details.
    console.error(
      "[ask] Gemini call failed:",
      error instanceof Error ? error.message : String(error),
    );
    return Response.json({ mode: "fallback", emergency, matches, reply: null });
  }
}
