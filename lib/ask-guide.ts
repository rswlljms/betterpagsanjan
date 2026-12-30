import { getServiceBySlug } from "@/data/services";
import { serviceGuideNeeds, type GuideNeed } from "@/data/services/guide";
import type { AskSection } from "@/lib/ask";
import { askService, findAskMatches, isAskFeeQuestion } from "@/lib/ask-search";
import type { SearchRecord } from "@/lib/search";
import { searchTerms } from "@/lib/search-match";
import type { GovernmentService } from "@/types/civic";

export type AskAnswer =
  | { kind: "topics"; section: AskSection }
  | {
      kind: "choices";
      prompt: string;
      services: GovernmentService[];
      section: AskSection;
    }
  | { kind: "service"; service: GovernmentService; section: AskSection }
  | {
      kind: "pages";
      matches: SearchRecord[];
      possible: boolean;
      outOfScope?: boolean;
      emergency: boolean;
    };

/** Use the same routes as /services/guide, including its direct, single-step tasks. */
export function guideAnswer(
  need: GuideNeed,
  section: AskSection = "overview",
): AskAnswer {
  const slugs =
    need.services ?? need.refinements?.flatMap((item) => item.services) ?? [];
  const services = slugs
    .map(getServiceBySlug)
    .filter((service) => service !== undefined);
  if (services.length === 1)
    return { kind: "service", service: services[0], section };
  return {
    kind: "choices",
    prompt: need.refinementPrompt ?? "Which service do you need?",
    services,
    section,
  };
}

const business = serviceGuideNeeds.find((need) => need.id === "business")!;
const civil = serviceGuideNeeds.find((need) => need.id === "civil")!;

export function businessPermits(section: AskSection = "overview"): AskAnswer {
  return guideAnswer(
    {
      ...business,
      refinementPrompt: "New permit or renewal?",
      refinements: business.refinements?.filter(
        (item) => item.id === "business-new" || item.id === "business-renew",
      ),
    },
    section,
  );
}

function requestedSection(query: string): AskSection {
  if (/\b(how much|costs?|fees?|magkano|bayad|presyo)\b/i.test(query))
    return "fees";
  if (
    /\b(requirements?|documents?|what do i need|kailangan|kailanganin|dalhin)\b/i.test(
      query,
    )
  )
    return "requirements";
  if (/\b(steps?|procedure|how do i|how to|paano|proseso)\b/i.test(query))
    return "steps";
  return "overview";
}

export function answerQuestion(query: string, previous?: AskAnswer): AskAnswer {
  const result = findAskMatches(query);
  if (result.emergency || result.outOfScope)
    return { kind: "pages", ...result };

  const feeOnly = isAskFeeQuestion(query);
  let section = feeOnly ? "fees" : requestedSection(query);
  // Ignore conversational filler in both languages before choosing a guide.
  // "How do I get a certificate?" needs the same choice as "certificate".
  const subject = searchTerms(query)
    .filter(
      (word) =>
        !/^(requirements?|documents?|steps?|procedure|proseso|fees?|costs?|much|bayad|presyo|dalhin)$/.test(
          word,
        ),
    )
    .join(" ");
  if (feeOnly || (!subject && section !== "overview")) {
    if (previous && previous.kind !== "pages") return { ...previous, section };
    return { kind: "topics", section };
  }

  if (
    section === "overview" &&
    (previous?.kind === "topics" || previous?.kind === "choices")
  ) {
    section = previous.section;
  }
  if (previous?.kind === "choices" && subject) {
    const term = subject === "renew" ? "renewal" : subject;
    const selected = previous.services.filter((service) =>
      searchTerms(service.title).includes(term),
    );
    if (selected.length === 1) {
      return { kind: "service", service: selected[0], section };
    }
  }

  if (/^(permits?|permiso)$/.test(subject))
    return guideAnswer(business, section);
  if (/^(certificates?|sertipiko)$/.test(subject))
    return guideAnswer(civil, section);
  if (/^business permits?$/.test(subject)) return businessPermits(section);

  const first = result.matches[0];
  const service = first && !result.possible ? askService(first) : undefined;
  if (!service) return { kind: "pages", ...result };
  if (result.matches.some((record) => record.type !== "service")) {
    return { kind: "pages", ...result };
  }

  if (
    (service.slug === "business-permit" ||
      service.slug === "business-permit-renewal") &&
    !/\b(new|first|start|starting|bagong|bago|renew|renewal|renewing)\b/i.test(
      query,
    )
  )
    return businessPermits(section);

  if (result.matches.length > 1) {
    return {
      kind: "choices",
      prompt: "Which service do you need?",
      services: result.matches
        .map(askService)
        .filter((item) => item !== undefined),
      section,
    };
  }

  return { kind: "service", service, section };
}
