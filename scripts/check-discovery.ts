import assert from "node:assert/strict";
import {
  DEFAULT_LLM_MODEL,
  isEmergencyQuery,
  resolveLlmModel,
} from "../lib/ask";
import { answerQuestion } from "../lib/ask-guide";
import { findAskMatches } from "../lib/ask-search";
import { barangays, findBarangays } from "../data/barangays/barangays";
import {
  civicLocations,
  findCivicLocations,
} from "../data/locations/locations";
import { getBarangayZonalInfo } from "../data/zonal-values/pagsanjan";
import { getConsultationStatus } from "../data/consultations";
import { services } from "../data/services";
import { officials } from "../data/government/officials";
import { sources } from "../data/sources";
import {
  emergencyContacts,
  verifiedEmergencyContacts,
} from "../data/emergency/contacts";
import {
  emergencyMatches,
  searchIndex,
  searchRecords,
  searchRecordsRanked,
} from "../lib/search";
import {
  foldAccents,
  highlightSegments,
  searchServices,
  searchSources,
} from "../lib/search-match";
import { formatLongDate, formatMonthYear, formatPesos } from "../lib/format";
import {
  correctionReviewNotice,
  formatCorrectionIssue,
  getSuggestionHref,
  resolveCorrectionsEmail,
  resolveCorrectionsRepo,
  validateCorrectionSubmission,
} from "../lib/corrections";
import { findDirectoryEntries } from "../lib/government-directory";
import { findNotices } from "../lib/procurement";
import { findProjects } from "../lib/project-finder";
import { findZonalEntries } from "../lib/zonal-values";
import { observedAt } from "../components/civic/weather-card";
import { POST } from "../app/api/ask/route";

const questions = [
  ["How do I get a business permit?", "business-permit"],
  ["I need a birth certificate.", "birth-certificate"],
  ["Where can I pay real property tax?", "real-property-tax"],
  ["What documents do I need for a barangay clearance?", "barangay-clearance"],
  ["Paano kumuha ng birth certificate?", "birth-certificate"],
  ["Saan magbabayad ng amilyar?", "real-property-tax"],
  ["Sertipiko ng kapanganakan", "birth-certificate"],
  ["Renew business permit", "business-permit-renewal"],
];

assert.deepEqual(searchSources(sources, "  "), sources);
assert.equal(searchSources(sources, "RA 7160")[0]?.id, "ra-7160");
assert.equal(
  searchSources(sources, "citizen’s charter fees")[0]?.id,
  "pagsanjan-citizens-charter",
);
assert.equal(
  searchSources(sources, "CÓA  commission")[0]?.id,
  "coa-lgu-financial-reports",
);
assert.deepEqual(searchSources(sources, "PSA 9999999"), []);

assert.deepEqual(findBarangays("", "").results, barangays);
for (const barangay of barangays) {
  const result = searchIndex.find(
    (item) => item.href === `/barangays/${barangay.slug}`,
  );
  assert.match(result?.title ?? "", /^Barangay (?!Barangay )\S/);
}
assert.equal(findBarangays("  BINAN ", "Urban").results[0]?.name, "Biñan");
assert.equal(findBarangays("Biñan", "Rural").hiddenByFilter, true);
assert.equal(findBarangays("0403419002", "").results[0]?.slug, "binan");
assert.equal(findBarangays("Poblacion II", "").results[0]?.slug, "barangay-ii");
for (const query of ["Barangay I", "Brgy. I", "Poblacion I"]) {
  assert.deepEqual(
    findBarangays(query, "").results.map((row) => row.slug),
    ["barangay-i"],
  );
}
assert.deepEqual(findBarangays("0403419999", ""), {
  results: [],
  hiddenByFilter: false,
});

const directoryEntries = (query: string, filter = "") =>
  findDirectoryEntries(query, filter, services);
