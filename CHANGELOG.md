# Changelog

All notable changes to BetterPagsanjan are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Write the entry in the same change that makes the change — do not reconstruct
it at release time. Each entry should describe citizen-visible impact, not
internal mechanics.

## [Unreleased]

## [1.0.0] - 2026-12-30

### Added

- BetterPagsanjan is now publicly live at `https://betterpagsanjan.org`,
  with automatic HTTPS, `www` and previous staging URL redirects to the
  apex domain, and public search indexing enabled (`/robots.txt` and
  `/sitemap.xml`).

### Changed

- Updated site metadata, canonical URLs, Open Graph links, and deployment
  configuration to serve `https://betterpagsanjan.org` as the primary
  public domain.

## [0.10.0] - 2026-12-30

### Added

- Residents can now suggest corrections, share official sources, or propose
  improvements at `/suggest` without an account. Correction links on civic
  pages fill in the topic and page for you.
- BetterPagsanjan volunteers review suggestions privately. The form gives
  you a reference number and explains which verified details may appear
  in the guide. Submissions do not go to the Municipality of Pagsanjan.

### Fixed

- Fixed an intermittent loading error that could cause the browser to
  replace page content when scripts arrived late. Emergency contacts and
  directory links remain available with JavaScript turned off.

## [0.9.3] - 2026-12-30

### Changed

- Refreshed 11 Pagsanjan DPWH contracts from BetterGov.PH’s DPWH API with
  updated completion statuses, completion dates, progress percentages, and
  reported project budgets (`25DH0010`, `25DH0011`, `25DH0032`, `25DH0061`,
  `24DH0010`, `24DH0026`, `24DH0031`, `24DH0034`, `23DH0051`, `23DH0111`,
  `23DH0112`).
- Marked DPWH contract `25DH0012` as cancelled and linked the official DPWH
  Laguna 1st DEO BAC Resolution No. CW-2025-034 PDF (February 5, 2025),
  noting that BetterGov.PH’s API still displays top-level status
  `For Procurement` alongside procurement status `CP`.

### Fixed

- Replaced 85 access-blocked government portal URLs across DPWH projects,
  COA financial reports, barangays, and statistics with accessible verified
  sources: DPWH PCMA-Web and BetterGov.PH project records for all 81 DPWH
  contracts, Pagsanjan’s 2002–2025 COA archive on BetterGov.PH, Official
  Gazette Proclamation No. 973 for the 2024 census, UP Law Center ONAR’s
  certified copy of DOF Department Order No. 074-2024 (PDF page 17) for
  Pagsanjan’s 2nd-class reclassification, and BetterGov.PH’s PSA PSGC mirror
  for the 16 barangay records.
- The barangay count now shows the date of the PSA listing. The directory
  clarifies that BetterPagsanjan adds “Poblacion” to Barangay I and II.

## [0.9.2] - 2026-12-30

### Fixed

- Restored municipal PDFs for Appropriation Ordinance 04-2026, Municipal
  Ordinance 11-2026 and Resolution 128-2026. Supplemental budget pages now
  use the same document links as the ordinance directory.
- The municipal debt statement dated December 31, 2020, and the Q4 2021
  receipts and expenditures statement now open directly on BetterPagsanjan.
  Each record links to its archived source. Year filters use the reporting
  periods printed on the scans. For these two records, resolve `documentUrl`
  against the API origin. `sourceUrl` points to the archived scan.
- The Local Government Code and disaster risk reduction law now open at
  the relevant pages in Official Gazette PDFs.
- The national emergency hotline now links to DILG CALABARZON’s Unified 911
  advisory. Project `25DH0012` links to the DPWH bidding documents hosted
  by InfraWatch.

## [0.9.1] - 2026-12-30

### Fixed

- Offline emergency pages keep their call links when scripts cannot load.
  Search URLs are excluded from the offline cache.
- Ask recognizes more English and Filipino distress messages. Related
  procedures no longer show another service’s fees or requirements.
  Conditional checklists keep the original wording.
- Search finds officials, distinguishes Barangay I and II, and prioritizes
  exact document numbers. Arrow keys move keyboard focus to result links.
- Shared links reveal the requested office, official, post or location even
  when saved filters conflict.
