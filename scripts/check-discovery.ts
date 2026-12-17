import assert from "node:assert/strict";
import { isEmergencyQuery } from "../lib/ask";
import { services } from "../data/services";
import {
  emergencyContacts,
  verifiedEmergencyContacts,
} from "../data/emergency/contacts";
import { emergencyMatches, searchIndex, searchRecords } from "../lib/search";
import { searchServices } from "../lib/search-match";
import { POST } from "../app/api/ask/route";

const questions = [
  ["How do I get a business permit?", "business-permit"],
  ["I need a birth certificate.", "birth-certificate"],
  ["Where can I pay real property tax?", "real-property-tax"],
  ["What documents do I need for a barangay clearance?", "barangay-clearance"],
  ["How can I apply for senior citizen assistance?", "senior-citizen-id"],
  ["Paano kumuha ng birth certificate?", "birth-certificate"],
  ["Saan magbabayad ng amilyar?", "real-property-tax"],
  ["Sertipiko ng kapanganakan", "birth-certificate"],
  ["Renew business permit", "business-permit-renewal"],
];

for (const [query, slug] of questions) {
  assert.equal(
    searchRecords(searchIndex, query)[0]?.href,
    `/services/${slug}`,
    query,
  );
  assert.equal(searchServices(services, query)[0]?.slug, slug, query);
}
assert.equal(searchRecords(searchIndex, "05-2026")[0]?.type, "legislative");
for (const [query, year] of [
  ["COA 2025", "2025"],
  ["municipal deficit 2019", "2019"],
  ["assets 2003", "2003"],
  ["kita at gastos 2024", "2024"],
]) {
  assert.equal(
    searchRecords(searchIndex, query)[0]?.href,
    `/transparency/coa-${year}`,
    query,
  );
}
assert.deepEqual(searchRecords(searchIndex, "ordinance 9999999-9999"), []);
assert.deepEqual(searchRecords(searchIndex, "???"), []);
assert.deepEqual(searchServices(services, ""), services);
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
]) {
  assert.equal(searchRecords(searchIndex, query)[0]?.href, "/emergency");
}

const mixed = emergencyMatches("Fire safety fee for business permit");
assert.equal(mixed[0]?.href, "/emergency");
assert.ok(mixed.some((record) => record.href === "/services/business-permit"));
assert.ok(
  mixed.slice(1).every((record) => record.verification?.status === "verified"),
);
assert.equal(isEmergencyQuery("Building permit para sa bahay"), false);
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