assert.equal(directoryEntries("RHU").offices[0]?.id, "rural-health-unit");
assert.equal(
  directoryEntries("sertipiko ng kapanganakan").offices[0]?.id,
  "municipal-civil-registrar",
);
assert.equal(
  directoryEntries("birth certificate", "finance").hiddenByFilter,
  true,
);
assert.equal(
  directoryEntries("birth certificate", "administration").offices.length,
  1,
);
assert.equal(directoryEntries("vice mayor", "executive").offices.length, 0);
assert.deepEqual(
  directoryEntries("vice mayor", "officials").officials.map(
    (person) => person.id,
  ),
  ["vice-mayor"],
);
assert.deepEqual(directoryEntries("???"), {
  offices: [],
  officials: [],
  hiddenByFilter: false,
});

for (const [query, slug] of questions) {
  assert.equal(
    searchRecords(searchIndex, query)[0]?.href,
    `/services/${slug}`,
    query,
  );
  assert.equal(searchServices(services, query)[0]?.slug, slug, query);
  const answer = answerQuestion(query);
  assert.ok(answer.kind === "service" || answer.kind === "choices", query);
  const guide = answer.kind === "service" ? answer.service : answer.services[0];
  assert.equal(guide.slug, slug, query);
}

for (const [query, slug] of [
  ["Magkano ang CENOMAR", "marriage-certificate"],
  ["How much is a PSA birth certificate?", "birth-certificate"],
  ["PSA sertipiko ng kapanganakan", "birth-certificate"],
  ["marriage registration requirements", "marriage-certificate"],
  ["death registration requirements", "death-certificate"],
  ["Vaccination requirements", "health-services"],
  ["How can I apply for senior citizen assistance?", "senior-citizen-id"],
]) {
  const answer = answerQuestion(query);
  assert.ok(
    answer.kind === "pages" && answer.outOfScope && answer.possible,
    query,
  );
  assert.equal(answer.matches[0].href, `/services/${slug}`);
  assert.equal(searchServices(services, query)[0]?.slug, slug, query);
}
for (const person of officials) {
  const expected = `/government#official-${person.id}`;
  assert.equal(searchRecords(searchIndex, person.name)[0]?.href, expected);
  assert.equal(findAskMatches(person.name).matches[0]?.href, expected);
}
for (const [query, expected] of [
  ["BIR", "/barangays/zonal-values"],
  ["Barangay I", "/barangays/barangay-i"],
  ["Barangay II", "/barangays/barangay-ii"],
  ["Poblacion II", "/barangays/barangay-ii"],
  ["09-2026", "/ordinances/municipal-ordinance-no-09-2026"],
]) {
  assert.equal(searchRecords(searchIndex, query)[0]?.href, expected, query);
  assert.equal(findAskMatches(query).matches[0]?.href, expected, query);
}
assert.deepEqual(searchRecords(searchIndex, "resolution 23-2026"), []);
assert.deepEqual(findAskMatches("resolution 23-2026").matches, []);
assert.equal(
  searchRecords(searchIndex, "Layugan Multi-Purpose 2027")[0]?.held,
  true,
);
// The widget and full page use the same local lookup and guided follow-ups.
const permits = answerQuestion("business permit");
assert.ok(permits.kind === "choices");
assert.deepEqual(
  permits.services.map((service) => service.slug),
  ["business-permit", "business-permit-renewal"],
);
const renewal = answerQuestion("renewal", permits);
assert.ok(renewal.kind === "service");
assert.equal(renewal.service.slug, "business-permit-renewal");
const fees = answerQuestion("How much?", renewal);
assert.deepEqual(fees, { ...renewal, section: "fees" });
assert.deepEqual(answerQuestion("requirements?", fees), {
  ...renewal,
  section: "requirements",
});
assert.deepEqual(answerQuestion("business permit renewal fees"), fees);
assert.deepEqual(answerQuestion("Business permits"), permits);
assert.deepEqual(answerQuestion("renew", permits), renewal);
assert.deepEqual(answerQuestion("What are the requirements?", renewal), {
  ...renewal,
  section: "requirements",
});
const certificates = answerQuestion("How do I get a certificate?");
assert.ok(certificates.kind === "choices");
assert.deepEqual(
  certificates.services.map((service) => service.slug),
  ["birth-certificate", "marriage-certificate", "death-certificate"],
);
const permitTypes = answerQuestion("Paano kumuha ng permit?");
assert.ok(permitTypes.kind === "choices");
assert.ok(
  permitTypes.services.some((service) => service.slug === "building-permit"),
);
const taxFees = answerQuestion("amilyar", answerQuestion("Magkano po?"));
assert.ok(taxFees.kind === "service");
assert.equal(taxFees.service.slug, "real-property-tax");
assert.equal(taxFees.section, "fees");
assert.deepEqual(answerQuestion("Magkano po?"), {
  kind: "topics",
  section: "fees",
});
const interrupt = answerQuestion("Tulong, may sunog!", fees);
assert.ok(interrupt.kind === "pages" && interrupt.emergency);
assert.equal(interrupt.matches[0].href, "/emergency");

