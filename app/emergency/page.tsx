import type { Metadata } from "next";
import Image from "next/image";
import {
  ChevronDown,
  CloudRain,
  Flame,
  House,
  Landmark,
  LifeBuoy,
  Phone,
  PhoneCall,
  Shield,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import {
  PhoneLink,
  SourceLink,
  phoneHref,
} from "@/components/civic/contact-links";
import {
  CorrectionBanner,
  CorrectionLink,
} from "@/components/civic/correction-banner";
import { VerificationBadge } from "@/components/civic/verification-badge";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import {
  emergencyContacts,
  nationalHotline,
  verifiedEmergencyContacts,
  type EmergencyContact,
} from "@/data/emergency/contacts";
import { getSource, LAST_CHECKED } from "@/data/sources";
import { canonical } from "@/lib/metadata";
import kitImage from "./emergency-kit.webp";

export const metadata: Metadata = {
  ...canonical("/emergency"),
  // Keep mobile browsers from making old or unverified numbers dialable.
  formatDetection: { telephone: false },
  title: "Emergency & disaster information",
  description:
    "Emergency hotlines, disaster preparedness guides, and safety information for Pagsanjan, Laguna. In a life-threatening emergency, call 911.",
};

const typhoonFloodTips = [
  "Monitor PAGASA weather updates and official LGU advisories — not rumors.",
  "Know whether your home is in a flood- or landslide-prone area, and where your nearest evacuation center is.",
  "Store drinking water and food that needs no cooking — good for at least three days.",
  "Charge phones and power banks before the storm arrives; keep flashlights and spare batteries ready.",
  "Keep important documents in waterproof bags, and prepare a go-bag you can grab in one minute.",
  "Stay away from rivers, creeks, and low-lying areas during heavy rain — water rises fast in a river town.",
  "Never wade or drive through floodwaters. Turn around — do not drown.",
  "When officials order an evacuation, leave early. Do not wait for the water to rise.",
];

const earthquakeTips = [
  "During shaking: Drop, Cover, and Hold On. Stay away from windows and heavy objects that can fall.",
  "If you are outdoors, move away from buildings, trees, and power lines.",
  "Expect aftershocks after a strong earthquake.",
  "Check family members for injuries, then check your home for damage before re-entering any building.",
  "Use stairs, never elevators, in damaged buildings.",
  "Listen to official advisories before entering structures that may be unsafe.",
];

const kitItems = [
  "Drinking water — good for at least three days",
  "Food that needs no cooking",
  "Medicines and a basic first-aid kit",
  "Flashlight and spare batteries",
  "Battery-powered or hand-crank radio",
  "Whistle to signal for help",
  "Power bank and charging cables",
  "Copies of important documents in a waterproof bag",
  "Cash in small bills",
  "Hygiene items and extra clothes",
  "Comfort items for children and pets",
];

const contactIcons: Record<string, LucideIcon> = {
  "mdrrmo-opcen": LifeBuoy,
  "bfp-pagsanjan": Flame,
  "municipal-hall": Landmark,
  "pnp-pagsanjan": Shield,
};

const localContacts = [
  ...verifiedEmergencyContacts,
  ...emergencyContacts.filter(
    (contact) => contact.verification.status === "pending",
  ),
];

function EmergencyHeader() {
  return (
    <header id="hotline-911" className="border-b border-line bg-surface">
      <Container className="grid items-center pt-4 pb-2 sm:pt-9 sm:pb-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-x-8 xl:grid-cols-[minmax(0,1fr)_24rem] xl:gap-x-12">
        <div>
          <h1 className="text-[1.65rem] leading-tight tracking-tight sm:text-4xl">
            Emergency &amp; disaster information
          </h1>
          <p className="mt-2 text-sm leading-relaxed sm:text-base">
            Call {nationalHotline.number} first for police, fire or medical
            help.
          </p>
        </div>
        <a
          href={phoneHref(nationalHotline.number)}
          className={buttonStyles({
            variant: "danger",
            className:
              "mt-3 min-h-16 gap-3 text-left lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:mb-3 print:border-ink print:bg-white print:text-ink",
          })}
        >
          <PhoneCall className="size-6 shrink-0" aria-hidden />
          <span>
            <span className="block text-xs font-medium sm:text-sm">
              {nationalHotline.name}
            </span>
            <span className="block text-2xl font-bold tabular-nums">
              Call {nationalHotline.number}
            </span>
          </span>
        </a>
        <div className="flex flex-wrap items-center gap-x-3 text-xs text-muted sm:text-sm">
          <SourceLink href={nationalHotline.sourceUrl}>
            {`DILG Unified ${nationalHotline.number}`}
          </SourceLink>
          <span>Checked {nationalHotline.lastChecked}</span>
        </div>
      </Container>
    </header>
  );
}

function ContactRow({ contact }: { contact: EmergencyContact }) {
  const { verification, previouslyPosted, lastChecked } = contact;
  const verified = verification.status === "verified";
  const source = verification.sourceId
    ? getSource(verification.sourceId)
    : undefined;
  const href = verification.sourceUrl ?? source?.url;
  const Icon = contactIcons[contact.id] ?? Phone;
  return (
    <li className="break-inside-avoid py-3 sm:px-3 sm:py-4 print:py-2">
      <div className="flex items-start gap-3 sm:gap-4">
        <Icon
          className="mt-0.5 size-6 shrink-0 text-link"
          strokeWidth={1.8}
          aria-hidden
        />
        <div className="flex grow flex-wrap items-center justify-between gap-2">
          <h3 className="font-ui text-base leading-snug sm:text-lg">
            {contact.name}
          </h3>
          <VerificationBadge verification={verification} />
        </div>
      </div>
      <div className="mt-1 sm:pl-10">
        {verified && (
          <ul className="flex flex-wrap items-center gap-x-3 text-sm min-[380px]:gap-x-5 min-[380px]:text-base">
            {contact.numbers.map(({ value }) => (
              <li key={value}>
                <PhoneLink number={value} />
              </li>
            ))}
          </ul>
        )}
        <p className="max-w-[70ch] text-sm leading-relaxed text-muted">
          {contact.description}
        </p>
        {contact.caution && (
          <p className="mt-2 flex gap-2 text-sm leading-relaxed text-amber-900">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            {contact.caution}
          </p>
        )}
        {!verified && (
          <ul className="mt-1 flex flex-wrap gap-x-5 text-sm text-muted tabular-nums">
            {contact.numbers.map(({ value, label }) => (
              <li className="py-2" key={value}>
                {label ?? "Phone"} {value}
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap items-start gap-x-4 text-xs text-muted print:gap-x-2">
          {href && (
            <SourceLink href={href}>
              {source?.organization ?? source?.name ?? "Contact source"}
            </SourceLink>
          )}
          {(!verified || !verification.verifiedAt) && lastChecked && (
            <span className="inline-flex min-h-11 items-center">
              Last checked {lastChecked}
            </span>
          )}
          {!verified && (
            <CorrectionLink
              subject={contact.name}
              path="/emergency"
              kind="verification"
              label="Suggest verified source"
              className="print:hidden"
            />
          )}
          {previouslyPosted?.length ? (
            <details className="group min-w-0 flex-[1_1_11rem] print:hidden">
              <summary className="flex min-h-11 w-fit list-none items-center gap-1.5 font-medium hover:text-link [&::-webkit-details-marker]:hidden">
                Older numbers (do not use)
                <ChevronDown
                  aria-hidden
                  className="size-4 shrink-0 bp-disclosure-chevron group-open:rotate-180"
                />
              </summary>
              <ul className="mt-2 flex flex-wrap gap-x-3 tabular-nums line-through">
                {previouslyPosted.map((number) => (
                  <li key={number} className="whitespace-nowrap">
                    {number}
                  </li>
                ))}
              </ul>
              <p className="mt-1 max-w-[64ch] pb-1 leading-relaxed">
                These older numbers conflict with the current listing and may be
                disconnected. Call {nationalHotline.number} first in a
                life-threatening emergency.
              </p>
            </details>
          ) : null}
        </div>
      </div>
    </li>
  );
}

function Preparedness() {
  return (
    <section aria-labelledby="preparedness" className="mt-8">
      <h2 id="preparedness" className="text-xl tracking-tight sm:text-2xl">
        Disaster preparedness
      </h2>
      <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-muted">
        Follow official advisories from the MDRRMO, PAGASA and the NDRRMC.
      </p>
      <div className="mt-4 divide-y divide-line border-y border-line">
        {[
          {
            title: "Typhoon & flood safety",
            icon: CloudRain,
            tips: typhoonFloodTips,
          },
          { title: "Earthquake safety", icon: House, tips: earthquakeTips },
        ].map(({ title, icon: Icon, tips }) => (
          <details
            key={title}
            className="group print:[&::details-content]:[content-visibility:visible]"
          >
            <summary className="flex min-h-16 list-none items-center gap-3 py-4 font-semibold text-ink hover:bg-surface group-open:bg-primary-50 group-open:text-link sm:gap-4 sm:px-3 sm:text-lg [&::-webkit-details-marker]:hidden">
              <Icon
                className="size-6 shrink-0 text-link"
                strokeWidth={1.8}
                aria-hidden
              />
              {title}
              <ChevronDown
                className="ml-auto size-5 shrink-0 text-link bp-disclosure-chevron group-open:rotate-180 print:hidden"
                aria-hidden
              />
            </summary>
            <ul className="max-w-[72ch] list-disc space-y-2 py-4 pl-5 text-sm leading-relaxed text-pretty marker:text-link sm:pl-18">
              {tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </details>
        ))}
      </div>
      <p className="mt-4 max-w-[70ch] text-xs leading-relaxed text-muted">
        BetterPagsanjan wrote these general guides and the kit checklist. They
        are not official advisories. Last checked {LAST_CHECKED}.
      </p>
    </section>
  );
}

function EmergencyKit() {
  return (
    <section
      aria-labelledby="kit-heading"
      className="rounded-xl bg-bp-info-banner-bg p-5 sm:p-6 print:bg-white print:p-0"
    >
      <Image
        src={kitImage}
        alt=""
        sizes="(min-width: 1024px) 336px, 288px"
        className="mx-auto mb-5 h-auto w-full max-w-72 lg:max-w-none print:hidden"
      />
      <h2 id="kit-heading" className="text-xl tracking-tight">
        Emergency kit checklist
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted print:hidden">
        Check off items as you pack. We don’t save your selections.
      </p>
      <ul className="mt-3 divide-y divide-primary-100 text-sm leading-relaxed">
        {kitItems.map((item) => (
          <li key={item} className="break-inside-avoid">
            <label className="flex min-h-11 cursor-pointer items-start gap-3 py-3 print:min-h-0 print:py-1">
              <input
                type="checkbox"
                className="mt-0.5 size-5 shrink-0 accent-link"
              />
              {item}
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function EmergencyPage() {
  return (
    <div className="bg-white">
      <EmergencyHeader />
      <Container className="grid items-start gap-8 pt-5 pb-12 sm:pt-8 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_24rem] xl:gap-12 print:block">
        <div>
          {/* Local contacts */}
          <section aria-labelledby="local-contacts">
            <h2
              id="local-contacts"
              className="text-xl tracking-tight sm:text-2xl"
            >
              Local contacts
            </h2>
            {/* Cached-copy notice: emergency numbers change — cached pages go stale. */}
            <p
              role="note"
              className="mt-2 max-w-[70ch] text-sm leading-relaxed text-muted"
            >
              Saved or printed copies may be outdated. Check dates and sources
              online.
            </p>
            <ul className="mt-3 divide-y divide-line border-y border-line sm:mt-4">
              {localContacts.map((contact) => (
                <ContactRow key={contact.id} contact={contact} />
              ))}
            </ul>
          </section>
          {/* Preparedness */}
          <Preparedness />
        </div>
        <div className="space-y-6 print:mt-6">
          <EmergencyKit />
          <section
            lang="fil"
            aria-labelledby="filipino-heading"
            className="break-inside-avoid"
          >
            <h2 id="filipino-heading" className="text-xl tracking-tight">
              Sa panahon ng kalamidad
            </h2>
            <p className="mt-3 max-w-[70ch] text-sm leading-relaxed">
              Kapag may bagyo, baha, o lindol: tumawag sa 911 kapag may
              emergency. Maghanda ng tubig, pagkain, gamot, flashlight, at
              mahahalagang dokumento sa waterproof na supot. Manatiling updated
              sa lagay ng panahon mula sa mga opisyal na babala ng PAGASA at ng
              MDRRMO — hindi mula sa balitang kalye. Mag-evacuate agad kapag
              inutos ito ng mga opisyal, at lumayo sa ilog at mga mabababang
              lugar tuwing malakas ang ulan.
            </p>
          </section>
        </div>
      </Container>
      <CorrectionBanner
        subject="Emergency & disaster contacts"
        path="/emergency"
      />
    </div>
  );
}
