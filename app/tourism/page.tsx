import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUp, ExternalLink } from "lucide-react";
import { CivicNotice } from "@/components/civic/civic-notice";
import { VerificationBadge } from "@/components/civic/verification-badge";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { site } from "@/data/site";
import { getSource } from "@/data/sources";
import { heroPhotos } from "@/data/tourism/hero-photos";
import { tourismHighlights } from "@/data/tourism/highlights";
import { formatLongDate } from "@/lib/format";
import { canonical } from "@/lib/metadata";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  ...canonical("/tourism"),
  title: "Explore Pagsanjan",
  description:
    "Pagsanjan's falls, rivers, gorge, history, and heritage — presented with sources and clearly labeled interpretations.",
};

const fallsPhoto = heroPhotos.find((photo) => photo.id === "pagsanjan-falls-1");
// Both appearances of the lead photograph share one responsive image request.
const fallsSizes = "(min-width: 1024px) 384px, (min-width: 768px) 47vw, 100vw";

function Highlights() {
  return (
    <div className="divide-y divide-line md:col-start-1 md:row-span-2 md:row-start-1">
      {tourismHighlights.map(
        ({ id, title, description, secondarySource, verification }) => {
          const source = verification.sourceId
            ? getSource(verification.sourceId)
            : undefined;
          const href = verification.sourceUrl ?? source?.url;
          const { verifiedAt } = verification;
          const secondary =
            secondarySource || source?.sourceType === "reference";

          return (
            <section
              key={id}
              aria-labelledby={id}
              className="py-6 first:pt-0 last:pb-0"
            >
              <h2 id={id} className="text-xl tracking-tight sm:text-2xl">
                {title}
              </h2>
              <p className="mt-2 max-w-[70ch] leading-relaxed text-graphite">
                {description}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                {secondary && <Badge>Secondary source</Badge>}
                {href ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
                  >
                    {source?.name ?? "View source"}
                    <ExternalLink className="size-4 shrink-0" aria-hidden />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <span>{source?.name ?? "Source unavailable"}</span>
                )}
                {!secondary || verification.status === "pending" ? (
                  <VerificationBadge verification={verification} />
                ) : verifiedAt ? (
                  <span className="text-xs text-muted tabular-nums">
                    Last checked{" "}
                    <time dateTime={verifiedAt}>
                      {formatLongDate(verifiedAt)}
                    </time>
                  </span>
                ) : null}
              </div>
              {verification.note && (
                <p className="mt-1 max-w-[74ch] text-sm leading-relaxed text-muted">
                  {verification.note}
                </p>
              )}
            </section>
          );
        },
      )}
    </div>
  );
}