for (const [query, slug] of [
  ["RPT", "real-property-tax"],
  ["How do I get a new business permit?", "business-permit"],
  ["Paano mag-renew ng business permit?", "business-permit-renewal"],
  ["New building permit", "building-permit"],
]) {
  const answer = answerQuestion(query);
  assert.ok(answer.kind === "service", query);
  assert.equal(answer.service.slug, slug, query);
}
const clearance = findAskMatches("What do I need for a barangay clearance?");
assert.equal(clearance.matches.length, 1);
assert.equal(clearance.matches[0].verification?.status, "pending");
assert.equal(findAskMatches("BIR").matches[0].href, "/barangays/zonal-values");
const possible = findAskMatches("BPLO");
assert.equal(possible.possible, true);
assert.equal(possible.matches[0].type, "office");
assert.deepEqual(findAskMatches("ordinance 9999999-9999").matches, []);
assert.equal(
  findAskMatches("ordinance 05-2026").matches[0].type,
  "legislative",
);

assert.equal(searchRecords(searchIndex, "05-2026")[0]?.type, "legislative");
for (const [query, year] of [
  ["COA 2025", "2025"],
  ["municipal deficit 2019", "2019"],
  ["assets 2003", "2003"],
  ["kita at gastos 2024", "2024"],
  ["COA audit opinion 2025", "2025"],
  ["qualified audit findings 2022", "2022"],
  ["unmodified opinion 2023", "2023"],
  ["cash flow 2025", "2025"],
  ["cash flow 2007", "2007"],
  ["barangay finances 2025", "2025"],
]) {
  assert.equal(
    searchRecords(searchIndex, query)[0]?.href,
    `/transparency/coa-${year}`,
    query,
  );
}
assert.deepEqual(searchRecords(searchIndex, "ordinance 9999999-9999"), []);
assert.deepEqual(searchRecords(searchIndex, "???"), []);
assert.equal(
  searchRecords(searchIndex, "PhilGEPS")[0]?.href,
  "/transparency/procurement",
);
assert.equal(searchRecords(searchIndex, "privacy policy")[0]?.href, "/privacy");
assert.equal(searchRecords(searchIndex, "terms of use")[0]?.href, "/about");
// Accent-free queries must still find Biñan across site search, resolutions, and Ask.
assert.ok(
  searchRecords(searchIndex, "Binan").some(
    (record) => record.href === "/barangays/binan",
  ),
);
assert.ok(
  searchRecords(searchIndex, "Binan").some(
    (record) => record.href === "/resolutions/resolution-no-123-2026",
  ),
);
assert.equal(
  searchRecordsRanked(searchIndex, "Barangay Binan", 4, 30)[0]?.href,
  "/barangays/binan",
);
assert.equal(foldAccents("Biñan"), "binan");
assert.deepEqual(highlightSegments("Barangay Biñan", "Binan"), [
  { text: "Barangay ", match: false },
  { text: "Biñan", match: true },
]);
assert.deepEqual(
  highlightSegments(
    "Business Permit (New Application)",
    "How do I get a business permit?",
  ),
  [
    { text: "Business", match: true },
    { text: " ", match: false },
    { text: "Permit", match: true },
    { text: " (New Application)", match: false },
  ],
);
const tricycleOrdinance = searchRecords(searchIndex, "05-2026")[0];
assert.equal(
  tricycleOrdinance?.title,
  "Temporary emergency fare matrix for motorized tricycles",
);
assert.equal(tricycleOrdinance?.meta, "Municipal Ordinance No. 05-2026");

