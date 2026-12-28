import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Flame,
  Landmark,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { FooterWordmark } from "@/components/civic/footer-wordmark";
import { Container } from "@/components/ui/container";
import { emergencyContacts, nationalHotline } from "@/data/emergency/contacts";
import { offices } from "@/data/government/offices";
import { civicLocations } from "@/data/locations/locations";
import { footerNavGroups } from "@/data/navigation";
import { site } from "@/data/site";
import { getSource } from "@/data/sources";
import packageJson from "@/package.json";

/**
 * BetterPagsanjan civic footer: bookends the homepage's #001945 civic navy
 * hero with an asymmetric identity + verified contact ledger, 4-column site
 * directory, inline source citations, strict independence disclaimer
 * (AGENTS.md §3, §14, §54), and full-width Avenir Bold wordmark.
 */

interface CivicLedgerItem {
  id: string;
  label: string;
  detail: string;
  primaryContact?: string;
  href: string;
  icon: LucideIcon;
  urgent?: boolean;
}

function buildCivicLedger(): CivicLedgerItem[] {
  const municipalHallLoc = civicLocations.find(
    (loc) =>
      loc.id === "municipal-hall" && loc.verification.status === "verified",
  );
  const municipalHallPhone = emergencyContacts.find(
    (c) => c.id === "municipal-hall" && c.verification.status === "verified",
  )?.numbers[0]?.value;

  const mdrrmoOffice = offices.find(
    (o) => o.id === "mdrrmo" && o.verification.status === "verified",
  );
  const fireLoc = civicLocations.find(
    (loc) =>
      loc.id === "pagsanjan-fire-station" &&
      loc.verification.status === "verified",
  );
  const firePhone = emergencyContacts.find(
    (c) => c.id === "bfp-pagsanjan" && c.verification.status === "verified",
  )?.numbers[0]?.value;

  const items: CivicLedgerItem[] = [
    {
      id: "national-911",
      label: "Nationwide Emergency Hotline",
      detail: "Police, fire, and medical dispatch — call first",
      primaryContact: nationalHotline.number,
      href: "/emergency",
      icon: PhoneCall,
      urgent: true,
    },
  ];

  if (municipalHallLoc?.address) {
    items.push({
      id: "municipal-hall",
      label: "Pagsanjan Municipal Hall",
      detail: municipalHallLoc.address,
      primaryContact: municipalHallPhone,
      href: "/map#location-municipal-hall",
      icon: Landmark,
    });
  }

  if (mdrrmoOffice?.phone) {
    items.push({
      id: "mdrrmo",
      label: "MDRRMO Operations Center",
      detail: mdrrmoOffice.email ?? "Disaster response and early warning",
      primaryContact: mdrrmoOffice.phone,
      href: "/government#office-mdrrmo",
      icon: ShieldAlert,
    });
  }

  if (fireLoc?.address) {
    items.push({
      id: "fire-station",
      label: "Pagsanjan Fire Station (BFP)",
      detail: fireLoc.address,
      primaryContact: firePhone,
      href: "/map#location-pagsanjan-fire-station",
      icon: Flame,
    });
  }

  return items;
}

const citedPortals: { sourceId: string; label: string; role: string }[] = [
  {
    sourceId: "pagsanjan-legislative-portal",
    label: "Bayan ng Pagsanjan",
    role: "Official LGU Portal",
  },
  {
    sourceId: "bettergov-dpwh",
    label: "BetterGov.PH",
    role: "Open Civic Datasets",
  },
  {
    sourceId: "psa",
    label: "PSA",
    role: "Census & PSGC",
  },
  {
    sourceId: "philgeps",
    label: "PhilGEPS",
    role: "Procurement Data",
  },
  {
    sourceId: "coa-lgu-financial-reports",
    label: "COA",
    role: "Financial Reports",
  },
  {
    sourceId: "openstreetmap",
    label: "OpenStreetMap",
    role: "Map Tiles (ODbL)",
  },
];

