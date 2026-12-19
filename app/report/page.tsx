import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CarFront,
  ChevronDown,
  Droplets,
  ExternalLink,
  Lightbulb,
  Mail,
  MessageCircleMore,
  Phone,
  PhoneCall,
  TrafficCone,
  Trash2,
  Trees,
  Waves,
  type LucideIcon,
} from "lucide-react";
import { VerificationBadge } from "@/components/civic/verification-badge";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import {
  nationalHotline,
  verifiedEmergencyContacts,
} from "@/data/emergency/contacts";
import { getOffice } from "@/data/government/offices";
import { reportingCategories } from "@/data/reporting";
import { site } from "@/data/site";
import { getSource } from "@/data/sources";
import { canonical } from "@/lib/metadata";
import type { ReportingCategory } from "@/types/civic";
import guideImage from "./reporting-guide.webp";

export const metadata: Metadata = {
  ...canonical("/report"),
  title: "Report a community issue",
  description:
    "How to report road damage, flooding, garbage, streetlights, and other community concerns in Pagsanjan through official channels. BetterPagsanjan does not receive reports.",
};

const municipalHall = verifiedEmergencyContacts.find(
  (contact) => contact.id === "municipal-hall",
);

const mdrrmo = verifiedEmergencyContacts.find(
  (contact) => contact.id === "mdrrmo-opcen",
);

const issueIcons: Record<string, LucideIcon> = {
  "road-damage": TrafficCone,
  flooding: Waves,
  drainage: Droplets,
  garbage: Trash2,
  streetlights: Lightbulb,
  "public-facilities": Building2,
  traffic: CarFront,
  environment: Trees,
  "other-concerns": MessageCircleMore,
};

const reportSteps = [
  {
    step: "Note the details",
    detail:
      "Write down what happened, where and when. Take a photo only if it’s safe.",
  },
  {
    step: "Contact the office",
    detail:
      "Use the phone number or email listed for your issue. If you’re unsure, ask Municipal Hall or visit your barangay hall.",
  },
  {
    step: "Keep a reference",
    detail:
      "Ask for a reference number. Note who you spoke to and when so you can follow up.",
  },
];

function phoneHref(number: string) {
  return `tel:${number.replace(/[^0-9+]/g, "")}`;
}

function CallButton({
  number,
  emergency = false,
}: {
  number: string;
  emergency?: boolean;
}) {
  const Icon = emergency ? PhoneCall : Phone;
  return (
    <a
      href={phoneHref(number)}
      className={buttonStyles({
        variant: emergency ? "danger" : "primary",
        className:
          "grow gap-1.5 px-1.5 py-3 text-left tabular-nums sm:grow-0 sm:gap-3 sm:px-4",
      })}
    >
      <Icon className="size-5 shrink-0" aria-hidden />
      <span>
        <span className="block text-xs font-medium sm:text-sm">
          {emergency ? "Emergency" : "Municipal Hall"}
        </span>
        <span className="block text-base font-bold sm:text-xl">
          {emergency && "Call "}
          {number}
        </span>
      </span>
    </a>
  );
}

function ReportHeader() {
  return (
    <header className="border-b border-line bg-surface">
      <Container className="flex flex-col gap-5 py-6 sm:py-9 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
        <div>
          <h1 className="text-[1.65rem] leading-tight tracking-tight sm:text-4xl">
            Report a community issue
          </h1>
          <p className="mt-2 text-sm leading-relaxed sm:text-base">
            Choose an issue to find the right office.
          </p>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            BetterPagsanjan does not receive or forward reports.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 sm:gap-3 lg:shrink-0">
          <CallButton number={nationalHotline.number} emergency />
          {municipalHall?.numbers.map(({ value }) => (
            <CallButton key={value} number={value} />
          ))}
        </div>
      </Container>
    </header>
  );
}

function PhoneLink({ number, label }: { number: string; label?: string }) {
  return (
    <a
      href={phoneHref(number)}
      className="inline-flex min-h-11 items-center gap-2 font-semibold text-link tabular-nums hover:underline"
    >
      <Phone className="size-4 shrink-0" aria-hidden />
      {label ? `${label} ${number}` : number}
    </a>
  );
}

