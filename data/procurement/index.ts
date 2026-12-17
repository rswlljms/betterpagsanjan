import type { ProcurementRecord } from "@/types/civic";
import records from "./records.json";

// The check date describes our review of the source exports.
export const procurementSnapshot = {
  entity: "MUNICIPALITY OF PAGSANJAN, LAGUNA",
  lastChecked: "December 17, 2026",
  bidCoverage: "March 2007 – July 2026",
  awardCoverage: "October 2017 – August 2025",
  amountNote:
    "The exports omit currency codes. We display amounts in Philippine pesos. Budgets and awards alone cannot confirm payment.",
  sourceNote:
    "We used PhilGEPS exports through September 2025, normalized by csiiiv and published by BetterGov.PH, and PhilGEPS 1.5 files from Q4 2025 through Q3 2026. We count each bid or award reference once within its own list.",
  excludedRows: 11,
};

export const procurementRecords: ProcurementRecord[] = records;

export function bidNoticeUrl(reference: string) {
  return `https://notices.philgeps.gov.ph/GEPSNONPILOT/Tender/PrintableBidNoticeAbstractUI.aspx?refid=${reference}`;
}

export function mirrorRowUrl(index: number) {
  return `https://huggingface.co/datasets/bettergovph/philgeps-v2/viewer/default/train?row=${index}`;
}
