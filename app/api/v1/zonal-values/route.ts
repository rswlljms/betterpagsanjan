import { independence } from "@/data/site";
import {
  birZonalDataset,
  ZONAL_REVIEW_DATE,
} from "@/data/zonal-values/pagsanjan";
import { formatMonthYear } from "@/lib/format";

export const dynamic = "force-static";

/**
 * Read-only BIR Zonal Values dataset (DO 018-2020, RDO No. 55) for Pagsanjan.
 * Barangay I and Barangay II share the unsplit POBLACION schedule as published
 * by BIR without fabrication or splitting (AGENTS.md §14).
 */
export function GET() {
  return Response.json(
    {
      project: "BetterPagsanjan",
      disclaimer: independence.short,
      lastChecked: formatMonthYear(ZONAL_REVIEW_DATE),
      municipalityCode: birZonalDataset.municipalityCode,
      municipalityName: birZonalDataset.municipalityName,
      rdo: birZonalDataset.rdo,
      departmentOrder: birZonalDataset.departmentOrder,
      effectiveYear: birZonalDataset.effectiveYear,
      sourceWorkbook: birZonalDataset.sourceWorkbook,
      sourceSheet: birZonalDataset.sourceSheet,
      sourceAttachmentUrl: birZonalDataset.sourceAttachmentUrl,
      verification: birZonalDataset.verification,
      count: birZonalDataset.entries.length,
      data: birZonalDataset.entries,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=86400",
      },
    },
  );
}
