import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ExternalLink,
  Landmark,
  Megaphone,
  ScrollText,
} from "lucide-react";
import { CivicNotice } from "@/components/civic/civic-notice";
import { ConsultationStatusBadge } from "@/components/civic/consultation-status-badge";
import { CorrectionBanner } from "@/components/civic/correction-banner";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { consultations } from "@/data/consultations";
import { site } from "@/data/site";
import { getSource } from "@/data/sources";
import { formatLongDate, formatMonthYear } from "@/lib/format";
import { canonical } from "@/lib/metadata";
import type { Consultation } from "@/types/civic";
import discussion from "./community-discussion.webp";

export const metadata: Metadata = {
  ...canonical("/consultations"),
  title: "Public consultations",
  description:
    "Find public consultation notices for Pagsanjan, check dates and documents, and learn how to share feedback with the responsible office.",
};

const portal = getSource("pagsanjan-legislative-portal");

const steps = [
  {
    title: "Read the official notice",
    detail:
      "Find out what would change, who can take part and which office to contact.",
  },
  {
    title: "Check the dates",
    detail:
      "Check the deadline for comments. For a meeting, confirm the time and venue.",
  },
  {
    title: "Share your feedback",
    detail:
      "Follow the instructions in the notice to send comments or attend a meeting.",
  },
];

const relatedPages = [
  {
    href: "/announcements",
    label: "Announcements & advisories",
    icon: Megaphone,
  },
  { href: "/government", label: "Government directory", icon: Landmark },
  { href: "/ordinances", label: "Municipal ordinances", icon: ScrollText },
];

function MunicipalPortal() {
  return (
    <div>
      <a
        href={portal?.url ?? site.officialWebsite}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonStyles({ className: "w-full sm:w-auto" })}
      >
        Visit municipal portal
        <ExternalLink className="size-4 shrink-0" aria-hidden />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
      {portal?.accessedAt && (
        <p className="mt-2.5 text-xs text-muted">
          Portal last checked {formatMonthYear(portal.accessedAt)}
        </p>
      )}
    </div>
  );
}

