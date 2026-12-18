import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CivicMap } from "@/components/civic/civic-map";
import { barangays } from "@/data/barangays/barangays";
import {
  buildPagsanjanMapGeometry,
  type GeoJsonBarangayCollection,
  type PagsanjanMapGeometry,
} from "@/lib/pagsanjan-map";
import type { CivicLocation } from "@/types/civic";

let cachedGeometry: PagsanjanMapGeometry | null = null;

export function getPagsanjanMapGeometry(): PagsanjanMapGeometry {
  if (cachedGeometry) return cachedGeometry;
  const raw = readFileSync(
    join(process.cwd(), "public", "data", "pagsanjan-barangays.geojson"),
    "utf8",
  );
  const collection = JSON.parse(raw) as GeoJsonBarangayCollection;
  cachedGeometry = buildPagsanjanMapGeometry(collection, barangays);
  return cachedGeometry;
}

export function CivicMapLoader({
  locations,
  showFilters,
  fullMapHref,
  pinNote,
}: {
  locations: CivicLocation[];
  showFilters?: boolean;
  fullMapHref?: string;
  pinNote?: string;
}) {
  const geometry = getPagsanjanMapGeometry();
  return (
    <CivicMap
      geometry={geometry}
      locations={locations}
      showFilters={showFilters}
      fullMapHref={fullMapHref}
      pinNote={pinNote}
    />
  );
}
