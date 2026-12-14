import { LAST_CHECKED } from "@/data/sources";
import type { GovernmentOffice } from "@/types/civic";

const CHARTER_PDF =
  "https://www.pagsanjanlaguna.com/charter_documents/1791773600_6acc4ba076ef8.pdf";

/**
 * Directory of municipal offices (AGENTS.md §21).
 *
 * Entries cover the standard municipal offices under the Local Government
 * Code (RA 7160) and offices published in the 2026 Pagsanjan Citizen's
 * Charter. Contact numbers, emails, addresses, and office hours are added
 * only when published in an authoritative source — never invented
 * (AGENTS.md §14).
 */
export const offices: GovernmentOffice[] = [
  {
    id: "office-of-the-mayor",
    name: "Office of the Municipal Mayor",
    group: "executive",
    description:
      "Heads the municipal government, executes laws and ordinances, and oversees municipal administration, programs, and services. The 2026 Citizen's Charter covers Mayor's Clearances, appointment scheduling, document receiving, plaza use, civil wedding schedules, and event-equipment borrowing.",
    statutoryBasis: "Local Government Code of 1991 (RA 7160)",
    verification: {
      status: "pending",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl: `${CHARTER_PDF}#page=13`,
      note: "Services and mandate are confirmed in the 2026 Citizen's Charter (printed pp. 12–18, PDF pp. 13–19), but the charter does not publish a direct phone number, email, or office hours for this office. Use the Municipal Hall trunkline above and confirm details with the office.",
    },
  },
  {
    id: "office-of-the-vice-mayor",
    name: "Office of the Municipal Vice Mayor",
    group: "legislative",
    description:
      "Presides over the Sangguniang Bayan and acts as the second-highest municipal executive official. The 2026 Citizen's Charter lists tricycle franchise permits and guarantee letters under this office.",
    statutoryBasis: "Local Government Code of 1991 (RA 7160)",
    phone: "(049) 546-6380",
    email: "pagsanjanovm@gmail.com",
    verification: {
      status: "verified",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl: `${CHARTER_PDF}#page=25`,
      verifiedAt: "2026-12-14",
      note: "Phone and email verified from the 2026 Citizen's Charter, Office of the Vice Mayor Feedback and Complaints section, printed p. 24 (PDF p. 25). Office hours are not published in the charter.",
    },
  },
  {
    id: "sangguniang-bayan",
    name: "Sangguniang Bayan (Municipal Council)",
    group: "legislative",
    description:
      "The municipal legislative body, presided over by the Vice Mayor. Enacts ordinances, approves resolutions, accredits civil society organizations, reviews barangay budgets, and appropriates municipal funds.",
    statutoryBasis: "Local Government Code of 1991 (RA 7160)",
    phone: "(049) 546-6380",
    email: "sbpagsanjan@yahoo.com",
    verification: {
      status: "verified",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl: `${CHARTER_PDF}#page=36`,
      verifiedAt: "2026-12-14",
      note: "Phone and email verified from the 2026 Citizen's Charter, Office of the Sangguniang Bayan Feedback and Complaints Mechanism, printed p. 35 (PDF p. 36). Also receives online inquiries at pagsanjanlaguna.com/contact. Office hours and session schedules are not published in the charter.",
    },
  },
  {
    id: "municipal-treasurer",
    name: "Municipal Treasurer's Office",
    group: "finance",
    description:
      "Collects local taxes, fees, and charges — including community tax certificates, real property tax, and tax clearances — and keeps municipal funds. The 2026 Citizen's Charter places new and renewal business permit processing at this office.",
    statutoryBasis: "Local Government Code of 1991 (RA 7160)",
    services: [
      "business-permit",
      "business-permit-renewal",
      "real-property-tax",
    ],
    verification: {
      status: "pending",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl: `${CHARTER_PDF}#page=145`,
      note: "The 2026 Citizen's Charter (printed pp. 144–154, PDF pp. 145–155) confirms this office collects local taxes and processes business permits, but does not publish a direct phone number, email, or office hours.",
    },
  },
  {
    id: "municipal-assessor",
    name: "Municipal Assessor's Office",
    group: "finance",
    description:
      "Appraises and assesses real property within the municipality for taxation purposes, issues certified true copies of tax declarations and certificates of no improvement, and handles re-assessments.",
    statutoryBasis: "Local Government Code of 1991 (RA 7160)",
    verification: {
      status: "pending",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl: `${CHARTER_PDF}#page=156`,
      note: "The 2026 Citizen's Charter (printed pp. 155–175, PDF pp. 156–176) confirms this office's assessment and tax-declaration services, but does not publish a direct phone number, email, or office hours.",
    },
  },
  {
    id: "municipal-accounting",
    name: "Municipal Accounting Office",
    group: "finance",
    description:
      "Processes disbursement vouchers, payroll, cash-advance liquidations, collections, remittances, barangay financial transactions, and accounting submissions to the Commission on Audit.",
    statutoryBasis: "Local Government Code of 1991 (RA 7160)",
    email: "acctg.lgupagsanjan@gmail.com",
    verification: {
      status: "verified",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl: `${CHARTER_PDF}#page=144`,
      verifiedAt: "2026-12-14",
      note: "Email verified from the 2026 Citizen's Charter, Municipal Accounting Office Feedback and Complaints Mechanism, printed p. 143 (PDF p. 144). Phone number and office hours are not published in the charter.",
    },
  },
  {
    id: "bac",
    name: "Bids and Awards Committee (BAC)",
    group: "finance",
    description:
      "Oversees municipal procurement for goods, infrastructure, and consultancy services, including supplier/contractor accreditation and issuance of bidding documents.",
    phone: "0968-517-3756",
    email: "pagsanjan.bac@gmail.com",
    verification: {
      status: "verified",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl: `${CHARTER_PDF}#page=361`,
      verifiedAt: "2026-12-14",
      note: "Mobile number and email verified from the 2026 Citizen's Charter, Bids and Awards Committee Feedback and Complaints Mechanism, printed p. 360 (PDF p. 361). Office hours are not published in the charter.",
    },
  },
  {
    id: "business-permits-and-licensing",
    name: "Business Permits and Licensing Office",
    group: "administration",
    description:
      "Standard municipal office for business permitting. The 2026 Citizen's Charter places business permit processing at the Municipal Treasurer's Office, while other charter sections and the portal's forms filter reference a BPLO; whether Pagsanjan maintains a separate BPLO counter has not yet been verified.",
    verification: {
      status: "pending",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl: `${CHARTER_PDF}#page=155`,
      note: "The 2026 Citizen's Charter names the Municipal Treasurer's Office as the processing office for new and renewal business permits (printed p. 154, PDF p. 155), while MENRO requirement tables (printed pp. 273–276) and the portal's forms filter cite BPLO. Separate BPLO contacts and hours remain unverified.",
    },
  },
  {
    id: "municipal-civil-registrar",
    name: "Municipal Civil Registrar's Office",
    group: "administration",
    description:
      "Registers vital events — births, marriages, and deaths — processes marriage licenses and civil-registry corrections, and issues local certified true copies.",
    statutoryBasis: "Local Government Code of 1991 (RA 7160)",
    services: [
      "birth-certificate",
      "marriage-certificate",
      "death-certificate",
    ],
    phone: "(049) 539-3876",
    email: "municipalcivilreg@gmail.com",
    verification: {
      status: "verified",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl: `${CHARTER_PDF}#page=86`,
      verifiedAt: "2026-12-14",
      note: "Phone and email verified from the 2026 Citizen's Charter, Municipal Civil Registrar's Office Feedback and Complaints Mechanism, printed p. 85 (PDF p. 86). Office hours are not published in the charter.",
    },
  },
  {
    id: "rural-health-unit",
    name: "Municipal Health Office / Rural Health Unit",
    group: "health-social",
    description:
      "Provides primary health care: general consultations, maintenance medications, immunization, maternal and birthing home services, TB DOTS, animal bite treatment, and local health programs.",
    statutoryBasis: "Local Government Code of 1991 (RA 7160)",
    services: ["health-services"],
    phone: "(049) 539-3110",
    email: "pagsanjanrhu_laguna@yahoo.com",
    verification: {
      status: "verified",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl: `${CHARTER_PDF}#page=224`,
      verifiedAt: "2026-12-14",
      note: "Phone and email verified from the 2026 Citizen's Charter, Municipal Health Office Feedback and Complaints Mechanism, printed p. 223 (PDF p. 224). General clinic hours and street address are not published in the charter; some clinics list specific schedules (such as DOTS specimen intake Mon–Thu 8:00 AM–11:00 AM, printed p. 192).",
    },
  },
  {
    id: "mswdo",
    name: "Municipal Social Welfare and Development Office",
    group: "health-social",
    description:
      "Implements social protection programs — including AICS medical and burial assistance, PWD and solo-parent support, and senior citizen ID issuance through the Office for Senior Citizens Affairs (OSCA).",
    statutoryBasis: "Local Government Code of 1991 (RA 7160)",
    services: ["senior-citizen-id"],
    email: "mswdopagsanjan@gmail.com",
    verification: {
      status: "verified",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl: `${CHARTER_PDF}#page=248`,
      verifiedAt: "2026-12-14",
      note: "Email and social-protection services (including OSCA senior citizen ID issuance) verified from the 2026 Citizen's Charter, MSWDO section, printed pp. 224–247 (PDF pp. 225–248). Phone number and office hours are not published in the charter.",
    },
  },
  {
    id: "mpdo",
    name: "Municipal Planning and Development Office",
    group: "administration",
    description:
      "Prepares integrated development plans, issues zoning and locational clearances, coordinates municipal development programs, and monitors projects.",
    statutoryBasis: "Local Government Code of 1991 (RA 7160)",
    phone: "0923-448-5943",
    email: "pagsanjanmpdo@gmail.com",
    verification: {
      status: "verified",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl: `${CHARTER_PDF}#page=63`,
      verifiedAt: "2026-12-14",
      note: "Mobile number and email verified from the 2026 Citizen's Charter, MPDO Feedback and Complaints Mechanism, printed p. 62 (PDF p. 63). Office hours are not published in the charter.",
    },
  },
  {
    id: "municipal-engineering",
    name: "Municipal Engineering Office",
    group: "administration",
    description:
      "Provides engineering services for municipal infrastructure, public works, road and bridge maintenance, infrastructure inspections, and repair evaluations.",
    statutoryBasis: "Local Government Code of 1991 (RA 7160)",
    phone: "+63 915-813-1931",
    email: "lgupagsanjan.engineering24@gmail.com",
    verification: {
      status: "verified",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl: `${CHARTER_PDF}#page=336`,
      verifiedAt: "2026-12-14",
      note: "Mandate and infrastructure services verified from the 2026 Citizen's Charter, printed pp. 278–286 (PDF pp. 279–287), headed by Municipal Engineer and Building Official Engr. Michael A. Torralba. Mobile number and email are published in the charter's Office of the Building Official contact block (printed p. 335, PDF p. 336), which lists the Pagsanjan Municipal Engineering Office email and Facebook page. Office hours are not published in the charter.",
    },
  },
  {
    id: "building-official",
    name: "Office of the Building Official",
    group: "administration",
    description:
      "Issues building, occupancy, demolition, sign, excavation, and mechanical permits and enforces the National Building Code within the municipality.",
    statutoryBasis: "National Building Code of the Philippines (PD 1096)",
    services: ["building-permit"],
    phone: "+63 915-813-1931",
    email: "lgupagsanjan.engineering24@gmail.com",
    verification: {
      status: "verified",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl: `${CHARTER_PDF}#page=336`,
      verifiedAt: "2026-12-14",
      note: "Building permit services, mobile number, and email verified from the 2026 Citizen's Charter, Office of the Building Official section, printed pp. 287–335 (PDF pp. 288–336). Office hours are not published in the charter.",
    },
  },
  {
    id: "menro",
    name: "Municipal Environment and Natural Resources Office (MENRO)",
    group: "administration",
    description:
      "Implements local environmental laws, solid waste management compliance assistance, environmental clearances and permits to operate, tree-cutting No Objection Certificates, and environmental complaint handling.",
    statutoryBasis: "Local Government Code of 1991 (RA 7160) · RA 9003",
    address: "National Highway, Barangay San Isidro, Pagsanjan, Laguna",
    phone: "0918-267-2649",
    email: "pagsanjanmenro@gmail.com",
    officeHours: "8:00 AM – 5:00 PM (days not specified in charter)",
    verification: {
      status: "verified",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl: `${CHARTER_PDF}#page=278`,
      verifiedAt: "2026-12-14",
      note: "Address, office hours (8:00am - 5:00pm), phone, email, and complaint mechanism verified from the 2026 Citizen's Charter, MENRO section, printed pp. 270–277 (PDF pp. 271–278).",
    },
  },
  {
    id: "gso",
    name: "Municipal General Services Office (GSO)",
    group: "administration",
    description:
      "Handles procurement support, supply and property management, maintenance of municipal facilities and equipment, and GSO Streetlights contact inquiries.",
    statutoryBasis: "Local Government Code of 1991 (RA 7160)",
    email: "gsopagsanjanlgu@gmail.com",
    verification: {
      status: "verified",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl: `${CHARTER_PDF}#page=93`,
      verifiedAt: "2026-12-14",
      note: "Mandate and email verified from the 2026 Citizen's Charter, General Services Office section, printed pp. 86–92 (PDF pp. 87–93), whose contact block is labeled “General Services Office/GSO Streetlights.” Phone number and office hours are not published in the charter.",
    },
  },
  {
    id: "municipal-agriculture",
    name: "Municipal Agriculture Office",
    group: "administration",
    description:
      "Promotes local agricultural growth and delivers farmer, livestock, and agricultural support services across Pagsanjan.",
    statutoryBasis: "Local Government Code of 1991 (RA 7160)",
    phone: "(049) 539-3171",
    email: "pagsanjanagricultureoffice@gmail.com",
    verification: {
      status: "verified",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl: `${CHARTER_PDF}#page=270`,
      verifiedAt: "2026-12-14",
      note: "Phone and email verified from the 2026 Citizen's Charter, Municipal Agriculture Office Feedback and Complaints Mechanism, printed p. 269 (PDF p. 270). Office hours are not published in the charter.",
    },
  },
  {
    id: "municipal-tourism",
    name: "Municipal Tourism, Culture and Arts Office",
    group: "administration",
    description:
      "Supports tourism assistance, cultural and heritage preservation, research/interview requests, and boatmen welfare benefit processing.",
    email: "pagsanjantourismoffice2020@gmail.com",
    verification: {
      status: "verified",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl: `${CHARTER_PDF}#page=349`,
      verifiedAt: "2026-12-14",
      note: "Email and services verified from the 2026 Citizen's Charter, Municipal Tourism, Culture and Arts Office section, printed pp. 336–348 (PDF pp. 337–349). Phone number and office hours are not published in the charter.",
    },
  },
  {
    id: "hrmo",
    name: "Human Resource Management Office (HRMO)",
    group: "administration",
    description:
      "Manages municipal personnel administration, employment records, leave applications, and human-resource services.",
    phone: "(049) 801-4449",
    email: "hrmopagsanjan@gmail.com",
    verification: {
      status: "verified",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl: `${CHARTER_PDF}#page=53`,
      verifiedAt: "2026-12-14",
      note: "Phone and email verified from the 2026 Citizen's Charter, HRMO Contact Information, printed p. 52 (PDF p. 53). Office hours are not published in the charter.",
    },
  },
  {
    id: "mdrrmo",
    name: "Municipal Disaster Risk Reduction and Management Office (MDRRMO)",
    group: "safety",
    description:
      "Leads disaster preparedness, response, ambulance/medical transport requests, DRRM training, and early warning operations. Portal emergency hotlines: 0918-208-9305 and 0995-964-8402. For life-threatening emergencies, call 911 first.",
    statutoryBasis:
      "Philippine Disaster Risk Reduction and Management Act of 2010 (RA 10121)",
    phone: "0918-208-9305",
    email: "pagsanjanmdrrmo3@gmail.com",
    verification: {
      status: "verified",
      sourceId: "pagsanjan-citizens-charter",
      sourceUrl: `${CHARTER_PDF}#page=367`,
      verifiedAt: "2026-12-14",
      note: "Mobile hotline (0918-208-9305) and email verified from the 2026 Citizen's Charter, MDRRMO Feedback and Complaints Mechanism, printed p. 366 (PDF p. 367). The official portal emergency directory also lists 0995-964-8402 (re-checked December 14, 2026). For emergencies, call 911 first.",
    },
  },
];

export function getOffice(id: string): GovernmentOffice | undefined {
  return offices.find((office) => office.id === id);
}

export const LAST_CHECKED_LABEL = LAST_CHECKED;
