import { isEmergencyQuery } from "./ask";
import type { GovernmentService } from "@/types/civic";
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
  "id" | "title" | "description" | "keywords"
>;

export function foldAccents(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function tokens(query: string) {
  // Keep internal separators so ordinance numbers and project IDs stay precise.
  return [
    ...new Set(
      foldAccents(query).match(/[\p{L}\p{N}]+(?:[.\-/'’+][\p{L}\p{N}]+)*/gu) ??
        [],
    ),
  ];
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
      if (title.startsWith(term)) score += 40;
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
  const terms = tokens(query).filter(
    (term) => (term.length > 2 || term === "id") && !stopwords.has(term),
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
    keywords: [...(service.aliases ?? []), service.office?.name ?? ""],
  }));
  return searchRecords(records, query);
}
