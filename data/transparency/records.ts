import { getLegislativeBySlug } from "@/data/legislative/documents";
import { getSource } from "@/data/sources";
import { coaReports } from "@/data/transparency/coa";
import type { TransparencyCategory, TransparencyRecord } from "@/types/civic";

function budgetOrdinance(slug: string) {
  const ordinance = getLegislativeBySlug(slug);
  if (ordinance?.documentType !== "ordinance" || !ordinance.sourceUrl) {
    throw new Error(`Missing budget ordinance PDF for ${slug}`);
  }
  return {
    relatedLegislativeSlug: slug,
    documentUrl: ordinance.sourceUrl,
    verification: {
      ...ordinance.verification,
      note: "Amount and authorization as published in the official ordinance PDF.",
    },
    lastChecked: ordinance.lastChecked,
  };
}

// Keep the original upload-year slugs. Each scan gives its own reporting period.
const archivedDisclosure = {
  category: "financial",
  verification: {
    status: "verified",
    sourceId: "pagsanjan-lgu-website",
    sourceUrl: getSource("pagsanjan-lgu-website")?.url,
    verifiedAt: "2026-12-30",
    note: "We checked the municipality, title and reporting period on the scan preserved by the Internet Archive on July 5, 2022.",
  },
  lastChecked: "December 30, 2026",
} as const;

/**
 * Transparency records (AGENTS.md §22).
 *
 * COA annual accounts and municipal disclosures retain their own sources.
 * Supplemental budgets authorize spending and are separate from COA results.
 */
export const transparencyRecords: TransparencyRecord[] = [
  {
    id: "supplemental-budget-04-2026",
    slug: "supplemental-budget-04-2026",
    title: "Supplemental Budget No. 04-2026 — ₱520,000.00",
    category: "budget",
    description:
      "Priority programs and projects of the municipal government, authorized under Appropriation Ordinance No. 04-2026 (approved August 24, 2026). Also indexed under Ordinances.",
    year: "2026",
    ...budgetOrdinance("appropriation-ordinance-no-04-2026"),
  },
  {
    id: "supplemental-budget-03-2026",
    slug: "supplemental-budget-03-2026",
    title: "Supplemental Budget No. 03-2026 — ₱6,579,500.00",
    category: "budget",
    description:
      "Priority programs and projects of the municipal government, authorized under Appropriation Ordinance No. 03-2026 (approved July 1, 2026). Also indexed under Ordinances.",
    year: "2026",
    ...budgetOrdinance("appropriation-ordinance-no-03-2026"),
  },
  {
    id: "supplemental-budget-02-2026",
    slug: "supplemental-budget-02-2026",
    title: "Supplemental Budget No. 02-2026 — ₱31,000,000.00",
    category: "budget",
    description:
      "Authorized under Appropriation Ordinance No. 02-2026 (approved April 15, 2026). Also indexed under Ordinances.",
    year: "2026",
    ...budgetOrdinance("appropriation-ordinance-no-02-2026"),
  },
  ...coaReports,
  {
    ...archivedDisclosure,
    id: "sipb-2022",
    slug: "sipb-2022",
    title: "Annual Statement of Indebtedness, Payments and Balances",
    year: "2020",
    description:
      "Pagsanjan’s debt statement reports payments and the outstanding loan balance as of December 31, 2020. The municipal treasurer issued it on March 14, 2022.",
    keywords: ["SIPB"],
    documentUrl: "/images/disclosures/sipb-2020.jpg",
    sourceUrl:
      "https://web.archive.org/web/20220705053427if_/https://pagsanjan.gov.ph/wp-content/uploads/2022/03/SIPB-scaled.jpg",
  },
  {
    ...archivedDisclosure,
    id: "sre-2022",
    slug: "sre-2022",
    title: "Statement of Receipts and Expenditures",
    year: "2021",
    description:
      "Pagsanjan’s statement for the fourth quarter of 2021 lists income, spending and closing cash balances.",
    keywords: ["SRE", "Q4 2021"],
    documentUrl: "/images/disclosures/sre-2021-q4.jpg",
    sourceUrl:
      "https://web.archive.org/web/20220705053432if_/https://pagsanjan.gov.ph/wp-content/uploads/2022/03/SRE-scaled.jpg",
  },
  {
    id: "citizens-charter",
    slug: "citizens-charter",
    title: "Citizen's Charter",
    category: "documents",
    description:
      "Service standards and procedures published on the official legislative portal. Selected entries — including business permits and local birth-certificate copies — are being transcribed into the Service Finder with page citations; the full charter remains linked on the portal.",
    documentUrl: "https://www.pagsanjanlaguna.com/citizenscharter",
    verification: {
      status: "verified",
      sourceId: "pagsanjan-legislative-portal",
      sourceUrl: "https://www.pagsanjanlaguna.com/citizenscharter",
      verifiedAt: "2026-10",
      note: "Charter published on the official portal as a single PDF; selected service entries have been transcribed and cited to printed page numbers.",
    },
    lastChecked: "October 2026",
  },
];

