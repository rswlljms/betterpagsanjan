import type { Metadata } from "next";
import Link from "next/link";
import {
  BarChart3,
  FileSearch,
  HardHat,
  Landmark,
  Map,
  Mountain,
  ScrollText,
  Users,
} from "lucide-react";
import { AnnouncementCard } from "@/components/civic/announcement-card";
import { CivicMapLoader } from "@/components/civic/civic-map-loader";
import Image from "next/image";
import { ArrowRight, Compass, Search } from "lucide-react";
import { AnnouncementFreshness } from "@/components/civic/announcement-freshness";
import { LocalTime } from "@/components/civic/local-time";
import { heroPhotos } from "@/data/tourism/hero-photos";
import { LinkCard } from "@/components/civic/link-card";
import { ServiceCard } from "@/components/civic/service-card";
import { StatCard } from "@/components/civic/stat-card";
import { WeatherCard } from "@/components/civic/weather-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { Button, ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import {
  announcements,
  newestReviewedAt,
  ANNOUNCEMENT_STALE_AFTER_DAYS,
} from "@/data/announcements";
import { getMappableLocations } from "@/data/locations/locations";
import { getFeaturedServices } from "@/data/services";
import { site } from "@/data/site";
import { statistics } from "@/data/statistics";
import { canonical } from "@/lib/metadata";

export const metadata: Metadata = canonical("/");

const shortcuts = [
  { label: "New business permit", slug: "business-permit" },
  { label: "Birth certificate", slug: "birth-certificate" },
  { label: "Barangay clearance", slug: "barangay-clearance" },
  { label: "Property tax", slug: "real-property-tax" },
];

const photograph = heroPhotos.find((photo) => photo.id === "pagsanjan-falls-1");

