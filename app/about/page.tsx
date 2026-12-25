import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, ShieldCheck, X } from "lucide-react";
import { CivicNotice } from "@/components/civic/civic-notice";
import { SourceAttribution } from "@/components/civic/source-attribution";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { independence, site } from "@/data/site";
import { canonical } from "@/lib/metadata";

export const metadata: Metadata = {
  ...canonical("/about"),
  title: "About",
  description:
    "BetterPagsanjan is an independent civic technology project for the people of Pagsanjan, Laguna. It is not an official website of the Municipality of Pagsanjan.",
};

const isItems = [
  "An independent civic technology project for the people of Pagsanjan",
  "A layer that organizes publicly available government information",
  "A guide that points official transactions to the right government office",
  "A platform that shows its sources and “last checked” dates",
];

const isNotItems = [
  "An official website, portal, or service of the Municipality of Pagsanjan",
  "Operated by, endorsed by, or speaking for the municipal government",
  "A system that can receive applications, complaints, or payments",
  "A source of government authority or official decisions",
];

const workflowSteps = [
  { step: "Draft", detail: "Information is collected from a public source." },
  { step: "Review", detail: "It is checked against the cited source." },
  { step: "Verified", detail: "The record carries its source and date." },
  { step: "Published", detail: "It appears on the platform with attribution." },
  {
    step: "Archived",
    detail: "Outdated records are removed or clearly labeled.",
  },
];

const termsItems = [
  {
    title: "Independent guide, not the LGU",
    detail:
      "BetterPagsanjan is not operated by or affiliated with the Municipality of Pagsanjan and cannot receive applications, payments, complaints, or consultation comments.",
  },
  {
    title: "Provided as-is — verify before acting",
    detail:
      "Civic summaries, fees, contacts, AI replies, and offline cached pages can be incomplete or outdated. Confirm official details with the responsible office, and call 911 first in an emergency.",
  },
  {
    title: "Open licenses",
    detail:
      "Source code is licensed under MIT and BetterPagsanjan’s compiled guides under CC BY 4.0. Cited government records belong to their issuing agencies, and map tiles and boundaries are © OpenStreetMap contributors under ODbL.",
  },
  {
    title: "Fair use of endpoints",
    detail:
      "Public read-only open data (/api/v1/*) and Ask BetterPagsanjan (/api/ask) are free for civic use. Automated abuse or high-volume flooding of /api/ask is rate-limited and prohibited.",
  },
];

