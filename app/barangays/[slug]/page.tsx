import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  ChartColumn,
  ChevronRight,
  FileText,
  Landmark,
  MapPin,
  MapPinHouse,
  PhoneCall,
} from "lucide-react";
import { BarangayMap } from "@/components/civic/barangay-map";
import { BarangaySources } from "@/components/civic/barangay-sources";
import { Breadcrumbs } from "@/components/civic/breadcrumbs";
import { CorrectionBanner } from "@/components/civic/correction-banner";
import { VerificationBadge } from "@/components/civic/verification-badge";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { barangays, getBarangayBySlug } from "@/data/barangays/barangays";
import { getBarangayZonalInfo } from "@/data/zonal-values/pagsanjan";
import { formatBarangayName, formatPesos } from "@/lib/format";
import { canonical } from "@/lib/metadata";
import { getPagsanjanMapGeometry } from "@/lib/pagsanjan-map";

interface BarangayPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return barangays.map((barangay) => ({ slug: barangay.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: BarangayPageProps): Promise<Metadata> {
  const { slug } = await params;
  const barangay = getBarangayBySlug(slug);
  if (!barangay) return {};
  const title = formatBarangayName(barangay.name);
  return {
    ...canonical(`/barangays/${barangay.slug}`),
    title,
    description: `Find ${title} on the map of Pagsanjan, Laguna. See its 2024 census population, classification, PSGC code and links to local services.`,
  };
}

const services = [
  {
    href: "/services/barangay-clearance",
    icon: FileText,
    title: "Barangay clearance",
    description: "See what to prepare before visiting your barangay hall.",
  },
  {
    href: "/government",
    icon: Landmark,
    title: "Municipal offices",
    description: "Find Municipal Hall’s address, phone number and email.",
  },
  {
    href: "/emergency",
    icon: PhoneCall,
    title: "Emergency contacts",
    description: "Find hotlines and disaster preparedness guides.",
  },
];

export default async function BarangayPage({ params }: BarangayPageProps) {
  const { slug } = await params;
  const barangay = getBarangayBySlug(slug);
  if (!barangay) notFound();

  const { name, population2024, urbanRural, psgcCode, verification } = barangay;
  const zonalInfo = getBarangayZonalInfo(barangay.slug);
  const zonalSummary = zonalInfo
    ? zonalInfo.matchStatus === "unsplit-poblacion"
      ? `${zonalInfo.entries.length} shared POBLACION entries in BIR DO 018-2020 (Barangay I & II are not split individually; ${formatPesos(zonalInfo.minPhpPerSqm ?? 0)}–${formatPesos(zonalInfo.maxPhpPerSqm ?? 0)}/m²).`
      : `${zonalInfo.entries.length} entries in BIR DO 018-2020 (${formatPesos(zonalInfo.minPhpPerSqm ?? 0)}–${formatPesos(zonalInfo.maxPhpPerSqm ?? 0)}/m²).`
    : "Look up BIR DO 018-2020 zonal values per square meter.";
  const localLinks = [
    ...services,
    {
      href: `/barangays/zonal-values?barangay=${barangay.slug}`,
      icon: MapPinHouse,
      title: "BIR Zonal Values",
      description: zonalSummary,
    },
  ];

  return (
    <div className="bg-white">
      <header className="border-b border-line bg-surface">
        <Container className="py-6 sm:py-8">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Barangays", href: "/barangays" },
              { label: name },
            ]}
          />
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <div>
              <h1 className="text-[1.65rem] leading-tight tracking-tight sm:text-4xl">
                {formatBarangayName(name)}
              </h1>
              <p className="flex flex-wrap items-center gap-1.5 text-sm text-muted sm:text-base lg:mt-2">
                <MapPin className="size-4 text-link" aria-hidden />
                Pagsanjan, Laguna
                <a
                  href="#barangay-map"
                  className="ml-2 inline-flex min-h-11 items-center font-semibold text-link hover:underline lg:hidden"
                >
                  View map
                </a>
              </p>
            </div>
            <ButtonLink
              href="/statistics?section=barangays"
              prefetch={false}
              variant="secondary"
              size="sm"
              className="w-fit shrink-0 border-link text-link hover:bg-primary-50"
            >
              <ChartColumn className="size-4" aria-hidden />
              Compare populations
              <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          </div>
        </Container>
      </header>

      <Container className="py-6 sm:py-8">
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] xl:gap-12">
          <div className="min-w-0">
            <section aria-labelledby="profile-title">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2
                  id="profile-title"
                  className="text-xl tracking-tight sm:text-2xl"
                >
                  Barangay profile
                </h2>
                <VerificationBadge verification={verification} />
              </div>
              {barangay.description && (
                <p className="mt-3 leading-relaxed">{barangay.description}</p>
              )}
              <dl className="mt-4 grid grid-cols-2 gap-y-4 border-y border-line py-5 sm:grid-cols-[1fr_1fr_auto]">
                <div>
                  <dt className="text-sm text-muted">2024 population</dt>
                  <dd className="mt-1 text-xl font-semibold text-ink tabular-nums sm:text-2xl">
                    {population2024?.toLocaleString("en-PH") ?? "Unavailable"}
                  </dd>
                </div>
                <div className="border-l border-line pl-4 sm:pl-6">
                  <dt className="text-sm text-muted">Classification</dt>
                  <dd className="mt-1 text-xl font-semibold text-ink sm:text-2xl">
                    {urbanRural ?? "Unavailable"}
                  </dd>
                </div>
                <div className="col-span-2 sm:col-span-1 sm:border-l sm:border-line sm:pl-6">
                  <dt className="text-sm text-muted">PSGC code</dt>
                  <dd className="mt-1 text-xl font-semibold text-ink tabular-nums sm:text-2xl">
                    {psgcCode ?? "Unavailable"}
                  </dd>
                </div>
              </dl>
            </section>

            <section aria-labelledby="services-title" className="mt-8">
              <h2
                id="services-title"
                className="text-xl tracking-tight sm:text-2xl"
              >
                Local services and contacts
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Visit your barangay hall for local concerns. We haven’t verified
                the hall’s address, phone number or list of officials.
              </p>
              <ul className="mt-4 divide-y divide-line border-y border-line">
                {localLinks.map(({ href, icon: Icon, title, description }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      prefetch={false}
                      className="group flex items-center gap-3 py-4 hover:bg-surface sm:gap-4 sm:px-2"
                    >
                      <Icon className="size-5 shrink-0 text-link" aria-hidden />
                      <span className="flex-1">
                        <span className="block font-semibold text-link group-hover:underline">
                          {title}
                        </span>
                        <span className="mt-1 block text-sm text-muted">
                          {description}
                        </span>
                      </span>
                      <ChevronRight
                        className="size-4 shrink-0 text-link"
                        aria-hidden
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <BarangayMap
            boundaries={getPagsanjanMapGeometry().barangays}
            current={barangay}
          />
        </div>

        <BarangaySources verification={verification} />
      </Container>
      <CorrectionBanner
        subject={formatBarangayName(name)}
        path={`/barangays/${barangay.slug}`}
        description="Barangay hall addresses, phone numbers, and officials are still pending verification. Share an official source or tell us if anything on this page needs correcting."
      />
    </div>
  );
}
