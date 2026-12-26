import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Compass,
  FileBadge,
  FileSearch,
  HardHat,
  House,
  Landmark,
  Map,
  MapPin,
  Mountain,
  ReceiptText,
  ScrollText,
  Search,
  Store,
  Users,
} from "lucide-react";
import { AnnouncementCard } from "@/components/civic/announcement-card";
import { CivicMapLoader } from "@/components/civic/civic-map-loader";
import { CivicNotice } from "@/components/civic/civic-notice";
import { AnnouncementFreshness } from "@/components/civic/announcement-freshness";
import { LocalTime } from "@/components/civic/local-time";
import { heroPhotos } from "@/data/tourism/hero-photos";
import { LinkCard } from "@/components/civic/link-card";
import { ServiceCard } from "@/components/civic/service-card";
import { StatCard } from "@/components/civic/stat-card";
import { WeatherCard } from "@/components/civic/weather-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";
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
  { label: "New business permit", slug: "business-permit", icon: Store },
  { label: "Birth certificate", slug: "birth-certificate", icon: FileBadge },
  { label: "Barangay clearance", slug: "barangay-clearance", icon: House },
  { label: "Property tax", slug: "real-property-tax", icon: ReceiptText },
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
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <section className="relative isolate bg-primary-900 text-white">
        <Container className="pt-8 sm:pt-10 md:py-12 lg:py-14 2xl:py-16">
          <div className="relative z-10 max-w-2xl md:w-3/5">
            <h1 className="max-w-[11em] text-[2.125rem] leading-[1.09] tracking-[-0.035em] text-white min-[380px]:text-[2.5rem] sm:text-5xl lg:text-[3.5rem]">
              Welcome to{" "}
              <span className="relative inline-block">
                BetterPagsanjan
                <svg
                  aria-hidden
                  viewBox="0 0 180 12"
                  className="absolute right-0 -bottom-[0.3em] w-[34%] fill-gold"
                >
                  <path d="M0 10C38 0 92 -4 148 5Q165 8 180 5C156 17 97 0 0 12Z" />
                </svg>
              </span>
            </h1>
            <p className="mt-5 max-w-md text-balance text-base leading-relaxed text-primary-50 sm:mt-6 sm:text-lg">
              An independent guide to public services and local information in
              Pagsanjan, Laguna.
            </p>
            <div className="@container mt-6 rounded-xl bg-white has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-4 has-[input:focus-visible]:outline-gold sm:mt-8">
              <form
                action="/search"
                method="get"
                role="search"
                className="flex items-center p-2 sm:p-2.5"
              >
                <label className="sr-only" htmlFor="home-search">
                  Search BetterPagsanjan
                </label>
                <Search
                  aria-hidden
                  className="ml-2 size-5 shrink-0 text-link sm:ml-3 sm:size-6"
                />
                <input
                  id="home-search"
                  type="search"
                  enterKeyHint="search"
                  autoComplete="off"
                  name="q"
                  placeholder="Services, offices…"
                  className="min-h-11 min-w-0 flex-1 px-2 text-base text-ink placeholder:text-muted focus-visible:outline-hidden sm:px-4 sm:text-lg"
                />
                <Button type="submit" size="lg" className="px-4 sm:px-8">
                  Search
                </Button>
              </form>
              <nav
                aria-label="Common service guides"
                className="grid grid-cols-[1.2fr_1fr] gap-px overflow-hidden rounded-b-xl border-t border-line bg-line text-sm @2xl:flex"
              >
                {shortcuts.map(({ label, slug, icon: Icon }) => (
                  <Link
                    key={slug}
                    href={`/services/${slug}`}
                    className="flex min-h-12 grow items-center gap-2 bg-primary-50 px-2 py-1.5 font-medium text-link transition-colors hover:bg-primary-100 hover:underline focus-visible:-outline-offset-4 @min-[22rem]:px-3 @2xl:justify-center"
                  >
                    <Icon
                      aria-hidden
                      className="hidden size-4 shrink-0 @min-[22rem]:block"
                    />
                    {label}
                  </Link>
                ))}
              </nav>
            </div>
            <Link
              href="/services/guide"
              className="group mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-gold sm:mt-4 sm:text-base"
            >
              <Compass aria-hidden className="size-5 text-gold" /> Find the
              service you need
              <ArrowRight
                aria-hidden
                className="size-4 transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
        </Container>
        {photograph && (
          <figure className="relative -mt-8 h-56 sm:h-72 md:absolute md:inset-y-0 md:right-0 md:left-[44%] md:mt-0 md:h-auto md:max-w-5xl 2xl:left-1/2">
            <div className="absolute inset-0 [mask-image:linear-gradient(transparent,black_36%)] md:[mask-image:linear-gradient(to_right,transparent,black_55%)] min-[128rem]:[mask-image:linear-gradient(to_right,transparent,black_50%,black_75%,transparent)]">
              <Image
                src={photograph.src}
                alt={photograph.subject}
                fill
                priority
                sizes="(min-width: 2048px) 1024px, (min-width: 1536px) 50vw, (min-width: 768px) 56vw, 100vw"
                className="object-cover object-[center_55%] md:object-[center_65%] 2xl:object-[center_55%]"
              />
              <div className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-black/85 to-transparent" />
            </div>
            <figcaption className="absolute right-4 bottom-1 flex items-center gap-2 text-xs sm:right-6 sm:bottom-3 lg:right-8 min-[1360px]:mr-20">
              <MapPin aria-hidden className="size-4 text-gold" />
              <span className="font-medium">Pagsanjan Falls</span>
              <Link
                className="inline-flex min-h-11 items-center underline underline-offset-2 hover:text-gold focus-visible:outline-white"
                href={`/tourism#${photograph.id}`}
              >
                <span className="sr-only">Photo credits · </span>
                {photograph.license}
              </Link>
            </figcaption>
          </figure>
        )}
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
              description="Compare municipal finances by year and open COA reports, budget ordinances and public documents."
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
          <CivicNotice
            title="An independent civic project"
            links={[
              { label: "About the project", href: "/about" },
              { label: "View sources", href: "/sources" },
            ]}
          >
            <p>
              BetterPagsanjan is not an official website of the Municipality of
              Pagsanjan. It is an independent project that organizes publicly
              available information, clearly labels what has and has not been
              verified, and directs official transactions to the appropriate
              government office.
            </p>
          </CivicNotice>
        </Container>
      </section>
    </>
  );
}
