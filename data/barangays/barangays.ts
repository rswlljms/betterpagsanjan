import type { Barangay } from "@/types/civic";
import { normalizeBarangayQuery } from "@/lib/format";

export const BARANGAY_PSGC_SOURCE_URL =
  "https://statistics.bettergov.ph/api/classification/psgc/Q2_2024/barangays?reg=4&prv=34&mun=19";

/**
 * The 16 barangays of Pagsanjan. Names, 10-digit PSGC codes, urban/rural
 * classifications, and 2024 POPCEN populations are verified against
 * BetterGov.PH’s PSA Classification API mirror of the PSGC Q2_2024 snapshot
 * (source: bettergov-psgc-api; PSA remains authoritative and psa.gov.ph blocks
 * direct access). The 16 barangay populations sum to 45,602, matching the
 * municipal 2024 census total.
 *
 * Barangay officials, offices, and contact details are deliberately absent
 * until verified from official sources (AGENTS.md §14, §20).
 */
export const barangays: Barangay[] = [
  {
    id: "anibong",
    slug: "anibong",
    name: "Anibong",
    psgcCode: "0403419001",
    population2024: 420,
    urbanRural: "Rural",
    verification: {
      status: "verified",
      sourceId: "bettergov-psgc-api",
      sourceUrl: BARANGAY_PSGC_SOURCE_URL,
      verifiedAt: "2026-12-30",
      note: "Name, 10-digit PSGC code, rural classification, and 2024 POPCEN count checked against BetterGov.PH’s PSA PSGC Q2_2024 mirror (PSA remains authoritative).",
    },
  },
  {
    id: "barangay-i",
    slug: "barangay-i",
    name: "Barangay I (Poblacion)",
    description:
      "One of the two poblacion barangays at the town proper, where the Municipal Hall is located.",
    psgcCode: "0403419012",
    population2024: 1491,
    urbanRural: "Rural",
    verification: {
      status: "verified",
      sourceId: "bettergov-psgc-api",
      sourceUrl: BARANGAY_PSGC_SOURCE_URL,
      verifiedAt: "2026-12-30",
      note: "The PSA PSGC listing via BetterGov.PH names Barangay I (0403419012). BetterPagsanjan adds “Poblacion” to identify the town center. The DTI CMCI municipal profile lists Municipal Hall in Poblacion I.",
    },
  },
  {
    id: "barangay-ii",
    slug: "barangay-ii",
    name: "Barangay II (Poblacion)",
    description: "One of the two poblacion barangays at the town proper.",
    psgcCode: "0403419013",
    population2024: 1945,
    urbanRural: "Urban",
    verification: {
      status: "verified",
      sourceId: "bettergov-psgc-api",
      sourceUrl: BARANGAY_PSGC_SOURCE_URL,
      verifiedAt: "2026-12-30",
      note: "The PSA PSGC listing via BetterGov.PH names Barangay II (0403419013). BetterPagsanjan adds “Poblacion” to identify the town center.",
    },
  },
  {
    id: "binan",
    slug: "binan",
    name: "Biñan",
    psgcCode: "0403419002",
    population2024: 6494,
    urbanRural: "Urban",
    verification: {
      status: "verified",
      sourceId: "bettergov-psgc-api",
      sourceUrl: BARANGAY_PSGC_SOURCE_URL,
      verifiedAt: "2026-12-30",
      note: "PSGC code, urban classification, and 2024 POPCEN count checked against BetterGov.PH’s PSA PSGC Q2_2024 mirror (the JSON feed encodes “ñ” as “Ã±”; PSA remains authoritative).",
    },
  },
  {
    id: "buboy",
    slug: "buboy",
    name: "Buboy",
    psgcCode: "0403419003",
    population2024: 1838,
    urbanRural: "Rural",
    verification: {
      status: "verified",
      sourceId: "bettergov-psgc-api",
      sourceUrl: BARANGAY_PSGC_SOURCE_URL,
      verifiedAt: "2026-12-30",
      note: "Name, 10-digit PSGC code, rural classification, and 2024 POPCEN count checked against BetterGov.PH’s PSA PSGC Q2_2024 mirror (PSA remains authoritative).",
    },
  },
  {
    id: "cabanbanan",
    slug: "cabanbanan",
    name: "Cabanbanan",
    psgcCode: "0403419004",
    population2024: 5736,
    urbanRural: "Urban",
    verification: {
      status: "verified",
      sourceId: "bettergov-psgc-api",
      sourceUrl: BARANGAY_PSGC_SOURCE_URL,
      verifiedAt: "2026-12-30",
      note: "Name, 10-digit PSGC code, urban classification, and 2024 POPCEN count checked against BetterGov.PH’s PSA PSGC Q2_2024 mirror (PSA remains authoritative).",
    },
  },
  {
    id: "calusiche",
    slug: "calusiche",
    name: "Calusiche",
    psgcCode: "0403419005",
    population2024: 1107,
    urbanRural: "Rural",
    verification: {
      status: "verified",
      sourceId: "bettergov-psgc-api",
      sourceUrl: BARANGAY_PSGC_SOURCE_URL,
      verifiedAt: "2026-12-30",
      note: "Name, 10-digit PSGC code, rural classification, and 2024 POPCEN count checked against BetterGov.PH’s PSA PSGC Q2_2024 mirror (PSA remains authoritative).",
    },
  },
  {
    id: "dingin",
    slug: "dingin",
    name: "Dingin",
    psgcCode: "0403419006",
    population2024: 1747,
    urbanRural: "Rural",
    verification: {
      status: "verified",
      sourceId: "bettergov-psgc-api",
      sourceUrl: BARANGAY_PSGC_SOURCE_URL,
      verifiedAt: "2026-12-30",
      note: "Name, 10-digit PSGC code, rural classification, and 2024 POPCEN count checked against BetterGov.PH’s PSA PSGC Q2_2024 mirror (PSA remains authoritative).",
    },
  },
  {
    id: "lambac",
    slug: "lambac",
    name: "Lambac",
    psgcCode: "0403419007",
    population2024: 1120,
    urbanRural: "Rural",
    verification: {
      status: "verified",
      sourceId: "bettergov-psgc-api",
      sourceUrl: BARANGAY_PSGC_SOURCE_URL,
      verifiedAt: "2026-12-30",
      note: "Name, 10-digit PSGC code, rural classification, and 2024 POPCEN count checked against BetterGov.PH’s PSA PSGC Q2_2024 mirror (PSA remains authoritative).",
    },
  },
  {
    id: "layugan",
    slug: "layugan",
    name: "Layugan",
    psgcCode: "0403419008",
    population2024: 457,
    urbanRural: "Rural",
    verification: {
      status: "verified",
      sourceId: "bettergov-psgc-api",
      sourceUrl: BARANGAY_PSGC_SOURCE_URL,
      verifiedAt: "2026-12-30",
      note: "Name, 10-digit PSGC code, rural classification, and 2024 POPCEN count checked against BetterGov.PH’s PSA PSGC Q2_2024 mirror (PSA remains authoritative).",
    },
  },
  {
    id: "magdapio",
    slug: "magdapio",
    name: "Magdapio",
    description:
      "Shares its name with Magdapio Falls, the falls popularly known as Pagsanjan Falls.",
    psgcCode: "0403419009",
    population2024: 2525,
    urbanRural: "Rural",
    verification: {
      status: "verified",
      sourceId: "bettergov-psgc-api",
      sourceUrl: BARANGAY_PSGC_SOURCE_URL,
      verifiedAt: "2026-12-30",
      note: "Name, 10-digit PSGC code, rural classification, and 2024 POPCEN count checked against BetterGov.PH’s PSA PSGC Q2_2024 mirror (PSA remains authoritative). The falls name association is from secondary reference material.",
    },
  },
  {
    id: "maulawin",
    slug: "maulawin",
    name: "Maulawin",
    psgcCode: "0403419010",
    population2024: 4684,
    urbanRural: "Rural",
    verification: {
      status: "verified",
      sourceId: "bettergov-psgc-api",
      sourceUrl: BARANGAY_PSGC_SOURCE_URL,
      verifiedAt: "2026-12-30",
      note: "Name, 10-digit PSGC code, rural classification, and 2024 POPCEN count checked against BetterGov.PH’s PSA PSGC Q2_2024 mirror (PSA remains authoritative).",
    },
  },
  {
    id: "pinagsanjan",
    slug: "pinagsanjan",
    name: "Pinagsanjan",
    psgcCode: "0403419011",
    population2024: 5194,
    urbanRural: "Urban",
    verification: {
      status: "verified",
      sourceId: "bettergov-psgc-api",
      sourceUrl: BARANGAY_PSGC_SOURCE_URL,
      verifiedAt: "2026-12-30",
      note: "Name, 10-digit PSGC code, urban classification, and 2024 POPCEN count checked against BetterGov.PH’s PSA PSGC Q2_2024 mirror (PSA remains authoritative).",
    },
  },
  {
    id: "sabang",
    slug: "sabang",
    name: "Sabang",
    psgcCode: "0403419014",
    population2024: 3799,
    urbanRural: "Rural",
    verification: {
      status: "verified",
      sourceId: "bettergov-psgc-api",
      sourceUrl: BARANGAY_PSGC_SOURCE_URL,
      verifiedAt: "2026-12-30",
      note: "Name, 10-digit PSGC code, rural classification, and 2024 POPCEN count checked against BetterGov.PH’s PSA PSGC Q2_2024 mirror (PSA remains authoritative).",
    },
  },
  {
    id: "sampaloc",
    slug: "sampaloc",
    name: "Sampaloc",
    psgcCode: "0403419015",
    population2024: 4267,
    urbanRural: "Urban",
    verification: {
      status: "verified",
      sourceId: "bettergov-psgc-api",
      sourceUrl: BARANGAY_PSGC_SOURCE_URL,
      verifiedAt: "2026-12-30",
      note: "Name, 10-digit PSGC code, urban classification, and 2024 POPCEN count checked against BetterGov.PH’s PSA PSGC Q2_2024 mirror (PSA remains authoritative).",
    },
  },
  {
    id: "san-isidro",
    slug: "san-isidro",
    name: "San Isidro",
    psgcCode: "0403419016",
    population2024: 2778,
    urbanRural: "Rural",
    verification: {
      status: "verified",
      sourceId: "bettergov-psgc-api",
      sourceUrl: BARANGAY_PSGC_SOURCE_URL,
      verifiedAt: "2026-12-30",
      note: "Name, 10-digit PSGC code, rural classification, and 2024 POPCEN count checked against BetterGov.PH’s PSA PSGC Q2_2024 mirror (PSA remains authoritative).",
    },
  },
];

export function getBarangayBySlug(slug: string): Barangay | undefined {
  return barangays.find((barangay) => barangay.slug === slug);
}

export function findBarangays(query: string, area: string) {
  const words = normalizeBarangayQuery(query.trim().toLowerCase()).split(/\s+/);
  const matches = barangays.filter(({ name, slug, psgcCode }) => {
    // The slug also matches unaccented spellings such as "Binan".
    const text = [name.toLowerCase(), slug, psgcCode].join(" ");
    return words.every((word) =>
      /^barangay-ii?$/.test(word) ? slug === word : text.includes(word),
    );
  });
  const results = area
    ? matches.filter((item) => item.urbanRural === area)
    : matches;
  return { results, hiddenByFilter: !results.length && matches.length > 0 };
}
