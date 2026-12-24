import { formatLongDate } from "@/lib/format";
import type {
  BudgetBridgeGroup,
  BudgetProposal,
  BudgetProposalDataset,
  PublicProject,
} from "@/types/civic";
import rows from "./proposals-records.json";

export const HGAB_REVIEW_DATE = "2026-12-24";
export const HGAB_METHODOLOGY_URL =
  "https://budget.bettergov.ph/hgab/2027/methodology#disclaimer";
export const HGAB_METHODOLOGY_NOTICE =
  "Provisional comparison between the FY2027 National Expenditure Program (NEP) and House Bill No. 10858 (No allegations). NEP and House Bill figures are two versions of one proposed budget — never add them together, and do not treat them as enacted GAA funding or DPWH implementation contracts.";

interface ProposalRecord {
  id: string;
  slug: string;
  dataset: BudgetProposalDataset;
  title: string;
  displayName?: string;
  location: string;
  program: string;
  pap: string | null;
  office: string | null;
  bridgeGroup: BudgetBridgeGroup;
  groupLabel: string;
  trace: string;
  statusLabel: string;
  held: boolean;
  nepPhp: number | null;
  houseSecondReadingPhp: number | null;
  houseThirdReadingPhp: number | null;
  nepPage: number | null;
  houseSecondReadingPage: number | null;
  houseThirdReadingPage: number | null;
  pdfUrls: {
    nep: string | null;
    houseSecond: string | null;
    houseThird: string | null;
  };
  flags: string[];
  url: string;
  note?: string;
}

const typedRows = rows as ProposalRecord[];

export const proposedProjects: PublicProject[] = typedRows.map((row) => {
  const proposal: BudgetProposal = {
    dataset: row.dataset,
    upstreamId: row.id,
    program: row.program,
    pap: row.pap,
    office: row.office,
    bridgeGroup: row.bridgeGroup,
    groupLabel: row.groupLabel,
    trace: row.trace,
    statusLabel: row.statusLabel,
    held: row.held,
    nepPhp: row.nepPhp,
    houseSecondReadingPhp: row.houseSecondReadingPhp,
    houseThirdReadingPhp: row.houseThirdReadingPhp,
    nepPage: row.nepPage,
    houseSecondReadingPage: row.houseSecondReadingPage,
    houseThirdReadingPage: row.houseThirdReadingPage,
    pdfUrls: row.pdfUrls,
    flags: row.flags,
    note: row.note,
  };

  const datasetLabel =
    row.dataset === "fmr"
      ? "FY2027 Department of Agriculture Farm-to-Market Roads annex"
      : "FY2027 DPWH national infrastructure";

  const descriptionParts = [
    `Proposed ${datasetLabel} line comparing the FY2027 NEP and House Bill No. 10858 (${row.statusLabel}).`,
    row.held
      ? "Marked as an unconfirmed match (held: true) in BetterGov.PH."
      : null,
    row.note ?? null,
  ].filter(Boolean);

  return {
    id: row.slug,
    slug: row.slug,
    year: "2027",
    proposal,
    name: row.title,
    ...(row.displayName ? { displayName: row.displayName } : {}),
    description: descriptionParts.join(" "),
    location: row.location,
    implementingOffice: row.office ?? "Department of Agriculture (FMR annex)",
    status: "proposed",
    sourceUrl: row.url,
    verification: {
      status: "verified",
      sourceId: "bettergov-hgab-2027",
      sourceUrl: row.url,
      verifiedAt: HGAB_REVIEW_DATE,
      note: [
        `Reviewed against BetterGov.PH FY2027 NEP vs. House Bill 10858 record (${row.id}).`,
        row.held
          ? "Upstream record is flagged held: true (“Possible match, unconfirmed”)."
          : null,
        row.note ?? null,
      ]
        .filter(Boolean)
        .join(" "),
    },
    lastChecked: formatLongDate(HGAB_REVIEW_DATE),
  };
});
