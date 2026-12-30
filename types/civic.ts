/**
 * Shared civic data types for BetterPagsanjan.
 *
 * Civic facts must always be traceable to a source. Records carry a
 * `verification` block so the UI can distinguish verified information
 * from information that still needs checking (AGENTS.md §13).
 */

export type SourceType = "government" | "statute" | "reference" | "original";

export interface SourceRecord {
  id: string;
  name: string;
  /** Organization or author behind the source. */
  organization?: string;
  url?: string;
  sourceType: SourceType;
  /** What this source is used for on the platform. */
  description?: string;
  /** When BetterPagsanjan last accessed this source (e.g. "September 2026"). */
  accessedAt?: string;
}

export type VerificationStatus = "verified" | "pending";

export interface Verification {
  status: VerificationStatus;
  /** id of a SourceRecord in data/sources.ts */
  sourceId?: string;
  /** Direct URL to the cited document, when different from the source root. */
  sourceUrl?: string;
  /** When the information was last verified (e.g. "2026-09"). */
  verifiedAt?: string;
  /** What the verification does and does not cover. */
  note?: string;
}

export interface OfficeInfo {
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  officeHours?: string;
}

export interface ServiceFee {
  description: string;
  /** PHP amount, only when officially published. */
  amount?: number;
  note?: string;
}

export interface OfficialChannel {
  /** Where the actual transaction happens. */
  label: string;
  url?: string;
  note?: string;
}

export interface GovernmentService {
  id: string;
  slug: string;
  title: string;
  /** id of a ServiceCategory. */
  category: string;
  description: string;
  /** Plain-language synonyms used by search. */
  aliases?: string[];
  /** Related procedures outside this guide's verified scope. */
  relatedSearches?: string[];
  office?: OfficeInfo;
  eligibility?: string[];
  requirements?: string[];
  steps?: string[];
  fees?: ServiceFee[];
  processingTime?: string;
  /**
   * Where the citizen actually transacts. BetterPagsanjan never processes
   * applications — it explains services and points to official channels.
   */
  officialChannel?: OfficialChannel;
  relatedServices?: string[];
  verification: Verification;
  /** e.g. "September 2026". */
  lastChecked?: string;
  featured?: boolean;
}

export interface ServiceCategory {
  id: string;
  name: string;
  description: string;
}

export type OfficeGroup =
  | "executive"
  | "legislative"
  | "finance"
  | "administration"
  | "health-social"
  | "safety";

export interface GovernmentOffice {
  id: string;
  name: string;
  group: OfficeGroup;
  description: string;
  /** Legal basis for the office's existence, when applicable. */
  statutoryBasis?: string;
  /** Slugs of GovernmentServices handled by this office. */
  services?: string[];
  address?: string;
  phone?: string;
  email?: string;
  officeHours?: string;
  verification: Verification;
}

export interface Barangay {
  id: string;
  slug: string;
  name: string;
  description?: string;
  /** 10-digit PSGC code (Q2_2024 snapshot), when confirmed. Never guessed. */
  psgcCode?: string;
  /** 2024 POPCEN population as listed on the PSA PSGC page. Never guessed. */
  population2024?: number;
  /** Urban/rural classification as listed on the PSA PSGC page. */
  urbanRural?: "Urban" | "Rural";
  officeAddress?: string;
  phone?: string;
  verification: Verification;
}

export interface StatisticItem {
  id: string;
  label: string;
  value: string;
  /** Short context, e.g. what the figure measures. */
  context?: string;
  /** Reference year of the figure. */
  year?: string;
  sourceId: string;
  sourceUrl?: string;
  /** Caveats, e.g. conflicting figures between sources. */
  note?: string;
}

export interface Announcement {
  id: string;
  title: string;
  summary: string;
  /** ISO date of publication by the original source. */
  date: string;
  /** ISO date when BetterPagsanjan reviewed the original story. */
  lastChecked: string;
  category?: string;
  sourceId: string;
  sourceUrl?: string;
  kind?: "announcement" | "advisory" | "notice" | "event" | "news";
}

export type LegislativeDocumentType = "ordinance" | "resolution";

export interface LegislativeDocument {
  id: string;
  slug: string;
  documentType: LegislativeDocumentType;
  /** e.g. "Ordinance No. 2024-01" — only when published officially. */
  number?: string;
  title: string;
  /** BetterPagsanjan browsing label, separate from the published title. */
  shortTitle?: string;
  summary: string;
  /** ISO date passed/approved, when published. */
  date?: string;
  /** Four-digit year string, e.g. "2024". Derived from date when available. */
  year?: string;
  /** Free-form topics, e.g. "traffic", "market", "budget". */
  topics?: string[];
  /** Authors as published by the source, e.g. ["HON. ..."]. */
  authors?: string[];
  sourceUrl?: string;
  verification: Verification;
  lastChecked?: string;
}

export type ProjectStatus =
  | "proposed"
  | "planned"
  | "for-procurement"
  | "ongoing"
  | "completed"
  | "delayed"
  | "cancelled";