export function SiteFooter() {
  const ledgerItems = buildCivicLedger();
  const year = new Date().getFullYear();

  return (
    <footer className="bp-footer-surface relative border-t-2 border-gold pb-[env(safe-area-inset-bottom)] text-primary-100">
      {/* Band 1: Asymmetric civic identity (left) + verified contact ledger (right) */}
      <Container className="pt-12 pb-10 sm:pt-16 sm:pb-12">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:items-start lg:gap-14">
          {/* Left: Brand mark, mission, zero-cost civic pledge, primary links */}
          <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
            <Link
              href="/"
              prefetch={false}
              aria-label={`${site.name} — home`}
              className="inline-block rounded focus-visible:outline-gold"
            >
              {/* This fixed SVG needs no image loader or client component on other routes. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/logo/better-pagsanjan-logo-white.svg"
                alt="BetterPagsanjan"
                width={1221}
                height={463}
                loading="lazy"
                decoding="async"
                className="h-10 w-auto sm:h-11"
              />
            </Link>

            <h2 className="mt-5 max-w-md font-display text-2xl leading-snug font-semibold tracking-[-0.02em] text-white sm:text-[1.65rem]">
              Public information for Pagsanjan, Laguna —{" "}
              <span className="relative inline-block">
                verified
                <svg
                  aria-hidden="true"
                  viewBox="0 0 180 12"
                  className="absolute -bottom-[0.22em] left-0 w-full fill-gold"
                >
                  <path d="M0 10C38 0 92 -4 148 5Q165 8 180 5C156 17 97 0 0 12Z" />
                </svg>
              </span>{" "}
              and free to use.
            </h2>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#bfd1f0]">
              An independent civic guide organizing government services,
              municipal directories, public budgets, ordinances, and emergency
              contacts from authoritative sources.
            </p>

            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3.5 py-1.5 text-xs font-semibold text-gold">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-gold"
              />
              <span>Cost to the people of Pagsanjan = ₱0</span>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <Link
                href="/ask"
                prefetch={false}
                className="bp-footer-action inline-flex min-h-11 items-center gap-2 rounded-lg bg-gold px-4 py-2.5 text-sm font-semibold text-bp-ink hover:bg-[#ffdf83] focus-visible:outline-white"
              >
                <Sparkles className="size-4 shrink-0" aria-hidden="true" />
                <span>Ask BetterPagsanjan</span>
              </Link>
              <Link
                href="/sources"
                prefetch={false}
                className="bp-footer-action inline-flex min-h-11 items-center gap-2 rounded-lg border border-primary-300/30 bg-primary-800/45 px-4 py-2.5 text-sm font-medium text-white hover:border-primary-300/60 hover:bg-primary-800/75 focus-visible:outline-gold"
              >
                <ShieldCheck
                  className="size-4 shrink-0 text-gold"
                  aria-hidden="true"
                />
                <span>How sources are verified</span>
              </Link>
            </div>
          </div>

          {/* Right: Architectural verified civic contact ledger */}
          <div className="overflow-hidden rounded-xl border border-primary-300/20 bg-[#00225c]/55">
            <div className="flex items-center justify-between gap-3 border-b border-primary-300/15 px-5 py-3.5">
              <h2 className="font-display text-sm font-semibold text-white">
                Verified Pagsanjan Contacts
              </h2>
              <span className="shrink-0 whitespace-nowrap text-xs font-medium text-[#9bb6e4] tabular-nums">
                16 Barangays
              </span>
            </div>

            <ul className="divide-y divide-primary-300/15">
              {ledgerItems.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      prefetch={false}
                      className="bp-footer-ledger-row group flex min-h-14 items-start justify-between gap-4 px-5 py-3.5 focus-visible:-outline-offset-2 focus-visible:outline-gold"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <Icon
                          className={`mt-0.5 size-4 shrink-0 ${
                            item.urgent ? "text-gold" : "text-bp-action-blue"
                          }`}
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <span className="block text-sm font-semibold text-white group-hover:underline">
                            {item.label}
                          </span>
                          <span className="mt-0.5 block text-xs leading-snug text-[#bfd1f0] [overflow-wrap:anywhere]">
                            {item.detail}
                          </span>
                        </div>
                      </div>
                      {item.primaryContact ? (
                        <span
                          className={`shrink-0 text-right text-xs font-semibold tabular-nums ${
                            item.urgent
                              ? "rounded-full bg-gold/15 px-2.5 py-1 text-gold"
                              : "pt-0.5 text-primary-50"
                          }`}
                        >
                          {item.primaryContact}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="border-t border-primary-300/15 bg-[#001a47]/65 px-5 py-3">
              <Link
                href="/government"
                prefetch={false}
                className="bp-footer-link group inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-gold hover:text-[#ffdf83] focus-visible:outline-gold"
              >
                <span>Open full municipal office directory</span>
                <ArrowRight
                  className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>

        {/* Band 2: 4-column civic navigation (calm centered single column on phones) */}
        <div className="mt-10 grid grid-cols-1 gap-y-9 border-t border-primary-300/15 pt-10 text-center sm:mt-12 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-10 sm:text-left lg:grid-cols-4 lg:gap-x-12">
          {footerNavGroups.map((group) => (
            <nav key={group.heading} aria-label={group.heading}>
              <h2 className="font-display text-xs font-semibold tracking-[0.12em] text-[#9bb6e4] uppercase sm:text-sm sm:tracking-tight sm:text-white sm:normal-case">
                {group.heading}
              </h2>
              <ul className="mt-3.5 space-y-1.5 sm:mt-3 sm:space-y-1">
                {group.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      prefetch={false}
                      className="bp-footer-link inline-flex min-h-9 items-center rounded text-sm text-[#bfd1f0] hover:text-white focus-visible:outline-gold"
                    >
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Band 3: Cited public sources & open data references (non-affiliated) */}
        <div className="mt-10 border-y border-primary-300/15 py-6 text-center lg:text-left">
          <div className="flex flex-col items-center gap-3.5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
            <h2 className="shrink-0 font-display text-xs font-semibold tracking-[0.12em] text-[#9bb6e4] uppercase">
              Sources cited
            </h2>
            <ul
              aria-label="Cited public sources and open data references"
              className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 sm:gap-x-6 lg:justify-end"
            >
              {citedPortals.map((portal) => {
                const source = getSource(portal.sourceId);
                const href = source?.url ?? "/sources";
                return (
                  <li key={portal.sourceId}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`${portal.label} — ${portal.role}`}
                      className="bp-footer-source inline-flex min-h-9 items-center gap-1 rounded text-sm font-medium text-primary-50 focus-visible:outline-gold sm:text-[13px]"
                    >
                      <span>{portal.label}</span>
                      <ArrowUpRight
                        className="bp-footer-source-arrow size-3.5 shrink-0 text-gold"
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Band 4: License, non-affiliation (AGENTS.md §54), and version */}
        <div className="mt-8 flex flex-col items-center gap-2 text-center text-xs leading-relaxed text-[#9bb6e4] sm:mt-6 sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <div className="flex flex-col items-center gap-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-2 sm:gap-y-1">
            <p className="text-primary-50">
              © {year} {site.name}
            </p>
            <span
              aria-hidden="true"
              className="hidden text-primary-300/40 sm:inline"
            >
              ·
            </span>
            <p className="text-[#9bb6e4]">MIT | CC BY 4.0</p>
            <span
              aria-hidden="true"
              className="hidden text-primary-300/40 sm:inline"
            >
              ·
            </span>
            <p>Not an official website of the Municipality of Pagsanjan.</p>
          </div>
          <p className="mt-1 shrink-0 font-semibold text-white tabular-nums sm:mt-0">
            Ver. {packageJson.version}
          </p>
        </div>
      </Container>

      {/* Band 5: Giant Avenir Bold wordmark */}
      <FooterWordmark word={site.name} />
    </footer>
  );
}
