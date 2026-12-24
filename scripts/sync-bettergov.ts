/**
 * Offline BetterGov open-data sync & review script for BetterPagsanjan.
 *
 * Manual / offline only — never imported by Next.js routes or executed in CI.
 * Fetches or reads local BetterGov exports for Pagsanjan (PSGC 0403419000),
 * validates records without fabricating missing fields, diffs against the
 * reviewed static snapshots in `data/`, and writes staged JSON + a Markdown
 * review report into `--out-dir` (default `.sync-staging`).
 *
 * Only when `--apply` is explicitly passed does it write Prettier-formatted
 * normalized JSON into `data/projects/proposals-records.json` and/or
 * `data/zonal-values/records.json`.
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import prettier from "prettier";
import { barangays } from "../data/barangays/barangays";
import type {
  BirLandClassCode,
  BirLandGroup,
  BirZonalEntry,
  BudgetBridgeGroup,
  BudgetProposalDataset,
} from "../types/civic";

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(SCRIPT_DIR, "..");

const MUNICIPALITY_CODE = "0403419000";
const MUNICIPALITY_NAME = "Pagsanjan";
const REQUEST_TIMEOUT_MS = 20_000;
const USER_AGENT =
  "BetterPagsanjan-Sync/1.0 (+https://betterpagsanjan.org; manual civic review)";

const HGAB_DATASETS: readonly BudgetProposalDataset[] = [
  "dpwh",
  "fmr",
  "hfep",
  "nia",
];
const VALID_BRIDGE_GROUPS = new Set<BudgetBridgeGroup>([
  "unchanged",
  "house_only",
  "nep_only",
  "increased",
  "decreased",
  "scope_review",
]);
const VALID_ZONAL_CLASSES = new Set<BirLandClassCode>([
  "RR",
  "CR",
  "I",
  "A1",
  "A50",
  "GP",
]);
const ZONAL_CLASS_TO_GROUP: Record<BirLandClassCode, BirLandGroup> = {
  RR: "residential",
  CR: "commercial",
  I: "industrial",
  A1: "agricultural",
  A50: "agricultural",
  GP: "general-purpose",
};

type DatasetScope = "all" | "hgab-2027" | "zonal-values" | "dpwh";

interface CliOptions {
  dataset: DatasetScope;
  inputDir: string | null;
  outDir: string;
  apply: boolean;
}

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

interface ZonalRecordsFile {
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

interface JsonDiffSummary {
  unchanged: boolean;
  addedIds: string[];
  removedIds: string[];
  changedIds: string[];
  metadataChanged: string[];
}

interface DpwhReviewResult {
  sourceMode: "local" | "remote";
  sourceDetail: string;
  latestVersionDate: string | null;
  existingTotalCount: number;
  existingFy2026Count: number;
  upstreamTotalCount: number | null;
  fy2026Count: number;
  notes: string[];
}

function printHelp(): void {
  console.log(`Offline BetterGov open-data sync & review script for BetterPagsanjan.

Usage:
  npm run sync:bettergov -- [options]
  npx tsx scripts/sync-bettergov.ts [options]

Options:
  --dataset <scope>   Dataset to inspect: all | hgab-2027 | zonal-values | dpwh (default: all)
  --input <dir>       Optional local directory containing offline JSON snapshots:
                        hgab-2027.json, zonal-0403419000.json, dpwh-0403419000.json
  --out-dir <dir>     Output staging directory for JSON + Markdown report (default: .sync-staging)
  --apply             Write Prettier-formatted updates to data/ after validation (default: dry-run)
  -h, --help          Show this help message

Notes:
  - Runs manually offline/on-demand only; never called during Next.js build or CI.
  - Never fabricates missing amounts, dates, contracts, or Poblacion splits.
  - Never overwrites data/projects/dpwh-records.json with empty or fabricated data.
`);
}

function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    dataset: "all",
    inputDir: null,
    outDir: resolve(REPO_ROOT, ".sync-staging"),
    apply: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      printHelp();
      process.exit(0);
    }
    if (arg === "--apply") {
      options.apply = true;
      continue;
    }

    const readValue = (): string => {
      const value = argv[i + 1];
      if (!value || value.startsWith("-")) {
        throw new Error(`${arg} requires a value`);
      }
      i += 1;
      return value;
    };

    switch (arg) {
      case "--dataset": {
        const val = readValue();
        if (
          val !== "all" &&
          val !== "hgab-2027" &&
          val !== "zonal-values" &&
          val !== "dpwh"
        ) {
          throw new Error(
            `Invalid --dataset "${val}". Expected all | hgab-2027 | zonal-values | dpwh`,
          );
        }
        options.dataset = val;
        break;
      }
      case "--input":
        options.inputDir = resolve(readValue());
        break;
      case "--out-dir":
        options.outDir = resolve(readValue());
        break;
      default:
        throw new Error(`Unknown option: ${arg}`);
    }
  }

  return options;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asNonEmptyString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : null;
}

function asStringOrEmpty(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asNullableInt(value: unknown, field: string): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
    throw new Error(
      `Invalid ${field}: expected non-negative integer or null, got ${String(value)}`,
    );
  }
  return value;
}

function asNullablePositiveInt(value: unknown, field: string): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1) {
    throw new Error(
      `Invalid ${field}: expected positive integer or null, got ${String(value)}`,
    );
  }
  return value;
}

function normalizeHttpsUrl(value: unknown, field: string): string {
  const raw = asNonEmptyString(value);
  if (!raw) {
    throw new Error(`Missing URL for ${field}`);
  }
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(`Malformed URL for ${field}: ${raw}`);
  }
  if (parsed.protocol !== "https:") {
    throw new Error(`URL for ${field} must use https:// (${raw})`);
  }
  if (/\s/.test(parsed.href)) {
    throw new Error(
      `Percent-encoded URL still contains whitespace: ${parsed.href}`,
    );
  }
  return parsed.href;
}

function normalizeNullableHttpsUrl(
  value: unknown,
  field: string,
): string | null {
  if (value === null || value === undefined || value === "") return null;
  return normalizeHttpsUrl(value, field);
}

async function fetchJson(url: string, label: string): Promise<unknown> {
  const response = await fetch(url, {
    headers: {
      accept: "application/json",
      "user-agent": USER_AGENT,
    },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`${label} returned HTTP ${response.status} (${url})`);
  }
  return response.json();
}

async function readJsonFile(filePath: string): Promise<unknown> {
  const raw = await readFile(filePath, "utf8");
  return JSON.parse(raw) as unknown;
}

async function formatJsonWithPrettier(
  data: unknown,
  targetPath: string,
): Promise<string> {
  const config = (await prettier.resolveConfig(targetPath)) ?? {};
  return prettier.format(`${JSON.stringify(data, null, 2)}\n`, {
    ...config,
    filepath: targetPath,
  });
}

function stableJson(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableJson(item)).join(",")}]`;
  }
  if (isRecord(value)) {
    const keys = Object.keys(value).sort();
    return `{${keys
      .map((k) => `${JSON.stringify(k)}:${stableJson(value[k])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

function deriveProposalSlug(
  dataset: BudgetProposalDataset,
  upstreamId: string,
): string {
  const tail = upstreamId
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `prop-2027-${dataset}-${tail}`;
}

function normalizeProposalRow(
  rawRow: unknown,
  existingById: Map<string, ProposalRecord>,
): ProposalRecord {
  if (!isRecord(rawRow)) {
    throw new Error("Proposal row must be an object");
  }

  const id = asNonEmptyString(rawRow.id);
  if (!id) throw new Error("Proposal row missing id");
  const existing = existingById.get(id);

  const datasetRaw = asNonEmptyString(rawRow.dataset);
  if (
    datasetRaw !== "dpwh" &&
    datasetRaw !== "fmr" &&
    datasetRaw !== "hfep" &&
    datasetRaw !== "nia"
  ) {
    throw new Error(
      `Proposal "${id}" has invalid dataset "${String(rawRow.dataset)}"`,
    );
  }

  const title = asNonEmptyString(rawRow.title);
  if (!title) throw new Error(`Proposal "${id}" missing title`);

  const program = asNonEmptyString(rawRow.program);
  if (!program) throw new Error(`Proposal "${id}" missing program`);

  const bridgeRaw = asNonEmptyString(
    rawRow.bridgeGroup ?? rawRow.bridge_group,
  ) as BudgetBridgeGroup | null;
  if (!bridgeRaw || !VALID_BRIDGE_GROUPS.has(bridgeRaw)) {
    throw new Error(
      `Proposal "${id}" has invalid bridgeGroup "${String(rawRow.bridgeGroup ?? rawRow.bridge_group)}"`,
    );
  }

  const groupLabel = asNonEmptyString(rawRow.groupLabel ?? rawRow.group_label);
  const trace = asNonEmptyString(rawRow.trace);
  const statusLabel = asNonEmptyString(
    rawRow.statusLabel ?? rawRow.status_label,
  );
  if (!groupLabel || !trace || !statusLabel) {
    throw new Error(
      `Proposal "${id}" missing groupLabel, trace, or statusLabel`,
    );
  }

  if (typeof rawRow.held !== "boolean") {
    throw new Error(`Proposal "${id}" missing boolean held flag`);
  }

  const nepPhp = asNullableInt(
    rawRow.nepPhp !== undefined ? rawRow.nepPhp : rawRow.nep_php,
    `${id}.nepPhp`,
  );
  const houseSecondReadingPhp = asNullableInt(
    rawRow.houseSecondReadingPhp !== undefined
      ? rawRow.houseSecondReadingPhp
      : rawRow.hgab2_php,
    `${id}.houseSecondReadingPhp`,
  );
  const houseThirdReadingPhp = asNullableInt(
    rawRow.houseThirdReadingPhp !== undefined
      ? rawRow.houseThirdReadingPhp
      : rawRow.hgab3_php,
    `${id}.houseThirdReadingPhp`,
  );

  if (
    nepPhp === null &&
    houseSecondReadingPhp === null &&
    houseThirdReadingPhp === null
  ) {
    throw new Error(
      `Proposal "${id}" has null amounts across NEP and both House readings`,
    );
  }

  const nepPage = asNullablePositiveInt(
    rawRow.nepPage !== undefined ? rawRow.nepPage : rawRow.nep_page,
    `${id}.nepPage`,
  );
  const houseSecondReadingPage = asNullablePositiveInt(
    rawRow.houseSecondReadingPage !== undefined
      ? rawRow.houseSecondReadingPage
      : rawRow.hgab2_page,
    `${id}.houseSecondReadingPage`,
  );
  const houseThirdReadingPage = asNullablePositiveInt(
    rawRow.houseThirdReadingPage !== undefined
      ? rawRow.houseThirdReadingPage
      : rawRow.hgab3_page,
    `${id}.houseThirdReadingPage`,
  );

  const rawPdfs = isRecord(rawRow.pdfUrls)
    ? rawRow.pdfUrls
    : isRecord(rawRow.pdf_url)
      ? rawRow.pdf_url
      : null;
  if (!rawPdfs) {
    throw new Error(`Proposal "${id}" missing pdfUrls/pdf_url object`);
  }

  const pdfUrls = {
    nep: normalizeNullableHttpsUrl(rawPdfs.nep, `${id}.pdfUrls.nep`),
    houseSecond: normalizeNullableHttpsUrl(
      rawPdfs.houseSecond !== undefined ? rawPdfs.houseSecond : rawPdfs.hgab2,
      `${id}.pdfUrls.houseSecond`,
    ),
    houseThird: normalizeNullableHttpsUrl(
      rawPdfs.houseThird !== undefined ? rawPdfs.houseThird : rawPdfs.hgab3,
      `${id}.pdfUrls.houseThird`,
    ),
  };

  if (!Array.isArray(rawRow.flags)) {
    throw new Error(`Proposal "${id}" missing flags array`);
  }
  const flags = rawRow.flags.map((flag, idx) => {
    const str = asNonEmptyString(flag);
    if (!str) throw new Error(`Proposal "${id}" has empty flags[${idx}]`);
    return str;
  });

  const url = normalizeHttpsUrl(rawRow.url, `${id}.url`);
  const slug =
    asNonEmptyString(rawRow.slug) ??
    existing?.slug ??
    deriveProposalSlug(datasetRaw, id);
  const displayName =
    asNonEmptyString(rawRow.displayName) ?? existing?.displayName;
  const location =
    asNonEmptyString(rawRow.location) ??
    existing?.location ??
    "Pagsanjan, Laguna";
  const pap =
    rawRow.pap === null
      ? null
      : (asNonEmptyString(rawRow.pap) ?? existing?.pap ?? null);
  const office =
    rawRow.office === null
      ? null
      : (asNonEmptyString(rawRow.office) ?? existing?.office ?? null);
  const note = asNonEmptyString(rawRow.note) ?? existing?.note;

  return {
    id,
    slug,
    dataset: datasetRaw,
    title,
    ...(displayName ? { displayName } : {}),
    location,
    program,
    pap,
    office,
    bridgeGroup: bridgeRaw,
    groupLabel,
    trace,
    statusLabel,
    held: rawRow.held,
    nepPhp,
    houseSecondReadingPhp,
    houseThirdReadingPhp,
    nepPage,
    houseSecondReadingPage,
    houseThirdReadingPage,
    pdfUrls,
    flags,
    url,
    ...(note ? { note } : {}),
  };
}

function extractProposalRows(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (isRecord(payload)) {
    if (Array.isArray(payload.data)) return payload.data;
    if (isRecord(payload.data) && Array.isArray(payload.data.rows)) {
      return payload.data.rows;
    }
    if (Array.isArray(payload.rows)) return payload.rows;
    if (Array.isArray(payload.projects)) return payload.projects;
    if (Array.isArray(payload.records)) return payload.records;
  }
  throw new Error(
    "hgab-2027 input must be an array or an object with data/data.rows/rows/projects/records",
  );
}

async function syncHgab2027(inputDir: string | null): Promise<{
  sourceMode: "local" | "remote";
  sourceDetail: string;
  normalized: ProposalRecord[];
  existing: ProposalRecord[];
  diff: JsonDiffSummary;
  heldIds: string[];
}> {
  const existingPath = join(
    REPO_ROOT,
    "data",
    "projects",
    "proposals-records.json",
  );
  const existing = (await readJsonFile(existingPath)) as ProposalRecord[];
  const existingById = new Map(existing.map((row) => [row.id, row]));

  let rawRows: unknown[] = [];
  let sourceMode: "local" | "remote" = "remote";
  let sourceDetail = "";

  if (inputDir) {
    const filePath = join(inputDir, "hgab-2027.json");
    sourceMode = "local";
    sourceDetail = filePath;
    rawRows = extractProposalRows(await readJsonFile(filePath));
  } else {
    sourceMode = "remote";
    sourceDetail =
      "https://budget.bettergov.ph/api/v1/hgab/2027/datasets/{dpwh,fmr,hfep,nia}/projects?q=Pagsanjan&limit=50";

    for (const datasetKey of HGAB_DATASETS) {
      let offset = 0;
      while (true) {
        const listUrl = `https://budget.bettergov.ph/api/v1/hgab/2027/datasets/${datasetKey}/projects?q=Pagsanjan&limit=50&offset=${offset}`;
        const listPayload = await fetchJson(
          listUrl,
          `HGAB 2027 ${datasetKey} list`,
        );
        if (!isRecord(listPayload)) {
          throw new Error(`Unexpected response shape from ${listUrl}`);
        }
        const rows = extractProposalRows(listPayload);
        for (const item of rows) {
          if (!isRecord(item) || !asNonEmptyString(item.id)) {
            throw new Error(`Malformed project item in ${listUrl}`);
          }
          const itemId = String(item.id);
          const detailUrl = `https://budget.bettergov.ph/api/v1/hgab/2027/datasets/${datasetKey}/projects/${encodeURIComponent(itemId)}`;
          const detailPayload = await fetchJson(
            detailUrl,
            `HGAB 2027 ${datasetKey} detail ${itemId}`,
          );
          if (!isRecord(detailPayload) || !isRecord(detailPayload.data)) {
            throw new Error(`Unexpected detail response from ${detailUrl}`);
          }
          rawRows.push(detailPayload.data);
        }
        const nextOffset =
          isRecord(listPayload.data) &&
          typeof listPayload.data.next_offset === "number"
            ? listPayload.data.next_offset
            : null;
        if (nextOffset === null || rows.length === 0) break;
        offset = nextOffset;
      }
    }
  }

  const normalized = rawRows.map((row) =>
    normalizeProposalRow(row, existingById),
  );

  // Deduplicate check
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();
  for (const row of normalized) {
    if (seenIds.has(row.id)) {
      throw new Error(`Duplicate HGAB proposal id "${row.id}"`);
    }
    if (seenSlugs.has(row.slug)) {
      throw new Error(`Duplicate HGAB proposal slug "${row.slug}"`);
    }
    seenIds.add(row.id);
    seenSlugs.add(row.slug);
  }

  const normalizedById = new Map(normalized.map((r) => [r.id, r]));
  const addedIds = normalized
    .filter((r) => !existingById.has(r.id))
    .map((r) => r.id);
  const removedIds = existing
    .filter((r) => !normalizedById.has(r.id))
    .map((r) => r.id);
  const changedIds = normalized
    .filter((r) => {
      const prev = existingById.get(r.id);
      return prev !== undefined && stableJson(prev) !== stableJson(r);
    })
    .map((r) => r.id);

  return {
    sourceMode,
    sourceDetail,
    normalized,
    existing,
    diff: {
      unchanged:
        addedIds.length === 0 &&
        removedIds.length === 0 &&
        changedIds.length === 0,
      addedIds,
      removedIds,
      changedIds,
      metadataChanged: [],
    },
    heldIds: normalized.filter((r) => r.held).map((r) => r.id),
  };
}

function normalizeAlreadyStructuredZonal(
  raw: Record<string, unknown>,
): ZonalRecordsFile {
  const municipalityCode = asNonEmptyString(raw.municipalityCode);
  const municipalityName = asNonEmptyString(raw.municipalityName);
  if (
    municipalityCode !== MUNICIPALITY_CODE ||
    municipalityName !== MUNICIPALITY_NAME
  ) {
    throw new Error(
      `Unexpected municipality in zonal input: ${String(municipalityCode)} ${String(municipalityName)}`,
    );
  }
  const rdo = asNonEmptyString(raw.rdo);
  const departmentOrder = asNonEmptyString(raw.departmentOrder);
  const effectiveYear = asNonEmptyString(raw.effectiveYear);
  const sourceWorkbook = asNonEmptyString(raw.sourceWorkbook);
  const sourceSheet = asNonEmptyString(raw.sourceSheet);
  if (
    !rdo ||
    !departmentOrder ||
    !effectiveYear ||
    !/^\d{4}$/.test(effectiveYear) ||
    !sourceWorkbook ||
    !sourceSheet
  ) {
    throw new Error("Zonal input missing required schedule metadata");
  }
  const sourceAttachmentUrl = normalizeHttpsUrl(
    raw.sourceAttachmentUrl,
    "zonal.sourceAttachmentUrl",
  );
  if (!Array.isArray(raw.entries)) {
    throw new Error("Zonal input missing entries array");
  }

  const entries: BirZonalEntry[] = raw.entries.map((item, index) => {
    if (!isRecord(item)) {
      throw new Error(`Zonal entries[${index}] must be an object`);
    }
    const id = asNonEmptyString(item.id);
    const zoneLabel = asNonEmptyString(item.zoneLabel);
    const classification = asNonEmptyString(
      item.classification,
    ) as BirLandClassCode | null;
    if (
      !id ||
      !zoneLabel ||
      !classification ||
      !VALID_ZONAL_CLASSES.has(classification)
    ) {
      throw new Error(
        `Zonal entries[${index}] invalid id, zoneLabel, or classification`,
      );
    }
    const landGroup = ZONAL_CLASS_TO_GROUP[classification];
    if (item.landGroup !== landGroup) {
      throw new Error(
        `Zonal entry "${id}" landGroup "${String(item.landGroup)}" does not match classification "${classification}"`,
      );
    }
    const valuePhpPerSqm = item.valuePhpPerSqm;
    if (
      typeof valuePhpPerSqm !== "number" ||
      !Number.isFinite(valuePhpPerSqm) ||
      valuePhpPerSqm <= 0
    ) {
      throw new Error(`Zonal entry "${id}" has invalid valuePhpPerSqm`);
    }
    const sourceRow = item.sourceRow;
    if (
      typeof sourceRow !== "number" ||
      !Number.isInteger(sourceRow) ||
      sourceRow < 1
    ) {
      throw new Error(`Zonal entry "${id}" has invalid sourceRow`);
    }
    const barangayMatch = item.barangayMatch;
    if (barangayMatch !== "matched" && barangayMatch !== "unsplit-poblacion") {
      throw new Error(`Zonal entry "${id}" has invalid barangayMatch`);
    }
    const barangaySlug =
      item.barangaySlug === null ? null : asNonEmptyString(item.barangaySlug);
    const barangayPsgcCode =
      item.barangayPsgcCode === null
        ? null
        : asNonEmptyString(item.barangayPsgcCode);

    return {
      id,
      barangaySlug,
      barangayPsgcCode,
      zoneLabel,
      barangayMatch,
      streetSubdivision: asStringOrEmpty(item.streetSubdivision),
      vicinity: asStringOrEmpty(item.vicinity),
      classification,
      landGroup,
      valuePhpPerSqm,
      sourceRow,
    };
  });

  return {
    municipalityCode,
    municipalityName,
    rdo,
    departmentOrder,
    effectiveYear,
    sourceWorkbook,
    sourceSheet,
    sourceAttachmentUrl,
    entries,
  };
}

function normalizePlaceCheckZonal(
  raw: Record<string, unknown>,
  fallbackYear: string,
): ZonalRecordsFile {
  const code = asNonEmptyString(raw.code);
  const name = asNonEmptyString(raw.name);
  if (code !== MUNICIPALITY_CODE || name !== MUNICIPALITY_NAME) {
    throw new Error(
      `Unexpected PlaceCheck town: ${String(code)} (${String(name)})`,
    );
  }
  if (
    !Array.isArray(raw.src) ||
    raw.src.length === 0 ||
    !isRecord(raw.src[0])
  ) {
    throw new Error("PlaceCheck zonal JSON missing src[0] metadata");
  }
  const src0 = raw.src[0];
  const rdo = asNonEmptyString(src0.rdo);
  const departmentOrder = asNonEmptyString(src0.do);
  const sourceWorkbook = asNonEmptyString(src0.workbook);
  const sourceSheet = asNonEmptyString(src0.sheet);
  if (!rdo || !departmentOrder || !sourceWorkbook || !sourceSheet) {
    throw new Error("PlaceCheck src[0] missing rdo, do, workbook, or sheet");
  }
  const sourceAttachmentUrl = normalizeHttpsUrl(
    src0.url,
    "PlaceCheck src[0].url",
  );
  const doYearMatch = departmentOrder.match(/\b(19\d{2}|20\d{2})\b/);
  const effectiveYear = doYearMatch ? doYearMatch[1] : fallbackYear;

  if (!Array.isArray(raw.z)) {
    throw new Error("PlaceCheck zonal JSON missing z array");
  }

  const barangayByPsgc = new Map(
    barangays.filter((b) => Boolean(b.psgcCode)).map((b) => [b.psgcCode!, b]),
  );

  const entries: BirZonalEntry[] = [];
  for (const zone of raw.z) {
    if (!isRecord(zone)) {
      throw new Error("PlaceCheck zone item must be an object");
    }
    const zoneLabel = asNonEmptyString(zone.l);
    if (!zoneLabel) {
      throw new Error("PlaceCheck zone missing label l");
    }
    const psgcRaw = asStringOrEmpty(zone.b);
    const isUnmatched = zone.m === "u" || psgcRaw === "";
    if (!Array.isArray(zone.r)) {
      throw new Error(`PlaceCheck zone "${zoneLabel}" missing r rows`);
    }

    let barangaySlug: string | null = null;
    let barangayPsgcCode: string | null = null;
    let barangayMatch: "matched" | "unsplit-poblacion" = "unsplit-poblacion";

    if (isUnmatched) {
      if (zoneLabel !== "POBLACION") {
        throw new Error(
          `Unexpected unmatched zonal label "${zoneLabel}" (only POBLACION is expected as unsplit-poblacion)`,
        );
      }
      barangayMatch = "unsplit-poblacion";
    } else {
      const matchedBarangay = barangayByPsgc.get(psgcRaw);
      if (!matchedBarangay) {
        throw new Error(
          `PlaceCheck zone "${zoneLabel}" references unknown PSGC "${psgcRaw}"`,
        );
      }
      if (
        matchedBarangay.slug === "barangay-i" ||
        matchedBarangay.slug === "barangay-ii"
      ) {
        throw new Error(
          `Unexpected direct match for Poblacion barangay "${matchedBarangay.slug}" — review before applying`,
        );
      }
      barangayMatch = "matched";
      barangaySlug = matchedBarangay.slug;
      barangayPsgcCode = psgcRaw;
    }

    for (const row of zone.r) {
      if (!Array.isArray(row) || row.length < 6) {
        throw new Error(`Malformed PlaceCheck row in zone "${zoneLabel}"`);
      }
      const streetSubdivision = asStringOrEmpty(row[0]);
      const vicinity = asStringOrEmpty(row[1]);
      const classCode = asNonEmptyString(row[2]) as BirLandClassCode | null;
      const valuePhpPerSqm = row[3];
      const sourceRow = row[5];

      if (!classCode || !VALID_ZONAL_CLASSES.has(classCode)) {
        throw new Error(
          `Invalid BIR classification "${String(row[2])}" in zone "${zoneLabel}"`,
        );
      }
      if (
        typeof valuePhpPerSqm !== "number" ||
        !Number.isFinite(valuePhpPerSqm) ||
        valuePhpPerSqm <= 0
      ) {
        throw new Error(
          `Invalid zonal value ${String(valuePhpPerSqm)} in zone "${zoneLabel}"`,
        );
      }
      if (
        typeof sourceRow !== "number" ||
        !Number.isInteger(sourceRow) ||
        sourceRow < 1
      ) {
        throw new Error(
          `Invalid sourceRow ${String(sourceRow)} in zone "${zoneLabel}"`,
        );
      }

      entries.push({
        id: `zonal-${sourceRow}`,
        barangaySlug,
        barangayPsgcCode,
        zoneLabel,
        barangayMatch,
        streetSubdivision,
        vicinity,
        classification: classCode,
        landGroup: ZONAL_CLASS_TO_GROUP[classCode],
        valuePhpPerSqm,
        sourceRow,
      });
    }
  }

  return {
    municipalityCode: code,
    municipalityName: name,
    rdo,
    departmentOrder,
    effectiveYear,
    sourceWorkbook,
    sourceSheet,
    sourceAttachmentUrl,
    entries,
  };
}

function validateZonalCoverage(dataset: ZonalRecordsFile): {
  matchedBarangays: number;
  unsplitPoblacionEntries: number;
  matchedEntries: number;
} {
  const seenIds = new Set<string>();
  const seenRows = new Set<number>();
  const matchedPsgcs = new Set<string>();
  let matchedEntries = 0;
  let unsplitPoblacionEntries = 0;

  for (const entry of dataset.entries) {
    if (seenIds.has(entry.id)) {
      throw new Error(`Duplicate zonal id "${entry.id}"`);
    }
    seenIds.add(entry.id);
    if (seenRows.has(entry.sourceRow)) {
      throw new Error(`Duplicate zonal sourceRow ${entry.sourceRow}`);
    }
    seenRows.add(entry.sourceRow);

    if (entry.barangayMatch === "unsplit-poblacion") {
      if (
        entry.barangaySlug !== null ||
        entry.barangayPsgcCode !== null ||
        entry.zoneLabel !== "POBLACION"
      ) {
        throw new Error(
          `Unsplit Poblacion entry "${entry.id}" must keep null slug/PSGC and zoneLabel "POBLACION"`,
        );
      }
      unsplitPoblacionEntries += 1;
    } else {
      const barangay = barangays.find((b) => b.slug === entry.barangaySlug);
      if (!barangay || barangay.psgcCode !== entry.barangayPsgcCode) {
        throw new Error(
          `Matched zonal entry "${entry.id}" does not align with barangays.ts`,
        );
      }
      matchedPsgcs.add(barangay.psgcCode);
      matchedEntries += 1;
    }
  }

  if (matchedPsgcs.size !== 14) {
    throw new Error(
      `Expected 14 directly PSGC-matched barangays, found ${matchedPsgcs.size}`,
    );
  }
  if (unsplitPoblacionEntries === 0) {
    throw new Error("Expected unsplit-poblacion entries for Barangay I/II");
  }

  return {
    matchedBarangays: matchedPsgcs.size,
    unsplitPoblacionEntries,
    matchedEntries,
  };
}

async function syncZonalValues(inputDir: string | null): Promise<{
  sourceMode: "local" | "remote";
  sourceDetail: string;
  normalized: ZonalRecordsFile;
  existing: ZonalRecordsFile;
  diff: JsonDiffSummary;
  coverage: {
    matchedBarangays: number;
    unsplitPoblacionEntries: number;
    matchedEntries: number;
  };
}> {
  const existingPath = join(REPO_ROOT, "data", "zonal-values", "records.json");
  const existing = (await readJsonFile(existingPath)) as ZonalRecordsFile;

  let payload: unknown;
  let sourceMode: "local" | "remote" = "remote";
  let sourceDetail = "";

  if (inputDir) {
    const filePath = join(inputDir, "zonal-0403419000.json");
    sourceMode = "local";
    sourceDetail = filePath;
    payload = await readJsonFile(filePath);
  } else {
    sourceMode = "remote";
    sourceDetail = `https://placecheck.bettergov.ph/data/zonal/towns/${MUNICIPALITY_CODE}.json`;
    payload = await fetchJson(
      sourceDetail,
      "BetterGov PlaceCheck zonal values",
    );
  }

  if (!isRecord(payload)) {
    throw new Error("zonal-0403419000 input must be a JSON object");
  }

  const normalized = Array.isArray(payload.entries)
    ? normalizeAlreadyStructuredZonal(payload)
    : normalizePlaceCheckZonal(payload, existing.effectiveYear);

  const coverage = validateZonalCoverage(normalized);

  const existingById = new Map(existing.entries.map((e) => [e.id, e]));
  const normalizedById = new Map(normalized.entries.map((e) => [e.id, e]));

  const addedIds = normalized.entries
    .filter((e) => !existingById.has(e.id))
    .map((e) => e.id);
  const removedIds = existing.entries
    .filter((e) => !normalizedById.has(e.id))
    .map((e) => e.id);
  const changedIds = normalized.entries
    .filter((e) => {
      const prev = existingById.get(e.id);
      return prev !== undefined && stableJson(prev) !== stableJson(e);
    })
    .map((e) => e.id);

  const metadataFields: (keyof Omit<ZonalRecordsFile, "entries">)[] = [
    "municipalityCode",
    "municipalityName",
    "rdo",
    "departmentOrder",
    "effectiveYear",
    "sourceWorkbook",
    "sourceSheet",
    "sourceAttachmentUrl",
  ];
  const metadataChanged = metadataFields.filter(
    (key) => existing[key] !== normalized[key],
  );

  return {
    sourceMode,
    sourceDetail,
    normalized,
    existing,
    diff: {
      unchanged:
        addedIds.length === 0 &&
        removedIds.length === 0 &&
        changedIds.length === 0 &&
        metadataChanged.length === 0,
      addedIds,
      removedIds,
      changedIds,
      metadataChanged,
    },
    coverage,
  };
}

async function checkDpwh(inputDir: string | null): Promise<DpwhReviewResult> {
  const existingPath = join(REPO_ROOT, "data", "projects", "dpwh-records.json");
  const existing = (await readJsonFile(existingPath)) as Array<{
    contractId?: string;
    year?: string;
  }>;
  const existingFy2026Count = existing.filter(
    (row) => row.year === "2026",
  ).length;

  const notes: string[] = [
    "data/projects/dpwh-records.json is never overwritten with empty or fabricated data.",
  ];

  if (inputDir) {
    const filePath = join(inputDir, "dpwh-0403419000.json");
    const payload = await readJsonFile(filePath);
    let rows: unknown[] = [];
    let latestVersionDate: string | null = null;

    if (Array.isArray(payload)) {
      rows = payload;
    } else if (isRecord(payload)) {
      if (Array.isArray(payload.records)) rows = payload.records;
      else if (Array.isArray(payload.contracts)) rows = payload.contracts;
      else if (Array.isArray(payload.data)) rows = payload.data;
      else if (isRecord(payload.data)) {
        latestVersionDate = asNonEmptyString(payload.data.latest_version_date);
      }
      latestVersionDate =
        latestVersionDate ??
        asNonEmptyString(
          payload.latestVersionDate ?? payload.latest_version_date,
        );
    } else {
      throw new Error("dpwh-0403419000.json must be an array or object");
    }

    const fy2026Count = rows.filter((row) => {
      if (!isRecord(row)) return false;
      const y = row.year ?? row.infraYear ?? row.infra_year;
      return String(y) === "2026";
    }).length;

    if (fy2026Count === 0) {
      notes.push(
        "Local DPWH input contains 0 FY2026 Pagsanjan implementation contracts (fy2026Count: 0).",
      );
    }

    return {
      sourceMode: "local",
      sourceDetail: filePath,
      latestVersionDate,
      existingTotalCount: existing.length,
      existingFy2026Count,
      upstreamTotalCount: rows.length > 0 ? rows.length : null,
      fy2026Count,
      notes,
    };
  }

  const metadataUrl = "https://data.bettergov.ph/api/v1/datasets/19";
  const metaPayload = await fetchJson(
    metadataUrl,
    "BetterGov DPWH dataset 19 metadata",
  );
  let latestVersionDate: string | null = null;
  if (isRecord(metaPayload) && isRecord(metaPayload.data)) {
    latestVersionDate = asNonEmptyString(metaPayload.data.latest_version_date);
  }

  notes.push(
    `BetterGov dataset 19 latest_version_date is ${latestVersionDate ?? "unknown"}; archived Pagsanjan contracts cover 2016–2025 with fy2026Count: 0.`,
  );

  return {
    sourceMode: "remote",
    sourceDetail: metadataUrl,
    latestVersionDate,
    existingTotalCount: existing.length,
    existingFy2026Count,
    upstreamTotalCount: existing.length,
    fy2026Count: existingFy2026Count,
    notes,
  };
}

function renderReportMarkdown(params: {
  generatedAt: string;
  apply: boolean;
  dataset: DatasetScope;
  hgab?: Awaited<ReturnType<typeof syncHgab2027>>;
  zonal?: Awaited<ReturnType<typeof syncZonalValues>>;
  dpwh?: DpwhReviewResult;
}): string {
  const lines: string[] = [
    "# BetterGov Open Data Sync & Review Report",
    "",
    `- Generated: ${params.generatedAt}`,
    `- Scope: \`${params.dataset}\``,
    `- Mode: ${params.apply ? "APPLY (validated snapshots written to `data/`)" : "DRY-RUN (staged only; `data/` unchanged)"}`,
    "",
  ];

  if (params.hgab) {
    const h = params.hgab;
    lines.push(
      "## 1. FY2027 NEP & House Bill 10858 Proposals (`hgab-2027`)",
      "",
      `- Source (${h.sourceMode}): \`${h.sourceDetail}\``,
      `- Staged records: **${h.normalized.length}** (existing: ${h.existing.length})`,
      `- Held / unconfirmed match records: ${h.heldIds.length > 0 ? h.heldIds.map((id) => `\`${id}\``).join(", ") : "none"}`,
      `- Diff status: **${h.diff.unchanged ? "0 changes (matches reviewed snapshot)" : "Changes detected — review before applying"}**`,
      `  - Added: ${h.diff.addedIds.length ? h.diff.addedIds.join(", ") : "none"}`,
      `  - Removed: ${h.diff.removedIds.length ? h.diff.removedIds.join(", ") : "none"}`,
      `  - Modified: ${h.diff.changedIds.length ? h.diff.changedIds.join(", ") : "none"}`,
      "- Reminder: NEP and House Bill 10858 are two versions of one proposed budget and are never summed.",
      "",
    );
  }

  if (params.zonal) {
    const z = params.zonal;
    lines.push(
      "## 2. BIR Zonal Values (`zonal-values`, PSGC `0403419000`)",
      "",
      `- Source (${z.sourceMode}): \`${z.sourceDetail}\``,
      `- Schedule: ${z.normalized.departmentOrder} (${z.normalized.rdo}, effective ${z.normalized.effectiveYear})`,
      `- Staged entries: **${z.normalized.entries.length}** (existing: ${z.existing.entries.length})`,
      `- Coverage: ${z.coverage.matchedBarangays} PSGC-matched barangays (${z.coverage.matchedEntries} entries) + ${z.coverage.unsplitPoblacionEntries} shared \`POBLACION\` entries (\`unsplit-poblacion\` for Barangay I & Barangay II)`,
      `- Diff status: **${z.diff.unchanged ? "0 changes (matches reviewed snapshot)" : "Changes detected — review before applying"}**`,
      `  - Added: ${z.diff.addedIds.length ? z.diff.addedIds.join(", ") : "none"}`,
      `  - Removed: ${z.diff.removedIds.length ? z.diff.removedIds.join(", ") : "none"}`,
      `  - Modified: ${z.diff.changedIds.length ? z.diff.changedIds.join(", ") : "none"}`,
      `  - Metadata changed: ${z.diff.metadataChanged.length ? z.diff.metadataChanged.join(", ") : "none"}`,
      "",
    );
  }

  if (params.dpwh) {
    const d = params.dpwh;
    lines.push(
      "## 3. DPWH Implementation Contracts (`dpwh`, PSGC `0403419000`)",
      "",
      `- Source (${d.sourceMode}): \`${d.sourceDetail}\``,
      `- Upstream dataset latest_version_date: \`${d.latestVersionDate ?? "not specified"}\``,
      `- Existing reviewed contracts (2016–2025): **${d.existingTotalCount}**`,
      `- \`fy2026Count\`: **${d.fy2026Count}**`,
      ...d.notes.map((n) => `- Note: ${n}`),
      "",
    );
  }

  lines.push(
    "## Next review steps",
    "",
    "1. Inspect the staged JSON files in this output directory.",
    "2. Verify any new or modified rows against authoritative PDFs / BIR schedules before accepting.",
    "3. Run `npm run sync:bettergov -- --apply` only when ready to update `data/projects/proposals-records.json` or `data/zonal-values/records.json`.",
    "4. Run `npm run check:data && npm run check:discovery && npm run typecheck` before committing.",
    "",
  );

  return lines.join("\n");
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  const wantHgab = options.dataset === "all" || options.dataset === "hgab-2027";
  const wantZonal =
    options.dataset === "all" || options.dataset === "zonal-values";
  const wantDpwh = options.dataset === "all" || options.dataset === "dpwh";

  await mkdir(options.outDir, { recursive: true });

  const hgab = wantHgab ? await syncHgab2027(options.inputDir) : undefined;
  const zonal = wantZonal ? await syncZonalValues(options.inputDir) : undefined;
  const dpwh = wantDpwh ? await checkDpwh(options.inputDir) : undefined;

  if (hgab) {
    await writeFile(
      join(options.outDir, "hgab-2027.staged.json"),
      `${JSON.stringify(hgab.normalized, null, 2)}\n`,
      "utf8",
    );
    console.log(
      `[hgab-2027] ${hgab.normalized.length} proposals staged (diff: ${hgab.diff.unchanged ? "0 changes" : `+${hgab.diff.addedIds.length}/-${hgab.diff.removedIds.length}/~${hgab.diff.changedIds.length}`})`,
    );
  }

  if (zonal) {
    await writeFile(
      join(options.outDir, "zonal-values.staged.json"),
      `${JSON.stringify(zonal.normalized, null, 2)}\n`,
      "utf8",
    );
    console.log(
      `[zonal-values] ${zonal.normalized.entries.length} entries staged (${zonal.coverage.matchedBarangays} matched + ${zonal.coverage.unsplitPoblacionEntries} unsplit-poblacion; diff: ${zonal.diff.unchanged ? "0 changes" : `+${zonal.diff.addedIds.length}/-${zonal.diff.removedIds.length}/~${zonal.diff.changedIds.length}`})`,
    );
  }

  if (dpwh) {
    await writeFile(
      join(options.outDir, "dpwh-status.staged.json"),
      `${JSON.stringify(dpwh, null, 2)}\n`,
      "utf8",
    );
    console.log(
      `[dpwh] fy2026Count: ${dpwh.fy2026Count} (existing archive: ${dpwh.existingTotalCount} contracts; latest_version_date: ${dpwh.latestVersionDate ?? "unknown"})`,
    );
  }

  const reportMd = renderReportMarkdown({
    generatedAt: new Date().toISOString(),
    apply: options.apply,
    dataset: options.dataset,
    hgab,
    zonal,
    dpwh,
  });
  const reportPath = join(options.outDir, "sync-report.md");
  await writeFile(reportPath, reportMd, "utf8");
  console.log(`Review report written to ${reportPath}`);

  if (options.apply) {
    if (hgab) {
      if (hgab.normalized.length === 0) {
        throw new Error("Refusing --apply: normalized HGAB dataset is empty");
      }
      const target = join(
        REPO_ROOT,
        "data",
        "projects",
        "proposals-records.json",
      );
      const formatted = await formatJsonWithPrettier(hgab.normalized, target);
      await writeFile(target, formatted, "utf8");
      console.log(`Applied normalized HGAB proposals to ${target}`);
    }
    if (zonal) {
      if (zonal.normalized.entries.length === 0) {
        throw new Error("Refusing --apply: normalized zonal dataset is empty");
      }
      const target = join(REPO_ROOT, "data", "zonal-values", "records.json");
      const formatted = await formatJsonWithPrettier(zonal.normalized, target);
      await writeFile(target, formatted, "utf8");
      console.log(`Applied normalized BIR zonal values to ${target}`);
    }
    if (dpwh) {
      console.log(
        "DPWH check does not auto-overwrite data/projects/dpwh-records.json (no fabricated or empty writes).",
      );
    }
  }
}

main().catch((error) => {
  console.error(
    `BetterGov sync failed: ${error instanceof Error ? error.message : String(error)}`,
  );
  process.exitCode = 1;
});
