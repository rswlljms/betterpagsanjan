import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  ExternalLink,
  Globe,
  MessageSquarePlus,
  Server,
  WifiOff,
  type LucideIcon,
} from "lucide-react";
import { CivicNotice } from "@/components/civic/civic-notice";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { independence, site } from "@/data/site";
import { canonical } from "@/lib/metadata";

export const metadata: Metadata = {
  ...canonical("/privacy"),
  title: "Privacy",
  description:
    "How BetterPagsanjan handles privacy: no accounts, no cookies, no tracking, and plain-language details on Ask BetterPagsanjan, weather, maps, and offline caching.",
};

interface DataFlowItem {
  id: string;
  title: string;
  badge: string;
  badgeVariant: BadgeVariant;
  icon: LucideIcon;
  body: string;
  meta: { label: string; value: string }[];
}

const dataFlows: DataFlowItem[] = [
  {
    id: "ask-assistant",
    title: "Ask BetterPagsanjan (AI chat)",
    badge: "Do not enter personal info",
    badgeVariant: "warning",
    icon: Bot,
    body: "Ask searches on your device. Your questions and chat stay in the page until you clear it, close the widget or leave the page. Emergency lookups always stay local. If you select “Summarize with Gemini”, your browser sends the service ID, section and language choice to BetterPagsanjan. Our server can reuse a public summary for up to an hour. When a new summary is needed, the server sends Google Gemini the guide title, selected public content and language instructions. The summary cache contains no chat history or visitor identifiers. Leave out personal details. The server uses your IP address in memory to limit API requests to ten per minute.",
    meta: [
      { label: "Optional summaries", value: "Google Gemini API" },
      { label: "Rate limit window", value: "60 seconds" },
    ],
  },
  {
    id: "correction-form",
    title: "Suggest a correction form",
    badge: "Do not enter personal info",
    badgeVariant: "warning",
    icon: MessageSquarePlus,
    body: "The /suggest form collects only the topic, page path, correction details, and optional official source you type — no name, email, or account is requested. When server delivery is enabled, BetterPagsanjan submits that text to its GitHub review queue so volunteers can verify it against official documents before editing any page. Because the default queue is public, never include personal details, phone numbers, or private complaints. The server uses your IP address in memory to limit submissions to five every ten minutes and never includes your IP in the review record.",
    meta: [
      { label: "Review queue", value: "GitHub Issues API (server-side)" },
      { label: "Rate limit window", value: "10 minutes (5 max)" },
    ],
  },
  {
    id: "weather-and-map",
    title: "Live weather and interactive map",
    badge: "Direct browser fetch",
    badgeVariant: "neutral",
    icon: Globe,
    body: "The homepage weather card fetches Pagsanjan’s forecast directly from Open-Meteo using fixed town coordinates, never your device location. The interactive map loads tiles directly from OpenStreetMap, and your browser opens early connections (preconnect) to both hosts. Both services receive standard request metadata such as your IP address and browser headers under their own privacy policies.",
    meta: [
      { label: "Hosts", value: "api.open-meteo.com · tile.openstreetmap.org" },
      { label: "Device GPS", value: "Blocked" },
    ],
  },
  {
    id: "offline-cache",
    title: "Offline emergency cache",
    badge: "Stored on your device",
    badgeVariant: "primary",
    icon: WifiOff,
    body: "Your browser saves emergency pages, site assets and visited pages without query parameters for offline reading. The offline cache skips search URLs. Search terms can still appear in your browser history and hosting logs. Checklist selections stay in your current tab. You can clear site data in your browser settings at any time.",
    meta: [
      { label: "Storage", value: "Browser Cache Storage" },
      { label: "Control", value: "Clear site data anytime" },
    ],
  },
  {
    id: "hosting-logs",
    title: "Hosting access logs",
    badge: "Standard web logs",
    badgeVariant: "neutral",
    icon: Server,
    body: "BetterPagsanjan is hosted on Vercel. Like any web host, Vercel may record standard server access logs (IP address, requested path, timestamp, and browser user agent) to keep the site secure and reliable.",
    meta: [
      { label: "Host", value: "Vercel" },
      { label: "Purpose", value: "Security and reliability" },
    ],
  },
];

const atAGlance = [
  { label: "Cookies", value: "None" },
  { label: "Local / session storage", value: "None" },
  { label: "Analytics & ad trackers", value: "None" },
  { label: "Accounts & sign-in", value: "None" },
  { label: "Web fonts", value: "Self-hosted" },
  { label: "Camera, mic & GPS", value: "Blocked" },
];