function PhotoCredits() {
  return (
    <section
      id="photo-credits"
      aria-labelledby="photo-credits-heading"
      className="border-t border-line bg-surface py-10 sm:py-12"
    >
      <Container>
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-1">
          <div className="max-w-[68ch]">
            <h2
              id="photo-credits-heading"
              className="text-xl tracking-tight sm:text-2xl"
            >
              Photos &amp; credits
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-graphite">
              Open a photo to see the original on Wikimedia Commons. This page
              and the homepage show cropped versions.
            </p>
          </div>
          <a
            href="#highlights"
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-link hover:underline"
          >
            Back to highlights <ArrowUp className="size-4" aria-hidden />
          </a>
        </div>
        <ul className="mt-5 grid gap-x-6 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
          {heroPhotos.map((photo) => (
            <li
              key={photo.id}
              id={photo.id}
              className="rounded-xl target:outline-2 target:outline-offset-4 target:outline-link"
            >
              <a
                href={photo.filePageUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-labelledby={`${photo.id}-title`}
                className="group block rounded-xl"
              >
                <div className="relative aspect-[4/3]">
                  <Image
                    src={photo.src}
                    alt={photo.subject}
                    fill
                    priority={photo === fallsPhoto}
                    sizes={
                      photo === fallsPhoto
                        ? fallsSizes
                        : "(min-width: 1200px) 363px, (min-width: 1024px) 31vw, (min-width: 640px) 47vw, 100vw"
                    }
                    className={cn(
                      "rounded-xl object-cover",
                      photo.id === "pagsanjan-church-belfry"
                        ? "object-top"
                        : "object-[center_75%]",
                    )}
                  />
                </div>
                <h3
                  id={`${photo.id}-title`}
                  className="mt-3 text-base leading-snug text-link group-hover:underline sm:text-lg"
                >
                  {photo.subject}
                  <ExternalLink
                    className="ml-1.5 inline-block size-4 align-[-0.1em]"
                    aria-hidden
                  />
                  <span className="sr-only">
                    {" "}
                    on Wikimedia Commons (opens in a new tab)
                  </span>
                </h3>
              </a>
              <div className="flex flex-wrap items-center justify-between gap-x-3 text-sm text-muted">
                {photo.photographerUrl ? (
                  <a
                    href={photo.photographerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center underline hover:text-link"
                  >
                    <span className="sr-only">Photographer </span>
                    {photo.photographer}
                  </a>
                ) : (
                  <span>{photo.photographer}</span>
                )}
                <a
                  href={photo.licenseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center underline hover:text-link"
                >
                  <span className="sr-only">License </span>
                  {photo.license}
                </a>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

export default function TourismPage() {
  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <Container className="flex flex-col gap-3 py-6 sm:py-9 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div>
            <h1 className="text-[1.65rem] leading-tight tracking-tight sm:text-4xl">
              Explore Pagsanjan
            </h1>
            <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-balance text-graphite sm:text-base">
              The boat trip to the falls starts in Pagsanjan. Learn how the town
              got its name and when it served as Laguna’s capital.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 text-sm lg:shrink-0 lg:flex-col lg:items-end">
            <Link
              href="/government#office-municipal-tourism"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              Tourism office
              <ArrowRight className="size-4 shrink-0" aria-hidden />
            </Link>
            <a
              href="#photo-credits"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              Photos &amp; credits
              <ArrowDown className="size-4 shrink-0" aria-hidden />
            </a>
          </div>
        </Container>
      </header>

      <Container
        id="highlights"
        className="grid items-start gap-6 pt-5 pb-10 sm:pt-8 sm:pb-12 md:grid-cols-[minmax(0,1fr)_18rem] md:grid-rows-[auto_1fr] md:gap-x-8 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_24rem] xl:gap-x-12"
      >
        {fallsPhoto && (
          <figure className="relative md:col-start-2">
            <Image
              src={fallsPhoto.src}
              alt={fallsPhoto.subject}
              width={1280}
              height={1280}
              priority
              sizes={fallsSizes}
              className="aspect-[4/3] w-full rounded-xl object-cover object-[center_80%] md:aspect-square"
            />
            <figcaption className="absolute right-2 bottom-2">
              <a
                href={`#${fallsPhoto.id}`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-black/75 px-3 text-xs text-white hover:underline focus-visible:outline-white"
              >
                Photo credit · {fallsPhoto.license}
                <ArrowDown className="size-3.5" aria-hidden />
              </a>
            </figcaption>
          </figure>
        )}

        <Highlights />

        <CivicNotice
          className="md:col-start-2 md:row-start-2"
          title="Planning a visit?"
          links={[
            {
              label: "Official municipal portal",
              href: site.officialWebsite,
              external: true,
            },
            { label: "Civic map", href: "/map" },
            { label: "Emergency contacts", href: "/emergency" },
          ]}
        >
          <p>
            Confirm current conditions, rates, and accredited operators with
            official channels. BetterPagsanjan does not book tours or collect
            payments.
          </p>
        </CivicNotice>
      </Container>

      <PhotoCredits />
    </div>
  );
}
