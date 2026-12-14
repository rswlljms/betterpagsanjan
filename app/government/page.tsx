import type { Metadata } from "next";
import Link from "next/link";
import { Clock, ExternalLink, Info, Mail, MapPin, Phone } from "lucide-react";
import { PageHero } from "@/components/civic/page-hero";
import { SourceAttribution } from "@/components/civic/source-attribution";
import { VerificationBadge } from "@/components/civic/verification-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { offices } from "@/data/government/offices";
import { officials } from "@/data/government/officials";
import { getServiceBySlug } from "@/data/services";
import { site } from "@/data/site";
import { getSource } from "@/data/sources";
import { formatLongDate } from "@/lib/format";
import type { OfficeGroup } from "@/types/civic";
import { canonical } from "@/lib/metadata";

export const metadata: Metadata = {
  ...canonical("/government"),
  title: "Government directory",
  description:
    "Municipal offices of Pagsanjan, their functions, and Municipal Hall contact details — published only when verifiable from official sources.",
};

const groupOrder: OfficeGroup[] = [
  "executive",
  "legislative",
  "finance",
  "administration",
  "health-social",
  "safety",
];

const groupLabels: Record<OfficeGroup, string> = {
  executive: "Executive",
  legislative: "Legislative",
  finance: "Finance & treasury",
  administration: "Administration",
  "health-social": "Health & social services",
  safety: "Public safety & disaster risk",
};

/** Read the portal hostname from config instead of hardcoding it (AGENTS.md §13). */
const officialWebsiteHost = new URL(site.officialWebsite).host;

const municipalHall = {
  address:
    "2F Municipal Hall, J. Rizal St., Brgy. Poblacion I, Pagsanjan, Laguna 4008",
  phone: "(049) 808-4057",
  email: "officeofthemayor.pagsanjan@gmail.com",
};

