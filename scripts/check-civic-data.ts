/**
 * Civic data integrity check.
 *
 * Validates the structured data in `data/` without making network requests:
 * source references, verification metadata, unique IDs/slugs, cross-links,
 * date formats, and the barangay census total. Run with:
 *
 *   npm run check:data
 *
 * The check is deterministic and offline, so CI can run it on every push.
 * External-link availability is handled separately by
 * `scripts/audit-civic-links.ts`, which is manual and report-only.
 */

import { statSync } from "node:fs";
import {
  ANNOUNCEMENT_STALE_AFTER_DAYS,
  announcements,
  announcementsReviewedWithoutSummary,
} from "../data/announcements";
import { barangays } from "../data/barangays/barangays";
import { consultations } from "../data/consultations";
import { emergencyContacts, nationalHotline } from "../data/emergency/contacts";
import { offices } from "../data/government/offices";
import { officials } from "../data/government/officials";
import { legislativeDocuments } from "../data/legislative/documents";
import { civicLocations } from "../data/locations/locations";
import { procurementRecords, procurementSnapshot } from "../data/procurement";
import { dpwhProjects, progressNote } from "../data/projects/dpwh";
import {
  PROJECTS_FY2026_TOTAL,
  appropriations,
  projects,
} from "../data/projects/projects";
import { proposedProjects } from "../data/projects/proposals";
import { reportingCategories } from "../data/reporting";
import { serviceCategories, services } from "../data/services/index";
import { LAST_CHECKED, sources } from "../data/sources";
import { statistics } from "../data/statistics";
import { coaReports } from "../data/transparency/coa";
import { transparencyRecords } from "../data/transparency/records";
import {
  birZonalDataset,
  getBarangayZonalInfo,
} from "../data/zonal-values/pagsanjan";
import type { Verification } from "../types/civic";

type Level = "error" | "warning";

interface Issue {
  level: Level;
  area: string;
  message: string;
}

const issues: Issue[] = [];

function report(level: Level, area: string, message: string): void {
  issues.push({ level, area, message });
}

function error(area: string, message: string): void {
  report("error", area, message);
}

function warning(area: string, message: string): void {
  report("warning", area, message);
}

const MONTHS =
  "January|February|March|April|May|June|July|August|September|October|November|December";
const MONTH_YEAR = new RegExp(`^(?:${MONTHS}) \\d{4}$`);
const DISPLAY_DATE = new RegExp(`^(?:${MONTHS})(?: \\d{1,2},)? \\d{4}$`);
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const YEAR = /^\d{4}$/;
const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const SERVICE_CATEGORY_IDS = new Set(serviceCategories.map((c) => c.id));
const SOURCE_IDS = new Set(sources.map((s) => s.id));
const SERVICE_SLUGS = new Set(services.map((s) => s.slug));
const OFFICE_IDS = new Set(offices.map((o) => o.id));
const LEGISLATIVE_SLUGS = new Set(legislativeDocuments.map((d) => d.slug));

const COLLECTIONS = [
  { name: "sources", value: sources },
  { name: "services", value: services },
  { name: "serviceCategories", value: serviceCategories },
  { name: "offices", value: offices },
  { name: "officials", value: officials },
  { name: "barangays", value: barangays },
  { name: "statistics", value: statistics },
  { name: "announcements", value: announcements },
  { name: "legislative", value: legislativeDocuments },
  { name: "projects", value: projects },
  { name: "transparency", value: transparencyRecords },
  { name: "procurement", value: procurementRecords },
  { name: "locations", value: civicLocations },
  { name: "consultations", value: consultations },
  { name: "emergencyContacts", value: emergencyContacts },
  { name: "nationalHotline", value: nationalHotline },
  { name: "reportingCategories", value: reportingCategories },
  { name: "birZonalDataset", value: birZonalDataset },
];

function label(record: { id?: unknown; slug?: unknown }): string {
  if (typeof record.slug === "string") return record.slug;
  if (typeof record.id === "string") return record.id;
  return "(record without id)";
}

function isIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function isIsoMonth(value: string): boolean {
  if (!/^\d{4}-\d{2}$/.test(value)) return false;
  const month = Number(value.slice(5, 7));
  return month >= 1 && month <= 12;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function requireString(
  value: unknown,
  area: string,
  context: string,
  field: string,
): boolean {
  if (!isNonEmptyString(value)) {
    error(area, `${context}: missing or empty "${field}"`);
    return false;
  }
  return true;
}

function requireStringArray(
  value: unknown,
  area: string,
  context: string,
  field: string,
  required: boolean,
): void {
  if (value === undefined) {
    if (required) error(area, `${context}: missing "${field}"`);
    return;
  }
  if (!Array.isArray(value) || value.length === 0) {
    error(area, `${context}: "${field}" must be a non-empty array`);
    return;
  }
  value.forEach((item, index) => {
    if (!isNonEmptyString(item)) {
      error(area, `${context}: "${field}[${index}]" is empty`);
    }
  });
}

function checkUnique(
  records: readonly { id?: unknown; slug?: unknown }[],
  area: string,
  field: "id" | "slug",
): void {
  const seen = new Map<string, string>();
  for (const record of records) {
    const value = record[field];
    if (!isNonEmptyString(value)) continue;
    const first = seen.get(value);
    if (first) {
      error(area, `duplicate ${field} "${value}" (also used by ${first})`);
    } else {
      seen.set(value, label(record));
    }
  }
}

function checkSlugShape(value: unknown, area: string, context: string): void {
  if (!isNonEmptyString(value)) return;
  if (!KEBAB.test(value)) {
    error(area, `${context}: "${value}" is not lowercase kebab-case`);
  }
}

function checkUrl(value: unknown, area: string, context: string): void {
  if (value === undefined) return;
  if (!isNonEmptyString(value)) {
    error(area, `${context}: URL is empty`);
    return;
  }
  if (/\s/.test(value)) {
    error(area, `${context}: URL contains whitespace (${value})`);
    return;
  }
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    error(area, `${context}: invalid URL (${value})`);
    return;
  }
  if (url.protocol !== "https:") {
    error(area, `${context}: URL must use https (${value})`);
  }
}

function checkMonthYear(
  value: unknown,
  area: string,
  context: string,
  field: string,
): void {
  if (value === undefined) return;
  if (!isNonEmptyString(value) || !MONTH_YEAR.test(value)) {
    error(area, `${context}: "${field}" must look like "September 2026"`);
  }
}

function checkDisplayDate(
  value: unknown,
  area: string,
  context: string,
  field: string,
): void {
  if (value === undefined) return;
  if (!isNonEmptyString(value) || !DISPLAY_DATE.test(value)) {
    error(
      area,
      `${context}: "${field}" must look like "September 2026" or "September 3, 2026"`,
    );
  }
}

function checkIsoDate(
  value: unknown,
  area: string,
  context: string,
  field: string,
): void {
  if (value === undefined) return;
  if (!isNonEmptyString(value) || !isIsoDate(value)) {
    error(area, `${context}: "${field}" must be a valid ISO date (YYYY-MM-DD)`);
  }
}

function checkVerification(
  record: { id?: unknown; slug?: unknown; verification?: Verification },
  area: string,
  context: string,
): void {
  const verification = record.verification;
  if (!verification) {
    error(area, `${context}: missing verification block`);
    return;
  }
  if (verification.status !== "verified" && verification.status !== "pending") {
    error(
      area,
      `${context}: invalid verification status "${verification.status}"`,
    );
    return;
  }

  if (verification.sourceId !== undefined) {
    if (!isNonEmptyString(verification.sourceId)) {
      error(area, `${context}: verification sourceId is empty`);
    } else if (!SOURCE_IDS.has(verification.sourceId)) {
      error(
        area,
        `${context}: verification sourceId "${verification.sourceId}" is not in data/sources.ts`,
      );
    }
  }

  checkUrl(verification.sourceUrl, area, `${context} verification`);

  if (verification.verifiedAt !== undefined) {
    if (
      !isNonEmptyString(verification.verifiedAt) ||
      !(
        isIsoDate(verification.verifiedAt) ||
        isIsoMonth(verification.verifiedAt)
      )
    ) {
      error(
        area,
        `${context}: verifiedAt "${verification.verifiedAt}" must be YYYY-MM or YYYY-MM-DD`,
      );
    }
  }

  if (!isNonEmptyString(verification.note)) {
    error(area, `${context}: verification note is required`);
  }

  if (verification.status === "verified") {
    if (!isNonEmptyString(verification.sourceId)) {
      error(area, `${context}: verified record must cite a sourceId`);
    } else if (verification.sourceId === "betterpagsanjan") {
      error(
        area,
        `${context}: original BetterPagsanjan content cannot be the source of a verified civic fact`,
      );
    }
    if (!isNonEmptyString(verification.verifiedAt)) {
      error(area, `${context}: verified record must have a verifiedAt date`);
    }
  } else if (verification.verifiedAt !== undefined) {
    error(area, `${context}: pending record must not claim a verifiedAt date`);
  }
}