function ConsultationRow({ notice }: { notice: Consultation }) {
  const documentUrl =
    notice.documentUrl ?? notice.sourceUrl ?? notice.verification.sourceUrl;

  return (
    <article className="relative grid items-start gap-3 py-5 transition-colors hover:bg-primary-50/50 sm:px-3 md:grid-cols-[minmax(0,1fr)_15rem] md:gap-x-6 lg:grid-cols-[10rem_minmax(0,1fr)_15rem]">
      <ConsultationStatusBadge
        opensAt={notice.opensAt}
        closesAt={notice.closesAt}
        className="justify-self-start md:col-span-2 lg:col-span-1"
      />
      <div>
        <h3 className="text-lg leading-snug">
          <Link
            href={`/consultations/${notice.slug}`}
            className="text-link after:absolute after:inset-0 hover:underline focus-visible:outline-offset-[-2px]"
          >
            {notice.topic}
            <ArrowRight className="ml-2 inline size-4" aria-hidden />
          </Link>
        </h3>
        <p className="mt-1 max-w-[68ch] text-sm leading-relaxed text-graphite [overflow-wrap:anywhere]">
          {notice.description}
        </p>
        {documentUrl && notice.verification.status === "verified" && (
          <a
            href={documentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="relative inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-link hover:underline"
          >
            Official notice
            <span className="sr-only">
              {" "}
              for {notice.topic} (opens in a new tab)
            </span>
            <ExternalLink className="size-4" aria-hidden />
          </a>
        )}
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm tabular-nums">
        <dt className="text-muted">Opens</dt>
        <dd>
          {notice.opensAt ? formatLongDate(notice.opensAt) : "Not published"}
        </dd>
        <dt className="text-muted">Closes</dt>
        <dd>
          {notice.closesAt ? formatLongDate(notice.closesAt) : "Not published"}
        </dd>
        {notice.lastChecked && (
          <>
            <dt className="text-muted">Checked</dt>
            <dd>{formatMonthYear(notice.lastChecked)}</dd>
          </>
        )}
      </dl>
    </article>
  );
}

function ConsultationNotices() {
  if (consultations.length === 0) {
    return (
      <section
        aria-labelledby="notices-heading"
        className="grid items-center gap-6 rounded-xl bg-bp-info-banner-bg p-5 sm:p-8 md:grid-cols-[1.2fr_1fr] lg:gap-12 lg:px-12 lg:py-9"
      >
        <div>
          <h2
            id="notices-heading"
            className="text-xl leading-snug tracking-tight sm:text-2xl"
          >
            No consultations listed yet
          </h2>
          <p className="mt-2 mb-5 max-w-[52ch] text-sm leading-relaxed text-graphite sm:text-base">
            We only list consultations with an official notice. Check the
            Municipality of Pagsanjan’s website for the latest updates.
          </p>
          <MunicipalPortal />
        </div>
        <Image
          src={discussion}
          alt=""
          sizes="(min-width: 1024px) 416px, (min-width: 768px) 38vw, 256px"
          className="mx-auto h-auto w-full max-w-64 md:max-w-[26rem]"
        />
      </section>
    );
  }

  return (
    <section aria-labelledby="notices-heading">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 id="notices-heading" className="text-xl tracking-tight sm:text-2xl">
          Consultation notices
        </h2>
        <MunicipalPortal />
      </div>
      <ul className="divide-y divide-line border-y border-line">
        {consultations.map((notice) => (
          <li key={notice.id}>
            <ConsultationRow notice={notice} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function ConsultationsPage() {
  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <Container className="flex flex-col gap-3 py-6 sm:py-9 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div>
            <h1 className="text-[1.65rem] leading-tight tracking-tight sm:text-4xl">
              Public consultations
            </h1>
            <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-graphite sm:text-base">
              See how to comment on draft ordinances and other proposals in
              Pagsanjan.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 text-sm lg:shrink-0 lg:flex-col lg:items-end">
            <Link
              href="/ordinances"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              Municipal ordinances
              <ArrowRight className="size-4 shrink-0" aria-hidden />
            </Link>
            <Link
              href="/announcements"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              Announcements &amp; advisories
              <ArrowRight className="size-4 shrink-0" aria-hidden />
            </Link>
            <p className="text-muted tabular-nums">
              {consultations.length === 0
                ? `0 notices listed${portal?.accessedAt ? ` · Portal checked ${formatMonthYear(portal.accessedAt)}` : ""}`
                : `${consultations.length} ${consultations.length === 1 ? "notice" : "notices"} listed`}
            </p>
          </div>
        </Container>
      </header>

      <Container className="pt-6 pb-10 sm:pt-8 sm:pb-12">
        <ConsultationNotices />
        <div className="mt-8 grid items-start gap-8 sm:mt-10 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_24rem] xl:gap-12">
          <section aria-labelledby="participate-heading">
            <h2
              id="participate-heading"
              className="text-xl tracking-tight sm:text-2xl"
            >
              How to participate
            </h2>
            <ol className="mt-5">
              {steps.map(({ title, detail }, index) => (
                <li key={title} className="group flex gap-4">
                  <div
                    aria-hidden
                    className="flex shrink-0 flex-col items-center"
                  >
                    <span className="grid size-8 place-items-center rounded-full bg-primary-50 text-sm font-semibold text-link tabular-nums">
                      {index + 1}
                    </span>
                    <span className="my-1 w-px grow bg-line group-last:hidden" />
                  </div>
                  <div className="pt-1 pb-5 group-last:pb-0">
                    <h3 className="text-base">{title}</h3>
                    <p className="mt-1 max-w-[68ch] text-sm leading-relaxed text-muted">
                      {detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
          <nav aria-labelledby="related-heading">
            <h2
              id="related-heading"
              className="text-xl tracking-tight sm:text-2xl"
            >
              Related pages
            </h2>
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {relatedPages.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="group flex min-h-14 items-center gap-3 py-3 text-sm font-semibold text-link transition-colors hover:bg-primary-50/50 focus-visible:bg-primary-50/50 focus-visible:outline-offset-[-2px] sm:px-3"
                  >
                    <Icon
                      className="size-5 shrink-0"
                      strokeWidth={1.8}
                      aria-hidden
                    />
                    <span className="group-hover:underline">{label}</span>
                    <ArrowRight
                      className="ml-auto size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </Container>

      <section
        aria-label="About public consultations"
        className="border-t border-line bg-white py-10 sm:py-12"
      >
        <Container>
          <CivicNotice
            title="About public consultations on BetterPagsanjan"
            links={[
              {
                label: "Official municipal portal",
                href: portal?.url ?? site.officialWebsite,
                external: true,
              },
              { label: "Government directory", href: "/government" },
              { label: "Full source registry", href: "/sources" },
            ]}
          >
            <p>
              BetterPagsanjan is an independent civic guide — it is not the
              official municipal consultation system and does not collect or
              forward comments on behalf of the municipality. Always follow the
              instructions in the official notice to participate.
            </p>
          </CivicNotice>
        </Container>
      </section>
      <CorrectionBanner subject="Public consultations" path="/consultations" />
    </div>
  );
}
