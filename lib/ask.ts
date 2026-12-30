/**
 * Shared Ask-assistant helpers (AGENTS.md §16).
 *
 * Emergency detection runs identically on the client (chat widget) and the
 * server (/api/ask) so urgent questions always surface 911 first no matter
 * which reply path answers.
 */

import { getSource } from "@/data/sources";
import type { GovernmentService } from "@/types/civic";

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
  "ambulansiya",
  "accident",
  "accidents",
  "aksidente",
  "naaksidente",
  "saklolo",
  "sagip",
  "drowning",
  "nalulunod",
  "nabangga",
  "nasagasaan",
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

export const DEFAULT_LLM_MODEL = "gemini-3.5-flash-lite";

/** Blank or whitespace-only LLM_MODEL values (e.g. from .env.example) fall back to the default. */
export function resolveLlmModel(
  raw: string | undefined,
  onVercel = process.env.VERCEL === "1",
): string {
  const model = raw?.trim();
  // Vercel still sets the previous default for the original free-form chat.
  if (onVercel && model === "gemini-3.6-flash") return DEFAULT_LLM_MODEL;
  return model || DEFAULT_LLM_MODEL;
}

export function isEmergencyQuery(query: string): boolean {
  // Match whole words so "bahay" (house) doesn't trigger "baha" (flood).
  const words = query.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  return (
    words.some((word) => emergencyKeywords.includes(word)) ||
    /^(?:tulong(?: po)?|help me)(?: please)?$/.test(words.join(" ")) ||
    /\b(?:can(?:not|['’]?t) breathe|hirap huminga|walang malay|burning (?:house|building))\b/i.test(
      query,
    )
  );
}

export type AskSection = "overview" | "requirements" | "steps" | "fees";

/** Use the same evidence checks for the summary button and the API. */
export function canSummarize(
  service: GovernmentService,
  section: AskSection,
): boolean {
  const { verification } = service;
  const source = verification.sourceId && getSource(verification.sourceId);
  if (
    verification.status !== "verified" ||
    !source ||
    (source.sourceType !== "government" && source.sourceType !== "statute") ||
    !verification.sourceUrl?.trim() ||
    !verification.verifiedAt?.trim()
  ) {
    return false;
  }
  // Keep conditions attached to their original items in the local checklist.
  if (
    section === "requirements" &&
    service.requirements?.some((item) =>
      /\b(if|when|depending|applicable|for children|for buildings)\b/i.test(
        item,
      ),
    )
  )
    return false;
  if (section === "overview") return Boolean(service.description.trim());
  return (
    service[section]?.some((item) =>
      (typeof item === "string" ? item : item.description).trim(),
    ) ?? false
  );
}
