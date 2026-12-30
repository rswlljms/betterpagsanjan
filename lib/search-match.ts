import { isEmergencyQuery } from "./ask";
import { normalizeBarangayQuery } from "./format";
import type { GovernmentService, SourceRecord } from "@/types/civic";
import type { SearchRecord } from "./search";

/** Filler words stripped before question-tolerant ranking (EN + Filipino). */
const stopwords = new Set([
  "how",
  "what",
  "where",
  "when",
  "who",
  "which",
  "do",
  "does",
  "did",
  "is",
  "are",
  "was",
  "were",
  "am",
  "be",
  "can",
  "could",
  "would",
  "should",
  "i",
  "me",
  "my",
  "we",
  "you",
  "your",
  "the",
  "a",
  "an",
  "and",
  "or",
  "to",
  "of",
  "in",
  "on",
  "for",
  "get",
  "got",
  "need",
  "needs",
  "want",
  "please",
  "tell",
  "give",
  "know",
  "about",
  "it",
  "this",
  "that",
  "there",
  "with",
  "from",
  "paano",
  "ano",
  "ang",
  "ng",
  "mga",
  "sa",
  "ko",
  "nang",
  "ay",
  "ba",
  "po",
  "saan",
  "magkano",
  "kumuha",
  "makakuha",
  "ako",
  "puwede",
  "pwede",
  "kailangan",
  "para",
  "magbabayad",
  "magbayad",
  "may",
  "na",
]);

type Matchable = Pick<
  SearchRecord,
  "id" | "title" | "description" | "keywords" | "documentNumber"
>;

export function foldAccents(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export interface HighlightSegment {
  text: string;
  match: boolean;
}

/**
 * Splits `text` into plain and matched runs for the meaningful terms in
 * `query`, matching accent-insensitively (e.g. "binan" highlights "Biñan")
 * without touching HTML strings.
 */
export function highlightSegments(
  text: string,
  query: string,
): HighlightSegment[] {
  const rawTerms = tokens(query);
  const meaningful = rawTerms.filter((term) => !stopwords.has(term));
  const terms = (meaningful.length ? meaningful : rawTerms)
    .filter((term) => term.length > 1)
    .sort((a, b) => b.length - a.length);
  if (!terms.length || !text) return [{ text, match: false }];

  // Build an accent-folded string alongside a map back to original UTF-16 indices.
  const chars = Array.from(text);
  let folded = "";
  const charStarts: number[] = [];
  const charEnds: number[] = [];
  let offset = 0;
  for (const ch of chars) {
    const piece = foldAccents(ch);
    for (let i = 0; i < piece.length; i++) {
      charStarts.push(offset);
      charEnds.push(offset + ch.length);
    }
    folded += piece;
    offset += ch.length;
  }

  const ranges: [number, number][] = [];
  for (const term of terms) {
    let from = 0;
    while (from < folded.length) {
      const idx = folded.indexOf(term, from);
      if (idx === -1) break;
      const start = charStarts[idx];
      const end = charEnds[idx + term.length - 1];
      if (start !== undefined && end !== undefined) {
        ranges.push([start, end]);
      }
      from = idx + term.length;
    }
  }
  if (!ranges.length) return [{ text, match: false }];

  ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const merged: [number, number][] = [];
  for (const [start, end] of ranges) {
    const prev = merged[merged.length - 1];
    if (prev && start <= prev[1]) {
      prev[1] = Math.max(prev[1], end);
    } else {
      merged.push([start, end]);
    }
  }

  const segments: HighlightSegment[] = [];
  let cursor = 0;
  for (const [start, end] of merged) {
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start), match: false });
    }
    segments.push({ text: text.slice(start, end), match: true });
    cursor = end;
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), match: false });
  }
  return segments;
}