export const transparencyCategories: {
  id: TransparencyCategory;
  name: string;
  description: string;
}[] = [
  {
    id: "budget",
    name: "Budget",
    description:
      "Annual budgets, appropriations, and financial summaries once published in verifiable form.",
  },
  {
    id: "procurement",
    name: "Procurement",
    description:
      "Municipal bid notices and award records published through PhilGEPS.",
  },
  {
    id: "financial",
    name: "Financial information",
    description: "Annual COA reports and municipal financial statements.",
  },
  {
    id: "plans-programs",
    name: "Plans & programs",
    description:
      "Development plans, programs, and reports with their official sources.",
  },
  {
    id: "documents",
    name: "Public documents",
    description:
      "Official charters, public notices, and reference documents published by the municipality.",
  },
  {
    id: "open-data",
    name: "Open data",
    description:
      "Reusable civic datasets for researchers, journalists, and developers.",
  },
];

/**
 * Strictly factual coverage notes for the Disclosure Coverage ledger.
 * Explains what is and is not yet publicly verifiable per area without
 * estimating missing figures (AGENTS.md §14, §22).
 */
export const transparencyCoverageNotes: Record<TransparencyCategory, string> = {
  budget:
    "Covers 2026 supplemental budget ordinances. A full annual municipal budget has not yet been verified online.",
  financial:
    "COA annual reports cover municipal finances from 2002 to 2025, cash flows from 2003 to 2025, audit opinions and summarized findings from 2008 to 2025, and combined barangay finances for reporting years between 2011 and 2025 (excluding 2019 due to a COA table misalignment). Archived municipal scans cover debt as of December 31, 2020 and receipts and expenditures for Q4 2021.",
  documents:
    "Links to the 2026 Citizen's Charter published on the official municipal portal.",
  procurement:
    "Search PhilGEPS records for bids published from 2007 to 2026 and awards published from 2017 to 2025. Coverage varies by year.",
  "plans-programs":
    "No municipal development plans or program implementation reports have been verified online yet.",
  "open-data":
    "No official municipal machine-readable dataset portal has been verified yet.",
};

export type TransparencyDocumentFormat = "PDF" | "Image" | "Web page";

/**
 * Derive a factual format label from a document URL's file extension so
 * visitors know whether a link opens a PDF, image, or web page.
 */
export function getTransparencyDocumentFormat(
  url?: string,
): TransparencyDocumentFormat | null {
  if (!url) return null;
  try {
    const pathname = (
      url.startsWith("/") ? url : new URL(url).pathname
    ).toLowerCase();
    if (pathname.endsWith(".pdf")) return "PDF";
    if (/\.(jpe?g|png|webp)$/.test(pathname)) return "Image";
    return "Web page";
  } catch {
    return null;
  }
}

/**
 * Returns the newest ISO verification date ("YYYY-MM" or "YYYY-MM-DD")
 * across the given transparency records, without inventing a date.
 */
export function getLatestTransparencyVerifiedAt(
  records: TransparencyRecord[] = transparencyRecords,
): string | undefined {
  let latest: string | undefined;
  for (const record of records) {
    const date = record.verification.verifiedAt;
    if (date && (!latest || date > latest)) latest = date;
  }
  return latest;
}

export function getTransparencyByCategory(
  category: TransparencyCategory,
): TransparencyRecord[] {
  return transparencyRecords.filter((record) => record.category === category);
}

export function getTransparencyBySlug(
  slug: string,
): TransparencyRecord | undefined {
  return transparencyRecords.find((record) => record.slug === slug);
}

/**
 * Find the transparency record cross-linked to an ordinance or
 * resolution detail page, if one exists.
 */
export function getTransparencyByLegislativeSlug(
  legislativeSlug: string,
): TransparencyRecord | undefined {
  return transparencyRecords.find(
    (record) => record.relatedLegislativeSlug === legislativeSlug,
  );
}
