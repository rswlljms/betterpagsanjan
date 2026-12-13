---
version: 1
slug: "app-transparency-page-tsx"
primary_target: "app/transparency/page.tsx"
related_targets:
  [
    "components/civic/transparency-finder.tsx",
    "app/transparency/[slug]/page.tsx",
  ]
---

# Transparency

Read and Operate mode for Pagsanjan residents, researchers, journalists, and business owners checking verified municipal budgets, financial disclosures, and charters — often on a phone. Keep official municipal documents clearly distinct from BetterPagsanjan's independent summaries and `/api/v1` open-data feed.

## Direction contract

**THESIS** Lead with verified municipal disclosures in a scannable, rule-divided document ledger, and isolate unverified coverage gaps in a compact status ledger below so real records are never drowned in empty boxes.

**OWN-WORLD** Restrained logo blue guides actions and official source links across a crisp white civic sheet, paired with a pale paper header and coverage band, Poppins (`600`) headings, Inter body text with `tabular-nums`, and fine hairline rules.

**STORY** Search or narrow verified disclosures by keyword, category, or year; inspect verification date, year, and publisher inline; open the original official PDF/image in one tap; then review disclosure coverage gaps and related public-record directories below.

**FIRST VIEWPORT** Set the 36px `Transparency` title opposite the official municipal portal link and latest review date. Place the unified search + category + year filter bar directly above the first category-anchored budget rows (`sm+` 2-column ledger, stacked on phones).

**FORM** Category-anchored public records ledger + compact disclosure coverage table + structured detail sheet.

**FINISH** Verify with automated civic/SEO checks, `impeccable detect --json --changed`, and visual inspection across `320px`, `768px`, and `1280px` viewports.