function checkPlaceholdersAndUrls(): void {
  const placeholder =
    /\b(?:TODO|TBD|FIXME|lorem ipsum|placeholder|example\.com|John Doe|Jane Doe)\b/i;
  const urlPattern = /https?:\/\/[^\s<>"']+/g;

  const visit = (value: unknown, path: string): void => {
    if (typeof value === "string") {
      if (placeholder.test(value)) {
        error(
          "content",
          `${path}: placeholder text found ("${value.slice(0, 80)}")`,
        );
      }
      if (/^\s*undefined\s*$/.test(value)) {
        error("content", `${path}: literal "undefined" string`);
      }
      const urls = value.match(urlPattern);
      if (urls) {
        for (const raw of urls) {
          const url = raw.replace(/[.,;:)\]}]+$/, "");
          checkUrl(url, "content", path);
        }
      }
      return;
    }
    if (Array.isArray(value)) {
      value.forEach((item, index) => visit(item, `${path}[${index}]`));
      return;
    }
    if (value && typeof value === "object") {
      for (const [key, child] of Object.entries(value)) {
        visit(child, path ? `${path}.${key}` : key);
      }
    }
  };

  COLLECTIONS.forEach((collection) => visit(collection.value, collection.name));
}

// ——— Sources ———

checkUnique(sources, "sources", "id");
for (const source of sources) {
  const context = `source "${source.id}"`;
  requireString(source.id, "sources", context, "id");
  requireString(source.name, "sources", context, "name");
  checkSlugShape(source.id, "sources", context);
  checkUrl(source.url, "sources", context);
  checkMonthYear(source.accessedAt, "sources", context, "accessedAt");
  if (
    !["government", "statute", "reference", "original"].includes(
      source.sourceType,
    )
  ) {
    error("sources", `${context}: invalid sourceType "${source.sourceType}"`);
  }
}
checkMonthYear(LAST_CHECKED, "sources", "LAST_CHECKED", "value");

// ——— Services ———

checkUnique(services, "services", "id");
checkUnique(services, "services", "slug");
for (const service of services) {
  const context = `service "${label(service)}"`;
  requireString(service.id, "services", context, "id");
  requireString(service.slug, "services", context, "slug");
  requireString(service.title, "services", context, "title");
  requireString(service.description, "services", context, "description");
  checkSlugShape(service.slug, "services", context);
  requireString(service.category, "services", context, "category");
  if (!SERVICE_CATEGORY_IDS.has(service.category)) {
    error("services", `${context}: unknown category "${service.category}"`);
  }
  requireString(service.office?.name, "services", context, "office.name");
  checkUrl(
    service.officialChannel?.url,
    "services",
    `${context} officialChannel`,
  );
  requireString(
    service.officialChannel?.label,
    "services",
    context,
    "officialChannel.label",
  );
  requireStringArray(service.aliases, "services", context, "aliases", false);
  requireStringArray(
    service.relatedSearches,
    "services",
    context,
    "relatedSearches",
    false,
  );
  requireStringArray(
    service.eligibility,
    "services",
    context,
    "eligibility",
    false,
  );
  requireStringArray(
    service.requirements,
    "services",
    context,
    "requirements",
    false,
  );
  requireStringArray(service.steps, "services", context, "steps", false);
  requireStringArray(
    service.relatedServices,
    "services",
    context,
    "relatedServices",
    false,
  );
  service.relatedServices?.forEach((slug) => {
    if (!SERVICE_SLUGS.has(slug)) {
      error("services", `${context}: related service "${slug}" does not exist`);
    }
    if (slug === service.slug) {
      error("services", `${context}: relatedServices must not include itself`);
    }
  });
  if (
    service.fees !== undefined &&
    (!Array.isArray(service.fees) || service.fees.length === 0)
  ) {
    error(
      "services",
      `${context}: "fees" must be a non-empty array when present`,
    );
  }
  for (const [index, fee] of (service.fees ?? []).entries()) {
    requireString(
      fee.description,
      "services",
      `${context} fee[${index}]`,
      "description",
    );
    if (
      fee.amount !== undefined &&
      (!Number.isFinite(fee.amount) || fee.amount < 0)
    ) {
      error(
        "services",
        `${context}: fee[${index}].amount must be zero or a positive number`,
      );
    }
  }
  checkVerification(service, "services", context);
  checkDisplayDate(service.lastChecked, "services", context, "lastChecked");
  requireString(service.lastChecked, "services", context, "lastChecked");

  if (service.verification.status === "verified") {
    requireStringArray(
      service.requirements,
      "services",
      context,
      "requirements",
      true,
    );
    requireStringArray(service.steps, "services", context, "steps", true);
    if (!Array.isArray(service.fees) || service.fees.length === 0) {
      error(
        "services",
        `${context}: verified service must list at least one fee entry`,
      );
    }
    requireString(
      service.processingTime,
      "services",
      context,
      "processingTime",
    );
  }
}

checkUnique(serviceCategories, "service categories", "id");
for (const category of serviceCategories) {
  requireString(
    category.id,
    "service categories",
    `category "${label(category)}"`,
    "id",
  );
  requireString(
    category.name,
    "service categories",
    `category "${label(category)}"`,
    "name",
  );
  requireString(
    category.description,
    "service categories",
    `category "${label(category)}"`,
    "description",
  );
  if (!services.some((service) => service.category === category.id)) {
    warning("service categories", `category "${category.id}" has no services`);
  }
}

// ——— Offices and officials ———

checkUnique(offices, "offices", "id");
for (const office of offices) {
  const context = `office "${office.id}"`;
  requireString(office.id, "offices", context, "id");
  requireString(office.name, "offices", context, "name");
  requireString(office.description, "offices", context, "description");
  checkSlugShape(office.id, "offices", context);
  if (
    ![
      "executive",
      "legislative",
      "finance",
      "administration",
      "health-social",
      "safety",
    ].includes(office.group)
  ) {
    error("offices", `${context}: invalid group "${office.group}"`);
  }
  office.services?.forEach((slug) => {
    if (!SERVICE_SLUGS.has(slug)) {
      error("offices", `${context}: service "${slug}" does not exist`);
    }
  });
  if (
    office.email !== undefined &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(office.email)
  ) {
    error("offices", `${context}: invalid email "${office.email}"`);
  }
  checkVerification(office, "offices", context);
}

checkUnique(officials, "officials", "id");
for (const official of officials) {
  const context = `official "${official.id}"`;
  requireString(official.id, "officials", context, "id");
  requireString(official.position, "officials", context, "position");
  requireString(official.name, "officials", context, "name");
  checkSlugShape(official.id, "officials", context);
  requireString(official.sourceId, "officials", context, "sourceId");
  if (!SOURCE_IDS.has(official.sourceId)) {
    error("officials", `${context}: unknown sourceId "${official.sourceId}"`);
  }
  requireString(official.sourceUrl, "officials", context, "sourceUrl");
  checkUrl(official.sourceUrl, "officials", context);
  if (!isIsoDate(official.verifiedAt)) {
    error("officials", `${context}: verifiedAt must be a full ISO date`);
  }
}

// ——— Barangays ———