export default function HomePage() {
  const featured = getFeaturedServices();
  // Homepage embed mirrors the reference layout: barangay areas with only
  // the Municipal Hall pinned.
  const municipalHall = getMappableLocations().find(
    (location) => location.id === "municipal-hall",
  );
  const homeLocations = municipalHall ? [municipalHall] : [];
  const glanceStats = statistics.filter((item) =>
    ["population-2024", "barangays"].includes(item.id),
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    alternateName: "BetterPagsanjan",
    url: site.url,
    description: site.description,
    inLanguage: "en-PH",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="border-b border-line bg-white">
        <Container className="grid items-center gap-5 py-7 sm:gap-8 sm:py-10 md:grid-cols-[1.2fr_1fr] lg:gap-16 lg:py-12">
          <div className="min-w-0">
            <h1 className="text-[2.125rem] font-semibold leading-[1.09] tracking-[-0.035em] min-[380px]:text-[2.5rem] lg:text-[3.5rem]">
              How can we help you <span className="text-link">today?</span>
            </h1>
            <p className="mt-3 max-w-md text-base leading-relaxed text-muted sm:text-lg">
              An independent guide to public services and local information in
              Pagsanjan, Laguna.
            </p>
            <form
              action="/search"
              method="get"
              role="search"
              className="mt-5 flex items-center rounded-xl border border-slate-500 bg-white p-1.5 focus-within:ring-2 focus-within:ring-link sm:mt-7"
            >
              <label className="sr-only" htmlFor="home-search">
                Search BetterPagsanjan
              </label>
              <Search
                aria-hidden
                className="ml-2 hidden size-5 shrink-0 text-muted min-[380px]:block"
              />
              <input
                id="home-search"
                type="search"
                autoComplete="off"
                name="q"
                placeholder="Services, offices…"
                className="min-h-11 min-w-0 flex-1 px-2 text-base text-ink placeholder:text-muted focus-visible:outline-none sm:px-3"
              />
              <Button type="submit" className="px-4 sm:px-6">
                Search
              </Button>
            </form>
            <nav
              aria-label="Common service guides"
              className="mt-2 grid grid-cols-[1.2fr_1fr] gap-x-2 text-sm min-[360px]:gap-x-4 sm:flex sm:flex-wrap sm:gap-x-5 md:grid lg:flex"
            >
              {shortcuts.map(({ label, slug }) => (
                <Link
                  key={slug}
                  href={`/services/${slug}`}
                  className="inline-flex min-h-11 items-center font-medium text-link underline decoration-primary-300 underline-offset-4 hover:decoration-current"
                >
                  {label}
                </Link>
              ))}
            </nav>
            <Link
              href="/services/guide"
              className="group mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink hover:text-link sm:text-base"
            >
              <Compass aria-hidden className="size-5 text-link" /> Find the
              service you need
              <ArrowRight
                aria-hidden
                className="size-4 transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
          {photograph && (
            <figure className="relative aspect-[1.8] w-full overflow-hidden rounded-xl bg-surface md:aspect-auto md:h-full md:min-h-80">
              <Image
                src={photograph.src}
                alt={photograph.subject}
                fill
                priority
                sizes="(min-width: 1200px) 488px, (min-width: 768px) 42vw, 100vw"
                className="object-cover object-[center_58%] md:object-[center_66%]"
              />
              <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-black/70 px-3 text-xs text-white sm:px-4">
                <span className="flex items-center gap-2 font-medium">
                  <span aria-hidden className="size-2 rounded-full bg-gold" />
                  Pagsanjan Falls
                </span>
                <Link
                  className="inline-flex min-h-11 items-center underline underline-offset-2 focus-visible:outline-white"
                  href={`/tourism#${photograph.id}`}
                >
                  <span className="sr-only">Photo credits · </span>
                  {photograph.license}
                </Link>
              </figcaption>
            </figure>
          )}
        </Container>
      </section>

      {/* Popular services */}
      <section className="py-9 sm:py-12">
        <Container>
          <SectionHeading
            title="Popular services"
            action={{ label: "Browse all services", href: "/services" }}
          />
          <ul className="mt-5 grid list-none gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((service) => (
              <li key={service.id} className="h-full">
                <ServiceCard service={service} />
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Latest announcements */}
      <section className="border-y border-line bg-white py-10 sm:py-14">
        <Container>
          <SectionHeading
            title="Latest announcements & updates"
            description="Summaries of municipal news and notices. Dates show when each item was published."
            action={{ label: "View all updates", href: "/announcements" }}
          />
          {newestReviewedAt && (
            <div className="mt-5">
              <AnnouncementFreshness
                reviewedAt={newestReviewedAt}
                staleAfterDays={ANNOUNCEMENT_STALE_AFTER_DAYS}
                officialUrl={site.officialWebsite}
              />
            </div>
          )}
          {announcements.length === 0 ? (
            <p className="mt-8 max-w-3xl text-sm leading-relaxed text-muted">
              No announcements yet — see the{" "}
              <Link
                href="/announcements"
                className="font-medium text-link hover:underline"
              >
                announcements page
              </Link>{" "}
              or the{" "}
              <a
                href={site.officialWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-link hover:underline"
              >
                official channels of the Municipality of Pagsanjan
              </a>
              .
            </p>
          ) : (
            <ul className="mt-4 grid list-none gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {announcements.slice(0, 3).map((announcement) => (
                <li key={announcement.id} className="h-full">
                  <AnnouncementCard announcement={announcement} />
                </li>
              ))}
            </ul>
          )}
        </Container>
      </section>

      {/* Today in Pagsanjan — live weather + civic map */}
      <section className="py-9 sm:py-12">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SectionHeading title="Today in Pagsanjan" />
            <LocalTime />
          </div>
          <div className="mt-5 grid gap-3 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <WeatherCard />
            </div>
            <div className="lg:col-span-3">
              <CivicMapLoader
                locations={homeLocations}
                showFilters={false}
                fullMapHref="/map"
                pinNote="Municipal Hall pin is approximate — confirm on site."
              />
            </div>
          </div>
        </Container>
      </section>

      {/* Government & transparency */}
      <section className="border-t border-line bg-white py-9 sm:py-12">
        <Container>
          <SectionHeading
            title="Government & transparency"
            description="Who does what in the municipal government, and where public records live."
          />
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <LinkCard
              href="/government"
              title="Government directory"
              description="Municipal offices, their functions, and Municipal Hall contact details."
              icon={Landmark}
            />
            <LinkCard
              href="/transparency"
              title="Transparency"
              description="Budget, procurement, projects, and public documents — as they become verifiable."
              icon={FileSearch}
            />
            <LinkCard
              href="/ordinances"
              title="Ordinances & resolutions"
              description="A searchable public index of legislative documents — records appear only from verified official sources."
              icon={ScrollText}
            />
            <LinkCard
              href="/projects"
              title="Public projects"
              description="Project directory with status — only from verifiable public records."
              icon={HardHat}
            />
          </div>
        </Container>
      </section>

      {/* Explore Pagsanjan */}
      <section className="border-y border-line bg-surface py-9 sm:py-12">
        <Container>
          <SectionHeading
            title="Pagsanjan at a glance"
            description="Verified figures and local identity — every number carries its source and year."
          />
          {/* Row 1 fills all four columns: the two headline stats, then
              All statistics with Explore Pagsanjan lined up beside it. */}
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {glanceStats.map((item) => (
              <StatCard key={item.id} item={item} />
            ))}
            <LinkCard
              href="/statistics"
              title="All statistics"
              description="Population, geography, and classification — with sources and caveats."
              icon={BarChart3}
            />
            <LinkCard
              href="/tourism"
              title="Explore Pagsanjan"
              description="The falls, the gorge, the rivers, and 350+ years of town history."
              icon={Mountain}
            />
          </div>
          {/* Row 2 is a symmetric pair that fills the full row, so no
              trailing empty column is left on desktop. */}
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <LinkCard
              href="/barangays"
              title="Barangays"
              description="Directory of the 16 barangays of Pagsanjan."
              icon={Users}
            />
            <LinkCard
              href="/map"
              title="Civic map"
              description="Verified public locations in Pagsanjan, with sources — pins appear as coordinates are confirmed."
              icon={Map}
            />
          </div>
        </Container>
      </section>

      {/* Independent project notice — informational banner treatment */}
      <section className="py-9 sm:py-12">
        <Container>
          <div className="rounded-xl bg-bp-info-banner-bg p-5 sm:p-8">
            <h2 className="font-display text-lg font-semibold text-ink">
              An independent civic project
            </h2>
            <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-bp-graphite">
              BetterPagsanjan is not an official website of the Municipality of
              Pagsanjan. It is an independent project that organizes publicly
              available information, clearly labels what has and has not been
              verified, and directs official transactions to the appropriate
              government office.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <ButtonLink href="/about" variant="secondary" size="sm">
                About the project
              </ButtonLink>
              <ButtonLink href="/sources" variant="secondary" size="sm">
                View sources
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
