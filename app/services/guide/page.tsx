import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CivicNotice } from "@/components/civic/civic-notice";
import { ServiceGuide } from "@/components/civic/service-guide";
import { Container } from "@/components/ui/container";
import { getServiceBySlug, services } from "@/data/services";
import { serviceGuideNeeds } from "@/data/services/guide";
import { getSource } from "@/data/sources";
import { canonical } from "@/lib/metadata";

export const metadata: Metadata = {
  ...canonical("/services/guide"),
  title: "Which service do I need?",
  description:
    "Choose what you need to find the right Pagsanjan service. No account, nothing stored.",
};

function StaticServiceGuideFallback() {
  return (
    <section aria-labelledby="static-guide-heading" className="min-w-0">
      <h2
        id="static-guide-heading"
        className="text-xl tracking-tight text-ink sm:text-2xl"
      >
        Choose a service directly
      </h2>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">
        The interactive chooser needs JavaScript. Pick your task below to open a
        service guide directly.
      </p>
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {serviceGuideNeeds.map((need) => {
          const directServices = (need.services ?? [])
            .map((slug) => getServiceBySlug(slug))
            .filter((service) => service !== undefined);
          const refinements = (need.refinements ?? []).map((item) => ({
            ...item,
            resolved: item.services
              .map((slug) => getServiceBySlug(slug))
              .filter((service) => service !== undefined),
          }));

          return (
            <li key={need.id} className="py-4">
              <p className="font-display text-base font-semibold text-ink sm:text-lg">
                {need.label}
              </p>
              <p className="mt-0.5 text-sm text-muted">{need.hint}</p>
              <div className="mt-2 flex flex-col items-start text-sm">
                {directServices.map((service) => (
                  <Link
                    key={service.id}
                    href={`/services/${service.slug}`}
                    className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
                  >
                    {service.title}
                    <ArrowRight className="size-4 shrink-0" aria-hidden />
                  </Link>
                ))}
                {refinements.map((item) =>
                  item.resolved.map((service) => (
                    <Link
                      key={`${item.id}-${service.id}`}
                      href={`/services/${service.slug}`}
                      className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
                    >
                      {item.label}: {service.title}
                      <ArrowRight className="size-4 shrink-0" aria-hidden />
                    </Link>
                  )),
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function ServiceGuidePage() {
  const verifiedCount = services.filter(
    (service) => service.verification.status === "verified",
  ).length;
  const charterSource = getSource("pagsanjan-citizens-charter");

  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <Container className="flex flex-col gap-3 py-6 sm:py-9 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div>
            <h1 className="text-[1.65rem] leading-tight tracking-tight sm:text-4xl">
              Which service do I need?
            </h1>
            <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-graphite sm:text-base">
              Choose a task to see the relevant guide. Your answers stay on this
              page.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 text-sm lg:shrink-0 lg:flex-col lg:items-end">
            <Link
              href="/services"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              Browse all services
              <ArrowRight className="size-4 shrink-0" aria-hidden />
            </Link>
            <Link
              href="/ask"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              Ask BetterPagsanjan
              <ArrowRight className="size-4 shrink-0" aria-hidden />
            </Link>
            <p className="text-muted tabular-nums">
              {services.length} guides · {verifiedCount} verified
            </p>
          </div>
        </Container>
      </header>

      <Container className="grid items-start gap-8 pt-6 pb-12 sm:pt-8 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_24rem] xl:gap-12">
        <div className="min-w-0">
          <ServiceGuide />
          <noscript>
            <StaticServiceGuideFallback />
          </noscript>
        </div>

        <div className="space-y-6">
          <CivicNotice
            title="How this guide works"
            links={[
              ...(charterSource?.url
                ? [
                    {
                      label: "2026 Pagsanjan Citizen’s Charter",
                      href: charterSource.url,
                      external: true,
                    },
                  ]
                : []),
              { label: "Government directory", href: "/government" },
              { label: "Full source registry", href: "/sources" },
            ]}
          >
            <p>
              Pick what you want to do instead of guessing office or category
              names. No account is needed, and nothing you select is stored or
              sent.
            </p>
            <p>
              BetterPagsanjan is an independent civic guide — it cannot receive
              applications, issue certificates, or process payments. Confirm
              requirements and fees with the responsible office.
            </p>
          </CivicNotice>

          <section aria-labelledby="other-ways-heading">
            <h2 id="other-ways-heading" className="text-xl tracking-tight">
              Looking for something else?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-graphite">
              Search across all services, municipal offices, barangays, and
              public records — or find where to report a community concern.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 text-sm lg:flex-col lg:items-start">
              <Link
                href="/search"
                className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
              >
                Site search
                <ArrowRight className="size-4 shrink-0" aria-hidden />
              </Link>
              <Link
                href="/report"
                className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
              >
                Report a community issue
                <ArrowRight className="size-4 shrink-0" aria-hidden />
              </Link>
              <Link
                href="/barangays"
                className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
              >
                Barangay directory
                <ArrowRight className="size-4 shrink-0" aria-hidden />
              </Link>
            </div>
          </section>
        </div>
      </Container>
    </div>
  );
}
