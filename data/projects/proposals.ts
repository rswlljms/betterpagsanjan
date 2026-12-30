import { formatLongDate } from "@/lib/format";
import type {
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

export const proposalDatasets = {
  dpwh: { short: "DPWH", label: "DPWH national infrastructure" },
  fmr: {
    short: "DA FMR",
    label: "Department of Agriculture Farm-to-Market Roads annex",
  },
  hfep: { short: "DOH HFEP", label: "DOH HFEP" },
  nia: { short: "NIA", label: "NIA irrigation" },
} satisfies Record<BudgetProposalDataset, { short: string; label: string }>;

export interface ProposalRecord extends Omit<BudgetProposal, "upstreamId"> {
  id: string;
  slug: string;
  title: string;
  displayName?: string;
  location: string;
  url: string;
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

  const datasetLabel = proposalDatasets[row.dataset].label;

  const descriptionParts = [
    `Proposed FY2027 ${datasetLabel} line comparing the FY2027 NEP and House Bill No. 10858 (${row.statusLabel}).`,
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
    implementingOffice: row.office ?? undefined,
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
