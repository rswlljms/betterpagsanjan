export interface GuideRefinement {
  id: string;
  label: string;
  hint: string;
  /** Service slugs from data/services — resolved defensively at render time. */
  services: string[];
}

export interface GuideNeed {
  id: string;
  label: string;
  hint: string;
  /** Service Finder category used for icons and "browse category" links. */
  category: string;
  /** Tailored prompt shown when this need narrows down into refinements. */
  refinementPrompt?: string;
  services?: string[];
  refinements?: GuideRefinement[];
}

/**
 * Plain-language paths for the need-first service guide (AGENTS.md §15).
 * Citizens pick what they want to do instead of guessing category names like
 * "civil registry". Every leaf resolves to real service records in
 * data/services — nothing is invented, and missing slugs are dropped safely.
 * No accounts, nothing stored (§46).
 */
export const serviceGuideNeeds: GuideNeed[] = [
  {
    id: "business",
    label: "Start or run a business, or build",
    hint: "Business permits and building permits",
    category: "business",
    refinementPrompt: "Which business or building task fits your situation?",
    refinements: [
      {
        id: "business-new",
        label: "I'm starting a new business",
        hint: "First-time business permit application",
        services: ["business-permit"],
      },
      {
        id: "business-renew",
        label: "I'm renewing my business permit",
        hint: "Annual renewal for an existing business",
        services: ["business-permit-renewal"],
      },
      {
        id: "business-build",
        label: "I'm building or renovating",
        hint: "Construction-related permit",
        services: ["building-permit"],
      },
    ],
  },
  {
    id: "civil",
    label: "Get a birth, marriage, or death certificate",
    hint: "Civil registry documents",
    category: "civil-registry",
    refinementPrompt: "Which civil registry certificate do you need?",
    refinements: [
      {
        id: "civil-birth",
        label: "Birth certificate",
        hint: "Certified copy of a local birth record",
        services: ["birth-certificate"],
      },
      {
        id: "civil-marriage",
        label: "Marriage certificate",
        hint: "Certified copy of a marriage record",
        services: ["marriage-certificate"],
      },
      {
        id: "civil-death",
        label: "Death certificate",
        hint: "Certified copy of a death record",
        services: ["death-certificate"],
      },
    ],
  },
  {
    id: "tax",
    label: "Pay real property tax",
    hint: "Annual tax on land, buildings, and improvements",
    category: "taxation",
    services: ["real-property-tax"],
  },
  {
    id: "health",
    label: "See a doctor or get a check-up",
    hint: "Public health consultations",
    category: "health",
    services: ["health-services"],
  },
  {
    id: "senior",
    label: "Apply for a first senior citizen ID",
    hint: "First-time applicants aged 60 and above",
    category: "social",
    services: ["senior-citizen-id"],
  },
  {
    id: "barangay",
    label: "Get a barangay clearance",
    hint: "Issued by the barangay where you live",
    category: "barangay",
    services: ["barangay-clearance"],
  },
];
