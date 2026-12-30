# BetterPagsanjan

> **Government information, made easier for Pagsanjan.**

BetterPagsanjan is an **independent civic technology project** for the people of
Pagsanjan, Laguna, Philippines. It makes publicly available civic information
easier to find, understand, and use.

**BetterPagsanjan is not an official website of the Municipality of Pagsanjan.**
It is not operated by, endorsed by, or affiliated with the municipal government.
Information is compiled from publicly available sources. For official
transactions, requirements, fees, and policies, verify information with the
appropriate government office.

## Tech stack

- [Next.js 15](https://nextjs.org) (App Router, static-first) + TypeScript
- Tailwind CSS v4 (civic design tokens in `app/globals.css`)
- Figtree + Inter, self-hosted via `next/font/local` (`app/fonts/`), Lucide icons
- Structured TypeScript data (`data/`) — no database yet, migration-friendly
- PWA foundation: web manifest + service worker (`public/sw.js`)

## Getting started

```bash
npm install
npm run dev              # local development
npm run build            # production build
npm run lint             # eslint
npm run typecheck        # type check
npm run check:data       # validate civic data and source references
npm run check:discovery  # test English and Filipino queries and emergency handling
npm run check:rate-limit # verify the assistant's request limiter
npm run check:seo        # verify canonical paths and 404 behaviour
npm run check:sync       # exercise snapshot review in a temporary directory
npm run check:browser    # after npm run build, using installed Google Chrome
```

Set `NEXT_PUBLIC_SITE_URL` in production so canonical URLs, the sitemap, and
the robots file point at the real domain.

## Civic discovery

See [DESIGN.md](DESIGN.md) for interaction patterns and visual tokens. The homepage shortcuts link directly to guides. Site search uses `/search?q=…&type=…` and Service Finder uses `/services?q=…&category=…`. Both use the local matcher in `lib/search-match.ts`. Search tries all terms first, keeps numeric identifiers strict and then tries meaningful terms and ranked suggestions. Office and location results link to the matching directory entry.

The emergency directory, safety guides and emergency kit checklist work without JavaScript. Only verified contacts get call links. Older numbers stay separate and are hidden in print. The site does not store checklist selections. The service worker serves cached emergency and fallback pages as static HTML so a missing JavaScript file cannot remove the call links. It skips navigations with query parameters.

Search includes the public roster and links directly to the relevant directory entry. Arrow keys move focus to a result link. Escape returns to search. Document numbers match complete identifiers, with the original record first. Unconfirmed budget matches carry a warning and stay out of verified-only results. Without JavaScript, directories offer direct links to records, datasets or source documents.

Ask uses the same local search and guided choices in the desktop widget and on `/ask`. Four shortcuts open common requests. All services reuses the tasks in `data/services/guide.ts`. Ambiguous requests prompt a choice, and follow-ups such as “How much?” use the selected guide. Emergency messages immediately show verified contacts. Questions and history stay in the page. Service checklists use browser checkboxes and print styles without submitting resident data.

The assistant calls `POST /api/ask` only when a resident chooses a Gemini summary. The body contains `{ serviceId, section, language }` with a service ID from the data, one of `overview`, `requirements`, `steps` or `fees`, and `en` or `fil`. The server checks the guide’s verification, authoritative source, date and section before sending the public title and selected content to Gemini. Conditional checklists stay local. Put related procedures outside the guide’s verified scope in `relatedSearches`. Ask labels those matches and withholds fees, requirements and summaries. Pending guides and weak matches have no AI action. Local results remain available during generation and on failure. Existing API clients can still send `{ message }` for deterministic lookup only. Mixed requests are rejected.

Ask defaults to Gemini 3.5 Flash-Lite with minimal reasoning. A generation can retry a transient error once within an eight-second total timeout. Other models selected through `LLM_MODEL` retain the 25-second timeout. Residents can retry from the guide.

Each server instance shares simultaneous requests for the same public guide section and language. It reuses complete, screened replies for up to an hour. A change to the model, source verification, title or section content forces a new summary. No questions, visitor identifiers or fallback responses are cached. A new server instance starts with an empty cache.

To check live generation, start a fresh instance and request an English business permit overview and Filipino senior citizen ID requirements from the widget or `/ask`. Confirm both responses return `mode: "ai"` and show a complete summary. HTTP 200 also covers local fallback. When Gemini reports its public model version, the response includes `modelVersion` on both fresh and cached summaries. Check for `gemini-3.5-flash-lite` after deploying to Vercel. Repeat each request on that instance to check reuse. The automated checks use an offline provider stub.

On `/report`, residents can expand an issue to see the office, contact options, preparation tips and sources without JavaScript. Emergency and Municipal Hall calls stay available above the list. Pending guides ask residents to confirm the responsible office. BetterPagsanjan does not accept or forward reports.

On `/sources`, search by name, publisher, or topic and narrow results by source type. The URL keeps both filters for sharing, for example `/sources?q=PSA&type=government`. The full registry and the read-only JSON links at `/sources#open-data` remain available without JavaScript.

## Configuration

Copy `.env.example` to `.env.local` and fill in what you need. Real values are
never committed — only the documentation copy (`.env.example`) is tracked.

| Variable                        | Required           | Purpose                                                                                                                                                    |
| ------------------------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`          | Yes, in production | Base URL used by metadata, the sitemap, and robots.txt. Unset builds fall back to `https://betterpagsanjan.org`.                                           |
| `LLM_API_KEY`                   | Optional           | Google AI Studio key for Ask BetterPagsanjan. Without it the assistant answers from the civic index and never calls a model.                               |
| `LLM_MODEL`                     | Optional           | Defaults to `gemini-3.5-flash-lite`. On Vercel the old `gemini-3.6-flash` setting also selects this default.                                               |
| `SITE_LAUNCHED`                 | Optional           | Set to `true` only when the site should be indexed. While unset, `robots.txt` disallows everything and responses carry a `noindex` header.                 |
| `GITHUB_CORRECTIONS_TOKEN`      | Optional           | Fine-grained GitHub token (`Issues: Read and write`) used server-side by `POST /api/corrections` so `/suggest` submissions never send residents to GitHub. |
| `GITHUB_CORRECTIONS_REPO`       | Optional           | Target `owner/repo` for `/suggest` submissions (defaults to `rswlljms/betterpagsanjan`; can point at a private intake repo).                               |
| `NEXT_PUBLIC_CORRECTIONS_EMAIL` | Optional           | Optional public email alias (e.g. Cloudflare Email Routing) displayed alongside the form on `/suggest`.                                                    |

The form and privacy notice describe private review only for the verified
feedback repository. If its visibility or name changes, update
`correctionReviewNotice` in `lib/corrections.ts` and rebuild the site.

## Deployment

The intended target is **Vercel** (AGENTS.md §9). Pages and read-only
`/api/v1/*` resources are prerendered. Only `/api/ask`, `/api/corrections`, and
`/suggest` run on demand.
The Next.js preset and its defaults are correct — no build or output directory
overrides are needed.

### Stage 1 — staging deployment

Worth doing before the domain exists: it proves the deploy path and lets the
browser-only behaviour (service worker, offline page, serverless assistant) be
tested for real. The deployment stays out of search results.

1. Import the repository in Vercel.
2. Set `NEXT_PUBLIC_SITE_URL` to the generated `https://<project>.vercel.app`
   address, so metadata and the sitemap point at an address that is actually
   reachable.
3. Set `LLM_API_KEY` as a server-side variable (never `NEXT_PUBLIC_`), or leave
   it unset to ship the assistant in deterministic mode. The prerendered pages
   expose only whether summaries are enabled. Rebuild after adding or removing the key.
4. Leave `SITE_LAUNCHED` unset. `robots.txt` disallows crawling and every
   response carries `X-Robots-Tag: noindex, nofollow`.
5. Smoke check: homepage, a service page, search, the map, `/api/v1/services`,
   a few assistant questions, and `/offline` with the network disconnected.

### Stage 2 — public launch

1. Register the domain, add it in Vercel, and point its DNS at Vercel.
2. Change `NEXT_PUBLIC_SITE_URL` to that domain and set `SITE_LAUNCHED=true`.
3. Redeploy. `robots.txt` is prerendered, so an environment change alone does
   not update it.
4. Confirm `/robots.txt` allows crawling and lists the sitemap, and that
   responses no longer carry `X-Robots-Tag`; then submit `sitemap.xml` in
   Search Console.
5. Tag the release.

Run `npm run lint`, `npm run typecheck`, `npm run check:data`,
`npm run check:discovery`, `npm run check:rate-limit`, `npm run check:seo`,
`npm run check:sync`, `npm run build` and `npm run check:browser` before either stage.
The browser check uses Playwright with local Chrome and starts a temporary
loopback server. It checks the production build, including offline access.

The assistant's rate limit (`app/api/ask/route.ts`, `lib/rate-limit.ts`) keeps
counters in module memory. That is a per-visitor limit on a single long-lived
Node process, but on Vercel each serverless instance has its own counter, so it
brakes bursts rather than enforcing a site-wide quota. Move the store to
Upstash Redis or Vercel KV when traffic makes the difference matter.

## Announcements review

`data/announcements.ts` is a manually reviewed set. It is not fetched at build
time or runtime, and nothing on the official portal is published automatically.

The directory groups headlines by publication day. Readers can search summaries,
filter by topic or publication month, and open the original source from each
summary. Keep post IDs stable so links from the homepage and site search open
the corresponding summary at `/announcements#<id>`.

```bash
npm run check:announcements
```

The check reads the official portal's news listing, compares `news/<id>` links
with the reviewed links in `data/announcements.ts`, and writes ignored reports
(`announcement-candidates.md` and `.json`) listing unreviewed posts. A weekly
GitHub Actions workflow runs the same check and opens or updates one review
issue; it never publishes content.

To publish a candidate, write a short summary in your own words, set `date` to
the post's publication date, and set `lastChecked` to the date you reviewed it.
The announcements page links to the official news feed and shows a warning once
the newest review is more than `ANNOUNCEMENT_STALE_AFTER_DAYS` (60) days old.

## Municipal finances

`/transparency` groups years by COA reporting format and also summarizes
COA audit opinions (2008–2025) and combined barangay finances (2010–2025)
separately from municipal accounts. The financial information filter links
to each annual breakdown at `/transparency/coa-<year>`. The same records
appear in search and the `data` array of `/api/v1/transparency`.

The 2020 debt statement and Q4 2021 receipts and expenditures statement
use unaltered JPEGs in `public/images/disclosures/`. Resolve their
`documentUrl` paths against the API origin. Each `sourceUrl` links to the
archived scan and `verification.sourceUrl` links to the municipal listing.

Only COA records include `municipalFinance`. Amount fields ending in `Php`
are in pesos, including centavos when published. Treat `netResultPhp` as the
reported figure. Expenses are positive costs and adjustments are signed.
In 2002–07, `expensesPhp` covers operating expenses. The separate financial
expenses, deferred credits and balance sheet citations are in
`separateStatements`.

Each COA record also carries verified structured extensions when published:

- `cashFlow` (2003–2025): beginning cash, net cash change, and year-end
  cash, with `separateSchedule` operating/investing/financing breakdowns for
  2003–07 (including CY 2007 recovered directly from `2007_Volume_III-B.pdf`).
  CY 2002 omits per-municipality cash flows in Volume III-B.
- `auditOpinion` (2008–2025): COA's rendered opinion (`Unmodified`,
  `Qualified`, `Not printed` for CY 2019's blank cell in Volume II, and
  `No data submitted` for CY 2010 across Laguna municipalities) plus verbatim
  COA qualification findings and Volume II/III PDF page citations.
