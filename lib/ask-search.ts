import { services } from "@/data/services";
import type { GovernmentService } from "@/types/civic";
import { isEmergencyQuery } from "./ask";
import {
  emergencyMatches,
  searchIndex,
  searchRecords,
  searchRecordsRanked,
  type SearchRecord,
} from "./search";
import { isRelatedSearch, searchTerms } from "./search-match";

export function askService(
  record: SearchRecord,
): GovernmentService | undefined {
  if (record.type !== "service") return undefined;
  return services.find((service) => record.id === `service-${service.id}`);
}

const feeWords = new Set([
  "much",
  "pay",
  "fee",
  "fees",
  "cost",
  "costs",
  "price",
  "bayad",
  "halaga",
  "presyo",
]);

export function isAskFeeQuestion(query: string): boolean {
  const terms = searchTerms(query);
  // “Magkano” is a filler word for search, but a fee question on its own.
  return terms.length
    ? terms.every((term) => feeWords.has(term))
    : /\bmagkano\b/i.test(query);
}

function serviceTerms(query: string) {
  // Treat “mag-renew” and “renewing” like “renew” in the service aliases.
  return searchTerms(
    query
      .replace(/[’']/g, "")
      .replaceAll("-", " ")
      .replace(/\brenew(?:ing|ed)\b/gi, "renew"),
  );
}

// Match complete aliases (even “RPT”) or multiple words in one service name.
// Keep tied choices such as new and renewed permits for the guided follow-up.
function namedServices(candidates: SearchRecord[], terms: string[]) {
  let best = 0;
  const matches: SearchRecord[] = [];
  for (const record of candidates) {
    const service = askService(record);
    if (!service) continue;
    let score = 0;
    for (const name of [service.title, ...(service.aliases ?? [])]) {
      const words = serviceTerms(name);
      const count = words.filter((term) => terms.includes(term)).length;
      if (count === words.length) score = Math.max(score, count + 1);
      else if (count >= 2) score = Math.max(score, count);
    }
    if (!score || score < best) continue;
    if (score > best) matches.length = 0;
    best = score;
    matches.push(record);
  }
  return matches;
}

export function findAskMatches(query: string) {
  if (isEmergencyQuery(query)) {
    return {
      emergency: true,
      matches: emergencyMatches(query),
      possible: false,
    };
  }
  if (isAskFeeQuestion(query)) {
    return { emergency: false, matches: [], possible: false };
  }

  // Site search requires every term in a numeric lookup, including the number.
  const numeric = /\d/.test(query)
    ? searchRecords(searchIndex, searchTerms(query).join(" "))
    : undefined;
  const candidates = numeric ?? searchIndex;
  const terms = serviceTerms(query);
  const related = candidates.filter((record) => {
    const service = askService(record);
    return service && isRelatedSearch(service, terms);
  });
  if (related.length) {
    return {
      emergency: false,
      matches: related,
      possible: true,
      outOfScope: true,
    };
  }
  let matches = searchRecordsRanked(candidates, query, 4, 30);
  if (!matches.length || matches[0].type === "service") {
    const guides = namedServices(candidates, terms);
    if (guides.length) {
      matches = guides;
    } else {
      // A title substring such as “BIR” in “Birth” cannot select a guide.
      matches = matches.filter(
        (record) =>
          record.type !== "service" ||
          serviceTerms(record.title).some((word) => terms.includes(word)),
      );
    }
  }
  if (!matches.length) {
    const site = numeric ?? searchRecords(searchIndex, query);
    if (site.length === 1)
      return { emergency: false, matches: site, possible: true };
  }
  return { emergency: false, matches, possible: false };
}
