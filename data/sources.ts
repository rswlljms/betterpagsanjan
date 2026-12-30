import type { SourceRecord } from "@/types/civic";

/** Global freshness label for the initial dataset. */
export const LAST_CHECKED = "September 2026";

export const unified911Source = {
  id: "dilg-911",
  name: "DILG CALABARZON — Unified 911 emergency hotline",
  organization: "Department of the Interior and Local Government, Region IV-A",
  url: "https://calabarzon.dilg.gov.ph/maagap-para-panatag-dilg-urges-filipinos-to-make-unified-911-part-of-disaster-preparedness/",
  sourceType: "government",
  description:
    "The July 21, 2026 advisory confirms that 911 connects callers across the Philippines to police, fire, medical and rescue services.",
  accessedAt: "December 2026",
} as const satisfies SourceRecord;

/**
 * Favicon set (AGENTS.md §45). All favicon assets live in the dedicated
 * `/public/images/favicon` folder, generated from the BetterPagsanjan
 * falls-and-sun mark.
 */
export const faviconSet = {
  directory: "/images/favicon",
  shortcutIcon: "/images/favicon/favicon.ico",
  appleIcon: "/images/favicon/favicon-180.png",
  iconPng: "/images/favicon/favicon-512.png",
} as const;

/**
 * Central source registry (AGENTS.md §31). Civic records reference sources
 * by `id` so attribution stays consistent across the platform.
 *
 * "reference" sources are secondary compilations used to cross-check or to
 * cover history/geography; they are always labeled as secondary in the UI.
 */