checkUnique(barangays, "barangays", "id");
checkUnique(barangays, "barangays", "slug");
const psgcCodes = new Set<string>();
let populationSum = 0;
let populationCount = 0;
for (const barangay of barangays) {
  const context = `barangay "${label(barangay)}"`;
  requireString(barangay.id, "barangays", context, "id");
  requireString(barangay.slug, "barangays", context, "slug");
  requireString(barangay.name, "barangays", context, "name");
  checkSlugShape(barangay.slug, "barangays", context);

  if (barangay.psgcCode !== undefined) {
    if (!/^\d{10}$/.test(barangay.psgcCode)) {
      error("barangays", `${context}: PSGC code must be 10 digits`);
    } else if (!barangay.psgcCode.startsWith("0403419")) {
      error(
        "barangays",
        `${context}: PSGC code is outside Pagsanjan (0403419)`,
      );
    }
    if (psgcCodes.has(barangay.psgcCode)) {
      error(
        "barangays",
        `${context}: duplicate PSGC code ${barangay.psgcCode}`,
      );
    }
    psgcCodes.add(barangay.psgcCode);
  }

  if (barangay.population2024 !== undefined) {
    if (
      !Number.isInteger(barangay.population2024) ||
      barangay.population2024 < 0
    ) {
      error("barangays", `${context}: population2024 must be a whole number`);
    } else {
      populationSum += barangay.population2024;
      populationCount += 1;
    }
  }

  if (
    barangay.urbanRural !== undefined &&
    barangay.urbanRural !== "Urban" &&
    barangay.urbanRural !== "Rural"
  ) {
    error(
      "barangays",
      `${context}: invalid urbanRural value "${barangay.urbanRural}"`,
    );
  }

  checkVerification(barangay, "barangays", context);
}

if (barangays.length !== 16) {
  error("barangays", `expected 16 barangays, found ${barangays.length}`);
}
if (populationCount !== barangays.length) {
  error(
    "barangays",
    `only ${populationCount} of ${barangays.length} barangays have a 2024 population`,
  );
}

const municipalPopulation = statistics.find(
  (item) => item.id === "population-2024",
);
const municipalPopValue = municipalPopulation
  ? Number(municipalPopulation.value.replace(/,/g, ""))
  : Number.NaN;

if (Number.isFinite(municipalPopValue)) {
  if (populationSum !== municipalPopValue) {
    error(
      "barangays",
      `barangay populations total ${populationSum.toLocaleString("en-PH")}, but the municipal 2024 population is ${municipalPopValue.toLocaleString("en-PH")}`,
    );
  }
} else {
  error(
    "barangays",
    "cannot check the population total: population-2024 statistic is missing or not numeric",
  );
}

const countStatistic = statistics.find((item) => item.id === "barangays");
if (countStatistic && Number(countStatistic.value) !== barangays.length) {
  error(
    "statistics",
    `"barangays" statistic says ${countStatistic.value}, but ${barangays.length} records exist`,
  );
}

// ——— Statistics ———

checkUnique(statistics, "statistics", "id");
for (const item of statistics) {
  const context = `statistic "${label(item)}"`;
  requireString(item.id, "statistics", context, "id");
  requireString(item.label, "statistics", context, "label");
  requireString(item.value, "statistics", context, "value");
  checkSlugShape(item.id, "statistics", context);
  requireString(item.sourceId, "statistics", context, "sourceId");
  if (!SOURCE_IDS.has(item.sourceId)) {
    error("statistics", `${context}: unknown sourceId "${item.sourceId}"`);
  }
  checkUrl(item.sourceUrl, "statistics", context);
  if (
    item.year !== undefined &&
    (!isNonEmptyString(item.year) || !YEAR.test(item.year))
  ) {
    error("statistics", `${context}: year must be four digits`);
  }
}

// ——— Announcements ———

checkUnique(announcements, "announcements", "id");
if (
  !Number.isInteger(ANNOUNCEMENT_STALE_AFTER_DAYS) ||
  ANNOUNCEMENT_STALE_AFTER_DAYS <= 0
) {
  error(
    "announcements",
    "ANNOUNCEMENT_STALE_AFTER_DAYS must be a positive integer",
  );
}
for (const announcement of announcements) {
  const context = `announcement "${label(announcement)}"`;
  requireString(announcement.id, "announcements", context, "id");
  requireString(announcement.title, "announcements", context, "title");
  requireString(announcement.summary, "announcements", context, "summary");
  checkSlugShape(announcement.id, "announcements", context);
  requireString(announcement.date, "announcements", context, "date");
  requireString(
    announcement.lastChecked,
    "announcements",
    context,
    "lastChecked",
  );
  checkIsoDate(announcement.date, "announcements", context, "date");
  checkIsoDate(
    announcement.lastChecked,
    "announcements",
    context,
    "lastChecked",
  );
  if (
    isIsoDate(announcement.date) &&
    isIsoDate(announcement.lastChecked) &&
    announcement.lastChecked < announcement.date
  ) {
    error(
      "announcements",
      `${context}: lastChecked (${announcement.lastChecked}) is before publication date (${announcement.date})`,
    );
  }
  requireString(announcement.sourceId, "announcements", context, "sourceId");
  if (!SOURCE_IDS.has(announcement.sourceId)) {
    error(
      "announcements",
      `${context}: unknown sourceId "${announcement.sourceId}"`,
    );
  }
  requireString(announcement.sourceUrl, "announcements", context, "sourceUrl");
  checkUrl(announcement.sourceUrl, "announcements", context);
  if (
    announcement.kind !== undefined &&
    !["announcement", "advisory", "notice", "event", "news"].includes(
      announcement.kind,
    )
  ) {
    error("announcements", `${context}: invalid kind "${announcement.kind}"`);
  }
}

const publishedAnnouncementUrls = new Set(
  announcements
    .map((announcement) => announcement.sourceUrl)
    .filter((url): url is string => Boolean(url)),
);
const reviewedWithoutSummaryUrls = new Set<string>();
for (const entry of announcementsReviewedWithoutSummary) {
  const context = `reviewed-without-summary post "${entry.sourceUrl}"`;
  requireString(entry.sourceUrl, "announcements", context, "sourceUrl");
  requireString(entry.reason, "announcements", context, "reason");
  checkUrl(entry.sourceUrl, "announcements", context);
  if (
    isNonEmptyString(entry.sourceUrl) &&
    reviewedWithoutSummaryUrls.has(entry.sourceUrl)
  ) {
    error("announcements", `${context}: duplicate sourceUrl`);
  }
  if (
    isNonEmptyString(entry.sourceUrl) &&
    publishedAnnouncementUrls.has(entry.sourceUrl)
  ) {
    error(
      "announcements",
      `${context}: already has a published announcement summary`,
    );
  }
  if (isNonEmptyString(entry.sourceUrl)) {
    reviewedWithoutSummaryUrls.add(entry.sourceUrl);
  }
}

// ——— Legislative documents ———

checkUnique(legislativeDocuments, "legislative", "id");
checkUnique(legislativeDocuments, "legislative", "slug");
for (const document of legislativeDocuments) {
  const context = `${document.documentType} "${label(document)}"`;
  requireString(document.id, "legislative", context, "id");
  requireString(document.slug, "legislative", context, "slug");
  requireString(document.title, "legislative", context, "title");
  if (document.shortTitle !== undefined) {
    requireString(document.shortTitle, "legislative", context, "shortTitle");
  }
  requireString(document.summary, "legislative", context, "summary");
  checkSlugShape(document.slug, "legislative", context);
  if (
    document.documentType !== "ordinance" &&
    document.documentType !== "resolution"
  ) {
    error(
      "legislative",
      `${context}: invalid documentType "${document.documentType}"`,
    );
  }
  checkIsoDate(document.date, "legislative", context, "date");
  if (
    document.year !== undefined &&
    (!isNonEmptyString(document.year) || !YEAR.test(document.year))
  ) {
    error("legislative", `${context}: year must be four digits`);
  }
  if (
    document.date &&
    document.year &&
    document.date.slice(0, 4) !== document.year
  ) {
    error(
      "legislative",
      `${context}: year "${document.year}" does not match date "${document.date}"`,
    );
  }
  requireString(document.sourceUrl, "legislative", context, "sourceUrl");
  checkUrl(document.sourceUrl, "legislative", context);
  checkVerification(document, "legislative", context);
  checkDisplayDate(document.lastChecked, "legislative", context, "lastChecked");
  requireString(document.lastChecked, "legislative", context, "lastChecked");
}

// ——— Projects ———

checkUnique(projects, "projects", "id");
checkUnique(projects, "projects", "slug");