function EmailLink({ email }: { email: string }) {
  const [account, domain] = email.split("@");
  return (
    <a
      href={`mailto:${email}`}
      className="inline-flex min-h-11 min-w-0 items-center gap-2 font-semibold text-link hover:underline"
    >
      <Mail className="size-4 shrink-0" aria-hidden />
      <span>
        {account}@<wbr />
        {domain}
      </span>
    </a>
  );
}

function SourceLink({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center gap-1.5 font-medium text-link hover:underline"
    >
      {children}
      <ExternalLink className="size-3.5 shrink-0" aria-hidden />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function IssueGuide({ category }: { category: ReportingCategory }) {
  const { verification, officeId } = category;
  const Icon = issueIcons[category.id] ?? MessageCircleMore;
  const office = officeId ? getOffice(officeId) : undefined;
  const verifiedContact =
    office?.verification.status === "verified" ? office : undefined;
  const hotlines = officeId === "mdrrmo" ? mdrrmo : undefined;
  const pending = verification.status === "pending";
  const source = verification.sourceId
    ? getSource(verification.sourceId)
    : undefined;
  const sourceUrl = verification.sourceUrl ?? source?.url;

  return (
    <details className="group [overflow-wrap:anywhere]">
      <summary
        aria-labelledby={`issue-${category.id}`}
        aria-describedby={`examples-${category.id}`}
        className="flex list-none items-center gap-3 py-4 hover:bg-surface group-open:bg-primary-50 sm:gap-4 sm:px-3 [&::-webkit-details-marker]:hidden"
      >
        <Icon
          className="size-6 shrink-0 text-link"
          strokeWidth={1.8}
          aria-hidden
        />
        <span>
          <span
            id={`issue-${category.id}`}
            className="block font-semibold text-ink group-open:text-link sm:text-lg"
          >
            {category.title}
          </span>
          <span
            id={`examples-${category.id}`}
            className="mt-0.5 block text-sm leading-relaxed text-pretty text-muted"
          >
            <span className="group-open:hidden">
              {category.examples.join(" · ")}
            </span>
            <span className="hidden group-open:block">
              {category.description}
            </span>
          </span>
        </span>
        <ChevronDown
          className="ml-auto size-5 shrink-0 text-link transition-transform group-open:rotate-180"
          aria-hidden
        />
      </summary>

      <div className="space-y-4 py-5 text-sm leading-relaxed sm:pr-4 sm:pl-13">
        {category.urgent && (
          <a
            href={phoneHref(nationalHotline.number)}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-red-50 px-3 py-2 font-semibold text-red-800 hover:underline"
          >
            <PhoneCall className="size-4 shrink-0" aria-hidden />
            In a life-threatening emergency, call {nationalHotline.number}{" "}
            first.
          </a>
        )}
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base">
              {pending
                ? "Confirm which office to contact"
                : (office?.name ?? "Where to report")}
            </h3>
            <VerificationBadge verification={verification} />
          </div>
          {pending &&
            municipalHall?.numbers.map(({ value }) => (
              <PhoneLink key={value} number={value} label="Municipal Hall" />
            ))}
          {office && (
            <div className="mt-2">
              {pending && (
                <p className="font-semibold">
                  You can also ask the {office.name}.
                </p>
              )}
              <div className="flex flex-wrap gap-x-5">
                {hotlines
                  ? hotlines.numbers.map(({ value }) => (
                      <PhoneLink key={value} number={value} />
                    ))
                  : verifiedContact?.phone && (
                      <PhoneLink number={verifiedContact.phone} />
                    )}
                {verifiedContact?.email && (
                  <EmailLink email={verifiedContact.email} />
                )}
              </div>
            </div>
          )}
          {category.officeNote && (
            <p className="mt-2 max-w-[70ch]">{category.officeNote}</p>
          )}
          {office && (
            <Link
              href={`/government#office-${office.id}`}
              className="inline-flex min-h-11 items-center gap-1.5 font-medium text-link hover:underline"
            >
              View in the government directory
              <ArrowRight className="size-4 shrink-0" aria-hidden />
            </Link>
          )}
        </div>
        <div>
          <h3 className="text-base">What to prepare</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-link">
            {category.whatToPrepare.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 border-t border-line pt-2 text-xs text-muted">
          {sourceUrl && (
            <SourceLink href={sourceUrl}>
              {`${pending ? "General reference" : "Source"} · ${source?.name ?? "Official source"}`}
            </SourceLink>
          )}
          {hotlines?.verification.sourceUrl && (
            <SourceLink href={hotlines.verification.sourceUrl}>
              Municipal hotline directory
            </SourceLink>
          )}
          {category.lastChecked && (
            <span>Last checked {category.lastChecked}</span>
          )}
        </div>
      </div>
    </details>
  );
}

function ReportingSteps() {
  return (
    <aside
      aria-labelledby="how-to-report"
      className="rounded-xl bg-bp-info-banner-bg p-5 sm:p-6"
    >
      <Image
        src={guideImage}
        alt=""
        priority
        sizes="(min-width: 1024px) 336px, 288px"
        className="mx-auto mb-5 h-auto w-full max-w-72 lg:max-w-none"
      />
      <h2 id="how-to-report" className="text-xl tracking-tight">
        How to make a report
      </h2>
      <ol className="mt-5 space-y-5">
        {reportSteps.map(({ step, detail }, index) => (
          <li key={step} className="flex gap-3">
            <span
              aria-hidden
              className="grid size-7 shrink-0 place-items-center rounded-full bg-link text-sm font-semibold text-white"
            >
              {index + 1}
            </span>
            <div>
              <h3 className="text-base">{step}</h3>
              <p className="mt-1 text-sm leading-relaxed">{detail}</p>
            </div>
          </li>
        ))}
      </ol>
      <a
        href={site.officialWebsite}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 flex min-h-11 items-center gap-2 border-t border-primary-300 pt-4 text-sm font-semibold text-link hover:underline"
      >
        Official municipal website
        <span className="sr-only"> (opens in a new tab)</span>
        <ExternalLink className="size-4 shrink-0" aria-hidden />
      </a>
    </aside>
  );
}

export default function ReportPage() {
  return (
    <div className="bg-white">
      <ReportHeader />
      <Container className="grid items-start gap-8 pt-6 pb-12 sm:pt-8 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_24rem] xl:gap-12">
        <section aria-labelledby="categories-heading">
          <h2
            id="categories-heading"
            className="text-xl tracking-tight sm:text-2xl"
          >
            What do you want to report?
          </h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {reportingCategories.map((category) => (
              <li key={category.id}>
                <IssueGuide category={category} />
              </li>
            ))}
          </ul>
        </section>
        <div className="space-y-6">
          <ReportingSteps />
          <section
            aria-labelledby="channels-heading"
            className="text-sm leading-relaxed"
          >
            <h2 id="channels-heading" className="text-xl tracking-tight">
              Official contacts
            </h2>
            <p className="mt-3">
              For police, fire or medical emergencies, call{" "}
              <a
                href={phoneHref(nationalHotline.number)}
                className="font-bold text-red-800"
              >
                {nationalHotline.number}
              </a>{" "}
              first.
            </p>
            <Link
              href="/emergency"
              className="inline-flex min-h-11 items-center gap-2 font-semibold text-link hover:underline"
            >
              All emergency hotlines{" "}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <p className="text-xs text-muted">
              <a
                href={nationalHotline.sourceUrl}
                className="font-medium text-link"
              >
                DILG Unified {nationalHotline.number}
              </a>{" "}
              · Checked {nationalHotline.lastChecked}
            </p>
            {municipalHall && (
              <div className="mt-4 border-t border-line pt-4">
                <p>{municipalHall.description}</p>
                {municipalHall.numbers.map(({ value }) => (
                  <PhoneLink
                    key={value}
                    number={value}
                    label="Municipal Hall"
                  />
                ))}
                <p className="text-xs text-muted">
                  <a
                    href={municipalHall.verification.sourceUrl}
                    className="font-medium text-link"
                  >
                    DTI Municipal Hall listing
                  </a>{" "}
                  · Checked {municipalHall.lastChecked}
                </p>
              </div>
            )}
          </section>
        </div>
      </Container>
    </div>
  );
}
