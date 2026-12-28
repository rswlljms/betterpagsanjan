import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CivicMap } from "@/components/civic/civic-map";
import {
  getMappableLocations,
  locationCategoryLabels,
} from "@/data/locations/locations";
import {
  getPagsanjanMapGeometry,
  projectCoordinate,
} from "@/lib/pagsanjan-map";

/** The homepage preview shows only Municipal Hall. The full map uses Leaflet. */
export function CivicMapLoader() {
  const { projection, barangays } = getPagsanjanMapGeometry();
  const hall = getMappableLocations().find(
    (location) => location.id === "municipal-hall",
  );
  const pin = hall
    ? {
        ...projectCoordinate(hall.latitude, hall.longitude, projection),
        name: hall.name,
        address: hall.address,
        category: locationCategoryLabels[hall.category],
        verified: hall.verification.status === "verified",
      }
    : null;

  return (
    <CivicMap
      barangays={barangays}
      viewWidth={projection.viewWidth}
      viewHeight={projection.viewHeight}
      pin={pin}
    >
      <div className="pointer-events-none absolute left-3.5 top-3.5 z-10 flex flex-col items-start gap-0.5 sm:left-4 sm:top-4">
        <Image
          src="/images/logo/better-pagsanjan-logo.svg"
          alt="BetterPagsanjan"
          width={1217}
          height={463}
          className="h-6 w-auto sm:h-7"
        />
        <span className="text-xs font-medium tracking-tight text-muted">
          {barangays.length} barangays
        </span>
      </div>
      <Link
        href="/map"
        prefetch={false}
        className="absolute right-3.5 top-3.5 z-20 inline-flex min-h-11 items-center gap-1 rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-medium text-ink shadow-bp-subtle-3 transition-colors hover:border-bp-graphite hover:bg-bp-ink hover:text-white sm:right-4 sm:top-4"
      >
        <span>Open full civic map</span>
        <ArrowUpRight className="size-3.5 shrink-0" aria-hidden />
      </Link>
      <div className="pointer-events-none absolute bottom-3 left-3.5 z-10 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted sm:left-4">
        <span>Boundaries © OpenStreetMap (ODbL)</span>
      </div>
      <p className="pointer-events-none absolute right-3.5 bottom-3 z-10 hidden text-xs text-muted sm:right-4 lg:block">
        Hover a barangay · Click to open
      </p>
    </CivicMap>
  );
}
