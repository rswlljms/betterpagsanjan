import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { CivicNotice } from "@/components/civic/civic-notice";
import { ServiceFinder } from "@/components/civic/service-finder";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { serviceCategories, services } from "@/data/services";
import { getSource } from "@/data/sources";
import { canonical } from "@/lib/metadata";

export const metadata: Metadata = {
  ...canonical("/services"),
  title: "Services",
  description:
    "Find Pagsanjan government services — permits, certificates, taxes, and assistance — explained in plain language, with pointers to the responsible offices.",
};

export default function ServicesPage() {
  const verifiedCount = services.filter(
    (service) => service.verification.status === "verified",
  ).length;
  const countsByCategory = new Map<string, number>();
  for (const service of services) {
    countsByCategory.set(
      service.category,
      (countsByCategory.get(service.category) ?? 0) + 1,
    );
  }
  const charterSource = getSource("pagsanjan-citizens-charter");

  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <Container className="flex flex-col gap-3 py-6 sm:py-9 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <div>
            <h1 className="text-[1.65rem] leading-tight tracking-tight sm:text-4xl">
              Government services
            </h1>
            <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-graphite sm:text-base">
              Find the right office, requirements, fees, and steps. Apply and
              pay through official municipal channels.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 text-sm lg:shrink-0 lg:flex-col lg:items-end">
            <Link
              href="/services/guide"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              <Compass className="size-4 shrink-0" aria-hidden />
              Help me choose a service
              <ArrowRight className="size-4 shrink-0" aria-hidden />
            </Link>
            <Link
              href="/government"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link hover:underline"
            >
              Government directory
              <ArrowRight className="size-4 shrink-0" aria-hidden />
            </Link>
            <p className="text-muted tabular-nums">
              {services.length} guides · {verifiedCount} verified ·{" "}
              {serviceCategories.length} categories
            </p>
          </div>
        </Container>
      </header>

      <Container className="pt-5 pb-10 sm:pt-8 sm:pb-12">
        <ServiceFinder services={services} categories={serviceCategories} />
      </Container>

      <section
        aria-labelledby="categories-heading"
        className="border-t border-line bg-surface py-10 sm:py-12"
      >
        <Container className="space-y-8">
          <div className="rounded-xl border border-line bg-white p-5 sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
              <div className="max-w-[66ch]">
                <h2 className="flex items-center gap-2 text-lg tracking-tight text-ink sm:text-xl">
                  <Compass className="size-5 shrink-0 text-link" aria-hidden />
                  Not sure which service you need?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-graphite">
                  Answer a quick prompt by task — starting a business, getting a
                  certificate, paying property tax, or asking for assistance —
                  to jump straight to the matching guide.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
                <ButtonLink href="/services/guide" variant="primary" size="sm">
                  Open service guide
                  <ArrowRight className="size-4 shrink-0" aria-hidden />
                </ButtonLink>
              </div>
            </div>
          </div>

          <div>
            <div className="max-w-[68ch]">
              <h2
                id="categories-heading"
                className="text-xl tracking-tight text-ink sm:text-2xl"
              >
                Browse by category
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                Jump directly to guides grouped by municipal service area.
              </p>
            </div>

            <ul className="mt-4 grid divide-y divide-line overflow-hidden rounded-xl border border-line bg-white sm:grid-cols-2 sm:divide-y-0">
              {serviceCategories.map((category, index) => {
                const count = countsByCategory.get(category.id) ?? 0;
                const isRightColumn = index % 2 === 1;
                const needsTopBorderSm = index >= 2;
                return (
                  <li
                    key={category.id}
                    className={[
                      "p-4 sm:p-5",
                      isRightColumn ? "sm:border-l sm:border-line" : "",
                      needsTopBorderSm ? "sm:border-t sm:border-line" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <Link
                        href={`/services?category=${category.id}#services`}
                        className="inline-flex min-h-11 items-center gap-1.5 text-base font-semibold text-link hover:underline"
                      >
                        {category.name}
                        <ArrowRight className="size-4 shrink-0" aria-hidden />
                      </Link>
                      <Badge variant="primary" className="tabular-nums">
                        {count} {count === 1 ? "guide" : "guides"}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      {category.description}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        </Container>
      </section>

      <section
        aria-label="About service guides and sources"
        className="border-t border-line bg-white py-10 sm:py-12"
      >
        <Container>
          <CivicNotice
            title="About these service guides"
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
              { label: "Barangay directory", href: "/barangays" },
              { label: "Full source registry", href: "/sources" },
            ]}
          >
            <p>
              BetterPagsanjan is an independent civic guide — it cannot receive
              applications, issue certificates, or process payments. Verified
              requirements, fees, and processing times are summarized from the
              2026 Pagsanjan Citizen&rsquo;s Charter; entries marked{" "}
              <strong className="font-semibold text-ink">
                Verification pending
              </strong>{" "}
              should be confirmed directly with the responsible office before
              visiting.
            </p>
          </CivicNotice>
        </Container>
      </section>
    </div>
  );
}
