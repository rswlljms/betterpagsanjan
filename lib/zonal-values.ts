import { barangays } from "@/data/barangays/barangays";
import {
  BIR_CLASSIFICATION_LABELS,
  BIR_LAND_GROUP_LABELS,
  birZonalDataset,
  getBarangayZonalInfo,
  type BarangayZonalInfo,
} from "@/data/zonal-values/pagsanjan";
import type {
  Barangay,
  BirLandClassCode,
  BirLandGroup,
  BirZonalEntry,
} from "@/types/civic";

export const ZONAL_CLASS_ORDER: BirLandClassCode[] = [
  "RR",
  "CR",
  "I",
  "A1",
  "A50",
  "GP",
];

export const zonalClassificationOptions: {
  value: string;
  label: string;
  codes: BirLandClassCode[];
}[] = [
  { value: "RR", label: "Residential (RR)", codes: ["RR"] },
  { value: "CR", label: "Commercial (CR)", codes: ["CR"] },
  { value: "I", label: "Industrial (I)", codes: ["I"] },
  {
    value: "agricultural",
    label: "Agricultural (A1, A50)",
    codes: ["A1", "A50"],
  },
  { value: "GP", label: "General Purpose (GP)", codes: ["GP"] },
];

const CLASS_FILTERS: Record<
  string,
  { value: string; label: string; predicate: (entry: BirZonalEntry) => boolean }
> = {
  rr: {
    value: "RR",
    label: "Residential (RR)",
    predicate: (entry) => entry.classification === "RR",
  },
  residential: {
    value: "RR",
    label: "Residential (RR)",
    predicate: (entry) => entry.classification === "RR",
  },
  cr: {
    value: "CR",
    label: "Commercial (CR)",
    predicate: (entry) => entry.classification === "CR",
  },
  commercial: {
    value: "CR",
    label: "Commercial (CR)",
    predicate: (entry) => entry.classification === "CR",
  },
  i: {
    value: "I",
    label: "Industrial (I)",
    predicate: (entry) => entry.classification === "I",
  },
  industrial: {
    value: "I",
    label: "Industrial (I)",
    predicate: (entry) => entry.classification === "I",
  },
  agricultural: {
    value: "agricultural",
    label: "Agricultural (A1, A50)",
    predicate: (entry) => entry.landGroup === "agricultural",
  },
  "a1,a50": {
    value: "agricultural",
    label: "Agricultural (A1, A50)",
    predicate: (entry) => entry.landGroup === "agricultural",
  },
  "a1-a50": {
    value: "agricultural",
    label: "Agricultural (A1, A50)",
    predicate: (entry) => entry.landGroup === "agricultural",
  },
  a1: {
    value: "A1",
    label: "Agricultural (A1)",
    predicate: (entry) => entry.classification === "A1",
  },
  a50: {
    value: "A50",
    label: "Agricultural (A50)",
    predicate: (entry) => entry.classification === "A50",
  },
  gp: {
    value: "GP",
    label: "General Purpose (GP)",
    predicate: (entry) => entry.classification === "GP",
  },
  "general-purpose": {
    value: "GP",
    label: "General Purpose (GP)",
    predicate: (entry) => entry.classification === "GP",
  },
};

export const sortedZonalBarangays: Barangay[] = [...barangays].sort((a, b) =>
  a.name.localeCompare(b.name, "en"),
);

const BARANGAY_NAME_BY_SLUG = new Map(barangays.map((b) => [b.slug, b.name]));

export interface BarangayZonalSummary {
  barangay: Barangay;
  matchStatus: "matched" | "unsplit-poblacion";
  zoneLabel: string;
  entryCount: number;
  classifications: BirLandClassCode[];
  minPhpPerSqm: number | null;
  maxPhpPerSqm: number | null;
}

