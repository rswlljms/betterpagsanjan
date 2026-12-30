import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { CorrectionBanner } from "@/components/civic/correction-banner";
import { GovernmentDirectory } from "@/components/civic/government-directory";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { verifiedEmergencyContacts } from "@/data/emergency/contacts";
import { getLocationBySlug } from "@/data/locations/locations";
import { services } from "@/data/services";
import { site } from "@/data/site";
import { getSource } from "@/data/sources";
import { heroPhotos } from "@/data/tourism/hero-photos";
import { canonical } from "@/lib/metadata";

export const metadata: Metadata = {
  ...canonical("/government"),
  title: "Government directory",
  description:
    "Find Pagsanjan municipal offices by service, look up public officials and get verified phone numbers, email addresses and Municipal Hall contact details.",
};

/** Read the portal hostname from config instead of hardcoding it (AGENTS.md §13). */
const officialWebsiteHost = new URL(site.officialWebsite).host;

const hall = getLocationBySlug("municipal-hall");
const trunkline = verifiedEmergencyContacts.find(
  (contact) => contact.id === "municipal-hall",
);
const phone = trunkline?.numbers[0]?.value;
const email = "officeofthemayor.pagsanjan@gmail.com";
const photo = heroPhotos.find((item) => item.id === "municipal-hall");

function MunicipalHall() {
  return (
    <aside
      id="municipal-hall"
      aria-labelledby="municipal-hall-heading"
      className="min-w-0 rounded-xl border border-line target:outline-2 target:outline-link lg:top-24 lg:[@media(min-height:750px)]:sticky"
    >
      {photo && (
        <figure className="relative">
          <Image
            src={photo.src}
            alt={photo.subject}
            width={480}
            height={360}
            sizes="(min-width: 1024px) 376px, (min-width: 576px) 540px, 100vw"
            className="aspect-[2/1] w-full rounded-t-xl object-cover"
          />
          <figcaption className="absolute right-2 bottom-2 flex items-center gap-1.5 rounded bg-black/75 px-2 text-xs text-white">
            <a
              href={photo.filePageUrl}
              className="py-1.5 hover:underline focus-visible:outline-white"
            >
              <span className="sr-only">Original photo by </span>
              {photo.photographer}
            </a>
            ·
            <a
              href={photo.licenseUrl}
              className="py-1.5 underline hover:text-gold focus-visible:outline-white"
            >
              {photo.license}
            </a>
          </figcaption>
        </figure>
      )}
      <div className="px-5 pt-5 sm:px-6">
        <h2 id="municipal-hall-heading" className="text-xl tracking-tight">
          Pagsanjan Municipal Hall
        </h2>
        {phone && (
          <a
            href={`tel:${phone.replace(/[^0-9+]/g, "")}`}
            className="mt-2 flex items-center gap-3 py-2 text-link hover:underline"
          >
            <Phone className="size-5 shrink-0" aria-hidden />
            <span>
              <span className="block text-lg font-semibold tabular-nums">
                {phone}
              </span>
              <span className="block text-sm text-muted">
                Ask for the office you need.
              </span>
            </span>
          </a>
        )}
        <a
          href={`mailto:${email}`}
          className="flex min-h-11 items-center gap-3 py-2 text-sm font-medium text-link hover:underline"
        >
          <Mail className="size-5 shrink-0" aria-hidden />
          <span className="min-w-0 [overflow-wrap:anywhere]">{email}</span>
        </a>
        {hall?.address && (
          <div className="mt-2 flex gap-3 border-t border-line pt-4 text-sm leading-relaxed">
            <MapPin className="mt-0.5 size-5 shrink-0 text-link" aria-hidden />
            <div>
              <p>{hall.address}</p>
              <Link
                href={`/map#location-${hall.id}`}
                className="inline-flex min-h-11 items-center font-semibold text-link hover:underline"
              >
                Map and address notes
              </Link>
            </div>
          </div>
        )}
      </div>
      <div className="rounded-b-xl border-t border-line bg-surface px-5 py-4 text-sm leading-relaxed text-muted sm:px-6">
        <p>
          Call before visiting. General office hours and extensions are
          unverified.
        </p>
        <p className="mt-2 text-xs leading-relaxed">
          <a
            href={getSource("dti-cmci")?.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-link hover:underline"
          >
            DTI CMCI profile{" "}
            <ExternalLink aria-hidden className="inline size-3" />
          </a>{" "}
          · Checked {trunkline?.lastChecked ?? "December 14, 2026"}
        </p>
      </div>
    </aside>
  );
}

export default function GovernmentPage() {
  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <Container className="flex flex-col gap-3 py-6 sm:py-9 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div>
            <h1 className="text-[1.65rem] leading-tight tracking-tight sm:text-4xl">
              Government directory
            </h1>
            <p className="mt-2 text-sm leading-relaxed sm:text-base">
              Find the office that handles your request or look up a public
              official in Pagsanjan.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 lg:shrink-0">
            <a
              href="#municipal-hall"
              className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-link hover:underline lg:hidden"
            >
              Municipal Hall <ArrowDown className="size-4" aria-hidden />
            </a>
            <a
              href={site.officialWebsite}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonStyles({
                variant: "secondary",
                size: "sm",
                className: "border-link text-link hover:bg-primary-50",
              })}
            >
              <span className="sm:hidden">Municipal site</span>
              <span className="hidden sm:inline">
                Official municipal website
              </span>
              <ExternalLink className="size-4" aria-hidden />
              <span className="sr-only">
                {officialWebsiteHost}, checked December 2026
              </span>
            </a>
          </div>
        </Container>
      </header>
      <Container className="grid items-start gap-8 py-6 sm:py-8 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_24rem] xl:gap-12">
        <GovernmentDirectory
          guides={services.map(({ slug, title, aliases }) => ({
            slug,
            title,
            aliases,
          }))}
        />
        <div className="mx-auto w-full min-w-0 max-w-[540px] lg:contents">
          {/* Municipal Hall */}
          <MunicipalHall />
          <a
            href="#directory-search"
            className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-link hover:underline lg:hidden"
          >
            Back to search <ArrowUp className="size-4" aria-hidden />
          </a>
        </div>
      </Container>
      <CorrectionBanner subject="Government directory" path="/government" />
    </div>
  );
}