- Directory and record links remain available without JavaScript.
- The map distinguishes facility verification from approximate coordinates.
  Unconfirmed proposals carry a warning and stay out of verified-only search.
- Older weather observations show their date. Unknown weather codes no
  longer appear as cloudy skies. Invalid zonal filters leave the lookup usable.
- Project imports preserve reviewed records and leave unknown offices blank.
  The DPWH review reports a count only when it has contract records.

## [0.9.0] - 2026-12-29

### Changed

- **Ask BetterPagsanjan** now opens common services directly and asks a
  follow-up when a choice matters, such as a new permit or renewal.
  Residents can check requirements, steps, fees and sources in the guide.
- **Optional Gemini summaries** use Flash-Lite and can reuse a recent
  summary of the same public guide section. Questions and chat history
  stay on the device. Emergency contacts remain available while a summary
  is loading.
- Residents can choose English or Filipino before requesting a summary.
  The guide keeps that choice when they switch sections.
- Civic notices use a consistent layout for source links and downloads.
  The footer’s cost label no longer shows a decorative dot.
- The homepage, barangay directory and profiles share one map graphic.
  Site search also downloads less duplicate data.
- Desktop menus and the Ask panel open from their buttons. Arrows turn
  consistently when you expand details. Keyboard users get instant access.
- The homepage reserves space for the weather so the map below stays in
  place as conditions appear.

### Fixed

- Ask now finds the property tax guide for “amilyar” and “RPT”. Guides
  pending verification no longer trigger summaries of unrelated pages.
- Arrow keys move through search results immediately and leave other
  controls alone. Call links stay still when pressed, and buttons show
  feedback even when you prefer reduced motion.
- The civic map keeps your view when the same places match a search or
  boundaries finish loading. Pins keep keyboard focus as you explore.
  Reduced motion also stops the map from gliding after you drag it.

## [0.8.0] - 2026-12-26

### Added

- **Source directory search and filters** on `/sources` — search government
  records, laws, and secondary references with match highlights, filter by
  source type, and jump directly to open-data JSON endpoints.
- **Wikimedia Commons photo gallery and credits** on `/tourism` — browse
  Pagsanjan photographs with linked photographer, license, and Wikimedia
  Commons file attribution.

### Changed

- **Interior civic page alignment** on `/sources`, `/tourism`, `/ask`,
  `/services/guide`, and `/consultations`: white page shells, two-part surface
  headers with live counts and direct links, divided civic ledger rows,
  closing `CivicNotice` bands, and `<noscript>` fallbacks on `/ask` and
  `/services/guide`.
- **Ask BetterPagsanjan (`/ask`)**: places the question input, 500-character
  counter, and privacy warning before suggested questions, separates optional
  AI summaries from matching pages and single Site Search suggestions, shows
  verified emergency contacts immediately even during pending replies, and
  keeps the compact desktop launcher widget.
- **Service guide chooser (`/services/guide`)**: plain-language divided task
  rows with category icons, tailored follow-up prompts, selection trail, and a
  border-framed matched service summary with verified office, fee,
  requirements, review date, and source link before opening the full guide.
- **Homepage hero (`/`)**: updated headline to “Welcome to BetterPagsanjan”
  with the gold accent stroke positioned beneath “anjan”.
- **BetterPagsanjan logo and favicons**: vector paths stay sharp when you zoom
  in on the header, footer, and maps; browser and home-screen icons use the
  same artwork.

## [0.7.0] - 2026-12-25

### Added

- **Privacy notice (`/privacy`) and terms of use (`/about#terms`)** — plain-language
  privacy notice covering no accounts/cookies/trackers, Ask BetterPagsanjan
  prompts (Google Gemini) and 60-second in-memory rate-limit IPs, direct
  browser calls to Open-Meteo and OpenStreetMap, offline service-worker
  caching, Vercel hosting logs, and RA 10173 contact via GitHub issues,
  linked from the site footer and the assistant input warning; compact terms
  of use and license disclaimers on `/about`.

### Changed

- **Interior civic ledger alignment** on `/map`, `/services`, `/about`, and
  `/privacy`: white page shells, two-part surface headers, URL-synced native
  filters with match highlights on `/services` and `/map`, SSR location and
  service ledgers, unified bordered info grids, and closing `CivicNotice`
  bands.

## [0.6.0] - 2026-12-24

### Added

