import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Mail, PhoneCall } from "lucide-react";
import { CivicNotice } from "@/components/civic/civic-notice";
import { phoneHref } from "@/components/civic/contact-links";
import {
  SuggestionForm,
  type InitialFormStatus,
} from "@/components/civic/suggestion-form";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { nationalHotline } from "@/data/emergency/contacts";
import {
  CORRECTION_LIMITS,
  correctionReviewNotice,
  correctionsEmail,
  isCorrectionKind,
  sanitizeSingleLine,
  sanitizeSitePath,
  type CorrectionKind,
} from "@/lib/corrections";
import { canonical } from "@/lib/metadata";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  ...canonical("/suggest"),
  title: "Suggest a correction",
  description:
    "Report outdated civic information, share an official source for a pending page, or suggest an improvement to BetterPagsanjan.",
};

interface SuggestPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseInitialStatus(raw?: string): InitialFormStatus {
  switch (raw) {
    case "submitted":
    case "invalid":
    case "rate_limited":
    case "unavailable":
    case "error":
      return raw;
    default:
      return "idle";
  }
}

export default async function SuggestPage({ searchParams }: SuggestPageProps) {
  const params = await searchParams;
  const rawKind = firstParam(params.kind);
  const initialKind: CorrectionKind = isCorrectionKind(rawKind)
    ? rawKind
    : "correction";
  const initialSubject = sanitizeSingleLine(
    firstParam(params.subject),
    CORRECTION_LIMITS.maxSubject,
  );
  const initialPath = sanitizeSitePath(firstParam(params.path)) ?? "";
  const initialStatus = parseInitialStatus(firstParam(params.status));
  const rawRef = sanitizeSingleLine(firstParam(params.ref), 32);
  const initialReference = /^BP-\d+$/.test(rawRef) ? rawRef : undefined;
  const initialField = sanitizeSingleLine(firstParam(params.field), 32);
  const reviewNotice = process.env.GITHUB_CORRECTIONS_TOKEN?.trim()
    ? correctionReviewNotice(process.env.GITHUB_CORRECTIONS_REPO)
    : undefined;

  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <Container className="flex flex-col gap-3 py-6 sm:py-9 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div>
            <h1 className="text-[1.65rem] leading-tight tracking-tight sm:text-4xl">
              Suggest a correction or update
            </h1>
            <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-graphite sm:text-base">
              Report outdated details, share an official document for a pending
              page, or suggest an improvement. No account required.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 text-sm lg:shrink-0 lg:flex-col lg:items-end">
            <Link
              href="/sources"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              Browse source records
              <ArrowRight className="size-4 shrink-0" aria-hidden />
            </Link>
            <Link
              href="/about#verification-heading"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              How sources are verified
              <ArrowRight className="size-4 shrink-0" aria-hidden />
            </Link>
          </div>
        </Container>
      </header>

      <Container className="grid items-start gap-8 pt-6 pb-12 sm:pt-8 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_24rem] xl:gap-12">
        <div className="min-w-0">
          <SuggestionForm
            initialKind={initialKind}
            initialSubject={initialSubject}
            initialPath={initialPath}
            initialStatus={initialStatus}
            initialReference={initialReference}
            initialField={initialField || undefined}
            reviewNotice={reviewNotice}
            contactEmail={correctionsEmail}
          />
        </div>

        <div className="space-y-6">
          <CivicNotice
            title="How corrections are reviewed"
            links={[
              {
                label: "Editorial verification steps",
                href: "/about#verification-heading",
              },
              { label: "Full source registry", href: "/sources" },
              {
                label: "Privacy notice",
                href: "/privacy#correction-form",
              },
            ]}
          >
            <p>
              We check your suggestion against official records. We may update
              the guide with verified details and cite the public sources you
              share.
            </p>
            <p>
              If we can&rsquo;t confirm a detail, we keep it marked{" "}
              <strong>Verification pending</strong>.
            </p>
          </CivicNotice>

          {correctionsEmail ? (
            <section
              aria-labelledby="email-alt-heading"
              className="rounded-xl border border-line bg-surface p-5 text-sm leading-relaxed"
            >
              <h2
                id="email-alt-heading"
                className="flex items-center gap-2 text-base font-semibold tracking-tight text-ink"
              >
                <Mail className="size-4 shrink-0 text-link" aria-hidden />
                Prefer email?
              </h2>
              <p className="mt-2 text-graphite">
                You can also send source links or scanned public notices to{" "}
                <a
                  href={`mailto:${correctionsEmail}`}
                  className="font-semibold text-link hover:underline"
                >
                  {correctionsEmail}
                </a>
                .
              </p>
            </section>
          ) : null}

          <section aria-labelledby="official-boundary-heading">
            <h2
              id="official-boundary-heading"
              className="text-xl tracking-tight"
            >
              Need an official government action?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-graphite">
              BetterPagsanjan is an independent project and cannot receive
              applications, payments, or official complaints. Contact the
              responsible municipal office directly or call{" "}
              {nationalHotline.number} in an emergency.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Link
                href="/report"
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-link hover:underline"
              >
                Official reporting channels
                <ArrowRight className="size-4 shrink-0" aria-hidden />
              </Link>
              <Link
                href="/government"
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-link hover:underline"
              >
                Government directory
                <ArrowRight className="size-4 shrink-0" aria-hidden />
              </Link>
            </div>
            <div className="mt-3">
              <a
                href={phoneHref(nationalHotline.number)}
                className={buttonStyles({ variant: "danger", size: "sm" })}
              >
                <PhoneCall className="size-4 shrink-0" aria-hidden />
                Call {nationalHotline.number} (Emergency)
              </a>
            </div>
          </section>
        </div>
      </Container>
    </div>
  );
}