- `barangayAggregate` (2010–2025): combined finances of reporting Pagsanjan
  barangays from COA's Barangay Financial Profile (`15/16` reporting in 2025,
  `16/16` in 2011–2012, 2015–2018, and 2020–2024; `0/16` submitted in 2010,
  2013, and 2014). CY 2019 is marked `misaligned` and its figures are omitted
  because COA's printed Laguna table shifts financial columns upward by two
  rows relative to municipality names.

Reporting formats change over time. Municipal accounts, barangay aggregates
and appropriations cover different things and are never added together.

To add a year to `data/transparency/coa.ts`, use
[BetterGov dataset 45](https://data.bettergov.ph/datasets/45) to locate
Pagsanjan, Laguna (PSGC `0403419000`, LGU ID `458`). Check the municipality
row, cash flow columns, Volume II audit opinion/findings, Barangay Financial
Profile row, column headings, signs and units directly against the
[Commission on Audit reports archived on BetterGov.PH](https://audits.bettergov.ph/lgu/mun-pagsanjan-laguna).
The source PDF may be in thousands of pesos. Automated extracts may omit
centavos, combine line items, miss audit opinion rows, or inherit COA PDF
printing shifts. Preserve the PDF figures (including rounding differences)
and verbatim COA findings. Record the volume, printed and PDF page numbers,
review date and working document links. Add the latest year first and check
that the comparison still uses like columns. Run `npm run check:data` and
`npm run check:discovery`. The site fetches no external reports at build
time or during page rendering.

## Procurement explorer

At [`/transparency/procurement`](app/transparency/procurement/page.tsx),
search by title, bid or award reference, solicitation or supplier. Switch
between bid notices and awards. The year filter uses each notice's publication
date. For example, `?view=awards&q=11489059&year=2025` finds the award posted
in 2025 for a bid published in 2024. The explorer filters a static snapshot
locally. The site's main search links to the explorer and keeps the full
archive out of the shared search and assistant indexes.

The December 17, 2026 review covers only the procuring entity
`MUNICIPALITY OF PAGSANJAN, LAGUNA`. The input has 1,900 rows from
[BetterGov dataset 5](https://data.bettergov.ph/datasets/5) through Q3 2025
and 117 rows from the next four [PhilGEPS 1.5 quarterly downloads](https://philgeps.gov.ph/CmsHomePages/open-data#datasets).
It yields 1,544 distinct bid references and 671 award references. Check
PhilGEPS for changes. Later files have no linked award details for these
local rows. The latest bid publication is July 2026 and the latest award
publication is August 2025.

`/api/v1/procurement` serves the same groups, sources and check date.
Each bid has a `publications` list so conflicting dates and statuses survive
deduplication. Each related award appears once in `awards`. Another 265 awards
have a null `bidRef` and an empty `publications` list. Eleven rows lack both
references and were excluded. Counts overlap. Approved budgets and contract
amounts cannot establish payments. PHP is assumed because the exports omit
currency codes. Missing amounts stay null. The Q4 2025 status column is
empty and status-like text falls under the item budget, so those 28 statuses
stay null. Dates remain as published, including apparent inconsistencies.

### Refreshing the snapshot

This optional offline import uses Python 3's standard library. Building and
running the app only requires the existing Node toolchain.

1. In a temporary directory outside the repository, save the
   [filtered BetterGov pages](https://datasets-server.huggingface.co/filter?dataset=bettergovph%2Fphilgeps-v2&config=default&split=train&length=100&offset=0&where=%22procuring_entity_name%22%3D%27MUNICIPALITY+OF+PAGSANJAN%2C+LAGUNA%27)
   as `0.json`, `100.json` and so on, advancing the offset until all rows
   are covered. The reviewed [philgeps-v2 snapshot](https://huggingface.co/datasets/bettergovph/philgeps-v2/tree/aa26e2a2cb49fcfc1f012221330028ca71015983)
   was normalized by csiiiv and published by BetterGov.PH under CC0.
2. Add the PhilGEPS 1.5 files for Q4 2025 and Q1–Q3 2026 from the official
   downloads above, using the filenames in `scripts/prepare-procurement.py`.
   Review headers before adding new periods. Keep the raw files private.
3. Run `python scripts/prepare-procurement.py <directory>`. Review the resulting
   `procurement.json` before copying it to `data/procurement/records.json`.
   `sourceRows` holds zero-based BetterGov dataset indices or CSV record
   numbers starting with the header at 1. Check the entity, dates, amounts,
   cancellations, supplier names and source rows. Exclude personal contacts.
4. Update the source registry, check date, coverage and expected counts as
   warranted. Run `npm run check:data` and `npm run check:discovery`.

## Public projects

[`/projects`](app/projects/page.tsx) lists 81 DPWH records for infrastructure
years 2016–2025 and 15 national appropriations. Search by contract ID,
contractor, place or component ID. For example,
`/projects?dataset=implementations&type=roads&year=2023&status=completed`
shows roads marked completed in that infrastructure year. The year can differ
from the start date. The appropriation filter uses the GAA fiscal year.

The December 17, 2026 review used [BetterGov dataset 19](https://data.bettergov.ph/datasets/19)
and its [January 2026 files](https://huggingface.co/datasets/bettergovph/dpwh-transparency-data/tree/648ea96af4f7625d606fda0b78803917913a26b7).
BetterGov.PH publishes this CC0 copy of DPWH data collected by csiiiv.
Verification covers the archived record and its supporting DPWH document.
Use the [DPWH Projects Portal (PCMA-Web)](https://apps2.dpwh.gov.ph/infra_projects/) for updates.

To refresh `data/projects/dpwh-records.json`, join the two Parquet files by
`contractId`. Review the description, work components and document for each
match. The current selection includes 78 contracts naming Pagsanjan, Laguna.
The Pinagsanjan component and award notice establish the location of
`23DH0051` despite a spelling error. Two contracts include a local rainwater
collector among several Laguna sites. Keep the site count and local component
ID, and never attribute the whole amount to Pagsanjan. Exclude matches based
only on a road or river name. Keep existing `legacySlug` values for the 14
original flood-control URLs. Set the review date for each checked record.

`/api/v1/projects` keeps `appropriations` and `implementations` separate.
The `dpwh` object holds the source status, progress percentage, contractor,
funding source and supporting document. For `25DH0012`, DPWH Laguna 1st DEO
BAC Resolution No. CW-2025-034 (`cancelled_25dh0012.pdf`) recommended
cancelling procurement for lack of FY2025 GAA funds; BetterGov.PH’s DPWH API
still lists its top-level status as `For Procurement` with procurement status
`CP`. The fields `budgetPhp`, `approvedBudgetPhp` and `awardAmountPhp`
correspond to `budget`, `abc` and `awardAmount`.
They are separate figures and cannot establish payments. For `25DH0012`
the archive lists a zero project budget and no award. We use null for those
amounts and retain the published ABC. The existing `targetCompletion` field
carries the source's `completionDate`, which may be scheduled or actual.
Preserve discrepancies between progress and status. Run `npm run check:data`
and `npm run check:discovery` after review.

## Offline BetterGov sync & review

`npm run sync:bettergov` (`scripts/sync-bettergov.ts`) is a manual, offline-capable
review helper for BetterGov open-data snapshots covering Pagsanjan (`0403419000`).
Production data refreshes are manual. CI tests use temporary copies and a stubbed network response.

```bash
npm run sync:bettergov -- --help
npm run sync:bettergov -- --dataset all
npm run sync:bettergov -- --input ./local-bettergov-export --out-dir .sync-staging
npm run sync:bettergov -- --dataset zonal-values --apply
```

- **Dry-run by default:** Stages normalized JSON (`hgab-2027.staged.json`,
  `zonal-values.staged.json`, `dpwh-status.staged.json`), a Markdown diff
  (`sync-report.md`) and snapshot checksums (`sync-review.json`) in
  `--out-dir` (default `.sync-staging/`, ignored by git and Prettier).
- **Offline mode (`--input <dir>`):** Reads local `hgab-2027.json`,
  `zonal-0403419000.json`, and/or `dpwh-0403419000.json` exports without
  network requests.
- **Strict validation:** Preserves `held: true` and `flags` on FY2027 NEP vs.
  House Bill 10858 proposals, percent-encodes `sourceAttachmentUrl`, keeps BIR
  DO 018-2020 `POBLACION` rows marked `unsplit-poblacion` (never splitting
  Barangay I vs. Barangay II) and rejects new proposals without a location.
  The remote DPWH check reads only metadata and reports unknown counts.
  Local DPWH counts require contract rows. DPWH stays report-only.
- **Applying changes.** Inspect the staged files and verify their sources.
  Run `--apply` with the same output directory and the dataset you reviewed.
  This reads only staged snapshots, checks both staged and existing data
  against the checksums and rejects removals. Stage and review again if
  anything changed. Each file is replaced atomically after validation.
  Run `npm run check:data` and `npm run check:discovery` before committing.

## Data integrity checks

`npm run check:data` validates the structured data without any network access.
It runs in CI and checks:

- every `sourceId` against the registry in `data/sources.ts`;
- verification metadata (`status`, `verifiedAt`, source links, and notes);
- unique IDs and slugs, plus lowercase kebab-case URL slugs;
- service/category, office/service, transparency/legislation, and reporting
  cross-links;
- ISO and display date formats, and date ordering where one date depends on
  another;
- the 16-barangay PSGC list and its 2024 population total against the municipal
  statistic;
- DPWH contract IDs, supporting documents, progress, peso amounts and
  multi-site coverage, plus the separate FY2026 appropriation total;
- placeholder or malformed URL strings;
- COA year coverage, document citations, balances, cross-year cash flow
  rollover, audit opinion/finding citations, and barangay aggregate totals
  at published precision;
- unique procurement references, source rows, notice dates and amounts.

`npm run check:links` checks civic citations and lists the records that use
each URL. It flags PDFs that redirect to a site's HTML homepage as missing.
Review failures by hand. The audit runs outside CI because government sites
can block automated requests. Add `--strict` to exit non-zero for missing or
unreachable links and server errors. Blocked requests remain advisory.

## Project structure

```text
app/          Routes (one segment per section), sitemap, robots, manifest
components/   ui/ (primitives) and civic/ (domain components)
data/         Structured civic data — the single source of content
  services/     Service finder records (categories + per-domain files)
  government/   Municipal offices and verified officials
  barangays/    PSA-verified barangay list
  emergency/    Hotlines with per-contact verification status
  projects/     DPWH implementation records and national appropriations
  tourism/      Local-identity highlights with sources
  sources.ts    Central source registry
  site.ts       Site config and independence disclaimer
lib/          Search index + helpers, formatting, cn()
scripts/      Maintenance checks (announcements, data integrity, link audit)
types/        Shared civic data types
```

## Content rules (non-negotiable)

1. **Never fabricate government data.** No invented officials, fees,
   requirements, statistics, or contact numbers. Use “Information not yet
   available.”
2. **Every civic fact carries a source.** Records reference the central
   registry in `data/sources.ts` and show a _last checked_ date.
3. **Conflicts are shown, not hidden.** If authoritative sources disagree,
   the platform displays the conflict.
4. **BetterPagsanjan never processes transactions.** Service pages explain and
   then point to the responsible office or official channel.
5. **Emergency numbers state their provenance.** Unverified transcriptions are
   labeled with a caution; 911 always comes first.

See `AGENTS.md` for the complete project charter.

See [ROADMAP.md](ROADMAP.md) for current priorities, verification gaps, and
the trust-and-launch plan.

## License

This project is dual-licensed:

- **MIT License** — source code, free to use, modify, and distribute
  (see `LICENSE`).
- **CC BY 4.0** — text and compiled civic content, reusable with
  attribution to BetterPagsanjan.