// Blank or whitespace LLM_MODEL values must fall back to the default model.
assert.equal(resolveLlmModel(undefined), DEFAULT_LLM_MODEL);
assert.equal(resolveLlmModel(""), DEFAULT_LLM_MODEL);
assert.equal(resolveLlmModel("   "), DEFAULT_LLM_MODEL);
assert.equal(resolveLlmModel(" gemini-2.5-flash "), "gemini-2.5-flash");
assert.equal(resolveLlmModel(" gemini-3.6-flash ", true), DEFAULT_LLM_MODEL);
assert.equal(resolveLlmModel("gemini-3.6-flash", false), "gemini-3.6-flash");
assert.equal(resolveLlmModel("gemini-2.5-flash", true), "gemini-2.5-flash");

// Weather observation time is always interpreted in Asia/Manila even on non-PHT hosts.
const observation = Date.parse("2026-12-21T06:00:00Z");
assert.equal(
  observedAt("2026-12-21T14:00", observation),
  "Live · as of 2:00 PM PHT",
);
assert.equal(
  observedAt("2026-12-21T06:00:00Z", observation),
  "Live · as of 2:00 PM PHT",
);
assert.match(
  observedAt("2026-12-21T14:00", observation + 3_600_000),
  /^Older observation .*2026/,
);
assert.doesNotMatch(observedAt("invalid", observation), /Live/);

// Consultation windows follow Asia/Manila (+08:00) calendar days.
const sampleConsultation = { opensAt: "2026-10-10", closesAt: "2026-10-15" };
assert.equal(
  getConsultationStatus(
    sampleConsultation,
    new Date("2026-10-09T15:59:59.000Z"),
  ),
  "upcoming",
);
assert.equal(
  getConsultationStatus(
    sampleConsultation,
    new Date("2026-10-09T16:00:00.000Z"),
  ),
  "open",
);
assert.equal(
  getConsultationStatus(
    sampleConsultation,
    new Date("2026-10-15T15:59:59.000Z"),
  ),
  "open",
);
assert.equal(
  getConsultationStatus(
    sampleConsultation,
    new Date("2026-10-15T16:00:00.000Z"),
  ),
  "closed",
);

// Date and peso formatting guard against impossible dates and preserve centavos.
assert.equal(formatLongDate("2026-02-31"), "2026-02-31");
assert.equal(formatMonthYear("2026-02-31"), "2026-02-31");
assert.equal(formatPesos(100), "₱100");
assert.equal(formatPesos(100.5), "₱100.50");