export default function GovernmentPage() {
  return (
    <>
      <PageHero
        eyebrow="Government"
        title="Government directory"
        description="The standard offices of a Philippine municipality and what they do, plus the verified Municipal Hall details of Pagsanjan. Officials and office contacts appear here only when they can be checked against an official government source."
      />

      <Container className="space-y-14 py-10 sm:py-12">
        {/* Municipal Hall */}
        <section aria-labelledby="municipal-hall-heading">
          <h2
            id="municipal-hall-heading"
            className="text-xl font-bold tracking-tight text-ink"
          >
            Municipal Hall
          </h2>
          <Card className="mt-4">
            <CardContent className="grid grid-cols-1 gap-4 pt-5 text-sm [overflow-wrap:anywhere] sm:grid-cols-2 sm:pt-6">
              <p className="flex items-start gap-2 text-slate-700">
                <MapPin
                  className="mt-0.5 size-4 shrink-0 text-primary-700"
                  aria-hidden
                />
                {municipalHall.address}
              </p>
              <p className="flex items-start gap-2 text-slate-700">
                <Phone
                  className="mt-0.5 size-4 shrink-0 text-primary-700"
                  aria-hidden
                />
                <span>
                  {municipalHall.phone}
                  <span className="block text-xs text-muted">
                    Trunkline — ask for the office you need
                  </span>
                </span>
              </p>
              <p className="flex items-start gap-2 text-slate-700">
                <Mail
                  className="mt-0.5 size-4 shrink-0 text-primary-700"
                  aria-hidden
                />
                {municipalHall.email}
              </p>
              <a
                href={site.officialWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-start gap-2 font-medium text-primary-700 hover:underline"
              >
                <ExternalLink className="mt-0.5 size-4 shrink-0" aria-hidden />
                <span>
                  {officialWebsiteHost} — official website
                  <span className="block text-xs font-normal text-muted">
                    Checked on the portal itself — December 2026
                  </span>
                </span>
              </a>
            </CardContent>
          </Card>
          <SourceAttribution
            className="mt-3 max-w-3xl"
            sourceId="dti-cmci"
            lastChecked="December 14, 2026"
            note="LGU-supplied profile data published on the DTI CMCI website (re-checked December 14, 2026). General Municipal Hall office hours and department extensions have not yet been verified; see individual offices below for 2026 Citizen's Charter contacts."
          />
        </section>

        {/* Officials */}
        <section aria-labelledby="officials-heading">
          <h2
            id="officials-heading"
            className="text-xl font-bold tracking-tight text-ink"
          >
            Public officials
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {officials.map((official) => {
              const source = getSource(official.sourceId);
              return (
                <Card key={official.id}>
                  <CardContent className="pt-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                      {official.position}
                    </p>
                    <p className="mt-1 font-semibold text-ink">
                      {official.name}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-muted">
                      Source:{" "}
                      <a
                        href={official.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-link hover:underline"
                      >
                        {source?.name ?? official.sourceId}
                      </a>{" "}
                      · Verified: {formatLongDate(official.verifiedAt)}
                    </p>
                    {official.note ? (
                      <p className="mt-2 text-xs leading-relaxed text-muted">
                        {official.note}
                      </p>
                    ) : null}
                  </CardContent>
                </Card>
              );
            })}
          </div>
          <p className="mt-4 flex max-w-3xl items-start gap-2 text-sm leading-relaxed text-muted">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              BetterPagsanjan publishes officials only when their names can be
              checked against an official government source. For the latest
              updates and committee assignments, check the{" "}
              <a
                href={`${site.legislativePortal}/legislative`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary-700 hover:underline"
              >
                official legislative portal
              </a>
              .
            </span>
          </p>
        </section>

        {/* Offices by group */}
        <section aria-labelledby="offices-heading">
          <h2
            id="offices-heading"
            className="text-xl font-bold tracking-tight text-ink"
          >
            Municipal offices
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
            These offices exist in Philippine municipalities under the Local
            Government Code and related laws. Their descriptions cover standard
            functions — Pagsanjan-specific contact details are added as they are
            verified.
          </p>

          {groupOrder.map((group) => {
            const groupOffices = offices.filter(
              (office) => office.group === group,
            );
            if (groupOffices.length === 0) return null;
            return (
              <div key={group} className="mt-8">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-primary-700">
                  {groupLabels[group]}
                </h3>
                <ul className="mt-3 grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {groupOffices.map((office) => {
                    const hasContactDetails = Boolean(
                      office.phone ||
                      office.email ||
                      office.address ||
                      office.officeHours,
                    );
                    const officeSource = office.verification.sourceId
                      ? getSource(office.verification.sourceId)
                      : undefined;
                    return (
                      <li
                        key={office.id}
                        id={`office-${office.id}`}
                        tabIndex={-1}
                        className="h-full rounded-xl target:outline-2 target:outline-link"
                      >
                        <Card className="h-full">
                          <CardContent className="flex h-full flex-col pt-5 [overflow-wrap:anywhere]">
                            <div className="mb-2">
                              <VerificationBadge
                                verification={office.verification}
                              />
                            </div>
                            <p className="font-semibold leading-snug text-ink">
                              {office.name}
                            </p>
                            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                              {office.description}
                            </p>
                            {office.statutoryBasis ? (
                              <p className="mt-2 text-xs text-muted">
                                Legal basis: {office.statutoryBasis}
                              </p>
                            ) : null}
                            {office.services && office.services.length > 0 ? (
                              <div className="mt-3 flex flex-wrap gap-1.5">
                                {office.services.map((slug) => {
                                  const service = getServiceBySlug(slug);
                                  return (
                                    <Link
                                      key={slug}
                                      href={`/services/${slug}`}
                                      className="rounded-full border border-line bg-bp-info-banner-bg px-3 py-1 text-xs font-medium text-bp-graphite transition-colors hover:border-bp-stone hover:text-bp-ink"
                                    >
                                      {service?.title ?? slug}
                                    </Link>
                                  );
                                })}
                              </div>
                            ) : null}
                            {hasContactDetails ? (
                              <div className="mt-auto space-y-1.5 border-t border-line pt-3 text-xs text-slate-700">
                                {office.phone ? (
                                  <p className="flex items-start gap-1.5 tabular-nums">
                                    <Phone
                                      className="mt-0.5 size-3.5 shrink-0 text-primary-700"
                                      aria-hidden
                                    />
                                    {office.verification.status ===
                                    "verified" ? (
                                      <a
                                        href={`tel:${office.phone.replace(/[^0-9+]/g, "")}`}
                                        className="font-medium text-link hover:underline"
                                      >
                                        {office.phone}
                                      </a>
                                    ) : (
                                      <span>{office.phone}</span>
                                    )}
                                  </p>
                                ) : null}
                                {office.email ? (
                                  <p className="flex items-start gap-1.5">
                                    <Mail
                                      className="mt-0.5 size-3.5 shrink-0 text-primary-700"
                                      aria-hidden
                                    />
                                    {office.verification.status ===
                                    "verified" ? (
                                      <a
                                        href={`mailto:${office.email}`}
                                        className="font-medium text-link hover:underline"
                                      >
                                        {office.email}
                                      </a>
                                    ) : (
                                      <span>{office.email}</span>
                                    )}
                                  </p>
                                ) : null}
                                {office.address ? (
                                  <p className="flex items-start gap-1.5">
                                    <MapPin
                                      className="mt-0.5 size-3.5 shrink-0 text-primary-700"
                                      aria-hidden
                                    />
                                    <span>{office.address}</span>
                                  </p>
                                ) : null}
                                {office.officeHours ? (
                                  <p className="flex items-start gap-1.5">
                                    <Clock
                                      className="mt-0.5 size-3.5 shrink-0 text-primary-700"
                                      aria-hidden
                                    />
                                    <span>{office.officeHours}</span>
                                  </p>
                                ) : null}
                                {office.verification.sourceUrl ? (
                                  <p className="pt-1 text-muted">
                                    Source:{" "}
                                    <a
                                      href={office.verification.sourceUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="font-medium text-link hover:underline"
                                    >
                                      {officeSource?.name ?? "Official source"}
                                    </a>
                                  </p>
                                ) : null}
                              </div>
                            ) : (
                              <p className="mt-auto pt-3 text-xs italic text-muted">
                                Contact details not yet verified
                              </p>
                            )}
                          </CardContent>
                        </Card>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </section>
      </Container>
    </>
  );
}