const PROJECT_STATUSES = [
  "proposed",
  "planned",
  "for-procurement",
  "ongoing",
  "completed",
  "delayed",
  "cancelled",
];
for (const project of projects) {
  const context = `project "${label(project)}"`;
  requireString(project.id, "projects", context, "id");
  requireString(project.slug, "projects", context, "slug");
  requireString(project.name, "projects", context, "name");
  requireString(project.description, "projects", context, "description");
  if (!YEAR.test(project.year)) error("projects", `${context}: invalid year`);
  checkSlugShape(project.slug, "projects", context);
  if (!PROJECT_STATUSES.includes(project.status)) {
    error("projects", `${context}: invalid status "${project.status}"`);
  }
  checkIsoDate(project.startDate, "projects", context, "startDate");
  checkIsoDate(
    project.targetCompletion,
    "projects",
    context,
    "targetCompletion",
  );
  if (
    project.startDate &&
    project.targetCompletion &&
    isIsoDate(project.startDate) &&
    isIsoDate(project.targetCompletion) &&
    project.targetCompletion < project.startDate
  ) {
    error("projects", `${context}: targetCompletion is before startDate`);
  }
  checkUrl(project.sourceUrl, "projects", context);
  checkVerification(project, "projects", context);
  checkDisplayDate(project.lastChecked, "projects", context, "lastChecked");
  requireString(project.lastChecked, "projects", context, "lastChecked");
  if (project.verification.status === "verified") {
    requireString(project.sourceUrl, "projects", context, "sourceUrl");
  }
}

