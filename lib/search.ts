import { proposalDatasets } from "@/data/projects/proposals";
import { barangays } from "@/data/barangays/barangays";
import { announcements } from "@/data/announcements";
import { consultations } from "@/data/consultations";
import { offices } from "@/data/government/offices";
import { officials } from "@/data/government/officials";
import { reportingCategories } from "@/data/reporting";
import { legislativeDocuments } from "@/data/legislative/documents";
import { civicLocations } from "@/data/locations/locations";
import { projects } from "@/data/projects/projects";
import { getServiceCategory, services } from "@/data/services";
import { transparencyRecords } from "@/data/transparency/records";
import { formatBarangayName, formatLongDate } from "@/lib/format";

import type { Verification } from "@/types/civic";
import { searchRecordsRanked } from "./search-match";
export {
  highlightSegments,
  searchRecords,
  searchRecordsRanked,
  type HighlightSegment,
} from "./search-match";

export type SearchResultType =
  | "service"
  | "office"
  | "official"
  | "barangay"
  | "legislative"
  | "project"
  | "transparency"
  | "location"
  | "consultation"
  | "page";

export interface SearchRecord {
  id: string;
  title: string;
  type: SearchResultType;
  description: string;
  href: string;
  keywords: string[];
  badge?: string;
  documentNumber?: string;
  held?: boolean;
  /** Quiet factual context line shown under the snippet (e.g. office, ordinance no.). */
  meta?: string;
  verification?: Pick<Verification, "status" | "verifiedAt">;
}

function formatDocumentNumber(value: string): string {
  if (value !== value.toUpperCase()) return value;
  return value
    .toLowerCase()
    .replace(/\b([a-z])/g, (letter) => letter.toUpperCase());
}