/** Contract-level figures from the archived DPWH transparency tables. */
export interface DpwhContract {
  contractId: string;
  category: string;
  reportedStatus: string;
  progressPercent: number;
  contractor: string | null;
  sourceOfFunds: string | null;
  budgetPhp: number | null;
  approvedBudgetPhp: number;
  awardAmountPhp: number | null;
  documentLabel: string;
  documentUrl: string;
  /** Only for a procurement covering sites in several municipalities. */
  localComponentId?: string;
  siteCount?: number;
  note?: string;
}

export type BudgetProposalDataset = "dpwh" | "fmr" | "hfep" | "nia";

export type BudgetBridgeGroup =
  | "unchanged"
  | "house_only"
  | "nep_only"
  | "increased"
  | "decreased"
  | "scope_review";

export interface BudgetProposal {
  dataset: BudgetProposalDataset;
  upstreamId: string;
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
  note?: string;
}

export interface PublicProject {
  id: string;
  slug: string;
  /** DPWH infrastructure year or GAA fiscal year, independent of startDate. */
  year: string;
  dpwh?: DpwhContract;
  proposal?: BudgetProposal;
  name: string;
  /**
   * Plain-language label for listings, derived from the official name
   * without adding new facts (e.g. DPWH "K0095 + 949" chainage rendered as
   * "Km 95.9"). The verbatim official `name` is always kept on the detail
   * page. Omit when the official name is already readable.
   */
  displayName?: string;
  description: string;
  location?: string;
  implementingOffice?: string;
  status: ProjectStatus;
  /** Budget text exactly as published, e.g. "₱5,000,000 (as published)". Never estimated. */
  budget?: string;
  startDate?: string;
  targetCompletion?: string;
  sourceUrl?: string;
  verification: Verification;
  lastChecked?: string;
}

export type TransparencyCategory =
  | "budget"
  | "procurement"
  | "financial"
  | "plans-programs"
  | "documents"
  | "open-data";

/** Municipal statement of cash flows from the COA report, in pesos. */
export interface MunicipalCashFlow {
  beginningPhp: number;
  netChangePhp: number;
  endingPhp: number;
  /**
   * 2003–07 COA reports publish cash flows in a separate Aggregate Statement
   * of Cash Flows table with operating, investing, and financing net flows.
   */
  separateSchedule?: {
    pdfPage: number;
    printedPage: number;
    operatingNetPhp: number;
    investingNetPhp: number;
    financingNetPhp: number;
  };
}

export type CoaAuditOpinionStatus =
  "Unmodified" | "Qualified" | "Not printed" | "No data submitted";

/** One audit observation quoted verbatim from COA's Summary of Audit Opinions. */
export interface CoaAuditFinding {
  text: string;
  pdfPage: number;
  /** Factual note for printing quirks preserved verbatim (e.g. COA typo). */
  note?: string;
}

/** Municipal audit opinion and summarized findings from COA Volume II / III. */
export interface CoaAuditOpinion {
  opinion: CoaAuditOpinionStatus;
  /** Exact opinion wording printed by COA (e.g. "Qualified/Modified"), or null when blank. */
  reportedLabel: string | null;
  volume: string;
  pdfPage: number;
  printedPage: number;
  /** Last PDF/printed page when Pagsanjan's entry continues onto the next page. */
  endPdfPage?: number;
  endPrintedPage?: number;
  findings: CoaAuditFinding[];
  /** Explains blank cells, non-submission, or table formatting quirks. */
  note?: string;
}

/**
 * Combined finances of reporting Pagsanjan barangays from COA's Barangay
 * Financial Profile table. Separate from municipal government accounts.
 */
export interface BarangayFinanceAggregate {
  volume: string;
  pdfPage: number;
  printedPage: number;
  totalBarangays: number;
  /**
   * "reported" = combined totals printed by COA;
   * "not-submitted" = COA lists no barangays with submitted financial statements;
   * "misaligned" = COA's printed table shifted columns across municipality rows,
   * so figures are omitted rather than misattributed.
   */
  status: "reported" | "not-submitted" | "misaligned";
  reportingBarangays?: number;
  sourceUnit?: "pesos" | "thousand pesos";
  incomeLabel?: "Income" | "Revenue";
  incomePhp?: number;
  expensesPhp?: number;
  netResultPhp?: number;
  assetsPhp?: number;
  liabilitiesPhp?: number;
  equityPhp?: number;
  note?: string;
}

/** COA municipal totals in pesos. Preserve the reported result and source precision. */
export interface MunicipalFinance {
  volume: string;
  pdfPage: number;
  printedPage: number;
  sourceUnit: "pesos" | "thousand pesos";
  incomeLabel: "Income" | "Operating income" | "Revenue";
  incomePhp: number;
  expensesPhp: number;
  /** Signed amounts after expenses, in the order shown by COA. */
  adjustments: { label: string; amountPhp: number }[];
  netResultPhp: number;
  assetsPhp: number;
  liabilitiesPhp: number;
  equityPhp: number;
  /** Older reports separate operating and financial expenses, and deferred credits. */
  separateStatements?: {
    financialExpensesPhp: number;
    deferredCreditsPhp: number;
    balanceSheetPdfPage: number;
    balanceSheetPrintedPage: number;
  };
  /** Municipal cash flow totals (2003–2025; 2002 omits per-municipality cash flows). */
  cashFlow?: MunicipalCashFlow;
  /** Municipal audit opinion and summarized findings (2008–2025). */
  auditOpinion?: CoaAuditOpinion;
  /** Combined barangay financial aggregate (2010–2025), separate from municipal accounts. */
  barangayAggregate?: BarangayFinanceAggregate;
}

