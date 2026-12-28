import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, PhoneCall } from "lucide-react";
import { AskAssistant } from "@/components/civic/ask-assistant";
import { CivicNotice } from "@/components/civic/civic-notice";
import { phoneHref, SourceLink } from "@/components/civic/contact-links";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { nationalHotline } from "@/data/emergency/contacts";
import { canonical } from "@/lib/metadata";

export const metadata: Metadata = {
  ...canonical("/ask"),
  title: "Ask BetterPagsanjan",
  description:
    "Chat with Ask BetterPagsanjan about permits, offices, barangays, and civic information. See matching pages and check their sources.",
};

export default function AskPage() {
  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <Container className="flex flex-col gap-3 py-6 sm:py-9 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div>
            <h1 className="text-[1.65rem] leading-tight tracking-tight sm:text-4xl">
              Ask BetterPagsanjan
            </h1>
            <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-graphite sm:text-base">
              Find permits, offices, barangays and local services in English or
              Filipino.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 text-sm lg:shrink-0 lg:flex-col lg:items-end">
            <Link
              href="/search"
              prefetch={false}
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              Site search <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              href="/services/guide"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              Service guide <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </Container>
      </header>

      <Container className="grid items-start gap-8 pt-6 pb-12 sm:pt-8 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_24rem] xl:gap-12">
        <div className="min-w-0">
          <AskAssistant
            summariesEnabled={Boolean(process.env.LLM_API_KEY?.trim())}
          />
          <noscript>
            <p className="text-sm leading-relaxed">
              Ask needs JavaScript. You can still browse{" "}
              <Link href="/services" className="font-semibold text-link">
                services
              </Link>{" "}
              or the{" "}
              <Link href="/government" className="font-semibold text-link">
                government directory
              </Link>
              .
            </p>
          </noscript>
        </div>

        <div className="space-y-6">
          <CivicNotice
            title="How answers work"
            links={[
              { label: "Source registry", href: "/sources", prefetch: false },
              {
                label: "Privacy notice",
                href: "/privacy#ask-assistant",
                prefetch: false,
              },
            ]}
          >
            <p>
              Ask searches this site on your device. Pick a common request or
              choose All services for help finding a guide.
            </p>
            <p>
              When available, you can ask Gemini to summarize a verified guide
              section in English or Filipino. Your question and chat stay on
              your device.
            </p>
            <p>
              BetterPagsanjan is an independent guide. Check the sources on each
              page and confirm fees and requirements with the responsible
              office.
            </p>
          </CivicNotice>

          <section aria-labelledby="urgent-heading">
            <h2 id="urgent-heading" className="text-xl tracking-tight">
              Need urgent help?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-graphite">
              For a life-threatening emergency, call {nationalHotline.number}{" "}
              first. This chat cannot send help.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
              <a
                href={phoneHref(nationalHotline.number)}
                className={buttonStyles({ variant: "danger", size: "sm" })}
              >
                <PhoneCall className="size-4 shrink-0" aria-hidden />
                Call {nationalHotline.number}
              </a>
              <Link
                href="/emergency"
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-link hover:underline"
              >
                All hotlines <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 text-xs text-muted">
              <SourceLink href={nationalHotline.sourceUrl}>
                {`DILG Unified ${nationalHotline.number}`}
              </SourceLink>
              <span>Checked {nationalHotline.lastChecked}</span>
            </div>
          </section>
        </div>
      </Container>
    </div>
  );
}