const pageRecords: SearchRecord[] = [
  {
    id: "page-services",
    title: "Services",
    type: "page",
    description:
      "Find Pagsanjan government services — permits, certificates, taxes, and assistance — explained in plain language.",
    href: "/services",
    keywords: [
      "permit",
      "clearance",
      "certificate",
      "fees",
      "requirements",
      "office",
      "service finder",
    ],
  },
  {
    id: "page-government",
    title: "Government directory",
    type: "page",
    description:
      "Municipal offices, their functions, and how to reach the responsible offices in Pagsanjan.",
    href: "/government",
    keywords: [
      "offices",
      "mayor",
      "sanggunian",
      "directory",
      "departments",
      "municipal hall",
    ],
  },
  {
    id: "page-barangays",
    title: "Barangays",
    type: "page",
    description: "Directory of the barangays of Pagsanjan, Laguna.",
    href: "/barangays",
    keywords: ["barangay", "directory", "villages", "districts"],
  },
  {
    id: "page-zonal-values",
    title: "BIR Zonal Values",
    type: "page",
    description:
      "Look up BIR Department Order No. 018-2020 land zonal values per square meter across Pagsanjan's 16 barangays.",
    href: "/barangays/zonal-values",
    keywords: [
      "BIR",
      "zonal value",
      "zonal values",
      "land value",
      "DO 018-2020",
      "RDO 55",
      "property tax",
      "capital gains",
      "barangay",
      "Poblacion",
    ],
  },
  {
    id: "page-announcements",
    title: "Announcements",
    type: "page",
    description:
      "Announcements, advisories, and public notices sourced from official channels.",
    href: "/announcements",
    keywords: ["news", "advisory", "notice", "bulletin", "updates", "events"],
  },
  {
    id: "page-transparency",
    title: "Transparency",
    type: "page",
    description:
      "Municipal finances, cash flows, COA audit opinions and findings, combined barangay finances, procurement, and local budget ordinances for Pagsanjan.",
    href: "/transparency",
    keywords: [
      "budget",
      "procurement",
      "financial",
      "documents",
      "audit",
      "coa",
      "audit opinion",
      "audit findings",
      "cash flow",
      "barangay finances",
      "open data",
    ],
  },
  {
    id: "page-procurement",
    title: "Procurement explorer",
    type: "transparency",
    description:
      "Find PhilGEPS bid notices, approved budgets, suppliers and award amounts for the Municipality of Pagsanjan.",
    href: "/transparency/procurement",
    keywords: [
      "bids",
      "awards",
      "bidding",
      "contracts",
      "tenders",
      "contractors",
      "purchases",
      "pagbili",
      "kontrata",
    ],
    badge: "Transparency",
  },
  {
    id: "page-ordinances",
    title: "Ordinances",
    type: "page",
    description: "Searchable public index of Pagsanjan municipal ordinances.",
    href: "/ordinances",
    keywords: ["ordinance", "legislation", "law", "sangguniang bayan"],
  },
  {
    id: "page-resolutions",
    title: "Resolutions",
    type: "page",
    description: "Searchable public index of Pagsanjan municipal resolutions.",
    href: "/resolutions",
    keywords: ["resolution", "legislation", "sangguniang bayan"],
  },
  {
    id: "page-projects",
    title: "Projects",
    type: "page",
    description:
      "Browse DPWH contracts, national GAA appropriations, and FY2027 NEP vs. House Bill proposed projects in Pagsanjan.",
    href: "/projects",
    keywords: [
      "infrastructure",
      "programs",
      "ongoing",
      "completed",
      "flood control",
      "FY2027",
      "NEP",
      "House Bill",
      "HB 10858",
      "proposals",
    ],
  },
  {
    id: "page-consultations",
    title: "Public consultations",
    type: "page",
    description:
      "Consultation notices with opening dates, official documents, and how to participate through official channels.",
    href: "/consultations",
    keywords: [
      "consultation",
      "public hearing",
      "participation",
      "feedback",
      "ordinance draft",
      "notice",
    ],
  },
  {
    id: "page-report",
    title: "Report a community issue",
    type: "page",
    description:
      "Guide to reporting road damage, flooding, garbage, streetlights, and other concerns through official channels. BetterPagsanjan does not receive reports.",
    href: "/report",
    keywords: [
      "report",
      "complaint",
      "road damage",
      "flooding",
      "drainage",
      "garbage",
      "streetlight",
      "traffic",
      "barangay",
      "municipal hall",
    ],
  },
  {
    id: "page-statistics",
    title: "Statistics",
    type: "page",
    description:
      "Pagsanjan statistics with sources: population, geography, and more.",
    href: "/statistics",
    keywords: [
      "population",
      "census",
      "demographics",
      "data",
      "figures",
      "psa",
    ],
  },
  {
    id: "page-emergency",
    title: "Emergency information",
    type: "page",
    description:
      "Emergency hotlines, disaster preparedness guides, and safety information for Pagsanjan.",
    href: "/emergency",
    keywords: [
      "emergency",
      "hotline",
      "disaster",
      "typhoon",
      "bagyo",
      "flood",
      "baha",
      "evacuation",
      "911",
      "mdrrmo",
      "safety",
      "earthquake",
    ],
  },
  {
    id: "page-tourism",
    title: "Explore Pagsanjan",
    type: "page",
    description:
      "Pagsanjan's falls, rivers, history, and heritage — with sources.",
    href: "/tourism",
    keywords: [
      "tourism",
      "falls",
      "pagsanjan gorge",
      "rapids",
      "shooting the rapids",
      "history",
      "heritage",
      "travel",
      "visit",
    ],
  },
  {
    id: "page-map",
    title: "Civic map",
    type: "page",
    description:
      "Interactive map of government, emergency, health, and community locations in Pagsanjan.",
    href: "/map",
    keywords: ["map", "locations", "facilities", "evacuation centers"],
  },
  {
    id: "page-suggest",
    title: "Suggest a correction",
    type: "page",
    description:
      "Submit outdated civic details, official sources for pending pages, or improvement suggestions to BetterPagsanjan without an account.",
    href: "/suggest",
    keywords: [
      "suggest",
      "suggestion",
      "correction",
      "feedback",
      "fix",
      "update",
      "wrong info",
      "outdated",
      "pending verification",
      "submit source",
    ],
  },
  {
    id: "page-about",
    title: "About",
    type: "page",
    description:
      "What BetterPagsanjan is, what it is not, terms of use, and how information is verified.",
    href: "/about",
    keywords: [
      "about",
      "independent",
      "project",
      "mission",
      "contact",
      "terms",
      "terms of use",
      "disclaimer",
      "license",
    ],
  },
  {
    id: "page-privacy",
    title: "Privacy notice",
    type: "page",
    description:
      "No accounts, no cookies, and no tracking — plus how Ask BetterPagsanjan, live weather, map tiles, and offline caching handle technical data.",
    href: "/privacy",
    keywords: [
      "privacy",
      "privacy policy",
      "cookies",
      "tracking",
      "personal information",
      "gemini",
      "data privacy",
      "offline cache",
    ],
  },
  {
    id: "page-sources",
    title: "Sources",
    type: "page",
    description:
      "The source registry behind BetterPagsanjan's civic information.",
    href: "/sources",
    keywords: ["sources", "references", "attribution", "citations", "registry"],
  },
  {
    id: "page-ask",
    title: "Ask BetterPagsanjan",
    type: "page",
    description:
      "Ask a question in plain language and get links to the pages that answer it. AI summaries may also be available.",
    href: "/ask",
    keywords: ["ask", "assistant", "help", "question", "chat"],
  },
  {
    id: "page-service-guide",
    title: "Which service do I need?",
    type: "page",
    description: "Choose what you need to find the right service guide.",
    href: "/services/guide",
    keywords: ["guide", "which service", "help", "start", "quiz", "assistant"],
  },
];