export interface TransparencyRecord {
  id: string;
  slug: string;
  title: string;
  category: TransparencyCategory;
  description: string;
  year?: string;
  municipalFinance?: MunicipalFinance;
  keywords?: string[];
  /** Direct document link, including site-relative paths for local copies. */
  documentUrl?: string;
  /** Upstream document URL when BetterPagsanjan hosts a copy. */
  sourceUrl?: string;
  /**
   * Slug of the related ordinance/resolution detail page, when this record
   * is also indexed as legislation (e.g. a budget authorized by an
   * appropriation ordinance). Enables two-way cross-linking.
   */
  relatedLegislativeSlug?: string;
  verification: Verification;
  lastChecked?: string;
}

/** An award may have no usable bid reference, or share a bid with other awards. */
export interface ProcurementAward {
  reference: string;
  title: string;
  supplier: string;
  amount: number | null;
  awardedOn: string;
  publishedOn: string;
  status: string;
}

/** One referenced bid or a standalone award. Keep conflicting notices visible. */
export interface ProcurementRecord {
  bidRef: string | null;
  title: string;
  solicitation: string | null;
  classification: string;
  category: string;
  method: string;
  approvedBudget: number | null;
  publications: { publishedOn: string; status: string | null }[];
  awards: ProcurementAward[];
  sourceId: string;
  quarter: string | null;
  /** BetterGov row_idx (zero-based) or CSV record numbers (header = 1). */
  sourceRows: number[];
}

export type CivicLocationCategory =
  | "government"
  | "emergency"
  | "health"
  | "education"
  | "barangay"
  | "transport"
  | "tourism"
  | "evacuation"
  | "community"
  | "public-facility";

export interface CivicLocation {
  id: string;
  slug: string;
  name: string;
  category: CivicLocationCategory;
  description?: string;
  address?: string;
  /** Approximate coordinates. Verification describes the facility, not the pin. */
  latitude?: number;
  longitude?: number;
  /** Contributor pin when different from the facility source. */
  pinSourceUrl?: string;
  /** OpenStreetMap link, built from coordinates when available. */
  osmUrl?: string;
  verification: Verification;
  lastChecked?: string;
}

export type ConsultationStatus = "upcoming" | "open" | "closed";

export interface Consultation {
  id: string;
  slug: string;
  topic: string;
  description: string;
  /** ISO date when participation opens, when officially published. */
  opensAt?: string;
  /** ISO date when participation closes, when officially published. */
  closesAt?: string;
  /** Direct URL to the official notice or draft document. */
  documentUrl?: string;
  /** How a citizen participates via the official channel. Never a BetterPagsanjan form. */
  howToParticipate?: string[];
  sourceUrl?: string;
  verification: Verification;
  lastChecked?: string;
}

export interface ReportingCategory {
  id: string;
  title: string;
  description: string;
  examples: string[];
  /**
   * id of a GovernmentOffice in data/government/offices.ts, when the
   * mapping follows the office's standard function. Omit when the
   * responsible Pagsanjan office has not been verified.
   */
  officeId?: string;
  /** Shown when officeId is omitted or the routing is general. */
  officeNote?: string;
  /** When true, the card tells the reader to call 911 first. */
  urgent?: boolean;
  /**
   * General guidance on what to note before contacting the office
   * (location, time, photo if safe). Original BetterPagsanjan content —
   * not an official requirement list.
   */
  whatToPrepare: string[];
  verification: Verification;
  lastChecked?: string;
}

export type BirLandClassCode = "RR" | "CR" | "I" | "A1" | "A50" | "GP";

export type BirLandGroup =
  | "residential"
  | "commercial"
  | "industrial"
  | "agricultural"
  | "general-purpose";

export interface BirZonalEntry {
  id: string;
  barangaySlug: string | null;
  barangayPsgcCode: string | null;
  zoneLabel: string;
  barangayMatch: "matched" | "unsplit-poblacion";
  streetSubdivision: string;
  vicinity: string;
  classification: BirLandClassCode;
  landGroup: BirLandGroup;
  valuePhpPerSqm: number;
  sourceRow: number;
}

export interface BirZonalDataset {
  municipalityCode: string;
  municipalityName: string;
  rdo: string;
  departmentOrder: string;
  effectiveYear: string;
  sourceWorkbook: string;
  sourceSheet: string;
  sourceAttachmentUrl: string;
  lastChecked: string;
  verification: Verification;
  entries: BirZonalEntry[];
}
