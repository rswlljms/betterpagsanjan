import { barangays } from "@/data/barangays/barangays";
import { formatLongDate } from "@/lib/format";
import type {
  Barangay,
  BirLandClassCode,
  BirLandGroup,
  BirZonalDataset,
  BirZonalEntry,
} from "@/types/civic";
import rawRecords from "./records.json";

export const ZONAL_REVIEW_DATE = "2026-12-24";

export const POBLACION_UNSPLIT_NOTICE =
  "BIR Department Order No. 018-2020 groups Pagsanjan's town proper under a single 'POBLACION' schedule without separating Barangay I (Poblacion) and Barangay II (Poblacion). Individual Barangay I vs. Barangay II breakdowns are not available in this dataset; the 33 shared Poblacion entries are shown below. Confirm the applicable street schedule with BIR RDO No. 55 (San Pablo City, East Laguna).";

export const BIR_CLASSIFICATION_LABELS: Record<BirLandClassCode, string> = {
  RR: "Residential Regular (RR)",
  CR: "Commercial Regular (CR)",
  I: "Industrial (I)",
  A1: "Agricultural (A1)",
  A50: "Agricultural (A50)",
  GP: "General Purpose (GP)",
};

export const BIR_LAND_GROUP_LABELS: Record<BirLandGroup, string> = {
  residential: "Residential",
  commercial: "Commercial",
  industrial: "Industrial",
  agricultural: "Agricultural",
  "general-purpose": "General Purpose",
};

interface RawZonalDataset {
  municipalityCode: string;
  municipalityName: string;
  rdo: string;
  departmentOrder: string;
  effectiveYear: string;
  sourceWorkbook: string;
  sourceSheet: string;
  sourceAttachmentUrl: string;
  entries: BirZonalEntry[];
}

const raw = rawRecords as RawZonalDataset;

export const birZonalDataset: BirZonalDataset = {
  municipalityCode: raw.municipalityCode,
  municipalityName: raw.municipalityName,
  rdo: raw.rdo,
  departmentOrder: raw.departmentOrder,
  effectiveYear: raw.effectiveYear,
  sourceWorkbook: raw.sourceWorkbook,
  sourceSheet: raw.sourceSheet,
  sourceAttachmentUrl: raw.sourceAttachmentUrl,
  lastChecked: formatLongDate(ZONAL_REVIEW_DATE),
  verification: {
    status: "verified",
    sourceId: "bettergov-bir-zonal",
    sourceUrl: "https://data.bettergov.ph/datasets/17",
    verifiedAt: ZONAL_REVIEW_DATE,
    note: "All 113 Pagsanjan (0403419000) entries from BetterGov.PH's BIR Zonal Values dataset (BIR RDO No. 55 DO 018-2020, sheet 'Sheet 9 (DO 018-20'). 80 entries match 14 barangays by PSGC code; 33 town-proper entries are grouped under 'POBLACION' without splitting Barangay I and Barangay II.",
  },
  entries: raw.entries,
};

export interface BarangayZonalInfo {
  barangay: Barangay;
  matchStatus: "matched" | "unsplit-poblacion";
  zoneLabel: string;
  entries: BirZonalEntry[];
  minPhpPerSqm: number | null;
  maxPhpPerSqm: number | null;
  notice?: string;
}

const POBLACION_SLUGS = new Set(["barangay-i", "barangay-ii"]);

export function getBarangayZonalInfo(
  barangaySlug: string,
): BarangayZonalInfo | undefined {
  const barangay = barangays.find((item) => item.slug === barangaySlug);
  if (!barangay) return undefined;

  if (POBLACION_SLUGS.has(barangay.slug)) {
    const entries = birZonalDataset.entries.filter(
      (entry) => entry.barangayMatch === "unsplit-poblacion",
    );
    const values = entries.map((entry) => entry.valuePhpPerSqm);
    return {
      barangay,
      matchStatus: "unsplit-poblacion",
      zoneLabel: "POBLACION",
      entries,
      minPhpPerSqm: values.length ? Math.min(...values) : null,
      maxPhpPerSqm: values.length ? Math.max(...values) : null,
      notice: POBLACION_UNSPLIT_NOTICE,
    };
  }

  const entries = birZonalDataset.entries.filter(
    (entry) =>
      entry.barangayMatch === "matched" &&
      (entry.barangaySlug === barangay.slug ||
        (barangay.psgcCode !== undefined &&
          entry.barangayPsgcCode === barangay.psgcCode)),
  );
  const values = entries.map((entry) => entry.valuePhpPerSqm);
  return {
    barangay,
    matchStatus: "matched",
    zoneLabel: entries[0]?.zoneLabel ?? barangay.name.toUpperCase(),
    entries,
    minPhpPerSqm: values.length ? Math.min(...values) : null,
    maxPhpPerSqm: values.length ? Math.max(...values) : null,
  };
}
