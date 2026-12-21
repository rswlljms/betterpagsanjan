/**
 * Shared Ask-assistant helpers (AGENTS.md §16).
 *
 * Emergency detection runs identically on the client (chat widget) and the
 * server (/api/ask) so urgent questions always surface 911 first no matter
 * which reply path answers.
 */

/** Queries that should surface emergency numbers first — 911 always first. */
export const emergencyKeywords = [
  "911",
  "emergency",
  "emergencies",
  "hotline",
  "hotlines",
  "police",
  "pnp",
  "fire",
  "bfp",
  "disaster",
  "rescue",
  "ambulance",
  "ambulansya",
  "sunog",
  "pulis",
  "bumbero",
  "emerhensiya",
  "flood",
  "baha",
  "binaha",
  "pagbaha",
  "bumabaha",
  "nasusunog",
  "flooded",
  "flooding",
  "emergencyhotline",
  "emergency911",
  "typhoon",
  "bagyo",
  "earthquake",
  "lindol",
  "mdrrmo",
  "evacuation",
];

export const DEFAULT_LLM_MODEL = "gemini-3.6-flash";

/** Blank or whitespace-only LLM_MODEL values (e.g. from .env.example) fall back to the default. */
export function resolveLlmModel(raw: string | undefined): string {
  return raw?.trim() || DEFAULT_LLM_MODEL;
}

export function isEmergencyQuery(query: string): boolean {
  // Match whole words so "bahay" (house) doesn't trigger "baha" (flood).
  const words = query.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  return words.some((word) => emergencyKeywords.includes(word));
}