export default function PrivacyPage() {
  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <Container className="flex flex-col gap-3 py-6 sm:py-9 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div>
            <h1 className="text-[1.65rem] leading-tight tracking-tight sm:text-4xl">
              Privacy notice
            </h1>
            <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-graphite sm:text-base">
              BetterPagsanjan requires no account, sets no cookies, and runs no
              analytics or ad trackers. Here is the limited technical data
              handled when you use the site.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 text-sm lg:shrink-0 lg:flex-col lg:items-end">
            <Link
              href="/about#terms"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              Terms of use &amp; disclaimers
              <ArrowRight className="size-4 shrink-0" aria-hidden />
            </Link>
            <Link
              href="/sources"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              Source registry
              <ArrowRight className="size-4 shrink-0" aria-hidden />
            </Link>
            <p className="text-muted tabular-nums">
              No cookies · No accounts · Reviewed December 2026
            </p>
          </div>
        </Container>
      </header>

      <Container className="grid items-start gap-8 pt-6 pb-12 sm:pt-8 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_24rem] xl:gap-12">
        <div>
          <section aria-labelledby="processed-heading">
            <h2
              id="processed-heading"
              className="text-xl tracking-tight sm:text-2xl"
            >
              What is processed when you use the site
            </h2>
            <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-muted">
              Every third-party request or temporary technical record this site
              creates, with its scope and retention.
            </p>

            <ul className="mt-4 divide-y divide-line border-y border-line">
              {dataFlows.map((item) => {
                const Icon = item.icon;
                return (
                  <li
                    key={item.id}
                    id={item.id}
                    className="py-4 [overflow-wrap:anywhere] sm:px-3"
                  >
                    <div className="flex items-start gap-3 sm:gap-4">
                      <Icon
                        className="mt-0.5 size-5 shrink-0 text-link sm:size-6"
                        strokeWidth={1.8}
                        aria-hidden
                      />
                      <div className="flex grow flex-wrap items-center justify-between gap-2">
                        <h3 className="font-ui text-base leading-snug sm:text-lg">
                          {item.title}
                        </h3>
                        <Badge variant={item.badgeVariant}>{item.badge}</Badge>
                      </div>
                    </div>
                    <div className="mt-2 sm:pl-10">
                      <p className="max-w-[68ch] text-sm leading-relaxed text-graphite">
                        {item.body}
                      </p>
                      <dl className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
                        {item.meta.map(({ label, value }) => (
                          <div key={label} className="flex gap-1.5">
                            <dt className="font-medium text-ink">{label}:</dt>
                            <dd>{value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="external-heading" className="mt-8">
            <h2
              id="external-heading"
              className="text-xl tracking-tight sm:text-2xl"
            >
              External links and official portals
            </h2>
            <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-graphite">
              BetterPagsanjan does not process government applications,
              payments, complaints, or consultation comments. Links to the
              Municipality of Pagsanjan portal, national agencies (PSA, COA,
              DPWH, PhilGEPS, BIR, DILG), Open-Meteo, and OpenStreetMap leave
              this site and are governed by those organizations&rsquo; own
              privacy policies.
            </p>
          </section>
        </div>

        <div className="space-y-6">
          <aside
            aria-labelledby="glance-heading"
            className="rounded-xl bg-bp-info-banner-bg p-5 sm:p-6"
          >
            <h2 id="glance-heading" className="text-xl tracking-tight">
              Privacy at a glance
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              This site sets no cookies, so there is no cookie banner or
              separate cookie policy. If analytics, sign-in, or third-party
              embeds are ever added, this page will be updated first.
            </p>
            <dl className="mt-4 divide-y divide-primary-100 text-sm">
              {atAGlance.map(({ label, value }) => (
                <div
                  key={label}
                  className="flex items-baseline justify-between gap-4 py-2.5"
                >
                  <dt className="text-graphite">{label}</dt>
                  <dd className="shrink-0 font-semibold text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </aside>

          <section
            aria-labelledby="contact-heading"
            className="text-sm leading-relaxed"
          >
            <h2 id="contact-heading" className="text-xl tracking-tight">
              Questions &amp; RA 10173
            </h2>
            <p className="mt-3 text-graphite">
              BetterPagsanjan practices data minimization in line with the
              Philippine Data Privacy Act of 2012 (Republic Act No. 10173) and
              keeps no database of visitor personal information.
            </p>
            <p className="mt-2 text-graphite">
              For content corrections or source tips, use the{" "}
              <Link href="/suggest" className="font-semibold text-link">
                suggestion and correction form
              </Link>
              . For privacy questions or removal of personal contact details
              published in error, open an issue on the project repository.
            </p>
            <a
              href={`${site.repository}/issues`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              Open an issue on GitHub
              <span className="sr-only"> (opens in a new tab)</span>
              <ExternalLink className="size-4 shrink-0" aria-hidden />
            </a>
            <p className="text-xs text-muted">Last reviewed December 2026</p>
          </section>
        </div>
      </Container>

      <section
        aria-label="Independent project and terms of use"
        className="border-t border-line bg-white py-10 sm:py-12"
      >
        <Container>
          <CivicNotice
            title="Independent project and terms of use"
            titleId="privacy-disclaimer-heading"
            links={[
              { label: "Terms of use and disclaimers", href: "/about#terms" },
              { label: "About BetterPagsanjan", href: "/about" },
              { label: "Full source registry", href: "/sources" },
            ]}
          >
            <p>{independence.short}</p>
          </CivicNotice>
        </Container>
      </section>
    </div>
  );
}