export const sources: SourceRecord[] = [
  // ——— Statutes (primary) ———
  {
    id: "ra-7160",
    name: "Local Government Code of 1991 (Republic Act No. 7160)",
    organization: "Official Gazette of the Republic of the Philippines",
    url: "https://www.officialgazette.gov.ph/downloads/1991/10oct/19911010-RA-7160-CCA.pdf#page=184",
    sourceType: "statute",
    description:
      "Defines the powers and duties of local governments, including business permitting and real property tax collection. Section 443 lists municipal officials and offices (PDF page 184).",
    accessedAt: "December 2026",
  },
  {
    id: "ra-10121",
    name: "Philippine Disaster Risk Reduction and Management Act of 2010 (Republic Act No. 10121)",
    organization: "Official Gazette of the Republic of the Philippines",
    url: "https://www.officialgazette.gov.ph/downloads/2010/05may/20100527-RA-10121-GMA.pdf#page=22",
    sourceType: "statute",
    description:
      "Section 12 requires every municipality to establish a Disaster Risk Reduction and Management Office (PDF page 22).",
    accessedAt: "December 2026",
  },
  {
    id: "ra-9994",
    name: "Expanded Senior Citizens Act of 2010 (Republic Act No. 9994)",
    sourceType: "statute",
    description:
      "Grants senior citizens their benefits and privileges, including identification cards issued through the Office of the Senior Citizens Affairs (OSCA).",
    accessedAt: LAST_CHECKED,
  },
  {
    id: "pd-1096",
    name: "National Building Code of the Philippines (Presidential Decree No. 1096)",
    sourceType: "statute",
    description:
      "Requires building permits for construction and mandates a building official in every local government unit.",
    accessedAt: LAST_CHECKED,
  },

  // ——— Government (primary) ———
  {
    id: "dpwh-transparency",
    name: "DPWH Projects Portal (PCMA-Web)",
    organization: "Department of Public Works and Highways",
    url: "https://apps2.dpwh.gov.ph/infra_projects/",
    sourceType: "government",
    description:
      "Official DPWH Project and Contract Management Application (PCMA-Web) status report for stakeholders. Select Region IV-A and Laguna 1st District Engineering Office to check contract updates. Our directory displays a dated January 2026 archive copy.",
    accessedAt: "December 2026",
  },
  {
    id: "philgeps",
    name: "PhilGEPS open data",
    organization: "Philippine Government Electronic Procurement System",
    url: "https://philgeps.gov.ph/CmsHomePages/open-data#datasets",
    sourceType: "government",
    description:
      "PhilGEPS 1.5 quarterly downloads for the Municipality of Pagsanjan, Laguna, from October 2025 through September 2026. The latest local bid in these files was published in July 2026. Check PhilGEPS for subsequent changes.",
    accessedAt: "December 2026",
  },
  {
    id: "coa-lgu-financial-reports",
    name: "COA annual financial reports — Pagsanjan archive (via BetterGov.PH)",
    organization: "Commission on Audit (archived by BetterGov.PH)",
    url: "https://audits.bettergov.ph/lgu/mun-pagsanjan-laguna",
    sourceType: "government",
    description:
      "Annual financial profiles, cash flows, audit opinions and summarized findings, and combined barangay financial profiles for Pagsanjan, Laguna (CY 2002–2025). Because coa.gov.ph blocks direct access, this links to Pagsanjan’s 24-year ledger on BetterGov.PH, and each year links directly to the cited pages in COA report copies hosted by BetterGov.PH.",
    accessedAt: "December 2026",
  },
  {
    id: "psa",
    name: "Philippine Statistics Authority — 2024 Census of Population (Proclamation No. 973)",
    organization: "Official Gazette / Philippine Statistics Authority",
    url: "https://www.officialgazette.gov.ph/downloads/2025/07jul/20250711-PROC-973-FRM.pdf",
    sourceType: "government",
    description:
      "Certified copy of Proclamation No. 973 (signed July 11, 2025), declaring official the results of the 2024 Census of Population conducted by the Philippine Statistics Authority. Linked via the Official Gazette because psa.gov.ph blocks direct access.",
    accessedAt: "December 2026",
  },
  {
    id: "dof-income-class",
    name: "DOF Department Order No. 074-2024 — LGU Income Classification",
    organization: "Department of Finance (via UP Law Center ONAR)",
    url: "https://naro.law.upd.edu.ph/storage/01JWQ5QQV26SB6SMK05WX05VAR.pdf#page=17",
    sourceType: "government",
    description:
      "Certified copy filed with the UP Law Center Office of the National Administrative Register (signed November 5, 2024; effective January 1, 2025). Annex A (page 13 of 32, PDF page 17) reclassifies Pagsanjan, Laguna from 3rd class to 2nd class under Republic Act No. 11964.",
    accessedAt: "December 2026",
  },
  unified911Source,
  {
    id: "dti-cmci",
    name: "DTI CMCI — Pagsanjan LGU profile",
    organization: "Department of Trade and Industry",
    url: "https://cmci.dti.gov.ph/lgu-profile.php?lgu=Pagsanjan",
    sourceType: "government",
    description:
      "Government-published LGU profile used for the Municipal Hall address, trunkline, mayor's name, and classification. Profile data is supplied by the LGU. Its listed website (pagsanjan.gov.ph) is superseded in this project by the municipality's current official portal, pagsanjanlaguna.com.",
    accessedAt: "December 2026",
  },
  {
    id: "pagsanjan-lgu-website",
    name: "Pagsanjan Transparency Reports (Internet Archive)",
    organization: "Municipality of Pagsanjan",
    url: "https://web.archive.org/web/20221127151226/https://pagsanjan.gov.ph/?page_id=802",
    sourceType: "government",
    description:
      "The Internet Archive preserved the municipality’s Transparency Reports page on November 27, 2022. It lists Pagsanjan’s annual debt statement and its statement of receipts and expenditures.",
    accessedAt: "December 2026",
  },
  {
    id: "pagsanjan-mdrrmo-fb",
    name: "Pagsanjan MDRRMO — official Facebook page",
    url: "https://www.facebook.com/PagsanjanMdrrmo",
    sourceType: "government",
    description:
      "Official social media page of the Pagsanjan MDRRMO, used for posted emergency contact numbers. Numbers were transcribed through search indexing — verify before relying on them.",
    accessedAt: LAST_CHECKED,
  },
  {
    id: "pagsanjan-legislative-portal",
    name: "Bayan ng Pagsanjan — Official Government Portal (pagsanjanlaguna.com)",
    organization: "Municipality of Pagsanjan",
    url: "https://www.pagsanjanlaguna.com",
    sourceType: "government",
    description:
      "The Municipality of Pagsanjan identifies this site as its official portal (verified October 2026, rechecked December 2026). It publishes searchable ordinances and resolutions with PDFs, downloadable forms, the 2026 Citizen's Charter, executive and legislative information, municipal news, emergency hotlines and a transparency seal. The portal states that its content is in the public domain. The municipality previously published financial disclosures on pagsanjan.gov.ph.",
    accessedAt: "December 2026",
  },
  {
    id: "pagsanjan-citizens-charter",
    name: "Pagsanjan Citizen's Charter 2026",
    organization: "Municipality of Pagsanjan",
    url: "https://www.pagsanjanlaguna.com/citizenscharter",
    sourceType: "government",
    description:
      "Official 2026 Citizen's Charter published on the Municipality of Pagsanjan's official portal as a single 367-page PDF. Used to transcribe service requirements, steps, fees, processing times, and office feedback/contact blocks. Citations name both the printed page and the PDF page.",
    accessedAt: "December 2026",
  },
  {
    id: "bir-zonal-values",
    name: "BIR Schedule of Zonal Values of Real Properties",
    organization: "Bureau of Internal Revenue",
    url: "https://www.bir.gov.ph/zonal-values",
    sourceType: "government",
    description:
      "Official Bureau of Internal Revenue zonal valuation schedules by Revenue District Office (RDO No. 55 – San Pablo City, East Laguna; Department Order No. 018-2020 for Pagsanjan). Used as the basis for national property transfer taxes. Verify the latest Department Order on BIR before filing.",
    accessedAt: "December 2026",
  },

  // ——— Secondary references (cross-checking) ———
  {
    id: "bettergov-dpwh",
    name: "BetterGov.PH — DPWH Infrastructure Transparency Dataset",
    organization: "BetterGov.PH",
    url: "https://data.bettergov.ph/datasets/19",
    sourceType: "reference",
    description:
      "January 2026 files of DPWH contracts and project components, collected by csiiiv and published by BetterGov.PH. We checked the Pagsanjan entries against DPWH documents, including copies hosted by InfraWatch, and link each contract to its BetterGov.PH project record (transparency.bettergov.ph). Status and progress reflect the archive.",
    accessedAt: "December 2026",
  },
  {
    id: "bettergov-hgab-2027",
    name: "BetterGov.PH — FY2027 NEP vs. House Bill (HB 10858) Budget Comparison",
    organization: "BetterGov.PH",
    url: "https://budget.bettergov.ph/hgab/2027",
    sourceType: "reference",
    description:
      "Independent civic-tech comparison of the FY2027 National Expenditure Program (NEP) against House Bill No. 10858 (second and third readings) across DPWH infrastructure, DA farm-to-market roads, DOH HFEP, and NIA irrigation. Provisional comparison only — no allegations, and NEP and House Bill amounts are two versions of one proposed budget (never added together).",
    accessedAt: "December 2026",
  },
  {
    id: "bettergov-bir-zonal",
    name: "BetterGov.PH — BIR Zonal Values, Linked to PSGC",
    organization: "BetterGov.PH",
    url: "https://data.bettergov.ph/datasets/17",
    sourceType: "reference",
    description:
      "Structured extraction of BIR zonal value workbooks linked to PSA PSGC Q2 2024 barangay codes (published December 2026 via HuggingFace bettergovph/bir-zonal-values and PlaceCheck). Pagsanjan records trace to RDO No. 55 DO 018-2020; BIR's town proper rows share a single POBLACION heading without splitting Barangay I and Barangay II.",
    accessedAt: "December 2026",
  },
  {
    id: "bettergov-philgeps",
    name: "BetterGov.PH — Open PhilGEPS Data",
    organization: "BetterGov.PH",
    url: "https://data.bettergov.ph/datasets/5",
    sourceType: "reference",
    description:
      "PhilGEPS bid and award exports through September 2025, normalized by csiiiv and published by BetterGov.PH as philgeps-v2 (CC0). BetterPagsanjan groups duplicate line items by reference number.",
    accessedAt: "December 2026",
  },
  {
    id: "bettergov-coa",
    name: "BetterGov.PH — COA annual financial reports",
    organization: "BetterGov.PH",
    url: "https://data.bettergov.ph/datasets/45",
    sourceType: "reference",
    description:
      "Independent compilation and PDF archive of COA annual financial reports (2002–2025). BetterPagsanjan uses it to locate Pagsanjan records and verifies all financial figures, cash flows, audit opinions, findings, and barangay aggregates directly against the published COA PDFs.",
    accessedAt: "December 2026",
  },
  {
    id: "bettergov-budget-api",
    name: "BetterGov.PH — Philippine Budget Data API",
    organization: "BetterGov.PH",
    url: "https://budget.bettergov.ph/docs",
    sourceType: "reference",
    description:
      "Independent civic-tech compilation of Department of Budget and Management GAA and NEP publications; free for public use under fair-use with attribution. Pagsanjan project records were transcribed in September 2026 from GAA search results (exact peso figures as published). National appropriations only — never municipal budget figures. Verify against official DBM/DPWH documents before formal citation.",
    accessedAt: LAST_CHECKED,
  },
  {
    id: "bettergov-flood-watch",
    name: "BetterGov.PH — Flood Watch (DPWH transparency data)",
    organization: "BetterGov.PH",
    url: "https://flood-control.bettergov.ph/",
    sourceType: "reference",
    description:
      "Independent civic-tech compilation of DPWH infrastructure transparency data (contract, budget, status, contractor, dates, coordinates). Free public read-only API. Pagsanjan records were transcribed in September 2026 from filtered API queries. Implementation records — not appropriations and never municipal budget figures. Verify against official DPWH documents before formal citation.",
    accessedAt: LAST_CHECKED,
  },
  {
    id: "bettergov-psgc-api",
    name: "BetterGov.PH — PSA Classification API (PSGC mirror)",
    organization: "BetterGov.PH",
    url: "https://statistics.bettergov.ph/classification",
    sourceType: "reference",
    description:
      "Independent civic-tech mirror of PSA classification snapshots (PSGC Q2_2024 codes, urban/rural tags, and 2015, 2020, and 2024 POPCEN populations per municipality and barangay). Free public read-only API, no key. Verified for all 16 Pagsanjan barangays (summing to 45,602 in 2024). PSA remains the authoritative source; psa.gov.ph blocks direct access.",
    accessedAt: "December 2026",
  },
  {
    id: "philatlas-pagsanjan",
    name: "PhilAtlas — Pagsanjan, Laguna",
    url: "https://www.philatlas.com/luzon/r04a/laguna/pagsanjan.html",
    sourceType: "reference",
    description:
      "Secondary compilation of PSA census data, used for cross-checking. Not an authoritative source.",
    accessedAt: LAST_CHECKED,
  },
  {
    id: "wikipedia-pagsanjan",
    name: "Wikipedia — Pagsanjan",
    url: "https://en.wikipedia.org/wiki/Pagsanjan",
    sourceType: "reference",
    description:
      "Secondary encyclopedic source used for town history and river geography. Cross-checked; not an authoritative source.",
    accessedAt: LAST_CHECKED,
  },
  {
    id: "wikipedia-pagsanjan-falls",
    name: "Wikipedia — Pagsanjan Falls",
    url: "https://en.wikipedia.org/wiki/Pagsanjan_Falls",
    sourceType: "reference",
    description:
      "Secondary source on Pagsanjan Falls (Magdapio/Cavinti Falls), its jurisdiction, and access via the shooting-the-rapids boat trip.",
  },
  {
    id: "wikimedia-commons-hero-photos",
    name: "Wikimedia Commons — Pagsanjan hero photos",
    organization: "Wikimedia Commons contributors",
    url: "https://commons.wikimedia.org",
    sourceType: "reference",
    description:
      "Photographs of Pagsanjan Falls, the town arch, the church and belfry, and the Municipal Hall in the site’s local photo collection. Files by Kathleen Mae Tugano, Angelo Juan Ramos, Ramon FVelasquez, Ralff Nestor Nacor, Patrickroque01, and Elmer B. Domingo under CC BY 2.0 / CC BY-SA 3.0 / CC BY-SA 4.0. See data/tourism/hero-photos.ts for each photographer, license and original file. The homepage crops a 1280px copy of Kathleen Mae Tugano’s photo downloaded in December 2026. The other photos are 480px JPEGs from September 2026.",
    accessedAt: LAST_CHECKED,
  },

  // ——— Live utility feeds (national/global conveniences, not civic facts) ———
  {
    id: "open-meteo",
    name: "Open-Meteo weather API",
    organization: "Open-Meteo",
    url: "https://open-meteo.com",
    sourceType: "reference",
    description:
      "Free no-key weather API used for the live Pagsanjan temperature in the homepage weather card. Numerical weather-prediction data; conditions can differ from PAGASA advisories — follow official advisories during storms.",
    accessedAt: LAST_CHECKED,
  },
  // ——— Candidate leads (not authoritative) ———
  {
    id: "google-maps-pin",
    name: "Google Maps place pin (candidate lead)",
    organization: "Google Maps contributors",
    url: "https://maps.google.com",
    sourceType: "reference",
    description:
      "Crowd-sourced map pin used only as a candidate lead for a facility's approximate location. Not an authoritative source: coordinates are approximate, place names and addresses can be contributor-edited, and inclusion here never means the facility's services, hours, or contact details are verified. Records citing this source stay pending until confirmed against an LGU, PNP, BFP, DOH, or other authoritative source.",
    accessedAt: LAST_CHECKED,
  },
  {
    id: "openstreetmap",
    name: "OpenStreetMap contributors",
    organization: "OpenStreetMap",
    url: "https://www.openstreetmap.org/copyright",
    sourceType: "reference",
    description:
      "Community-mapped geographic data under the Open Database License (ODbL). Used for map tiles and the Pagsanjan barangay boundary polygons (admin_level 10 relations, fetched September 2026 via the Overpass API and vendored as static GeoJSON). Boundaries are community contributions — approximate, not a legal or cadastral survey. OSM short names differ in two cases: relations named Uno/Dos are mapped to Barangay I/II (Poblacion) by name inference, unverified against the LGU.",
    accessedAt: LAST_CHECKED,
  },

  // ——— Original content ———
  {
    id: "betterpagsanjan",
    name: "BetterPagsanjan",
    sourceType: "original",
    description:
      "Plain-language explanations, navigation guidance, and general preparedness tips written by the BetterPagsanjan project. These are general guides — not official government issuances.",
    accessedAt: LAST_CHECKED,
  },
];

export function getSource(id: string): SourceRecord | undefined {
  return sources.find((source) => source.id === id);
}