// Suggestion/correction helpers stay on-site, sanitize inputs, and neutralize mentions/fences.
assert.equal(resolveCorrectionsEmail(" not-an-email "), undefined);
assert.equal(
  resolveCorrectionsEmail(" corrections@example.org "),
  "corrections@example.org",
);
assert.equal(resolveCorrectionsRepo("custom/inbox"), "custom/inbox");
assert.equal(
  resolveCorrectionsRepo("../evil/path"),
  "rswlljms/betterpagsanjan",
);
assert.match(
  correctionReviewNotice(" rswlljms/betterpagsanjan-feedback "),
  /privately/,
);
for (const repo of [undefined, "../evil/path", "custom/inbox"]) {
  assert.match(correctionReviewNotice(repo), /publicly visible/);
}
assert.equal(
  getSuggestionHref({
    subject: "Barangay Clearance",
    path: "/services/barangay-clearance",
    kind: "verification",
  }),
  "/suggest?subject=Barangay+Clearance&path=%2Fservices%2Fbarangay-clearance&kind=verification",
);
assert.equal(
  getSuggestionHref({
    subject: "Barangay Clearance",
    path: "//evil.example/phish",
  }),
  "/suggest?subject=Barangay+Clearance",
);
assert.equal(
  searchRecords(searchIndex, "suggest a correction")[0]?.href,
  "/suggest",
);
const spamCheck = validateCorrectionSubmission({
  subject: "Spam",
  details: "Buy cheap links now!!",
  website: "https://spam.example",
});
assert.deepEqual(spamCheck, { ok: true, spam: true });
const badUrlCheck = validateCorrectionSubmission({
  subject: "Barangay Clearance",
  details: "Official notice lists fee as PHP 50.",
  sourceUrl: "javascript:alert(1)",
});
assert.equal(badUrlCheck.ok, false);
const validCheck = validateCorrectionSubmission({
  kind: "verification",
  subject: "Barangay Clearance @admin",
  pagePath: "/services/barangay-clearance",
  details: "Posted at hall ```\n@everyone check #1",
  sourceName: "Barangay `Notice`",
  sourceUrl: "https://www.pagsanjanlaguna.com/citizenscharter",
});
assert.ok(validCheck.ok && !validCheck.spam);
const formattedIssue = formatCorrectionIssue(validCheck.data);
assert.doesNotMatch(formattedIssue.title, /@admin/);
assert.doesNotMatch(formattedIssue.body, /@everyone/);
assert.equal(formattedIssue.body.split("```").length, 3);

// Bid and award publication years can differ, even on a single purchase.
const procurement = (query: string) => findNotices(new URLSearchParams(query));
const feeding = procurement("q=11489059&year=2024");
assert.equal(feeding.count, 1);
assert.equal(feeding.results[0].record.sourceRows.length, 5);
assert.equal(feeding.results[0].amount, 1_079_998.1);
assert.equal(feeding.results[0].record.awards.length, 1);
const supplier = procurement("view=awards&q=costimiano+11489059&year=2025");
assert.equal(supplier.results[0].reference, "5358627");
assert.equal(supplier.results[0].amount, 1_078_588.5);
assert.equal(procurement("view=awards&q=7186481").count, 2);
assert.equal(procurement("q=8686767").results[0].record.publications.length, 2);
assert.equal(
  procurement("view=awards&q=5180896").results[0].record.bidRef,
  null,
);
assert.equal(procurement("view=awards&q=3776617").results[0].amount, null);
assert.equal(procurement("view=awards&status=Cancelled").count, 4);
assert.equal(procurement("status=Unavailable&year=2025").count, 28);
assert.equal(procurement("view=awards&year=2026").count, 0);
assert.equal(
  procurement("year=2026&type=Civil+Works&q=binan+12946096").count,
  1,
);
assert.equal(procurement("q=1148905999").count, 0);
assert.equal(procurement("sort=oldest").results[0].publishedOn, "2007-03-29");
assert.equal(procurement("page=2").start, 12);
assert.equal(procurement("page=99999").page, 1);
assert.equal(procurement("sort=amount").results[0].amount, 247_000_000);

const projectResults = (query: string) =>
  findProjects(new URLSearchParams(query));
