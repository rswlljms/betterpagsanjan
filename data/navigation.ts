export interface NavItem {
  title: string;
  href: string;
  description?: string;
  /** Submenu entries (desktop dropdown + mobile accordion). */
  children?: NavItem[];
}

import { serviceCategories } from "@/data/services/categories";

/** Primary header navigation (AGENTS.md §13). */
export const mainNav: NavItem[] = [
  {
    title: "Services",
    href: "/services",
    children: [
      {
        title: "Browse all services",
        href: "/services",
        description: "Every service guide in one place.",
      },
      ...serviceCategories.map((category) => ({
        title: category.name,
        href: `/services?category=${category.id}`,
        description: category.description,
      })),
      {
        title: "BIR zonal values",
        href: "/barangays/zonal-values",
        description:
          "BIR DO 018-2020 land valuation schedules per square meter by barangay.",
      },
    ],
  },
  {
    title: "Government",
    href: "/government",
    children: [
      {
        title: "Government directory",
        href: "/government",
        description: "Municipal offices and how to reach them.",
      },
      {
        title: "Transparency",
        href: "/transparency",
        description: "Budget, procurement, and public records.",
      },
      {
        title: "Procurement explorer",
        href: "/transparency/procurement",
        description: "Municipal bids, suppliers and awards on PhilGEPS.",
      },
      {
        title: "Ordinances",
        href: "/ordinances",
        description: "Searchable index of municipal ordinances.",
      },
      {
        title: "Resolutions",
        href: "/resolutions",
        description: "Searchable index of council resolutions.",
      },
      {
        title: "Public projects",
        href: "/projects",
        description: "Projects and their status, from public records.",
      },
      {
        title: "Public consultations",
        href: "/consultations",
        description:
          "Consultation notices with dates, documents, and how to participate.",
      },
      {
        title: "Report an issue",
        href: "/report",
        description:
          "Guide to reporting community concerns through official channels.",
      },
    ],
  },
  { title: "Barangays", href: "/barangays" },
  { title: "Transparency", href: "/transparency" },
  {
    title: "Pagsanjan",
    href: "/tourism",
    children: [
      {
        title: "Explore Pagsanjan",
        href: "/tourism",
        description: "Falls, heritage, and visitor information.",
      },
      {
        title: "Civic map",
        href: "/map",
        description: "Verified public locations in town.",
      },
      {
        title: "Statistics",
        href: "/statistics",
        description: "Population and local figures, with sources.",
      },
      {
        title: "Announcements",
        href: "/announcements",
        description: "Official advisories and public notices.",
      },
    ],
  },
];

/** Always-visible, visually distinct emergency entry point. */
export const emergencyNav: NavItem = {
  title: "Emergency",
  href: "/emergency",
};

export const mobileNav: NavItem[] = [
  ...mainNav,
  // Announcements, Projects, Statistics, and Civic Map live inside the
  // desktop dropdowns above, so the mobile list only adds the pages that
  // have no other home in the header.
  { title: "Ask BetterPagsanjan", href: "/ask" },
  { title: "Suggest a correction", href: "/suggest" },
  { title: "About", href: "/about" },
  { title: "Sources", href: "/sources" },
];

export const footerNavGroups: { heading: string; items: NavItem[] }[] = [
  {
    heading: "Civic Services",
    items: [
      { title: "Browse Services", href: "/services" },
      { title: "Service Guide", href: "/services/guide" },
      { title: "Government Directory", href: "/government" },
      { title: "Barangays", href: "/barangays" },
      { title: "BIR Zonal Values", href: "/barangays/zonal-values" },
      { title: "Emergency", href: "/emergency" },
    ],
  },
  {
    heading: "Transparency",
    items: [
      { title: "Transparency Portal", href: "/transparency" },
      { title: "Procurement Explorer", href: "/transparency/procurement" },
      { title: "Ordinances", href: "/ordinances" },
      { title: "Resolutions", href: "/resolutions" },
      { title: "Public Projects", href: "/projects" },
    ],
  },
  {
    heading: "Explore",
    items: [
      { title: "Explore Pagsanjan", href: "/tourism" },
      { title: "Civic Map", href: "/map" },
      { title: "Announcements", href: "/announcements" },
      { title: "Local Statistics", href: "/statistics" },
      { title: "Consultations", href: "/consultations" },
    ],
  },
  {
    heading: "Project & Help",
    items: [
      { title: "Ask BetterPagsanjan", href: "/ask" },
      { title: "Site Search", href: "/search" },
      { title: "Report an Issue", href: "/report" },
      { title: "Suggest a Correction", href: "/suggest" },
      { title: "About BetterPagsanjan", href: "/about" },
      { title: "Privacy", href: "/privacy" },
      { title: "Verified Sources", href: "/sources" },
    ],
  },
];
