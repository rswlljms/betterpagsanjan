import { LAST_CHECKED } from "@/data/sources";
import { coaReports } from "@/data/transparency/coa";
import type { TransparencyCategory, TransparencyRecord } from "@/types/civic";

/**
 * Transparency records (AGENTS.md §22).
 *
 * COA annual accounts and municipal disclosures retain their own sources.
 * Supplemental budgets authorize spending and are separate from COA results.
 */
export const transparencyRecords: TransparencyRecord[] = [
  {
    id: "supplemental-budget-04-2026",
    relatedLegislativeSlug: "appropriation-ordinance-no-04-2026",
    slug: "supplemental-budget-04-2026",
    title: "Supplemental Budget No. 04-2026 — ₱520,000.00",
    category: "budget",
    description:
      "Priority programs and projects of the municipal government, authorized under Appropriation Ordinance No. 04-2026 (approved August 24, 2026). Also indexed under Ordinances.",
    year: "2026",
    documentUrl:
      "https://www.pagsanjanlaguna.com/uploads/documents/appropriation-ordinance-no-04-2026-1788329372.pdf",
    verification: {
      status: "verified",
      sourceId: "pagsanjan-legislative-portal",
      sourceUrl:
        "https://www.pagsanjanlaguna.com/uploads/documents/appropriation-ordinance-no-04-2026-1788329372.pdf",
      verifiedAt: "2026-09",
      note: "Amount and authorization as published in the official ordinance PDF.",
    },
    lastChecked: LAST_CHECKED,
  },
  {
    id: "supplemental-budget-03-2026",
    relatedLegislativeSlug: "appropriation-ordinance-no-03-2026",
    slug: "supplemental-budget-03-2026",
    title: "Supplemental Budget No. 03-2026 — ₱6,579,500.00",
    category: "budget",
    description:
      "Priority programs and projects of the municipal government, authorized under Appropriation Ordinance No. 03-2026 (approved July 1, 2026). Also indexed under Ordinances.",
    year: "2026",
    documentUrl:
      "https://www.pagsanjanlaguna.com/uploads/documents/appropriation-ordinance-no-03-2026-1785294899.pdf",
    verification: {
      status: "verified",
      sourceId: "pagsanjan-legislative-portal",
      sourceUrl:
        "https://www.pagsanjanlaguna.com/uploads/documents/appropriation-ordinance-no-03-2026-1785294899.pdf",
      verifiedAt: "2026-09",
      note: "Amount and authorization as published in the official ordinance PDF.",
    },
    lastChecked: LAST_CHECKED,
  },
  {
    id: "supplemental-budget-02-2026",
    relatedLegislativeSlug: "appropriation-ordinance-no-02-2026",
    slug: "supplemental-budget-02-2026",
    title: "Supplemental Budget No. 02-2026 — ₱31,000,000.00",
    category: "budget",
    description:
      "Authorized under Appropriation Ordinance No. 02-2026 (approved April 15, 2026). Also indexed under Ordinances.",
    year: "2026",
    documentUrl:
      "https://www.pagsanjanlaguna.com/uploads/documents/appropriation-ordinance-no-02-2026-1778049205.pdf",
    verification: {
      status: "verified",
      sourceId: "pagsanjan-legislative-portal",
      sourceUrl:
        "https://www.pagsanjanlaguna.com/uploads/documents/appropriation-ordinance-no-02-2026-1778049205.pdf",
      verifiedAt: "2026-09",
      note: "Amount and authorization as published in the official ordinance PDF.",
    },
    lastChecked: LAST_CHECKED,
  },
  ...coaReports,
  {
    id: "sipb-2022",
    slug: "sipb-2022",
    title: "Annual Statement of Indebtedness, Payments and Balances",
    category: "financial",
    description:
      "Financial disclosure published on the municipal Transparency Reports page (2022 upload). Figures live in the original image and are not transcribed here.",
    year: "2022",
    documentUrl:
      "https://pagsanjan.gov.ph/wp-content/uploads/2022/03/SIPB-scaled.jpg",
    verification: {
      status: "verified",
      sourceId: "pagsanjan-lgu-website",
      sourceUrl: "https://pagsanjan.gov.ph/?page_id=802",
      verifiedAt: "2026-09",
      note: "Disclosure exists on the official .gov.ph transparency page; dated upload, figures not transcribed.",
    },
    lastChecked: LAST_CHECKED,
  },
  {
    id: "sre-2022",
    slug: "sre-2022",
    title: "Statement of Receipts and Expenditures",
    category: "financial",
    description:
      "Financial disclosure published on the municipal Transparency Reports page (2022 upload). Figures live in the original image and are not transcribed here.",
    year: "2022",
    documentUrl:
      "https://pagsanjan.gov.ph/wp-content/uploads/2022/03/SRE-scaled.jpg",
    verification: {
      status: "verified",
      sourceId: "pagsanjan-lgu-website",
      sourceUrl: "https://pagsanjan.gov.ph/?page_id=802",
      verifiedAt: "2026-09",
      note: "Disclosure exists on the official .gov.ph transparency page; dated upload, figures not transcribed.",
    },
    lastChecked: LAST_CHECKED,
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
    "COA annual reports cover municipal finances from 2002 to 2025, cash flows from 2003 to 2025, audit opinions and summarized findings from 2008 to 2025, and combined barangay finances for reporting years between 2011 and 2025 (excluding 2019 due to a COA table misalignment). The municipal archive also has two financial disclosures uploaded in 2022.",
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
 * visitors know whether an external link opens a PDF, image, or web page.
 */
export function getTransparencyDocumentFormat(
  url?: string,
): TransparencyDocumentFormat | null {
  if (!url) return null;
  try {
    const pathname = new URL(url).pathname.toLowerCase();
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