- **COA audit history, municipal cash flows, and combined barangay finances**
  on `/transparency` and each `/transparency/coa-<year>` page: Commission on
  Audit opinions and verbatim qualification findings (2008–2025, preserving
  CY 2019's blank printed cell and CY 2010's missing Laguna submission),
  municipal cash flow comparisons (2003–2025, including CY 2007 recovered from
  the primary Volume III-B PDF), and separate combined barangay financial
  profiles (2010–2025, omitting misaligned CY 2019 table rows instead of
  misattributing figures).
- **FY2027 NEP and House Bill 10858 proposed projects** on `/projects` and
  `/api/v1/projects`: seven Pagsanjan-tagged DPWH and Department of
  Agriculture Farm-to-Market Road proposals from BetterGov's national budget
  comparison, displayed separately from DPWH implementation contracts and
  enacted GAA appropriations with side-by-side NEP and House Bill amounts
  (never summed), PDF page citations, unconfirmed-match warnings, and an
  explicit notice that BetterGov's January 2026 DPWH archive covers
  2016–2025 and does not yet contain FY2026 implementation contracts.
- **BIR Zonal Values lookup** at `/barangays/zonal-values` and
  `/api/v1/zonal-values`: searchable, accessible table of 113 Bureau of
  Internal Revenue Department Order No. 018-2020 land valuations (₱/m²)
  across all 16 Pagsanjan barangays — covering 14 PSGC-matched barangays
  directly and displaying an explicit unsplit `POBLACION` schedule notice for
  Barangay I (Poblacion) and Barangay II (Poblacion), cross-linked from the
  barangay directory, barangay pages, and the real property tax guide.
- **Offline BetterGov sync and review workflow** (`npm run sync:bettergov`)
  allowing maintainers to fetch or load local BetterGov snapshots, diff them
  against reviewed datasets in `data/`, and inspect markdown review reports
  before applying updates.

## [0.5.1] - 2026-12-24

### Fixed

- Improved touch feel and phone ergonomics across all pages: eliminated stuck
  hover states on touchscreens, replaced browser tap-highlight flashes with
  immediate press feedback, removed iOS Safari auto-zoom on filter dropdowns by
  keeping touch form controls at 16px, added `viewport-fit=cover` and safe-area
  padding around notches and home indicators, contained overscroll on
  horizontal strips and overlays, stopped long-press text selection on buttons
  and tabs, added mobile keyboard search/send action keys, and enabled
  single-finger zoomed panning on the vector civic map.
- Removed the top margin on the site footer that exposed a `#f6f8fb` body strip
  above the footer border on white-backed pages.

## [0.5.0] - 2026-12-23

### Added

- PhilGEPS procurement explorer on `/transparency/procurement`, COA municipal
  annual financial comparisons (2002–2025) on `/transparency`, and expanded
  DPWH infrastructure contract records on `/projects`.
- URL query-parameter sync for directory and statistics filters so filtered
  views can be shared or reloaded directly.

- Full verified Sangguniang Bayan roster on `/government`: all eight regular
  councilors, the ABC and SK Federation ex-officio presidents, and the
  Sangguniang Bayan Secretary, verified against signed Resolution No. 186-2026
  (November 23, 2026) and the official Legislative directory.
- Verified municipal office contacts from the 2026 Pagsanjan Citizen's Charter
  across sixteen offices — including Civil Registrar, Municipal Health Office,
  MSWDO, MPDO, Municipal Engineering, Office of the Building Official, MENRO
  (with address and 8:00 AM–5:00 PM hours), GSO, MDRRMO, Sangguniang Bayan,
  Office of the Vice Mayor, Agriculture, Tourism, Accounting, HRMO, and BAC —
  displayed on `/government`, `/services/[slug]`, and `/report` with PDF page
  citations. Offices without published charter contacts (Mayor, Treasurer,
  Assessor, and separate BPLO) remain honestly marked pending.
