import { formatLongDate, formatPesos } from "@/lib/format";
import type { DpwhContract, ProjectStatus, PublicProject } from "@/types/civic";
import rows from "./dpwh-records.json";

export const dpwhArchive = "January 2026";
const archiveUrl =
  "https://huggingface.co/datasets/bettergovph/dpwh-transparency-data/tree/648ea96af4f7625d606fda0b78803917913a26b7";
export const DPWH_PROJECT_RECORD_BASE =
  "https://transparency.bettergov.ph/dpwh/projects";

export const dpwhArchiveStatus = {
  archiveDate: dpwhArchive,
  archiveUrl,
  coveredYears: "2016–2025",
  fy2026ContractCount: 0,
  fy2026Notice:
    "FY2026 DPWH implementation contracts are not yet published in BetterGov.PH’s January 2026 DPWH Transparency archive (which covers infrastructure years 2016–2025).",
} as const;

const statuses: Record<string, ProjectStatus> = {
  "For Procurement": "for-procurement",
  "On-Going": "ongoing",
  Completed: "completed",
  Cancelled: "cancelled",
};

// Keep both fields as published, even when the percentage looks conclusive.
export function progressNote(contract: DpwhContract) {
  if (
    contract.reportedStatus === "On-Going" &&
    contract.progressPercent === 100
  ) {
    return "DPWH reported 100% progress while the status still read “On-Going”. Completion has not been confirmed.";
  }
  if (
    contract.reportedStatus === "Completed" &&
    contract.progressPercent < 100
  ) {
    return `DPWH marked this contract completed but reported ${contract.progressPercent}% progress. Both figures are shown as published.`;
  }
}

// Each row links an infrastructure record to a specific DPWH document.
// The original 14 Flood Watch links and IDs remain stable across the import.
export const dpwhProjects: PublicProject[] = rows.map((row) => {
  const {
    year,
    displayName,
    name,
    location,
    startDate,
    completionDate,
    reviewedOn,
    legacySlug,
    ...dpwh
  } = row;
  const { contractId, reportedStatus, progressPercent, budgetPhp, siteCount } =
    dpwh;
  const id = `${legacySlug ? "flood" : "dpwh"}-${contractId.toLowerCase()}`;
  const scope = siteCount
    ? `This contract covers ${siteCount} sites across Laguna. Amounts and progress apply to the full contract. The Pagsanjan share is unavailable.`
    : undefined;
  return {
    id,
    slug: legacySlug ?? id,
    name,
    displayName,
    year,
    location,
    dpwh,
    implementingOffice: "DPWH Laguna 1st District Engineering Office",
    status: statuses[reportedStatus],
    budget:
      budgetPhp === null
        ? undefined
        : `${formatPesos(budgetPhp)} — DPWH ${siteCount ? "multi-site " : ""}contract (infra year ${year})`,
    startDate,
    // Preserve the API field. The source calls this completionDate and does
    // not distinguish a scheduled date from an actual completion date.
    targetCompletion: completionDate,
    description: [
      `DPWH contract ${contractId} in ${location}. Status: “${reportedStatus}” and ${progressPercent}% progress (checked ${formatLongDate(reviewedOn)}).`,
      scope,
    ]
      .filter(Boolean)
      .join(" "),
    sourceUrl: `${DPWH_PROJECT_RECORD_BASE}/${contractId}`,
    verification: {
      status: "verified",
      sourceId: "bettergov-dpwh",
      sourceUrl: archiveUrl,
      verifiedAt: reviewedOn,
      note: [
        reviewedOn >= "2026-12-30"
          ? `We checked the published record for ${contractId} against the linked DPWH document and BetterGov.PH’s DPWH API on ${formatLongDate(reviewedOn)}.`
          : `We checked the published record for ${contractId} against the linked DPWH document and BetterGov.PH’s ${dpwhArchive} files. Progress comes from the archive.`,
        progressNote(dpwh),
        dpwh.note,
      ]
        .filter(Boolean)
        .join(" "),
    },
    lastChecked: formatLongDate(reviewedOn),
  };
});