export function getZonalCoverageSummary(): {
  totalEntries: number;
  matchedBarangays: number;
  matchedEntries: number;
  unsplitBarangays: number;
  poblacionEntries: number;
  barangays: BarangayZonalSummary[];
} {
  const summaries: BarangayZonalSummary[] = [];
  let matchedBarangays = 0;
  let matchedEntries = 0;
  let unsplitBarangays = 0;
  let poblacionEntries = 0;

  for (const barangay of sortedZonalBarangays) {
    const info = getBarangayZonalInfo(barangay.slug);
    if (!info) continue;
    const classSet = new Set(info.entries.map((entry) => entry.classification));
    const classifications = ZONAL_CLASS_ORDER.filter((code) =>
      classSet.has(code),
    );
    if (info.matchStatus === "unsplit-poblacion") {
      unsplitBarangays += 1;
      poblacionEntries = info.entries.length;
    } else {
      matchedBarangays += 1;
      matchedEntries += info.entries.length;
    }
    summaries.push({
      barangay: info.barangay,
      matchStatus: info.matchStatus,
      zoneLabel: info.zoneLabel,
      entryCount: info.entries.length,
      classifications,
      minPhpPerSqm: info.minPhpPerSqm,
      maxPhpPerSqm: info.maxPhpPerSqm,
    });
  }

  return {
    totalEntries: birZonalDataset.entries.length,
    matchedBarangays,
    matchedEntries,
    unsplitBarangays,
    poblacionEntries,
    barangays: summaries,
  };
}

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/\bbrgy\b/g, "barangay")
    .replace(/[.'’]/g, "")
    .replace(/[-–,/]/g, " ");
}

export interface ZonalSearchResult {
  filters: {
    q: string;
    barangay: string;
    classFilter: string;
    classLabel: string;
  };
  barangayInfo: BarangayZonalInfo | null;
  entries: BirZonalEntry[];
  totalEntries: number;
}

export function findZonalEntries(params: URLSearchParams): ZonalSearchResult {
  const q = (params.get("q") ?? "").slice(0, 150);
  const rawBarangay = (params.get("barangay") ?? "").trim().toLowerCase();
  const barangayInfo = rawBarangay
    ? (getBarangayZonalInfo(rawBarangay) ?? null)
    : null;
  const barangay = barangayInfo?.barangay.slug ?? "";

  const rawClass = (params.get("class") ?? "").trim().toLowerCase();
  const classSpec = rawClass ? CLASS_FILTERS[rawClass] : undefined;

  const baseEntries = barangayInfo
    ? barangayInfo.entries
    : birZonalDataset.entries;

  const terms = normalize(q).split(/\s+/).filter(Boolean);

  const entries = baseEntries.filter((entry) => {
    if (classSpec && !classSpec.predicate(entry)) return false;
    if (!terms.length) return true;

    const barangayName = entry.barangaySlug
      ? BARANGAY_NAME_BY_SLUG.get(entry.barangaySlug)
      : "Barangay I Barangay II Poblacion";
    const text = normalize(
      [
        entry.zoneLabel,
        barangayName,
        entry.barangaySlug,
        entry.barangayPsgcCode,
        entry.streetSubdivision,
        entry.vicinity,
        entry.classification,
        BIR_CLASSIFICATION_LABELS[entry.classification],
        BIR_LAND_GROUP_LABELS[entry.landGroup],
        String(entry.sourceRow),
      ]
        .filter(Boolean)
        .join(" "),
    );
    return terms.every((term) => text.includes(term));
  });

  return {
    filters: {
      q,
      barangay,
      classFilter: classSpec?.value ?? "",
      classLabel: classSpec?.label ?? "",
    },
    barangayInfo,
    entries,
    totalEntries: birZonalDataset.entries.length,
  };
}

export function formatZonalBarangayCell(entry: BirZonalEntry): {
  primary: string;
  secondary: string;
} {
  if (entry.barangayMatch === "unsplit-poblacion") {
    return {
      primary: "Poblacion (Barangay I & II)",
      secondary: "Unsplit in BIR DO 018-2020",
    };
  }
  const name =
    (entry.barangaySlug && BARANGAY_NAME_BY_SLUG.get(entry.barangaySlug)) ||
    entry.zoneLabel;
  return {
    primary: name,
    secondary: entry.barangayPsgcCode
      ? `PSGC ${entry.barangayPsgcCode}`
      : entry.zoneLabel,
  };
}

export function zonalGroupBadgeVariant(
  group: BirLandGroup,
): "primary" | "accent" | "warning" | "success" | "neutral" {
  switch (group) {
    case "residential":
      return "primary";
    case "commercial":
      return "accent";
    case "industrial":
      return "warning";
    case "agricultural":
      return "success";
    case "general-purpose":
      return "neutral";
  }
}