const directory = projectResults("");
assert.equal(directory.contracts.length, 81);
assert.equal(directory.funding.length, 15);
assert.equal(directory.proposals.length, 7);
assert.equal(
  projectResults("dataset=appropriations&year=2026").funding.length,
  14,
);
assert.equal(projectResults("dataset=implementations").funding.length, 0);
assert.equal(projectResults("dataset=proposals").proposals.length, 7);
assert.equal(projectResults("dataset=proposals").contracts.length, 0);
assert.equal(projectResults("dataset=proposals").funding.length, 0);
assert.equal(
  projectResults("dataset=implementations&year=2026").contracts.length,
  0,
);
assert.equal(
  projectResults("dataset=proposals&q=Layugan").proposals[0]?.proposal?.held,
  true,
);
assert.equal(
  searchRecords(searchIndex, "Layugan Multi-Purpose 2027")[0]?.badge,
  "FY2027 proposal",
);
assert.equal(projectResults("type=flood-control").contracts.length, 23);
assert.equal(projectResults("type=water").contracts.length, 2);
assert.equal(
  projectResults("type=roads&year=2023&status=completed").contracts.length,
  9,
);
assert.equal(
  projectResults("type=roads&year=2023&status=ongoing").contracts.length,
  0,
);
assert.equal(
  projectResults("q=covered+court+binan").contracts[0]?.dpwh?.contractId,
  "24DH0013",
);
assert.equal(
  projectResults("q=22-DH-0013").contracts[0]?.slug,
  "flood-22dh0013-river-control-sta-cruz",
);
assert.equal(
  projectResults("q=protech+pinagsanjan+23dh0051").contracts[0]?.slug,
  "dpwh-23dh0051",
);
assert.equal(
  projectResults("q=P00644366LZ-CW1").contracts[0]?.dpwh?.siteCount,
  9,
);
assert.equal(projectResults("q=25dh0012").contracts[0]?.dpwh?.budgetPhp, null);
assert.equal(projectResults("q=25dh0012").contracts[0]?.status, "cancelled");
assert.equal(projectResults("q=25dh0011").contracts[0]?.status, "completed");
assert.equal(
  projectResults("q=25dh0010").contracts[0]?.dpwh?.progressPercent,
  100,
);
assert.equal(projectResults("q=25dh0017").contracts[0]?.status, "ongoing");
assert.equal(projectResults("q=21dh0053").contracts.length, 0); // Lumban section
assert.equal(projectResults("q=21dh0009").contracts.length, 0); // Cavinti
assert.equal(
  searchRecords(searchIndex, "23DH0051")[0]?.href,
  "/projects/dpwh-23dh0051",
);
assert.equal(
  searchRecords(searchIndex, "24DH0031")[0]?.href,
  "/projects/flood-24dh0031-river-control-pinagsanjan",
);

// BIR Zonal Values coverage across all 16 barangays and Poblacion unsplit rule.
let matchedZonalBarangays = 0;
let matchedZonalEntries = 0;
let unsplitPoblacionBarangays = 0;
for (const barangay of barangays) {
  const info = getBarangayZonalInfo(barangay.slug);
  assert.ok(info, barangay.slug);
  if (barangay.slug === "barangay-i" || barangay.slug === "barangay-ii") {
    unsplitPoblacionBarangays += 1;
    assert.equal(info.matchStatus, "unsplit-poblacion");
    assert.equal(info.entries.length, 33);
  } else {
    matchedZonalBarangays += 1;
    matchedZonalEntries += info.entries.length;
    assert.equal(info.matchStatus, "matched");
    assert.ok(info.entries.length > 0, barangay.slug);
  }
}
assert.equal(matchedZonalBarangays, 14);
assert.equal(matchedZonalEntries, 80);
assert.equal(unsplitPoblacionBarangays, 2);