const contractIds = new Set<string>();
for (const project of dpwhProjects) {
  const context = `project "${project.slug}"`;
  const row = project.dpwh;
  if (!row) {
    error("projects", `${context}: missing DPWH contract`);
    continue;
  }
  const {
    contractId,
    progressPercent,
    documentUrl,
    localComponentId,
    siteCount,
  } = row;
  if (!/^\d{2}[A-Z]{2}\d{4}$/.test(contractId) || contractIds.has(contractId)) {
    error(
      "projects",
      `${context}: invalid or duplicate contract ID ${contractId}`,
    );
  }
  contractIds.add(contractId);
  if (
    project.sourceUrl !==
      `https://transparency.bettergov.ph/dpwh/projects/${contractId}` ||
    project.verification.sourceId !== "bettergov-dpwh" ||
    !project.location?.endsWith("Pagsanjan, Laguna")
  ) {
    error("projects", `${context}: check source and location`);
  }
  requireString(row.documentLabel, "projects", context, "documentLabel");
  checkUrl(documentUrl, "projects", context);
  const isSupportingPdf =
    /\.pdf(?:#page=\d+)?$/i.test(documentUrl) &&
    (documentUrl?.startsWith("https://www.dpwh.gov.ph/") ||
      (documentUrl?.startsWith("https://dcs.infrawatch.ph/") &&
        documentUrl.includes(`/${contractId}/`)));
  const isBidPackage =
    documentUrl ===
    `https://dcs.infrawatch.ph/advertisement/${contractId}/${contractId.toLowerCase()}.zip`;
  if (!isSupportingPdf && !isBidPackage) {
    error("projects", `${context}: check supporting document ID`);
  }
  if (
    !Number.isFinite(progressPercent) ||
    progressPercent < 0 ||
    progressPercent > 100
  ) {
    error("projects", `${context}: progress must be a percentage`);
  }
  const discrepancy = progressNote(row);
  if (discrepancy && !project.verification.note?.includes(discrepancy)) {
    error("projects", `${context}: explain status and progress differences`);
  }
  if (
    (siteCount || localComponentId) &&
    (!siteCount ||
      siteCount < 2 ||
      !localComponentId ||
      !project.description.includes("full contract"))
  ) {
    error(
      "projects",
      `${context}: multi-site contracts need a local component and full-contract scope`,
    );
  }
  for (const value of [
    row.budgetPhp,
    row.approvedBudgetPhp,
    row.awardAmountPhp,
  ]) {
    if (
      value !== null &&
      (!Number.isFinite(value) ||
        value <= 0 ||
        Math.round(value * 100) / 100 !== value)
    ) {
      error("projects", `${context}: check reported peso amount`);
    }
  }
  if (
    project.status !== "for-procurement" &&
    project.status !== "cancelled" &&
    (!row.contractor || !row.awardAmountPhp || !row.budgetPhp)
  ) {
    error("projects", `${context}: review missing contract details`);
  }
}

const PROPOSAL_DATASETS = new Set(["dpwh", "fmr", "hfep", "nia"]);
const PROPOSAL_BRIDGE_GROUPS = new Set([
  "unchanged",
  "house_only",
  "nep_only",
  "increased",
  "decreased",
  "scope_review",
]);
const proposalUpstreamIds = new Set<string>();
for (const project of proposedProjects) {
  const context = `proposal "${project.slug}"`;
  const proposal = project.proposal;
  if (!proposal) {
    error("projects", `${context}: missing proposal metadata`);
    continue;
  }
  if (project.year !== "2027" || project.status !== "proposed") {
    error("projects", `${context}: must use year "2027" and status "proposed"`);
  }
  if (project.budget !== undefined) {
    error(
      "projects",
      `${context}: must not combine NEP and House Bill amounts into budget`,
    );
  }
  if (
    project.verification.status !== "verified" ||
    project.verification.sourceId !== "bettergov-hgab-2027" ||
    !isNonEmptyString(project.sourceUrl)
  ) {
    error(
      "projects",
      `${context}: must cite bettergov-hgab-2027 with verified status and sourceUrl`,
    );
  }
  if (!PROPOSAL_DATASETS.has(proposal.dataset)) {
    error("projects", `${context}: invalid dataset "${proposal.dataset}"`);
  }
  if (!PROPOSAL_BRIDGE_GROUPS.has(proposal.bridgeGroup)) {
    error(
      "projects",
      `${context}: invalid bridgeGroup "${proposal.bridgeGroup}"`,
    );
  }
  requireString(
    proposal.upstreamId,
    "projects",
    context,
    "proposal.upstreamId",
  );
  if (proposalUpstreamIds.has(proposal.upstreamId)) {
    error(
      "projects",
      `${context}: duplicate upstreamId "${proposal.upstreamId}"`,
    );
  }
  proposalUpstreamIds.add(proposal.upstreamId);
  requireString(proposal.program, "projects", context, "proposal.program");
  requireString(
    proposal.groupLabel,
    "projects",
    context,
    "proposal.groupLabel",
  );
  requireString(proposal.trace, "projects", context, "proposal.trace");
  requireString(
    proposal.statusLabel,
    "projects",
    context,
    "proposal.statusLabel",
  );
  if (typeof proposal.held !== "boolean") {
    error("projects", `${context}: proposal.held must be boolean`);
  }
  if (
    proposal.held &&
    !(
      project.verification.note?.toLowerCase().includes("unconfirmed") &&
      (proposal.note?.toLowerCase().includes("unconfirmed") ||
        proposal.note?.toLowerCase().includes("held"))
    )
  ) {
    error(
      "projects",
      `${context}: held: true proposals must document the unconfirmed match caveat`,
    );
  }
  const amounts = [
    proposal.nepPhp,
    proposal.houseSecondReadingPhp,
    proposal.houseThirdReadingPhp,
  ];
  for (const amount of amounts) {
    if (amount !== null && (!Number.isInteger(amount) || amount < 0)) {
      error(
        "projects",
        `${context}: proposal peso amounts must be non-negative integers or null`,
      );
    }
  }
  if (amounts.every((amount) => amount === null)) {
    error(
      "projects",
      `${context}: at least one version amount must be non-null`,
    );
  }
  for (const page of [
    proposal.nepPage,
    proposal.houseSecondReadingPage,
    proposal.houseThirdReadingPage,
  ]) {
    if (page !== null && (!Number.isInteger(page) || page < 1)) {
      error(
        "projects",
        `${context}: invalid proposal PDF page number (${page})`,
      );
    }
  }
  for (const url of [
    proposal.pdfUrls.nep,
    proposal.pdfUrls.houseSecond,
    proposal.pdfUrls.houseThird,
  ]) {
    if (url !== null) {
      checkUrl(url, "projects", `${context} pdfUrl`);
    }
  }
}

const fy2026Total = appropriations
  .filter((project) => project.budget?.includes("FY2026 GAA (DPWH)"))
  .reduce((sum, project) => {
    const match = project.budget?.match(/₱([\d,]+)/);
    return sum + (match ? Number(match[1].replace(/,/g, "")) : 0);
  }, 0);
if (fy2026Total !== PROJECTS_FY2026_TOTAL) {
  error(
    "projects",
    `FY2026 project amounts total ${fy2026Total.toLocaleString("en-PH")}, but PROJECTS_FY2026_TOTAL is ${PROJECTS_FY2026_TOTAL.toLocaleString("en-PH")}`,
  );
}

// ——— Transparency ———

checkUnique(transparencyRecords, "transparency", "id");
checkUnique(transparencyRecords, "transparency", "slug");
const TRANSPARENCY_CATEGORIES = [
  "budget",
  "procurement",
  "financial",
  "plans-programs",
  "documents",
  "open-data",
];
for (const record of transparencyRecords) {
  const context = `transparency record "${label(record)}"`;
  requireString(record.id, "transparency", context, "id");
  requireString(record.slug, "transparency", context, "slug");
  requireString(record.title, "transparency", context, "title");
  requireString(record.description, "transparency", context, "description");
  checkSlugShape(record.slug, "transparency", context);
  if (!TRANSPARENCY_CATEGORIES.includes(record.category)) {
    error("transparency", `${context}: invalid category "${record.category}"`);
  }
  if (
    record.year !== undefined &&
    (!isNonEmptyString(record.year) || !YEAR.test(record.year))
  ) {
    error("transparency", `${context}: year must be four digits`);
  }
  const { documentUrl } = record;
  if (isNonEmptyString(documentUrl) && documentUrl.startsWith("/")) {
    if (
      !/^\/images\/disclosures\/[a-z0-9-]+\.jpg$/.test(documentUrl) ||
      !statSync(`public${documentUrl}`, { throwIfNoEntry: false })?.isFile()
    ) {
      error(
        "transparency",
        `${context}: invalid or missing local scan ${documentUrl}`,
      );
    }
    requireString(record.sourceUrl, "transparency", context, "sourceUrl");
  } else {
    checkUrl(documentUrl, "transparency", context);
  }
  checkUrl(record.sourceUrl, "transparency", context);
  checkVerification(record, "transparency", context);
  checkDisplayDate(record.lastChecked, "transparency", context, "lastChecked");
  requireString(record.lastChecked, "transparency", context, "lastChecked");

  if (record.relatedLegislativeSlug !== undefined) {
    if (!LEGISLATIVE_SLUGS.has(record.relatedLegislativeSlug)) {
      error(
        "transparency",
        `${context}: relatedLegislativeSlug "${record.relatedLegislativeSlug}" does not exist`,
      );
    } else {
      const document = legislativeDocuments.find(
        (item) => item.slug === record.relatedLegislativeSlug,
      );
      if (record.year && document?.year && record.year !== document.year) {
        error(
          "transparency",
          `${context}: year ${record.year} does not match the linked document year ${document.year}`,
        );
      }
    }
  }

  if (record.verification.status === "verified") {
    if (!record.documentUrl && !record.sourceUrl) {
      error(
        "transparency",
        `${context}: verified record must link to its original document`,
      );
    }
  }
}

// COA totals are independently rounded. Check them without replacing them
// with a calculated balance, especially for the older multi-page reports.
const annualRecords = transparencyRecords.filter(
  (record) => record.municipalFinance,
);
if (
  annualRecords.length !== coaReports.length ||
  annualRecords.at(-1)?.year !== "2002"
) {
  error("transparency", "Expected the full COA series back to 2002");
}
for (const [index, record] of annualRecords.entries()) {
  const profile = record.municipalFinance!;
  const context = `COA ${record.year}`;
  const { separateStatements, adjustments } = profile;
  if (
    Number(record.year) !== Number(annualRecords[0].year) - index ||
    record.category !== "financial" ||
    record.verification.sourceId !== "coa-lgu-financial-reports" ||
    record.verification.status !== "verified" ||
    !record.documentUrl?.endsWith(
      `/${record.year}_Volume_${profile.volume}.pdf#page=${profile.pdfPage}`,
    )
  ) {
    error(
      "transparency",
      `${context}: check annual ordering, verification and PDF link`,
    );
  }
  const pages = [profile.printedPage, profile.pdfPage];
  if (separateStatements) {
    pages.push(
      separateStatements.balanceSheetPrintedPage,
      separateStatements.balanceSheetPdfPage,
    );
  }
  if (pages.some((page) => !Number.isInteger(page) || page < 1)) {
    error("transparency", `${context}: missing page citation`);
  }
  const yearNum = Number(record.year);
  const result =
    profile.incomePhp -
    profile.expensesPhp -
    (separateStatements?.financialExpensesPhp ?? 0) +
    adjustments.reduce((total, item) => total + item.amountPhp, 0);
  const assets =
    profile.liabilitiesPhp +
    profile.equityPhp +
    (separateStatements?.deferredCreditsPhp ?? 0);
  // One unit at the precision printed by COA. Compare centavos as integers.
  const tolerancePhp =
    profile.sourceUnit === "pesos"
      ? 0
      : separateStatements
        ? yearNum <= 2005
          ? 100
          : 10
        : 1000;
  for (const [sum, reported] of [
    [result, profile.netResultPhp],
    [assets, profile.assetsPhp],
  ]) {
    if (
      !Number.isFinite(sum) ||
      !Number.isFinite(reported) ||
      Math.abs(Math.round((sum - reported) * 100)) > tolerancePhp * 100
    ) {
      error(
        "transparency",
        `${context}: figures do not reconcile at COA's published precision`,
      );
    }
  }

  // Cash flow (2003–2025; 2002 omits per-municipality cash flows).
  if (yearNum >= 2003 && !profile.cashFlow) {
    error("transparency", `${context}: missing cashFlow figures`);
  }
  if (profile.cashFlow) {
    const cf = profile.cashFlow;
    const cfEnd = cf.beginningPhp + cf.netChangePhp;
    if (
      !Number.isFinite(cf.beginningPhp) ||
      !Number.isFinite(cf.netChangePhp) ||
      !Number.isFinite(cf.endingPhp) ||
      Math.abs(Math.round((cfEnd - cf.endingPhp) * 100)) > tolerancePhp * 100
    ) {
      error(
        "transparency",
        `${context}: cash flow does not reconcile at COA's published precision`,
      );
    }
    if (cf.separateSchedule) {
      const sched = cf.separateSchedule;
      if (
        !Number.isInteger(sched.pdfPage) ||
        sched.pdfPage < 1 ||
        !Number.isInteger(sched.printedPage) ||
        sched.printedPage < 1
      ) {
        error("transparency", `${context}: invalid cashFlow schedule pages`);
      }
      const activitiesSum =
        sched.operatingNetPhp + sched.investingNetPhp + sched.financingNetPhp;
      if (
        !Number.isFinite(activitiesSum) ||
        Math.abs(Math.round((activitiesSum - cf.netChangePhp) * 100)) >
          tolerancePhp * 100
      ) {
        error(
          "transparency",
          `${context}: cash flow activities do not reconcile with net change`,
        );
      }
    }
    const prevRecord = annualRecords[index + 1];
    const prevCf = prevRecord?.municipalFinance?.cashFlow;
    if (prevCf) {
      const prevYearNum = Number(prevRecord.year);
      const prevTolerance =
        prevRecord.municipalFinance!.sourceUnit === "pesos"
          ? 0
          : prevRecord.municipalFinance!.separateStatements
            ? prevYearNum <= 2005
              ? 100
              : 10
            : 1000;
      const rolloverTolerance = Math.max(tolerancePhp, prevTolerance);
      if (
        Math.abs(Math.round((cf.beginningPhp - prevCf.endingPhp) * 100)) >
        rolloverTolerance * 100
      ) {
        error(
          "transparency",
          `${context}: beginning cash (${cf.beginningPhp}) does not tie to ${prevRecord.year} ending cash (${prevCf.endingPhp})`,
        );
      }
    }
  }

  // Audit opinion & findings (2008–2025).
  if (yearNum >= 2008 && !profile.auditOpinion) {
    error("transparency", `${context}: missing auditOpinion`);
  }
  if (profile.auditOpinion) {
    const ao = profile.auditOpinion;
    const validOpinions = [
      "Unmodified",
      "Qualified",
      "Not printed",
      "No data submitted",
    ];
    if (!validOpinions.includes(ao.opinion)) {
      error(
        "transparency",
        `${context}: invalid audit opinion "${ao.opinion}"`,
      );
    }
    requireString(ao.volume, "transparency", context, "auditOpinion.volume");
    if (
      !Number.isInteger(ao.pdfPage) ||
      ao.pdfPage < 1 ||
      !Number.isInteger(ao.printedPage) ||
      ao.printedPage < 1
    ) {
      error("transparency", `${context}: invalid auditOpinion page citations`);
    }
    if (
      (ao.endPdfPage !== undefined && ao.endPdfPage < ao.pdfPage) ||
      (ao.endPrintedPage !== undefined && ao.endPrintedPage < ao.printedPage)
    ) {
      error("transparency", `${context}: invalid auditOpinion end page`);
    }
    if (ao.opinion === "Qualified") {
      requireString(
        ao.reportedLabel,
        "transparency",
        context,
        "auditOpinion.reportedLabel",
      );
      if (ao.findings.length === 0) {
        error(
          "transparency",
          `${context}: Qualified opinion must include at least one COA finding`,
        );
      }
    } else if (ao.opinion === "Unmodified") {
      requireString(
        ao.reportedLabel,
        "transparency",
        context,
        "auditOpinion.reportedLabel",
      );
      if (ao.findings.length > 0) {
        error(
          "transparency",
          `${context}: Unmodified opinion should not list qualification findings`,
        );
      }
    } else {
      if (ao.findings.length > 0) {
        error(
          "transparency",
          `${context}: "${ao.opinion}" opinion must not list findings`,
        );
      }
      requireString(ao.note, "transparency", context, "auditOpinion.note");
      if (ao.opinion === "Not printed" && ao.reportedLabel !== null) {
        error(
          "transparency",
          `${context}: "Not printed" opinion must have null reportedLabel`,
        );
      }
    }
    for (const [findingIndex, finding] of ao.findings.entries()) {
      requireString(
        finding.text,
        "transparency",
        `${context} finding[${findingIndex}]`,
        "text",
      );
      const maxPage = ao.endPdfPage ?? ao.pdfPage;
      if (
        !Number.isInteger(finding.pdfPage) ||
        finding.pdfPage < ao.pdfPage ||
        finding.pdfPage > maxPage
      ) {
        error(
          "transparency",
          `${context}: finding[${findingIndex}].pdfPage (${finding.pdfPage}) outside ${ao.pdfPage}–${maxPage}`,
        );
      }
    }
  }

  // Barangay financial aggregates (2010–2025).
  if (yearNum >= 2010 && !profile.barangayAggregate) {
    error("transparency", `${context}: missing barangayAggregate`);
  }
  if (profile.barangayAggregate) {
    const brgy = profile.barangayAggregate;
    requireString(
      brgy.volume,
      "transparency",
      context,
      "barangayAggregate.volume",
    );
    if (
      !Number.isInteger(brgy.pdfPage) ||
      brgy.pdfPage < 1 ||
      !Number.isInteger(brgy.printedPage) ||
      brgy.printedPage < 1
    ) {
      error(
        "transparency",
        `${context}: invalid barangayAggregate page citations`,
      );
    }
    if (brgy.totalBarangays !== 16) {
      error(
        "transparency",
        `${context}: barangayAggregate.totalBarangays must be 16`,
      );
    }
    if (brgy.status === "reported") {
      if (
        !Number.isInteger(brgy.reportingBarangays) ||
        brgy.reportingBarangays! < 1 ||
        brgy.reportingBarangays! > brgy.totalBarangays
      ) {
        error(
          "transparency",
          `${context}: invalid barangayAggregate.reportingBarangays`,
        );
      }
      const brgyTol = brgy.sourceUnit === "pesos" ? 0 : 1000;
      const numericFields = [
        brgy.incomePhp,
        brgy.expensesPhp,
        brgy.netResultPhp,
        brgy.assetsPhp,
        brgy.liabilitiesPhp,
        brgy.equityPhp,
      ];
      if (
        numericFields.some((v) => typeof v !== "number" || !Number.isFinite(v))
      ) {
        error(
          "transparency",
          `${context}: reported barangayAggregate is missing peso figures`,
        );
      } else {
        const brgyNet = brgy.incomePhp! - brgy.expensesPhp!;
        const brgyAssets = brgy.liabilitiesPhp! + brgy.equityPhp!;
        for (const [sum, reported] of [
          [brgyNet, brgy.netResultPhp!],
          [brgyAssets, brgy.assetsPhp!],
        ]) {
          if (Math.abs(Math.round((sum - reported) * 100)) > brgyTol * 100) {
            error(
              "transparency",
              `${context}: barangayAggregate figures do not reconcile at COA's published precision`,
            );
          }
        }
      }
    } else {
      requireString(
        brgy.note,
        "transparency",
        context,
        "barangayAggregate.note",
      );
      if (
        brgy.incomePhp !== undefined ||
        brgy.assetsPhp !== undefined ||
        brgy.expensesPhp !== undefined
      ) {
        error(
          "transparency",
          `${context}: non-reported barangayAggregate must not carry peso figures`,
        );
      }
      if (brgy.status === "not-submitted" && brgy.reportingBarangays !== 0) {
        error(
          "transparency",
          `${context}: not-submitted barangayAggregate must have reportingBarangays === 0`,
        );
      }
    }
  }
}
const cy2025 = annualRecords.find(
  (record) => record.year === "2025",
)?.municipalFinance;
if (
  cy2025?.netResultPhp !== 70_383_000 ||
  cy2025.assetsPhp !== 385_555_000 ||
  cy2025.pdfPage !== 227 ||
  cy2025.cashFlow?.endingPhp !== 157_759_000 ||
  cy2025.auditOpinion?.opinion !== "Unmodified" ||
  cy2025.barangayAggregate?.reportingBarangays !== 15 ||
  cy2025.barangayAggregate?.incomePhp !== 91_387_000
) {
  error(
    "transparency",
    "CY 2025 must match COA Volume I/II figures (municipal, cash flow, audit opinion, and 15/16 barangay aggregate)",
  );
}
const cy2019 = annualRecords.find(
  (record) => record.year === "2019",
)?.municipalFinance;
if (
  cy2019?.auditOpinion?.opinion !== "Not printed" ||
  cy2019.barangayAggregate?.status !== "misaligned"
) {
  error(
    "transparency",
    "CY 2019 must preserve COA's blank audit opinion and misaligned barangay table status",
  );
}

// ——— Procurement archive ———

const bids = new Set<string>();
const awards = new Set<string>();
const sourceRows = new Set<string>();
function checkReference(ref: string, seen: Set<string>, context: string) {
  if (!/^[1-9]\d*$/.test(ref) || seen.has(ref)) {
    error("procurement", `${context}: invalid or repeated reference "${ref}"`);
  }
  seen.add(ref);
}

function checkAmount(amount: number | null, context: string) {
  if (
    amount !== null &&
    (!Number.isFinite(amount) ||
      amount < 0 ||
      Math.round(amount * 100) / 100 !== amount)
  ) {
    error("procurement", `${context}: invalid amount`);
  }
}

checkDisplayDate(
  procurementSnapshot.lastChecked,
  "procurement",
  "archive",
  "lastChecked",
);
for (const record of procurementRecords) {
  const context = record.bidRef
    ? `bid ${record.bidRef}`
    : `standalone award ${record.awards[0]?.reference}`;
  if (record.bidRef !== null) {
    checkReference(record.bidRef, bids, context);
    if (!record.publications.length)
      error("procurement", `${context}: missing publication`);
  } else if (record.publications.length || record.awards.length !== 1) {
    error("procurement", `${context}: expected a single award without a bid`);
  }
  const expectedSource = record.quarter ? "philgeps" : "bettergov-philgeps";
  if (
    !SOURCE_IDS.has(record.sourceId) ||
    record.sourceId !== expectedSource ||
    !record.sourceRows.length
  ) {
    error("procurement", `${context}: missing or incorrect source`);
  }
  for (const index of record.sourceRows) {
    const key = `${record.quarter ?? record.sourceId}:${index}`;
    if (
      !Number.isInteger(index) ||
      index < (record.quarter ? 2 : 0) ||
      sourceRows.has(key)
    ) {
      error("procurement", `${context}: invalid or reused source row ${key}`);
    }
    sourceRows.add(key);
  }
  for (const key of [
    "title",
    "method",
    "classification",
    "category",
  ] as const) {
    requireString(record[key], "procurement", context, key);
  }
  checkAmount(record.approvedBudget, context);
  for (const entry of record.publications) {
    checkIsoDate(entry.publishedOn, "procurement", context, "publishedOn");
    if (
      entry.status !== null &&
      !["Awarded", "Cancelled", "Closed", "Failed", "Shortlisted"].includes(
        entry.status,
      )
    ) {
      error("procurement", `${context}: unrecognized bid status`);
    }
  }
  for (const award of record.awards) {
    checkReference(award.reference, awards, context);
    checkAmount(award.amount, context);
    requireString(award.supplier, "procurement", context, "supplier");
    requireString(award.title, "procurement", context, "award title");
    checkIsoDate(award.publishedOn, "procurement", context, "publishedOn");
    checkIsoDate(award.awardedOn, "procurement", context, "awardedOn");
    if (!["Posted", "Updated", "Cancelled"].includes(award.status)) {
      error("procurement", `${context}: unrecognized award status`);
    }
  }
}
if (
  bids.size !== 1544 ||
  awards.size !== 671 ||
  sourceRows.size + procurementSnapshot.excludedRows !== 2017
) {
  error(
    "procurement",
    "Review the extract counts against the 1,900 BetterGov and 117 quarterly rows",
  );
}

// ——— Civic locations ———

checkUnique(civicLocations, "locations", "id");
checkUnique(civicLocations, "locations", "slug");
const LOCATION_CATEGORIES = [
  "government",
  "emergency",
  "health",
  "education",
  "barangay",
  "transport",
  "tourism",
  "evacuation",
  "community",
  "public-facility",
];
for (const location of civicLocations) {
  const context = `location "${label(location)}"`;
  requireString(location.id, "locations", context, "id");
  requireString(location.slug, "locations", context, "slug");
  requireString(location.name, "locations", context, "name");
  checkSlugShape(location.slug, "locations", context);
  if (!LOCATION_CATEGORIES.includes(location.category)) {
    error("locations", `${context}: invalid category "${location.category}"`);
  }
  const hasLatitude = location.latitude !== undefined;
  const hasLongitude = location.longitude !== undefined;
  if (hasLatitude !== hasLongitude) {
    error(
      "locations",
      `${context}: latitude and longitude must be provided together`,
    );
  }
  if (
    hasLatitude &&
    (!Number.isFinite(location.latitude) ||
      location.latitude! < -90 ||
      location.latitude! > 90)
  ) {
    error("locations", `${context}: latitude must be a number in -90..90`);
  }
  if (
    hasLongitude &&
    (!Number.isFinite(location.longitude) ||
      location.longitude! < -180 ||
      location.longitude! > 180)
  ) {
    error("locations", `${context}: longitude must be a number in -180..180`);
  }
  if (hasLatitude && hasLongitude) {
    requireString(
      location.verification.sourceUrl,
      "locations",
      context,
      "verification.sourceUrl (coordinates need provenance)",
    );
  }
  checkUrl(location.pinSourceUrl, "locations", context + " pin");
  if (
    location.verification.sourceId === "google-maps-pin" &&
    !location.verification.sourceUrl?.startsWith("https://maps.app.goo.gl/")
  )
    error("locations", context + ": expected a Google Maps pin URL");
  checkUrl(location.osmUrl, "locations", context);
  checkVerification(location, "locations", context);
  checkDisplayDate(location.lastChecked, "locations", context, "lastChecked");
  requireString(location.lastChecked, "locations", context, "lastChecked");
}

// ——— Consultations ———

checkUnique(consultations, "consultations", "id");
checkUnique(consultations, "consultations", "slug");
for (const consultation of consultations) {
  const context = `consultation "${label(consultation)}"`;
  requireString(consultation.id, "consultations", context, "id");
  requireString(consultation.slug, "consultations", context, "slug");
  requireString(consultation.topic, "consultations", context, "topic");
  requireString(
    consultation.description,
    "consultations",
    context,
    "description",
  );
  checkSlugShape(consultation.slug, "consultations", context);
  checkIsoDate(consultation.opensAt, "consultations", context, "opensAt");
  checkIsoDate(consultation.closesAt, "consultations", context, "closesAt");
  if (
    consultation.opensAt &&
    consultation.closesAt &&
    isIsoDate(consultation.opensAt) &&
    isIsoDate(consultation.closesAt) &&
    consultation.closesAt < consultation.opensAt
  ) {
    error("consultations", `${context}: closesAt is before opensAt`);
  }
  checkUrl(consultation.documentUrl, "consultations", context);
  checkUrl(consultation.sourceUrl, "consultations", context);
  checkVerification(consultation, "consultations", context);
  checkDisplayDate(
    consultation.lastChecked,
    "consultations",
    context,
    "lastChecked",
  );
  requireString(
    consultation.lastChecked,
    "consultations",
    context,
    "lastChecked",
  );
}

// ——— Emergency contacts ———

checkUnique(emergencyContacts, "emergency", "id");
for (const contact of emergencyContacts) {
  const context = `emergency contact "${label(contact)}"`;
  requireString(contact.id, "emergency", context, "id");
  requireString(contact.name, "emergency", context, "name");
  requireString(contact.description, "emergency", context, "description");
  checkSlugShape(contact.id, "emergency", context);
  if (!Array.isArray(contact.numbers) || contact.numbers.length === 0) {
    error("emergency", `${context}: at least one number is required`);
  } else {
    const seen = new Set<string>();
    contact.numbers.forEach((number, index) => {
      if (!isNonEmptyString(number.value)) {
        error("emergency", `${context}: numbers[${index}].value is empty`);
      } else if (seen.has(number.value)) {
        error("emergency", `${context}: duplicate number "${number.value}"`);
      } else {
        seen.add(number.value);
      }
    });
  }
  checkVerification(contact, "emergency", context);
  checkDisplayDate(contact.lastChecked, "emergency", context, "lastChecked");
  requireString(contact.lastChecked, "emergency", context, "lastChecked");
  if (contact.verification.status === "verified") {
    requireString(
      contact.verification.sourceUrl,
      "emergency",
      context,
      "verification.sourceUrl",
    );
  } else {
    requireString(contact.caution, "emergency", context, "caution");
  }
}

requireString(
  nationalHotline.number,
  "emergency",
  "national hotline",
  "number",
);
requireString(
  nationalHotline.sourceId,
  "emergency",
  "national hotline",
  "sourceId",
);
if (!SOURCE_IDS.has(nationalHotline.sourceId)) {
  error(
    "emergency",
    `national hotline: unknown sourceId "${nationalHotline.sourceId}"`,
  );
}
checkUrl(nationalHotline.sourceUrl, "emergency", "national hotline");
checkDisplayDate(
  nationalHotline.lastChecked,
  "emergency",
  "national hotline",
  "lastChecked",
);
requireString(
  nationalHotline.lastChecked,
  "emergency",
  "national hotline",
  "lastChecked",
);

// ——— Reporting guide ———

checkUnique(reportingCategories, "reporting", "id");
for (const category of reportingCategories) {
  const context = `reporting category "${label(category)}"`;
  requireString(category.id, "reporting", context, "id");
  requireString(category.title, "reporting", context, "title");
  requireString(category.description, "reporting", context, "description");
  checkSlugShape(category.id, "reporting", context);
  requireStringArray(category.examples, "reporting", context, "examples", true);
  requireStringArray(
    category.whatToPrepare,
    "reporting",
    context,
    "whatToPrepare",
    true,
  );
  if (category.officeId !== undefined) {
    if (!OFFICE_IDS.has(category.officeId)) {
      error("reporting", `${context}: unknown officeId "${category.officeId}"`);
    }
  } else {
    requireString(category.officeNote, "reporting", context, "officeNote");
  }
  checkVerification(category, "reporting", context);
  checkDisplayDate(category.lastChecked, "reporting", context, "lastChecked");
  requireString(category.lastChecked, "reporting", context, "lastChecked");
}

// ——— BIR Zonal Values ———

if (
  birZonalDataset.municipalityCode !== "0403419000" ||
  birZonalDataset.municipalityName !== "Pagsanjan"
) {
  error("zonal-values", "unexpected municipality code or name");
}
requireString(birZonalDataset.rdo, "zonal-values", "dataset", "rdo");
requireString(
  birZonalDataset.departmentOrder,
  "zonal-values",
  "dataset",
  "departmentOrder",
);
if (!YEAR.test(birZonalDataset.effectiveYear)) {
  error("zonal-values", "effectiveYear must be four digits");
}
requireString(
  birZonalDataset.sourceWorkbook,
  "zonal-values",
  "dataset",
  "sourceWorkbook",
);
requireString(
  birZonalDataset.sourceSheet,
  "zonal-values",
  "dataset",
  "sourceSheet",
);
requireString(
  birZonalDataset.sourceAttachmentUrl,
  "zonal-values",
  "dataset",
  "sourceAttachmentUrl",
);
checkUrl(
  birZonalDataset.sourceAttachmentUrl,
  "zonal-values",
  "birZonalDataset sourceAttachmentUrl",
);
checkDisplayDate(
  birZonalDataset.lastChecked,
  "zonal-values",
  "dataset",
  "lastChecked",
);
requireString(
  birZonalDataset.lastChecked,
  "zonal-values",
  "dataset",
  "lastChecked",
);
checkVerification(birZonalDataset, "zonal-values", "birZonalDataset");
if (
  birZonalDataset.verification.status !== "verified" ||
  birZonalDataset.verification.sourceId !== "bettergov-bir-zonal"
) {
  error(
    "zonal-values",
    "birZonalDataset must be verified against bettergov-bir-zonal",
  );
}

const VALID_ZONAL_CLASSES = new Set(["RR", "CR", "I", "A1", "A50", "GP"]);
const VALID_ZONAL_GROUPS = new Set([
  "residential",
  "commercial",
  "industrial",
  "agricultural",
  "general-purpose",
]);
const BARANGAY_BY_SLUG = new Map(barangays.map((b) => [b.slug, b]));

checkUnique(birZonalDataset.entries, "zonal-values", "id");
const zonalSourceRows = new Set<number>();
let matchedZonalCount = 0;
let unsplitPoblacionCount = 0;

for (const entry of birZonalDataset.entries) {
  const context = `zonal entry "${entry.id}"`;
  requireString(entry.id, "zonal-values", context, "id");
  checkSlugShape(entry.id, "zonal-values", context);
  requireString(entry.zoneLabel, "zonal-values", context, "zoneLabel");
  if (!VALID_ZONAL_CLASSES.has(entry.classification)) {
    error(
      "zonal-values",
      `${context}: invalid classification "${entry.classification}"`,
    );
  }
  if (!VALID_ZONAL_GROUPS.has(entry.landGroup)) {
    error("zonal-values", `${context}: invalid landGroup "${entry.landGroup}"`);
  }
  if (!Number.isFinite(entry.valuePhpPerSqm) || entry.valuePhpPerSqm <= 0) {
    error(
      "zonal-values",
      `${context}: valuePhpPerSqm must be a positive number`,
    );
  }
  if (!Number.isInteger(entry.sourceRow) || entry.sourceRow < 1) {
    error("zonal-values", `${context}: invalid sourceRow ${entry.sourceRow}`);
  } else if (zonalSourceRows.has(entry.sourceRow)) {
    error("zonal-values", `${context}: duplicate sourceRow ${entry.sourceRow}`);
  } else {
    zonalSourceRows.add(entry.sourceRow);
  }

  if (entry.barangayMatch === "unsplit-poblacion") {
    unsplitPoblacionCount += 1;
    if (
      entry.barangaySlug !== null ||
      entry.barangayPsgcCode !== null ||
      entry.zoneLabel !== "POBLACION"
    ) {
      error(
        "zonal-values",
        `${context}: unsplit-poblacion entry must have null slug/PSGC and zoneLabel "POBLACION"`,
      );
    }
  } else if (entry.barangayMatch === "matched") {
    matchedZonalCount += 1;
    const barangay = entry.barangaySlug
      ? BARANGAY_BY_SLUG.get(entry.barangaySlug)
      : undefined;
    if (!barangay || barangay.psgcCode !== entry.barangayPsgcCode) {
      error(
        "zonal-values",
        `${context}: matched entry does not align with barangays.ts (${entry.barangaySlug} / ${entry.barangayPsgcCode})`,
      );
    }
  } else {
    error(
      "zonal-values",
      `${context}: invalid barangayMatch "${String(entry.barangayMatch)}"`,
    );
  }
}

if (
  birZonalDataset.entries.length !== 113 ||
  matchedZonalCount !== 80 ||
  unsplitPoblacionCount !== 33
) {
  error(
    "zonal-values",
    `expected 113 zonal entries (80 matched, 33 unsplit-poblacion), found ${birZonalDataset.entries.length} (${matchedZonalCount} matched, ${unsplitPoblacionCount} unsplit-poblacion)`,
  );
}

let coveredMatchedEntries = 0;
let coveredMatchedBarangays = 0;
let coveredUnsplitBarangays = 0;
for (const barangay of barangays) {
  const info = getBarangayZonalInfo(barangay.slug);
  if (!info) {
    error(
      "zonal-values",
      `barangay "${barangay.slug}" has no getBarangayZonalInfo() mapping`,
    );
    continue;
  }
  if (barangay.slug === "barangay-i" || barangay.slug === "barangay-ii") {
    coveredUnsplitBarangays += 1;
    if (
      info.matchStatus !== "unsplit-poblacion" ||
      info.entries.length !== 33 ||
      !isNonEmptyString(info.notice)
    ) {
      error(
        "zonal-values",
        `Poblacion barangay "${barangay.slug}" must return unsplit-poblacion with 33 shared entries and an explicit notice`,
      );
    }
  } else {
    coveredMatchedBarangays += 1;
    coveredMatchedEntries += info.entries.length;
    if (info.matchStatus !== "matched" || info.entries.length === 0) {
      error(
        "zonal-values",
        `barangay "${barangay.slug}" must resolve as matched with >= 1 zonal entry`,
      );
    }
  }
}
if (
  coveredMatchedBarangays !== 14 ||
  coveredUnsplitBarangays !== 2 ||
  coveredMatchedEntries !== 80
) {
  error(
    "zonal-values",
    `expected 14 matched barangays (80 entries) + 2 unsplit Poblacion barangays, got ${coveredMatchedBarangays} (${coveredMatchedEntries} entries) + ${coveredUnsplitBarangays}`,
  );
}

// ——— Content-wide checks ———

checkPlaceholdersAndUrls();

// ——— Report ———

const errors = issues.filter((issue) => issue.level === "error");
const warnings = issues.filter((issue) => issue.level === "warning");

console.log("BetterPagsanjan civic data check\n");
console.log(`Sources:              ${sources.length}`);
console.log(`Services:             ${services.length}`);
console.log(`Service categories:   ${serviceCategories.length}`);
console.log(`Offices:              ${offices.length}`);
console.log(`Officials:            ${officials.length}`);
console.log(
  `Barangays:            ${barangays.length} (population ${populationSum.toLocaleString("en-PH")})`,
);
console.log(`Statistics:           ${statistics.length}`);
console.log(`Announcements:        ${announcements.length}`);
console.log(`Legislative records:  ${legislativeDocuments.length}`);
console.log(
  `Projects:             ${projects.length} (${dpwhProjects.length} DPWH, ${appropriations.length} appropriations, ${proposedProjects.length} proposals)`,
);
console.log(`BIR zonal entries:    ${birZonalDataset.entries.length}`);
console.log(`Transparency records: ${transparencyRecords.length}`);
console.log(`Procurement:          ${bids.size} bids, ${awards.size} awards`);
console.log(`Civic locations:      ${civicLocations.length}`);
console.log(`Consultations:        ${consultations.length}`);
console.log(`Emergency contacts:   ${emergencyContacts.length}`);
console.log(`Reporting guides:     ${reportingCategories.length}\n`);

for (const group of [errors, warnings]) {
  if (group.length === 0) continue;
  const heading = group === errors ? "ERRORS" : "WARNINGS";
  console.log(`${heading} (${group.length})`);
  for (const issue of group) {
    console.log(`  [${issue.area}] ${issue.message}`);
  }
  console.log("");
}

if (errors.length > 0) {
  console.log(
    `Civic data check failed: ${errors.length} error(s), ${warnings.length} warning(s).`,
  );
  process.exitCode = 1;
} else {
  console.log(`Civic data check passed with ${warnings.length} warning(s).`);
}
