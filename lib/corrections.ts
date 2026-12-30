import { site } from "@/data/site";

export type CorrectionKind = "correction" | "verification" | "suggestion";

export interface CorrectionKindOption {
  value: CorrectionKind;
  label: string;
  hint: string;
  prefix: string;
}

export const CORRECTION_KINDS: readonly CorrectionKindOption[] = [
  {
    value: "correction",
    label: "Fix outdated or wrong details",
    hint: "Fees, requirements, contacts, dates, or office info changed.",
    prefix: "Correction",
  },
  {
    value: "verification",
    label: "Share an official source for a pending page",
    hint: "Point to an official document, ordinance, charter, or posted notice.",
    prefix: "Verification",
  },
  {
    value: "suggestion",
    label: "Suggest missing info or an improvement",
    hint: "Propose a missing service, facility, or clearer explanation.",
    prefix: "Suggestion",
  },
] as const;

export const CORRECTION_LIMITS = {
  minSubject: 2,
  maxSubject: 120,
  maxPath: 200,
  minDetails: 10,
  maxDetails: 2_000,
  maxSourceName: 160,
  maxSourceUrl: 500,
} as const;

export interface CorrectionTarget {
  /** Short page or record name pre-filled on /suggest. */
  subject: string;
  /** Site-relative path (e.g. "/services/barangay-clearance"). */
  path: string;
  /** Defaults to "correction"; pending notices use "verification". */
  kind?: CorrectionKind;
}

export interface ValidatedCorrection {
  kind: CorrectionKind;
  subject: string;
  pagePath?: string;
  details: string;
  sourceName?: string;
  sourceUrl?: string;
}

export type CorrectionValidationResult =
  | { ok: true; spam: true }
  | { ok: true; spam: false; data: ValidatedCorrection }
  | { ok: false; field: string; error: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REPO_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const SITE_PATH_PATTERN = /^\/(?!\/)[^\s\\]*$/;

export function isCorrectionKind(value: unknown): value is CorrectionKind {
  return (
    value === "correction" || value === "verification" || value === "suggestion"
  );
}

export function sanitizeSingleLine(raw: unknown, max: number): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export function sanitizeMultiline(raw: unknown, max: number): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim()
    .slice(0, max);
}

export function sanitizeSitePath(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.replace(/[\u0000-\u001f\u007f]+/g, "").trim();
  if (!trimmed || trimmed.length > CORRECTION_LIMITS.maxPath) return undefined;
  if (!SITE_PATH_PATTERN.test(trimmed)) return undefined;
  return trimmed;
}

export function resolveCorrectionsEmail(raw?: string): string | undefined {
  const value = raw?.trim();
  if (!value || !EMAIL_PATTERN.test(value)) return undefined;
  return value;
}

/**
 * Optional public email alias (e.g. Cloudflare Email Routing such as
 * `corrections@<domain>`). Shown as an optional email contact on `/suggest`.
 */
export const correctionsEmail = resolveCorrectionsEmail(
  process.env.NEXT_PUBLIC_CORRECTIONS_EMAIL,
);

/**
 * Build an internal `/suggest` URL pre-filled with the current page context.
 * Never redirects residents off-site to GitHub.
 */
export function getSuggestionHref(target?: Partial<CorrectionTarget>): string {
  if (!target) return "/suggest";
  const params = new URLSearchParams();
  const subject = sanitizeSingleLine(
    target.subject,
    CORRECTION_LIMITS.maxSubject,
  );
  const path = sanitizeSitePath(target.path);
  if (subject) params.set("subject", subject);
  if (path) params.set("path", path);
  if (target.kind && target.kind !== "correction") {
    params.set("kind", target.kind);
  }
  const query = params.toString();
  return query ? `/suggest?${query}` : "/suggest";
}

/**
 * Resolve `owner/repo` for server-side issue intake. Validates strictly so an
 * env misconfiguration cannot alter the GitHub API URL path.
 */
export function resolveCorrectionsRepo(raw?: string): string {
  const configured = raw?.trim();
  if (configured && REPO_PATTERN.test(configured)) return configured;
  const fallback = new URL(site.repository).pathname.replace(/^\/+|\/+$/g, "");
  return REPO_PATTERN.test(fallback) ? fallback : "rswlljms/betterpagsanjan";
}

export function correctionReviewNotice(repo?: string): string {
  // Only the project's dedicated feedback repository was verified as private.
  return resolveCorrectionsRepo(repo).toLowerCase() ===
    "rswlljms/betterpagsanjan-feedback"
    ? "BetterPagsanjan volunteers review your suggestion privately."
    : "BetterPagsanjan volunteers review your suggestion on GitHub, where it may be publicly visible.";
}