- Verified Barangay San Isidro site addresses for the Pagsanjan Municipal
  Police Station (Lot 898-C, Municipal Ordinance No. 08-2023 and Resolution No.
  060-2024), Pagsanjan Fire Station (Lot 898-B, Resolution No. 84-2023), and
  MENRO (National Highway, 2026 Citizen's Charter) on `/map`, keeping
  contributor pin coordinates clearly labeled as approximate.
- Verified community issue reporting routes on `/report` for garbage and
  environment (MENRO), streetlights (GSO), flooding (MDRRMO), and road damage /
  public facilities (Municipal Engineering), with direct verified office links
  and contact details; drainage, traffic, and general concerns remain pending.
- Re-verified MDRRMO, BFP, and Municipal Hall emergency numbers as of December
  14, 2026; PNP local numbers remain pending with a 911-first caution.
- Fifteen more reviewed municipal news summaries cover the October–November
  2026 feed: the circular energy and housing agreement, the 16-barangay
  assistance release, the DILG Full Disclosure Policy citation, Undas 2026
  operations and cemetery services, OWWA and AICS outreach, the Mardi Undaz
  event, the PNP 911 motorcycles, the Pagsanjan–Lumban health agreement, and
  the SPES applicant pause. Each links to the original post and carries its own
  review date; recognition-only and image-only posts are recorded as reviewed
  but not published.
- Every page now declares its own canonical URL and Open Graph URL, so search
  engines and shared links point at one address per page instead of treating a
  staging host and the production domain as separate copies.
- Unknown record URLs now return a real 404. Guessed or truncated links such as
  `/services/not-a-service` no longer answer `200` with a not-found page.
- `npm run check:seo` guards both: CI fails if a page loses its canonical path,
  declares a path that does not match its route, or lets a statically generated
  route render made-up URLs.
- Staging deployments stay out of search results until launch: while
  `SITE_LAUNCHED` is unset, `robots.txt` disallows crawling and every response
  carries `X-Robots-Tag: noindex`, so the site can be deployed and tested
  before a domain is registered without a preview URL being indexed.

### Changed

- Redesigned the site footer around BetterPagsanjan's civic navy (`#001945`)
  and gold (`#ffc72c`) palette, adding a live Verified Pagsanjan Contacts
  ledger (911, Municipal Hall, MDRRMO, Fire Station), 4-column navigation,
  inline cited public sources, a single-line BetterLGU legal bar with centered
  mobile rhythm, and a full-width Avenir Bold `"BetterPagsanjan"` wordmark
  backed by a self-hosted SIL OFL `Nunito Sans 700` fallback.
- Switched site-wide display and heading typography from `Poppins` to
  self-hosted `Figtree` (`Figtree + Inter`), matching `bettergov.ph` while
  keeping all fonts offline-safe.
- Redesigned core civic pages (homepage hero, header menus, civic vector map,
  directories, emergency, report, consultations, statistics, ordinances, and
  resolutions) with unified independent notices, accessibility hardening, and
  Asia/Manila date handling.
- The homepage's latest announcements are now a dedicated section of cards,
  each showing the topic, publication date, a short summary, and the government
  organization that published it. A "View all updates" link leads to the full
  reviewed announcement list.

## [0.4.0] - 2026-10-31

### Added

- Every civic-data change is now checked in CI for broken source references,
  missing verification dates, duplicate IDs or slugs, dead service/office and
  transparency/legislation cross-links, invalid dates, and mismatched barangay
  population or project totals. Inconsistencies are caught before they reach a
  page. A separate manual link audit lists cited URLs that are missing, blocked
  to bots, or unreachable, without making CI depend on government-site uptime.
- Announcements now link directly to the official municipal news feed and warn
  when the newest reviewed summary is more than 60 days old. A weekly GitHub
  Actions check detects new portal posts and opens or updates one review issue;
  summaries are still written and committed by a person, never published
  automatically.
- Six more service guides now summarize the 2026 Citizen's Charter: local
  marriage/death certificate copies, real property tax payment, general health
  consultation, first-time senior citizen IDs, and building permits. Each has
  exact page citations and an individual review date. Published timing
  discrepancies and building-permit complexity tiers remain explicit; PSA
  copies, other health programs, and assistance claims have separate procedures.
- Three reviewed municipal news summaries with original-story links,
  publication and last-checked dates, homepage links, and site search entries.
  News publication dates are distinguished from event schedules.
- Verified service details for new and renewal business permits and
  local birth-certificate copies, transcribed from the 2026 Pagsanjan
  Citizen's Charter with printed-page and PDF-page citations:
  requirements, steps, fees, and processing times now appear on those
  service pages. Business-permit fees are shown as computed rather than
  fixed, and the local birth-certificate copy is distinguished from the
  PSA-issued copy. Barangay clearance remains marked pending because the
  municipal charter does not cover barangay-issued clearances.
- Transparency detail pages: every record now opens at
  `/transparency/[slug]` with its category, year, verification block,
  original-document link, and source attribution, and is included in
  the sitemap and site search
- Transparency category and year filters (shareable via URL) on the
  Transparency index; areas without verified records stay honestly
  empty
- Two-way cross-links between the three 2026 supplemental-budget
  transparency records and their appropriation ordinance pages
- Project search and filters (shareable via URL) on the Public
  projects index: keyword search across names and barangays plus
  record-type and status filters, keeping appropriation records and
  DPWH implementation records in separate sections
- Population trend section on the Statistics page: 2015–2020–2024
  census figures with intercensal change in an accessible table
  plus a CSS bar visual, derived from the existing verified stats
- Per-barangay 2024 census populations with urban/rural tags on all
  sixteen barangay pages and the directory list, transcribed from
  the PSA PSGC listing and sum-checked against the municipal total
- Household count (11,404, 2024) as a labeled secondary figure;
  age distribution explicitly noted as unavailable at municipal
  level rather than estimated
- Open data for Phase 2 datasets: read-only `/api/v1/legislative`,
  `/api/v1/transparency`, `/api/v1/projects`, and `/api/v1/statistics`
  with the same disclaimer and verification metadata, listed in the
  API index and the Sources page docs
- Legislative topic filters now work: all twenty ordinance and resolution
  records carry discovery topics (budget, utilities, transportation,
  education, and more) assigned from their published titles, so the
  topic chips, card badges, and keyword search on `/ordinances` and
  `/resolutions` filter real data; topics are labeled as
  BetterPagsanjan discovery aids, not official classifications
- Production configuration is documented in `.env.example` and the README, and
  a Vercel build warns while `NEXT_PUBLIC_SITE_URL` is unset, so the site
  cannot silently advertise a placeholder domain it does not own in canonical
  tags, the sitemap, or robots.txt

### Fixed

- Ask BetterPagsanjan meters questions per visitor with a bounded,
  self-cleaning window: a heavy user now gets a short wait instead of spending
  the shared free-tier model quota, and the rate-limit store no longer grows an
  entry for every address ever seen

## [0.3.0] - 2026-09-25

### Added

- Public projects now include DPWH implementation records in Pagsanjan
  (fourteen flood-control contracts in Magdapio, Pinagsanjan, Maulawin,
  Lambac, Sampaloc, and the Sta. Cruz, Balanac, and Pagsanjan river
  sections) from DPWH transparency data via BetterGov.PH Flood Watch,
  shown separately from FY2026 appropriation records with contract,
  status, contractor, and dates as published; neighboring Lumban
  contracts from the same result set are excluded
- Appropriations directory now covers both Pagsanjan-tagged departments
  in the budget API result set: the fourteen FY2026 DPWH projects plus
  the FY2020 Department of Agriculture farm-to-market road concreting
  from Brgy. Biñan to Brgy. Sampaloc (₱14,000,000)
- Statistics now cite the PSGC Q2_2024 snapshot via the BetterGov
  classification mirror (PSA data): 2015 population added (42,164), 2020
  and 2024 populations strengthened, and every barangay page shows its
  10-digit PSGC code; the income-class conflict now notes the mirror
  also lists 3rd

## [0.2.0] - 2026-09-23

### Changed

- Replaced the browser-tab icon with the BetterPagsanjan falls-and-sun
  mark; favicon assets now live in a dedicated folder
  (`public/images/favicon`, .ico + sized .png files, PWA icons and the
  maskable install icon updated to match)

### Fixed

- Emergency contacts now show a per-contact last-checked date and keep older
  conflicting numbers in a collapsed "previously posted" line instead of a
  long note; the Emergency page warns that cached or saved copies can go
  stale
- Civic map pins no longer overstate their provenance: GAA-chainage
  barangay-hall pins are pending leads (chainage is not coordinates), and
  private clinics were removed from the map
- Civic map is announced as a text-complemented region (not an application),
  with verified/pending counts on the map page and an honest evacuation
  center empty state
- Footer no longer overstates provenance: it now reads "Information is
  compiled from publicly available sources" instead of implying everything
  comes from official government portals

### Added

- Service guide (`/services/guide`): answer two quick questions in plain
  language — what you need to do, plus one follow-up — and get pointed
  to the right service page. Client-side only, no account, nothing
  stored; every outcome resolves to a real service record
- Ask BetterPagsanjan (`/ask`): a chat assistant that answers
  plain-language questions with links to the site's own pages, shows
  911-first emergency numbers for urgent questions, and says when
  nothing on the site matches instead of guessing. `POST /api/ask`
  grounds a Gemini free-tier model in retrieved pages (temperature 0,
  refusal when the pages lack the answer) with per-IP rate limits and
  automatic fallback to page matches when the model is unavailable or
  over quota — no AI model key is ever committed. A relevance gate
  (top page must carry a question term in its title) keeps the model
  off off-topic questions; emergencies bypass it so 911-first numbers
  never wait on retrieval. A floating chat
  button on every page opens the same assistant in a panel, so help is
  one tap away from anywhere on the site
- Open data documentation on the Sources page listing the read-only
  `/api/v1/*` JSON endpoints
- Self-sufficient offline emergency page: 911 plus local hotlines with
  tap-to-call links, last-checked dates, and a grab-and-go checklist are
  baked into `/offline`, so they work even on a cache miss; service
  worker bumped to v3
- Read-only open data API (`/api/v1`, `/api/v1/emergency`,
  `/api/v1/services`, `/api/v1/barangays`, `/api/v1/offices`,
  `/api/v1/sources`) reusing the existing structured data layer with
  source and verification metadata and the independence disclaimer
- Global utility bar below the main nav, matching the reference info-bar
  behavior (BetterSolano/BetterLibmanan `assets/js/info-bar.js`): one rate
  slot rotating `1 USD = ₱ 62.61` → `1 EUR = …` → `1 JPY = …` (GBP, AED,
  SAR, SGD, CAD, AUD, KRW) every 4s with a short fade, static Pagsanjan
  temperature (Open-Meteo) and ticking Philippine time; reference-style "--"
  placeholders, nothing invented, hidden offline
- Interactive civic map with all 16 barangay areas (hover for names,
  select to open the barangay page) plus facility pins
- Live Pagsanjan weather on the homepage Today section, with source
  attribution and observation time
- Police station, fire station, and five health facilities on the map
  as clearly labeled unverified leads, and a map pin for the Municipal
  Hall with its conflicting street names shown

## [0.1.0] - 2026-09-05

### Added

- Initial public civic information platform (Next.js App Router, static-first)
- Service finder with structured service records
- Government directory (offices and verified officials)
- Barangay directory
- Emergency center with verified hotlines
- Announcements, ordinances, resolutions, and projects sections
- Transparency, statistics, tourism, map, and search pages
- Source registry with per-record verification metadata and last-checked dates
- PWA foundation (web manifest, service worker, offline page)
- SEO baseline (sitemap, robots, canonical URLs, Open Graph metadata)

[Unreleased]: https://github.com/rswlljms/betterpagsanjan/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/rswlljms/betterpagsanjan/compare/v0.10.0...v1.0.0
[0.10.0]: https://github.com/rswlljms/betterpagsanjan/compare/v0.9.3...v0.10.0
[0.9.3]: https://github.com/rswlljms/betterpagsanjan/compare/v0.9.2...v0.9.3
[0.9.2]: https://github.com/rswlljms/betterpagsanjan/compare/v0.9.1...v0.9.2
[0.9.1]: https://github.com/rswlljms/betterpagsanjan/compare/v0.9.0...v0.9.1
[0.9.0]: https://github.com/rswlljms/betterpagsanjan/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/rswlljms/betterpagsanjan/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/rswlljms/betterpagsanjan/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/rswlljms/betterpagsanjan/compare/v0.5.1...v0.6.0
[0.5.1]: https://github.com/rswlljms/betterpagsanjan/compare/v0.5.0...v0.5.1
[0.5.0]: https://github.com/rswlljms/betterpagsanjan/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/rswlljms/betterpagsanjan/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/rswlljms/betterpagsanjan/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/rswlljms/betterpagsanjan/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/rswlljms/betterpagsanjan/releases/tag/v0.1.0