export const searchIndex: SearchRecord[] = [
  ...announcements.map((announcement): SearchRecord => ({
    id: `announcement-${announcement.id}`,
    title: announcement.title,
    type: "page",
    description: `Published ${formatLongDate(announcement.date)}. ${announcement.summary}`,
    href: `/announcements#${announcement.id}`,
    keywords: ["news", announcement.category ?? ""].filter(Boolean),
    badge: "Municipal update",
  })),
  ...services.map((service): SearchRecord => {
    const category = getServiceCategory(service.category);
    return {
      id: `service-${service.id}`,
      title: service.title,
      type: "service",
      description: service.description,
      href: `/services/${service.slug}`,
      keywords: [
        ...(service.aliases ?? []),
        ...(service.relatedSearches ?? []),
        category?.name ?? "",
        service.office?.name ?? "",
      ].filter(Boolean),
      badge: category?.name,
      meta: service.office?.name,
      verification: {
        status: service.verification.status,
        verifiedAt: service.verification.verifiedAt,
      },
    };
  }),
  ...offices.map((office): SearchRecord => ({
    id: `office-${office.id}`,
    title: office.name,
    type: "office",
    description: office.description,
    href: `/government#office-${office.id}`,
    meta: office.address,
    verification: {
      status: office.verification.status,
      verifiedAt: office.verification.verifiedAt,
    },
    keywords: [office.group.replace("-", " "), ...(office.services ?? [])],
    badge: "Government office",
  })),
  ...officials.map((person): SearchRecord => ({
    id: `official-${person.id}`,
    title: person.name,
    type: "official",
    href: `/government#official-${person.id}`,
    description: person.position,
    keywords: [person.position, person.id],
    verification: { status: "verified", verifiedAt: person.verifiedAt },
    meta:
      person.id === "mayor" && person.note
        ? "Sources differ. Check the directory note."
        : undefined,
  })),
  ...barangays.map((barangay): SearchRecord => ({
    id: `barangay-${barangay.id}`,
    title: formatBarangayName(barangay.name),
    type: "barangay",
    description: barangay.description ?? "Barangay of Pagsanjan, Laguna.",
    href: `/barangays/${barangay.slug}`,
    meta: barangay.psgcCode ? `PSGC ${barangay.psgcCode}` : undefined,
    verification: {
      status: barangay.verification.status,
      verifiedAt: barangay.verification.verifiedAt,
    },
    keywords: ["barangay", "pagsanjan", barangay.psgcCode ?? ""].filter(
      Boolean,
    ),
  })),
  ...legislativeDocuments.map((doc): SearchRecord => ({
    id: `legislative-${doc.id}`,
    title:
      doc.shortTitle ??
      (doc.number ? `${doc.number} — ${doc.title}` : doc.title),
    type: "legislative",
    documentNumber: doc.number,
    description: doc.summary,
    href:
      doc.documentType === "ordinance"
        ? `/ordinances/${doc.slug}`
        : `/resolutions/${doc.slug}`,
    meta: doc.number ? formatDocumentNumber(doc.number) : undefined,
    verification: {
      status: doc.verification.status,
      verifiedAt: doc.verification.verifiedAt,
    },
    keywords: [
      doc.title,
      doc.documentType,
      doc.number ?? "",
      doc.year ?? "",
      ...(doc.topics ?? []),
    ].filter(Boolean),
    badge: doc.documentType === "ordinance" ? "Ordinance" : "Resolution",
  })),
  ...projects.map((project): SearchRecord => {
    if (project.proposal) {
      return {
        id: `project-${project.id}`,
        title: project.displayName ?? project.name,
        type: "project",
        description: project.description,
        href: `/projects/${project.slug}`,
        meta: `FY2027 · ${project.proposal.office ?? proposalDatasets[project.proposal.dataset].short}`,
        verification: {
          status: project.verification.status,
          verifiedAt: project.verification.verifiedAt,
        },
        keywords: [
          project.name,
          project.year,
          "proposal",
          "NEP",
          "House Bill",
          "HB 10858",
          proposalDatasets[project.proposal.dataset].short,
          project.proposal.program,
          project.proposal.pap ?? "",
          project.proposal.groupLabel,
          project.proposal.statusLabel,
          project.status,
          project.location ?? "",
          project.implementingOffice ?? "",
        ].filter(Boolean),
        badge: "FY2027 proposal",
        held: project.proposal.held,
      };
    }

    return {
      id: `project-${project.id}`,
      title: project.dpwh
        ? `${project.dpwh.contractId} · ${project.displayName ?? project.name}`
        : (project.displayName ?? project.name),
      type: "project",
      description: project.description,
      href: `/projects/${project.slug}`,
      meta: project.dpwh?.contractor
        ? `${project.year} · ${project.dpwh.contractor}`
        : project.implementingOffice
          ? `${project.year} · ${project.implementingOffice}`
          : project.year,
      verification: {
        status: project.verification.status,
        verifiedAt: project.verification.verifiedAt,
      },
      keywords: [
        project.name,
        project.year,
        project.dpwh?.category ?? "",
        project.dpwh?.contractor ?? "",
        project.dpwh?.localComponentId ?? "",
        project.status,
        project.location ?? "",
        project.implementingOffice ?? "",
      ].filter(Boolean),
      badge: project.dpwh ? "DPWH contract" : "Appropriation",
    };
  }),
  ...transparencyRecords.map((record): SearchRecord => ({
    id: `transparency-${record.id}`,
    title: record.title,
    type: "transparency",
    description: record.description,
    href: `/transparency/${record.slug}`,
    meta: record.year,
    verification: {
      status: record.verification.status,
      verifiedAt: record.verification.verifiedAt,
    },
    keywords: [
      record.category,
      record.year ?? "",
      ...(record.keywords ?? []),
    ].filter(Boolean),
    badge: "Transparency",
  })),
  ...consultations.map((consultation): SearchRecord => ({
    id: `consultation-${consultation.id}`,
    title: consultation.topic,
    type: "consultation",
    description: consultation.description,
    href: `/consultations/${consultation.slug}`,
    verification: {
      status: consultation.verification.status,
      verifiedAt: consultation.verification.verifiedAt,
    },
    keywords: [
      "consultation",
      consultation.opensAt ?? "",
      consultation.closesAt ?? "",
    ].filter(Boolean),
    badge: "Consultation",
  })),
  ...reportingCategories.map((category): SearchRecord => ({
    id: `report-${category.id}`,
    title: `${category.title} — how to report`,
    type: "page",
    description: category.description,
    href: "/report",
    verification: {
      status: category.verification.status,
      verifiedAt: category.verification.verifiedAt,
    },
    keywords: ["report", category.title, ...category.examples].filter(Boolean),
    badge: "Reporting guide",
  })),
  ...civicLocations.map((location): SearchRecord => ({
    id: `location-${location.id}`,
    title: location.name,
    type: "location",
    description: location.description ?? location.address ?? "Civic location.",
    href: `/map#location-${location.id}`,
    verification: {
      status: location.verification.status,
      verifiedAt: location.verification.verifiedAt,
    },
    keywords: [location.category, location.address ?? ""].filter(Boolean),
    badge: "Location",
  })),
  ...pageRecords,
];

// Urgent answers stay local. Mixed queries can still reach a relevant verified
// service (e.g. a question about fire safety and business permits).
export function emergencyMatches(query: string): SearchRecord[] {
  const related = searchRecordsRanked(
    searchIndex.filter(
      (record) =>
        record.type === "service" && record.verification?.status === "verified",
    ),
    query,
    2,
    30,
  );
  return [
    ...searchIndex.filter((record) => record.id === "page-emergency"),
    ...related,
  ];
}