export function validateCorrectionSubmission(
  raw: unknown,
): CorrectionValidationResult {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      ok: false,
      field: "form",
      error: "Please fill out the form before submitting.",
    };
  }

  const record = raw as Record<string, unknown>;

  // Honeypot: bots often fill hidden fields; silently accept without storing.
  if (typeof record.website === "string" && record.website.trim().length > 0) {
    return { ok: true, spam: true };
  }

  const rawKind =
    typeof record.kind === "string" && record.kind.trim()
      ? record.kind.trim()
      : "correction";
  if (!isCorrectionKind(rawKind)) {
    return {
      ok: false,
      field: "kind",
      error: "Choose what kind of suggestion or correction you are sending.",
    };
  }

  const subject = sanitizeSingleLine(
    record.subject,
    CORRECTION_LIMITS.maxSubject,
  );
  if (subject.length < CORRECTION_LIMITS.minSubject) {
    return {
      ok: false,
      field: "subject",
      error: "Enter the page or topic name (at least 2 characters).",
    };
  }

  const rawPath =
    typeof record.pagePath === "string" ? record.pagePath.trim() : "";
  let pagePath: string | undefined;
  if (rawPath) {
    pagePath = sanitizeSitePath(rawPath);
    if (!pagePath) {
      return {
        ok: false,
        field: "pagePath",
        error:
          "Page path must start with / (for example, /services/barangay-clearance).",
      };
    }
  }

  const details = sanitizeMultiline(
    record.details,
    CORRECTION_LIMITS.maxDetails,
  );
  if (details.length < CORRECTION_LIMITS.minDetails) {
    return {
      ok: false,
      field: "details",
      error:
        "Describe what needs updating or verifying (at least 10 characters).",
    };
  }

  const sourceName =
    sanitizeSingleLine(record.sourceName, CORRECTION_LIMITS.maxSourceName) ||
    undefined;

  const rawSourceUrl =
    typeof record.sourceUrl === "string" ? record.sourceUrl.trim() : "";
  let sourceUrl: string | undefined;
  if (rawSourceUrl) {
    if (rawSourceUrl.length > CORRECTION_LIMITS.maxSourceUrl) {
      return {
        ok: false,
        field: "sourceUrl",
        error: "Source link must be 500 characters or fewer.",
      };
    }
    try {
      const parsed = new URL(rawSourceUrl);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        return {
          ok: false,
          field: "sourceUrl",
          error: "Source link must start with https:// or http://.",
        };
      }
      sourceUrl = parsed.toString();
    } catch {
      return {
        ok: false,
        field: "sourceUrl",
        error: "Enter a valid source link starting with https:// or http://.",
      };
    }
  }

  return {
    ok: true,
    spam: false,
    data: {
      kind: rawKind,
      subject,
      pagePath,
      details,
      sourceName,
      sourceUrl,
    },
  };
}

function neutralizeMentions(text: string): string {
  return text.replace(/@([A-Za-z0-9])/g, "@\u200B$1");
}

function escapeInlineCode(text: string): string {
  return neutralizeMentions(text).replace(/`/g, "'");
}

function escapeFencedBlock(text: string): string {
  return neutralizeMentions(text).replace(/```/g, "'''");
}

/**
 * Format a validated submission as a safe Markdown issue for maintainer review.
 * Untrusted text is fenced and `@mentions` are neutralized to prevent ping
 * spam, cross-reference injection, or embedded tracking images.
 */
export function formatCorrectionIssue(data: ValidatedCorrection): {
  title: string;
  body: string;
} {
  const option =
    CORRECTION_KINDS.find((item) => item.value === data.kind) ??
    CORRECTION_KINDS[0];
  const safeSubject = neutralizeMentions(data.subject);
  const title = `[${option.prefix}] ${safeSubject}`.slice(0, 160);

  const lines = [
    "Submitted through the BetterPagsanjan `/suggest` form.",
    "",
    `- **Type:** ${option.label}`,
    `- **Topic:** \`${escapeInlineCode(data.subject)}\``,
    `- **Page:** \`${escapeInlineCode(data.pagePath ?? "Not specified")}\``,
    "",
    "## Details",
    "",
    "```text",
    escapeFencedBlock(data.details),
    "```",
    "",
    "## Source cited by submitter",
    "",
    `- **Source name:** \`${escapeInlineCode(data.sourceName ?? "Not provided")}\``,
    `- **Source URL:** \`${escapeInlineCode(data.sourceUrl ?? "Not provided")}\``,
    "",
    "---",
    "_Editorial queue item for independent BetterPagsanjan maintainers. Verify against authoritative sources before editing. Never publish unverified details._",
  ];

  return { title, body: lines.join("\n") };
}
