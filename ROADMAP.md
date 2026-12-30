# BetterPagsanjan roadmap

Updated: December 14, 2026.

BetterPagsanjan is an independent civic information project, not an official
municipal service. This roadmap supplements the priorities in `AGENTS.md`.

## Current position

Features from charter Phases 1–4 are implemented: civic directories, service
discovery, public information, a map, participation guides, an assistant,
offline emergency information, and read-only open data. Implementation does
not mean every record is verified or that each phase is fully complete.
Consultations are still empty; reporting routes, office contacts, and most
facility locations need local verification. Filipino localization is outstanding.

## Phase 5 — Trust and launch

### 1. Publish reviewed municipal updates

- [x] Publish a small manually reviewed set from the municipal news portal.
- [x] Show original-story links, publication dates, and per-record check dates
      on the announcements page; link homepage previews to those records.
- [x] Label summaries as BetterPagsanjan summaries. Publication dates are not
      event dates, registration deadlines, or proof a program is still open.
- [x] Correct the announcements fallback attribution to the current portal.
- [x] Establish a regular editorial review cadence for new and outdated posts:
      a weekly detection workflow opens or updates one review issue, the page
      warns after 60 days without review, and links to the official news feed.
      Publishing remains a manual, reviewed commit.

### 2. Expand Citizen's Charter service coverage

The starting dataset has three verified service guides (new and renewal
business permits and local birth-certificate copies) and seven pending guides.

- [x] Transcribe local marriage- and death-certificate copies.
- [x] Transcribe real property tax payment, general health consultation,
      new senior citizen IDs, and building permits.
- [x] Include requirements, steps, fees, processing times, exact printed/PDF
      page citations, scope limitations, and individual verification dates.
- [x] Retain published discrepancies and conditional requirements explicitly.
- [ ] Verify barangay clearance from barangay-level sources when available;
      the municipal charter does not establish its local procedure or fees.