assert.equal(findZonalEntries(new URLSearchParams()).entries.length, 113);
for (const [key, value] of [
  ["residential", "RR"],
  ["commercial", "CR"],
  ["industrial", "I"],
  ["general-purpose", "GP"],
  ["a1,a50", "agricultural"],
  ["a1-a50", "agricultural"],
  ["a1", "A1"],
  ["a50", "A50"],
]) {
  const result = findZonalEntries(new URLSearchParams({ class: key }));
  assert.equal(result.filters.classFilter, value);
  assert.ok(result.entries.length > 0);
  assert.ok(
    result.entries.every((entry) =>
      value === "agricultural"
        ? entry.landGroup === "agricultural"
        : entry.classification === value,
    ),
  );
}
for (const key of ["constructor", "__proto__", "unknown"]) {
  assert.equal(
    findZonalEntries(new URLSearchParams({ class: key })).entries.length,
    113,
  );
}
assert.equal(
  findZonalEntries(new URLSearchParams("barangay=anibong&class=CR")).entries
    .length,
  0,
);
assert.equal(
  findZonalEntries(new URLSearchParams("barangay=dingin&class=RR")).entries
    .length,
  0,
);
assert.equal(
  findZonalEntries(new URLSearchParams("barangay=layugan&class=RR")).entries
    .length,
  0,
);
const poblacionZonal = findZonalEntries(
  new URLSearchParams("barangay=barangay-i"),
);
assert.equal(poblacionZonal.barangayInfo?.matchStatus, "unsplit-poblacion");
assert.equal(poblacionZonal.entries.length, 33);
assert.equal(
  findZonalEntries(new URLSearchParams("barangay=barangay-ii")).entries.length,
  33,
);
assert.ok(
  findZonalEntries(new URLSearchParams("q=mabini")).entries.length >= 1,
);
assert.equal(
  searchRecords(searchIndex, "BIR zonal value")[0]?.href,
  "/barangays/zonal-values",
);
assert.deepEqual(searchServices(services, ""), services);
assert.equal(
  findCivicLocations(civicLocations, "", "", "").results.length,
  civicLocations.length,
);
assert.equal(
  findCivicLocations(civicLocations, "Binan", "", "").results[0]?.id,
  "binan-covered-court",
);
assert.equal(
  findCivicLocations(civicLocations, "Municipal Hall", "emergency", "")
    .hiddenByFilter,
  true,
);
assert.equal(
  findCivicLocations(civicLocations, "", "government", "verified").results
    .length,
  2,
);
for (const record of searchIndex) {
  if (record.type === "office")
    assert.equal(record.href, `/government#${record.id}`);
  if (record.type === "location")
    assert.equal(record.href, `/map#${record.id}`);
}

assert.deepEqual(
  verifiedEmergencyContacts,
  emergencyContacts.filter(
    (contact) => contact.verification.status === "verified",
  ),
);
for (const query of [
  "911",
  "Emergency hotlines",
  "Emergency",
  "Pulis",
  "Nasusunog",
  "Binaha",
  "Emergency911",
  "Lindol",
  "Saklolo!",
  "Tulong po!",
  "Tulong po, may aksidente",
  "May aksidente po",
  "Car accident",
  "Hirap huminga",
]) {
  assert.equal(searchRecords(searchIndex, query)[0]?.href, "/emergency");
  assert.equal(findAskMatches(query).emergency, true);
}

const mixed = emergencyMatches("Fire safety fee for business permit");
assert.equal(mixed[0]?.href, "/emergency");
assert.ok(mixed.some((record) => record.href === "/services/business-permit"));
assert.ok(
  mixed.slice(1).every((record) => record.verification?.status === "verified"),
);
assert.equal(isEmergencyQuery("Building permit para sa bahay"), false);
assert.equal(isEmergencyQuery("Tulong sa nakatatanda"), false);
assert.equal(isEmergencyQuery("Help me find a certificate"), false);
assert.equal(isEmergencyQuery("Baha! Emergency?"), true);
assert.equal(isEmergencyQuery("Tumawag sa 911."), true);

// Pending reporting guides must retain their verification metadata in search.
const trafficGuide = searchIndex.find(
  (record) => record.id === "report-traffic",
);
assert.equal(trafficGuide?.verification?.status, "pending");

// No provider call should be required for an emergency response.
async function checkEmergencyResponse() {
  const response = await POST(
    new Request("http://localhost/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "Emergency hotlines" }),
    }),
  );
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.emergency, true);
  assert.equal(data.reply, null);
  assert.deepEqual(
    data.matches.map((match: { href: string }) => match.href),
    ["/emergency"],
  );
  console.log("Discovery and emergency checks passed.");
}
void checkEmergencyResponse();