const phases = [
  {
    name: "Phase 1 — Civic foundation",
    detail:
      "Homepage, service finder, government directory, barangay directory, emergency information, search, and source attribution.",
  },
  {
    name: "Phase 2 — Public information",
    detail:
      "Ordinances, resolutions, public documents, statistics, transparency, and the civic map.",
  },
  {
    name: "Phase 3 — Civic participation",
    detail:
      "Public consultations, community feedback, and official reporting links.",
  },
  {
    name: "Phase 4 — Local innovation",
    detail:
      "Civic assistant with retrieval from the verified dataset, offline emergency center, and open data.",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <Container className="flex flex-col gap-3 py-6 sm:py-9 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div>
            <h1 className="text-[1.65rem] leading-tight tracking-tight sm:text-4xl">
              About BetterPagsanjan
            </h1>
            <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-graphite sm:text-base">
              {independence.short}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 text-sm lg:shrink-0 lg:flex-col lg:items-end">
            <Link
              href="/privacy"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              Privacy notice
              <ArrowRight className="size-4 shrink-0" aria-hidden />
            </Link>
            <Link
              href="/sources"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              Full source registry
              <ArrowRight className="size-4 shrink-0" aria-hidden />
            </Link>
            <p className="text-muted">MIT code · CC BY 4.0 content</p>
          </div>
        </Container>
      </header>

      <Container className="space-y-10 pt-6 pb-10 sm:pt-8 sm:pb-12">
        <section aria-labelledby="what-heading">
          <h2 id="what-heading" className="sr-only">
            What BetterPagsanjan is and is not
          </h2>
          <div className="grid divide-y divide-line overflow-hidden rounded-xl border border-line bg-white lg:grid-cols-2 lg:divide-x lg:divide-y-0">
            <div className="p-5 sm:p-6">
              <h3 className="text-lg tracking-tight text-ink">What it is</h3>
              <ul className="mt-3 list-none space-y-2.5">
                {isItems.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-graphite"
                  >
                    <Check
                      className="mt-0.5 size-4 shrink-0 text-green-700"
                      aria-hidden
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-5 sm:p-6">
              <h3 className="text-lg tracking-tight text-ink">
                What it is not
              </h3>
              <ul className="mt-3 list-none space-y-2.5">
                {isNotItems.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-graphite"
                  >
                    <X
                      className="mt-0.5 size-4 shrink-0 text-red-700"
                      aria-hidden
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section aria-labelledby="verification-heading">
          <h2
            id="verification-heading"
            className="text-xl tracking-tight text-ink sm:text-2xl"
          >
            How information is handled
          </h2>
          <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-graphite">
            Civic facts on this platform must be traceable to a source. When
            information cannot be verified from an authoritative source, the
            platform says “Information not yet available” instead of inventing
            details. Verified records show their source and a last-checked date;
            anything pending is labeled as such.
          </p>
          <ol className="mt-5 grid list-none divide-y divide-line overflow-hidden rounded-xl border border-line bg-white sm:grid-cols-5 sm:divide-x sm:divide-y-0">
            {workflowSteps.map((item, index) => (
              <li key={item.step} className="p-4">
                <p className="text-xs font-semibold tracking-wider text-link uppercase tabular-nums">
                  Step {index + 1}
                </p>
                <p className="mt-1 font-semibold text-ink">{item.step}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {item.detail}
                </p>
              </li>
            ))}
          </ol>
          <p className="mt-4 max-w-[68ch] text-xs leading-relaxed text-muted">
            This workflow governs BetterPagsanjan&rsquo;s own editorial process.
            It is not, and must never be presented as, an official municipal
            approval process.
          </p>
          <SourceAttribution
            className="mt-4 max-w-[68ch]"
            sourceId="betterpagsanjan"
          />
        </section>
      </Container>

      <section
        aria-label="Privacy, terms of use, and roadmap"
        className="border-t border-line bg-surface py-10 sm:py-12"
      >
        <Container className="space-y-10">
          <div
            id="privacy"
            className="rounded-xl border border-line bg-white p-5 sm:p-6"
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
              <div className="max-w-[66ch]">
                <h2
                  id="privacy-heading"
                  className="flex items-center gap-2 text-lg tracking-tight text-ink sm:text-xl"
                >
                  <ShieldCheck
                    className="size-5 shrink-0 text-link"
                    aria-hidden
                  />
                  Privacy
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-graphite">
                  You do not need an account to browse, search, or read anything
                  on BetterPagsanjan. There is no sign-in, no cookies, and no
                  tracking database. Read the privacy notice for details on Ask
                  BetterPagsanjan (Google Gemini), rate-limit IPs, live weather,
                  map tiles, and offline caching.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
                <ButtonLink href="/privacy" variant="primary" size="sm">
                  Read privacy notice
                  <ArrowRight className="size-4 shrink-0" aria-hidden />
                </ButtonLink>
              </div>
            </div>
          </div>

          <section id="terms" aria-labelledby="terms-heading">
            <div className="max-w-[68ch]">
              <h2
                id="terms-heading"
                className="text-xl tracking-tight text-ink sm:text-2xl"
              >
                Terms of use and disclaimers
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                Plain-language rules for using BetterPagsanjan guides, open
                data, and the civic assistant.
              </p>
            </div>
            <ul className="mt-4 grid divide-y divide-line overflow-hidden rounded-xl border border-line bg-white sm:grid-cols-2 sm:divide-y-0">
              {termsItems.map((item, index) => {
                const isRightColumn = index % 2 === 1;
                const needsTopBorderSm = index >= 2;
                return (
                  <li
                    key={item.title}
                    className={[
                      "p-4 sm:p-5",
                      isRightColumn ? "sm:border-l sm:border-line" : "",
                      needsTopBorderSm ? "sm:border-t sm:border-line" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <h3 className="font-ui text-base font-semibold text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-graphite">
                      {item.detail}
                    </p>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="roadmap-heading">
            <div className="max-w-[68ch]">
              <h2
                id="roadmap-heading"
                className="text-xl tracking-tight text-ink sm:text-2xl"
              >
                Roadmap
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                How the platform is organized from core civic directories to
                local discovery tools.
              </p>
            </div>
            <ul className="mt-4 grid divide-y divide-line overflow-hidden rounded-xl border border-line bg-white sm:grid-cols-2 sm:divide-y-0">
              {phases.map((phase, index) => {
                const isRightColumn = index % 2 === 1;
                const needsTopBorderSm = index >= 2;
                return (
                  <li
                    key={phase.name}
                    className={[
                      "p-4 sm:p-5",
                      isRightColumn ? "sm:border-l sm:border-line" : "",
                      needsTopBorderSm ? "sm:border-t sm:border-line" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <h3 className="font-ui text-base font-semibold text-ink">
                      {phase.name}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-graphite">
                      {phase.detail}
                    </p>
                  </li>
                );
              })}
            </ul>
          </section>
        </Container>
      </section>

      <section
        aria-label="Independent project disclaimer"
        className="border-t border-line bg-white py-10 sm:py-12"
      >
        <Container>
          <CivicNotice
            title="Independent project disclaimer"
            titleId="disclaimer-heading"
            links={[
              {
                label: "Municipality of Pagsanjan — official portal",
                href: site.officialWebsite,
                external: true,
              },
              { label: "Privacy notice", href: "/privacy" },
              { label: "Full source registry", href: "/sources" },
            ]}
          >
            {independence.footer.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </CivicNotice>
        </Container>
      </section>
    </div>
  );
}