function tokens(query: string) {
  // Keep internal separators so ordinance numbers and project IDs stay precise.
  const normalized = normalizeBarangayQuery(foldAccents(query));
  return [
    ...new Set(
      normalized.match(/[\p{L}\p{N}]+(?:[.\-/'’+][\p{L}\p{N}]+)*/gu) ?? [],
    ),
  ];
}

export function searchTerms(query: string) {
  return tokens(query).filter((term) => !stopwords.has(term));
}

export function isRelatedSearch(service: GovernmentService, terms: string[]) {
  return (
    service.relatedSearches?.some((phrase) =>
      searchTerms(phrase).every((term) => terms.includes(term)),
    ) ?? false
  );
}

export function isDocumentNumber(term: string) {
  return /^\d+-\d{4}$/.test(term);
}

export function matchesDocumentNumber(text: string, term: string) {
  return text.match(/\b\d+-\d{4}\b/g)?.includes(term) ?? false;
}

function rank<T extends Matchable>(
  records: T[],
  terms: string[],
  requireAll: boolean,
  minScore: number,
) {
  if (!terms.length) return [];
  const scored: { record: T; score: number }[] = [];
  for (const record of records) {
    const title = foldAccents(record.title);
    const keywords = foldAccents(record.keywords.join(" "));
    const description = foldAccents(record.description);
    let score = 0;
    for (const term of terms) {
      if (isDocumentNumber(term)) {
        if (
          record.documentNumber &&
          matchesDocumentNumber(record.documentNumber, term)
        )
          score += 100;
        else if (
          matchesDocumentNumber(`${title} ${keywords} ${description}`, term)
        )
          score += 20;
        else {
          score = 0;
          break;
        }
      } else if (/^barangay-ii?$/.test(term)) {
        if (title.startsWith(term.replace("-", " ") + " ")) score += 100;
        else {
          score = 0;
          break;
        }
      } else if (title === term || title.startsWith(term + " ")) score += 50;
      else if (title.startsWith(term)) score += 40;
      else if (title.includes(term)) score += 30;
      else if (keywords.includes(term)) score += 20;
      else if (description.includes(term)) score += 10;
      else if (requireAll) {
        score = 0;
        break;
      }
    }
    if (score >= Math.max(1, minScore)) scored.push({ record, score });
  }
  return scored.sort((a, b) => b.score - a.score).map(({ record }) => record);
}

export function searchRecordsRanked<T extends Matchable>(
  records: T[],
  query: string,
  limit = 4,
  minScore = 0,
): T[] {
  const terms = searchTerms(query).filter(
    (term) => term.length > 2 || term === "id",
  );
  return rank(records, terms, false, minScore).slice(0, limit);
}

export function searchRecords<T extends Matchable>(
  records: T[],
  query: string,
): T[] {
  const terms = tokens(query);
  const exact = rank(records, terms, true, 1);
  let matches = exact;
  if (!matches.length && !terms.some((term) => /\d/.test(term))) {
    // Prefer all meaningful terms over broad suggestions for a single word.
    const meaningful = terms.filter((term) => !stopwords.has(term));
    matches = rank(records, meaningful, true, 10);
    if (!matches.length) matches = searchRecordsRanked(records, query, 8, 20);
  }
  if (isEmergencyQuery(query)) {
    const emergency = records.find((record) => record.id === "page-emergency");
    if (emergency)
      return [emergency, ...matches.filter((record) => record !== emergency)];
  }
  return matches;
}

export function searchServices(services: GovernmentService[], query: string) {
  if (!query.trim()) return services;
  const records = services.map((service) => ({
    ...service,
    keywords: [
      ...(service.aliases ?? []),
      ...(service.relatedSearches ?? []),
      service.office?.name ?? "",
    ],
  }));
  return searchRecords(records, query);
}

export function searchSources(sources: SourceRecord[], query: string) {
  if (!query.trim()) return sources;
  const normalize = (text: string) => foldAccents(text).replace(/[’']/g, "");
  const terms = normalize(query).trim().split(/\s+/);
  return sources.filter((source) => {
    const text = normalize(
      [
        source.name,
        source.organization,
        source.description,
        source.id,
        source.url,
      ].join(" "),
    );
    return terms.every((term) => text.includes(term));
  });
}