Authoritative starting point: [2026 Citizen's Charter](https://www.pagsanjanlaguna.com/citizenscharter).

After the October 27 transcription pass, nine of ten guides have verified
charter details within their stated scope. Barangay clearance remains pending.
Lint, typecheck, production build, and mobile/desktop browser smoke checks
passed for this content increment; the remaining quality-gate work is below.

### 3. Verify local contact and location information

- [x] Verify available contacts/hours for municipal offices from the 2026
      Citizen's Charter (December 14, 2026): 16 offices now carry verified
      charter phone numbers and/or emails (including Civil Registrar, Health,
      MSWDO, MPDO, Engineering, OBO, MENRO, GSO, MDRRMO, Sangguniang Bayan, and
      Vice Mayor), surfaced on `/government`, `/services/[slug]`, and `/report`.
      Office hours (except MENRO) and direct contacts for the Mayor, Treasurer,
      Assessor, and BPLO are not published in the charter and remain pending.
- [ ] Recheck emergency contacts, especially the pending PNP numbers.
      (December 14, 2026: MDRRMO, BFP, and Municipal Hall trunkline re-verified
      against the official portal, 2026 Charter, and DTI CMCI; PNP local
      numbers remain pending because the official portal still omits them and
      regional PNP directories block automated access.)
- [ ] Confirm remaining candidate facility pins and evacuation facilities using
      authoritative location evidence. (December 14, 2026: Police Station and
      Fire Station sites in Barangay San Isidro confirmed via Municipal
      Ordinance No. 08-2023 and Resolutions No. 84-2023 and 060-2024, and
      MENRO's Barangay San Isidro address confirmed via the 2026 Charter.
      Health facilities, barangay halls, exact coordinates, and an official
      list of designated evacuation centers remain pending.)
- [x] Expand the government roster from dated sources (December 14, 2026): full
      Sangguniang Bayan roster (Vice Mayor, 8 regular members, ABC President,
      SK President, and SB Secretary) verified against signed Resolution No.
      186-2026 (November 23, 2026) and the official Legislative directory.
- [ ] Expand barangay contact information and office addresses only when
      supported by dated sources.
- [ ] Migrate remaining shared freshness labels to per-record dates as each
      record is actually reviewed; never advance dates in bulk.

### 4. Strengthen quality gates

- [x] Add data-integrity checks for source references, verification dates,
      unique IDs/slugs, cross-links, and census totals. `npm run check:data`
      runs offline in CI and also checks date formats, placeholder strings, and
      the FY2026 project total.
- [ ] Check public API contracts and high-value citizen journeys.
- [ ] Check mobile layouts, keyboard access, focus, contrast, and offline
      emergency behavior; add useful automated coverage to CI.
- [x] Audit official links and introduce a repeatable broken-link review.
      `npm run check:links` probes every cited URL and reports missing, blocked,
      or unreachable links; it is manual and report-only so CI never depends on
      government-site uptime. First run (October 27, 2026): 69 reachable, 8
      bot-blocked (PSA, Official Gazette, pagsanjan.gov.ph), and 1 unreachable
      (DILG). Recheck the blocked pages in a browser before editing their data.
- [x] Emit per-page canonical URLs. Every route declares its own canonical path
      through `lib/metadata.ts`, which also supplies the Open Graph URL; a
      `check:seo` gate fails CI when a page loses it or declares the wrong path.
- [x] Return real 404s for unknown `[slug]` values: the seven static-param
      routes set `dynamicParams = false`, so made-up record URLs answer 404
      instead of a `200` not-found page.

### 5. Release and launch

- [x] Confirm the deployment target with the maintainer: Vercel, matching
      AGENTS.md §9.
- [x] Keep staging deployments out of search results: `robots.txt` disallows
      crawling and responses carry `X-Robots-Tag: noindex` until
      `SITE_LAUNCHED=true`, so a preview URL can be tested without being
      indexed.
- [x] Deploy the first staging build to Vercel:
      https://betterpagsanjan.vercel.app (October 31, 2026). Verified pre-launch:
      `robots.txt` disallows crawling, responses carry `X-Robots-Tag: noindex`,
      the key pages and `/api/v1/services` return 200, and the assistant answers
      through the model (`mode: "ai"`) with grounded page links.
- [x] Register the production domain (`betterpagsanjan.org` registered on
      Cloudflare and connected to Vercel with HTTPS and `www` → apex `308`
      redirect verified on December 30, 2026).
- [x] Document the production environment: `.env.example` lists every variable,
      a Vercel build warns while the canonical URL is unset, and the README
      describes the deploy and smoke-check steps.
- [x] Set `NEXT_PUBLIC_SITE_URL`, `SITE_LAUNCHED=true`, and the server-side
      model key in Vercel Production (`https://betterpagsanjan.org` live with
      public indexing, `gemini-3.5-flash-lite` summaries, private `/suggest`
      delivery, and Google Search Console verified on December 30, 2026).
- [x] Make assistant rate limits suitable for the chosen deployment topology:
      bounded key storage, no self-extending penalty window, a `Retry-After`
      response, and the serverless per-instance caveat documented in the README.
- [ ] Replace the in-memory rate-limit store with a shared one (Upstash Redis or
      Vercel KV) if traffic ever justifies a site-wide quota.
- [x] Run lint, typecheck, civic-data check, and production build: October 31,
      2026, all passing.
- [x] Run browser-level deployed smoke checks — Playwright verified desktop
      and mobile routes, keyboard navigation, service-worker install
      (`https://betterpagsanjan.org/sw.js`), and offline `/emergency` and
      `/offline` with 9 verified `tel:` links and 0 errors (December 30, 2026).
- [x] Prepare v0.4.0: version bump and curated changelog entry.
- [ ] Tag v0.4.0 after release review.

## Follow-on phase — English and Filipino

- [ ] Add maintainable language routing/dictionaries and translate navigation
      and shared interface text first.
- [ ] Translate priority service summaries with human review.
- [ ] Require human review for emergency, legal, and procedural translations.
- [ ] Preserve source links and verification scope in both languages.

## Completion standard

Each increment must solve a citizen need, preserve mobile accessibility,
provide traceable sources and honest freshness, pass relevant checks, and
clearly direct actual transactions to official channels. Unavailable facts
remain unavailable rather than being filled with estimates.
