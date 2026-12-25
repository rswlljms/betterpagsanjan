"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  ArrowDown,
  ArrowRight,
  ExternalLink,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
} from "lucide-react";
import { VerificationBadge } from "@/components/civic/verification-badge";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { barangays } from "@/data/barangays/barangays";
import {
  isMappableLocation,
  locationCategoryLabels,
} from "@/data/locations/locations";
import { getSource } from "@/data/sources";
import type { Barangay, CivicLocation } from "@/types/civic";

export interface FullCivicMapProps {
  locations: CivicLocation[];
  selectedId?: string;
  onSelectLocation?: (id: string) => void;
  focusRequest?: number;
  hasActiveFilters?: boolean;
  onResetFilters?: () => void;
}

interface BarangayBoundaryProperties {
  barangaySlug: string | null;
  osmName: string;
  osmRelationId: number;
}

const BOUNDARY_URL = "/data/pagsanjan-barangays.geojson";
const PAGSANJAN_CENTER: [number, number] = [14.252, 121.445];

const BOUNDARY_STYLE: L.PathOptions = {
  color: "#101010",
  weight: 1.5,
  opacity: 0.85,
  fillColor: "#0032a0",
  fillOpacity: 0.05,
};

const BOUNDARY_HOVER_STYLE: L.PathOptions = {
  color: "#0032a0",
  weight: 2.5,
  opacity: 1,
  fillColor: "#0032a0",
  fillOpacity: 0.22,
};

const barangaysBySlug = new Map<string, Barangay>(
  barangays.map((item) => [item.slug, item]),
);

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function markerIcon(
  status: CivicLocation["verification"]["status"],
  selected: boolean,
): L.DivIcon {
  if (status === "verified") {
    return L.divIcon({
      className: "bp-leaflet-marker-wrap",
      html: `<span class="bp-leaflet-logo-pin${selected ? " is-selected" : ""}" aria-hidden="true"><img src="/images/logo/betterpagsanjan-favicon.svg" alt="" width="28" height="28" /></span>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15],
      tooltipAnchor: [0, -18],
    });
  }

  return L.divIcon({
    className: "bp-leaflet-marker-wrap",
    html: `<span class="bp-leaflet-amber-pin${selected ? " is-selected" : ""}" aria-hidden="true"><span></span></span>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    tooltipAnchor: [0, -12],
  });
}

function markerTooltipHtml(location: CivicLocation): string {
  const category = locationCategoryLabels[location.category];
  const status =
    location.verification.status === "verified"
      ? "Verified"
      : "Pending verification";
  return `<div class="bp-tip-title">${escapeHtml(location.name)}</div><div class="bp-tip-sub">${escapeHtml(category)} · ${status}</div>`;
}

function barangayTooltipHtml(
  barangay: Barangay | undefined,
  osmName: string,
): string {
  const name = barangay?.name ?? osmName;
  const sub = barangay?.population2024
    ? `Pop. ${barangay.population2024.toLocaleString("en-PH")} (2024)${barangay.urbanRural ? ` · ${barangay.urbanRural}` : ""}`
    : "Barangay of Pagsanjan";
  return `<div class="bp-tip-title">${escapeHtml(name)}</div><div class="bp-tip-sub">${escapeHtml(sub)}</div>`;
}

export function FullCivicMap({
  locations,
  selectedId: controlledSelectedId,
  onSelectLocation,
  focusRequest = 0,
  hasActiveFilters = false,
  onResetFilters,
}: FullCivicMapProps) {
  const mappable = useMemo(
    () => locations.filter(isMappableLocation),
    [locations],
  );

  const [internalSelectedId, setInternalSelectedId] = useState<string>(
    mappable[0]?.id ?? "",
  );
  const [hoveredBarangay, setHoveredBarangay] = useState<Barangay | null>(null);
  const [selectedBarangay, setSelectedBarangay] = useState<Barangay | null>(
    null,
  );
  const inspectedBarangay = hoveredBarangay ?? selectedBarangay;

  const activeSelectedId = controlledSelectedId ?? internalSelectedId;
  const selected =
    mappable.find((location) => location.id === activeSelectedId) ??
    mappable[0];

  const hasPendingPins = useMemo(
    () => mappable.some((item) => item.verification.status === "pending"),
    [mappable],
  );

  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerLayerRef = useRef<L.LayerGroup | null>(null);
  const markersByIdRef = useRef<Map<string, L.Marker>>(new Map());
  const boundaryBoundsRef = useRef<L.LatLngBounds | null>(null);
  const selectedLayerRef = useRef<L.Path | null>(null);
  const onSelectRef = useRef(onSelectLocation);
  onSelectRef.current = onSelectLocation;

  // Initialize Leaflet map + vendored Pagsanjan barangay polygons once.
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const markersById = markersByIdRef.current;

    const map = L.map(containerRef.current, {
      center: PAGSANJAN_CENTER,
      zoom: 13,
      zoomSnap: 0.25,
      zoomDelta: 0.5,
      zoomControl: false,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors · Barangay boundaries ODbL',
    }).addTo(map);

    markerLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    let cancelled = false;
    fetch(BOUNDARY_URL)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json() as Promise<GeoJSON.FeatureCollection>;
      })
      .then((collection) => {
        if (cancelled || !mapRef.current) return;
        const boundaries = L.geoJSON(collection, {
          style: BOUNDARY_STYLE,
          onEachFeature: (feature, layer) => {
            const props = feature.properties as BarangayBoundaryProperties;
            const match = props.barangaySlug
              ? barangaysBySlug.get(props.barangaySlug)
              : undefined;

            layer.bindTooltip(barangayTooltipHtml(match, props.osmName), {
              sticky: true,
              direction: "top",
              offset: [0, -8],
              className: "bp-brgy-tip",
            });

            layer.on("mouseover", () => {
              if (
                !window.matchMedia("(hover: hover) and (pointer: fine)").matches
              )
                return;
              const path = layer as L.Path;
              path.setStyle(BOUNDARY_HOVER_STYLE);
              path.bringToFront();
              if (match) setHoveredBarangay(match);
            });

            layer.on("mouseout", () => {
              if (
                !window.matchMedia("(hover: hover) and (pointer: fine)").matches
              )
                return;
              const path = layer as L.Path;
              if (selectedLayerRef.current !== path) {
                path.setStyle(BOUNDARY_STYLE);
              }
              setHoveredBarangay((current) =>
                current?.slug === match?.slug ? null : current,
              );
            });

            if (match) {
              layer.on("click", () => {
                const path = layer as L.Path;
                if (
                  selectedLayerRef.current &&
                  selectedLayerRef.current !== path
                ) {
                  selectedLayerRef.current.setStyle(BOUNDARY_STYLE);
                }
                selectedLayerRef.current = path;
                path.setStyle(BOUNDARY_HOVER_STYLE);
                path.bringToFront();
                setSelectedBarangay(match);
              });
            }
          },
        });

        boundaries.addTo(mapRef.current);
        boundaries.bringToBack();
        const bounds = boundaries.getBounds();
        boundaryBoundsRef.current = bounds;
        mapRef.current.fitBounds(bounds.pad(0.06));
      })
      .catch(() => {
        // Pins-only fallback — never substitute fake boundaries.
      });

    map.on("focus", () => map.scrollWheelZoom.enable());
    map.on("blur", () => map.scrollWheelZoom.disable());
    map.on("click", () => map.scrollWheelZoom.enable());

    return () => {
      cancelled = true;
      markersById.clear();
      map.remove();
      mapRef.current = null;
      markerLayerRef.current = null;
      boundaryBoundsRef.current = null;
      selectedLayerRef.current = null;
    };
  }, []);

  // Rebuild markers when filtered locations change.
  useEffect(() => {
    const map = mapRef.current;
    const layer = markerLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    markersByIdRef.current.clear();

    for (const location of mappable) {
      const isSelected = location.id === selected?.id;
      const marker = L.marker([location.latitude, location.longitude], {
        icon: markerIcon(location.verification.status, isSelected),
        title: location.name,
        keyboard: true,
        zIndexOffset:
          location.verification.status === "verified"
            ? 300
            : isSelected
              ? 200
              : 100,
      });

      marker.bindTooltip(markerTooltipHtml(location), {
        direction: "top",
        offset: [0, -6],
        className: "bp-brgy-tip",
      });

      marker.on("click", () => {
        selectedLayerRef.current?.setStyle(BOUNDARY_STYLE);
        selectedLayerRef.current = null;
        setHoveredBarangay(null);
        setSelectedBarangay(null);
        setInternalSelectedId(location.id);
        onSelectRef.current?.(location.id);
      });

      layer.addLayer(marker);
      markersByIdRef.current.set(location.id, marker);
    }

    if (!hasActiveFilters) {
      if (boundaryBoundsRef.current) {
        map.fitBounds(boundaryBoundsRef.current.pad(0.06));
      }
    } else if (mappable.length > 1) {
      const bounds = L.latLngBounds(
        mappable.map(
          (location) =>
            [location.latitude, location.longitude] as [number, number],
        ),
      );
      map.fitBounds(bounds.pad(0.3), { maxZoom: 16 });
    } else if (mappable.length === 1) {
      map.setView([mappable[0].latitude, mappable[0].longitude], 15);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mappable, hasActiveFilters]);

  // Update active marker ring + zIndex when selection changes without rebuilding the layer.
  useEffect(() => {
    for (const location of mappable) {
      const marker = markersByIdRef.current.get(location.id);
      if (!marker) continue;
      const isSelected = location.id === selected?.id;
      marker.setIcon(markerIcon(location.verification.status, isSelected));
      marker.setZIndexOffset(
        isSelected
          ? 400
          : location.verification.status === "verified"
            ? 300
            : 100,
      );
    }
  }, [mappable, selected?.id]);

  // Center map on the requested pin when triggered from the directory or URL hash.
  useEffect(() => {
    if (!focusRequest || !selected || !mapRef.current) return;
    selectedLayerRef.current?.setStyle(BOUNDARY_STYLE);
    selectedLayerRef.current = null;
    setHoveredBarangay(null);
    setSelectedBarangay(null);
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    mapRef.current.setView([selected.latitude, selected.longitude], 16, {
      animate: !reducedMotion,
    });
  }, [focusRequest, selected]);

  const clearSelectedBarangay = () => {
    selectedLayerRef.current?.setStyle(BOUNDARY_STYLE);
    selectedLayerRef.current = null;
    setHoveredBarangay(null);
    setSelectedBarangay(null);
  };

  const handleZoomIn = () => mapRef.current?.zoomIn();
  const handleZoomOut = () => mapRef.current?.zoomOut();
  const handleResetView = () => {
    const map = mapRef.current;
    if (!map) return;
    if (boundaryBoundsRef.current) {
      map.fitBounds(boundaryBoundsRef.current.pad(0.06));
    } else {
      map.setView(PAGSANJAN_CENTER, 13);
    }
  };

  const selectedSource = selected?.verification.sourceId
    ? getSource(selected.verification.sourceId)
    : undefined;
  const selectedSourceUrl =
    selected?.verification.sourceUrl ?? selectedSource?.url;

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_24rem]">
        {/* Interactive OpenStreetMap canvas with BetterPagsanjan styling */}
        <div className="relative h-[400px] sm:h-[460px] lg:h-[520px]">
          <div
            ref={containerRef}
            role="region"
            aria-label={`Interactive street map of Pagsanjan: 16 barangay boundaries plus ${mappable.length} facility marker${mappable.length === 1 ? "" : "s"}. Select a barangay to inspect its name, 2024 population, and page link. Use plus and minus buttons to zoom.`}
            className="civic-map z-0 h-full w-full"
          />

          {/* Top-left BetterPagsanjan map badge */}
          <div className="pointer-events-none absolute left-3 top-3 z-[400] flex flex-col items-start gap-0.5 rounded-lg border border-line bg-white/95 px-2.5 py-1.5 shadow-bp-subtle-3 backdrop-blur-sm sm:left-3.5 sm:top-3.5">
            <Image
              src="/images/logo/better-pagsanjan-logo.svg"
              alt="BetterPagsanjan"
              width={1217}
              height={463}
              className="h-5 w-auto sm:h-6"
            />
            <span className="text-xs font-medium tracking-tight text-muted">
              16 barangays
            </span>
          </div>

          {/* Top-right zoom + reset controls */}
          <div
            className="absolute right-3 top-3 z-[400] flex flex-col overflow-hidden rounded-lg border border-line bg-white shadow-bp-subtle-3 sm:right-3.5 sm:top-3.5"
            role="group"
            aria-label="Map zoom controls"
          >
            <button
              type="button"
              onClick={handleZoomIn}
              aria-label="Zoom in"
              className="flex size-11 items-center justify-center text-bp-graphite transition-colors hover:bg-primary-50 hover:text-link"
            >
              <Plus className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={handleZoomOut}
              aria-label="Zoom out"
              className="flex size-11 items-center justify-center border-t border-line text-bp-graphite transition-colors hover:bg-primary-50 hover:text-link"
            >
              <Minus className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={handleResetView}
              aria-label="Fit Pagsanjan boundaries"
              title="Fit Pagsanjan boundaries"
              className="flex size-11 items-center justify-center border-t border-line text-bp-graphite transition-colors hover:bg-primary-50 hover:text-link"
            >
              <RotateCcw className="size-3.5" aria-hidden />
            </button>
          </div>

          {/* Bottom-left marker legend pill */}
          <div className="pointer-events-none absolute bottom-3 left-3 z-[400] flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-line bg-white/95 px-2.5 py-1 text-xs font-medium text-bp-graphite shadow-bp-subtle-3 backdrop-blur-sm sm:left-3.5">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-flex size-4 items-center justify-center overflow-hidden rounded bg-white p-[1px] ring-1 ring-link">
                <Image
                  src="/images/logo/betterpagsanjan-favicon.svg"
                  alt=""
                  width={16}
                  height={16}
                  className="size-full object-contain"
                />
              </span>
              Verified
            </span>
            {hasPendingPins ? (
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-flex size-3 items-center justify-center rounded-full border border-ink bg-bp-google-yellow ring-1 ring-white">
                  <span className="size-1 rounded-full bg-ink" />
                </span>
                Pending
              </span>
            ) : null}
          </div>
        </div>

        {/* Right-hand live inspector sidebar */}
        <aside
          aria-live="polite"
          className="flex flex-col justify-between gap-5 border-t border-line bg-white p-5 sm:p-6 lg:border-l lg:border-t-0"
        >
          {inspectedBarangay ? (
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="primary">Barangay</Badge>
                {inspectedBarangay.urbanRural ? (
                  <Badge variant="neutral">
                    {inspectedBarangay.urbanRural}
                  </Badge>
                ) : null}
              </div>
              <h3 className="mt-2.5 text-xl tracking-tight text-ink">
                {inspectedBarangay.name}
              </h3>
              <dl className="mt-4 divide-y divide-line border-y border-line text-sm">
                <div className="flex items-center justify-between gap-2 py-2.5">
                  <dt className="text-muted">2024 population</dt>
                  <dd className="font-semibold tabular-nums text-ink">
                    {inspectedBarangay.population2024 !== undefined
                      ? inspectedBarangay.population2024.toLocaleString("en-PH")
                      : "Not available"}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 py-2.5">
                  <dt className="text-muted">Classification</dt>
                  <dd className="font-medium text-ink">
                    {inspectedBarangay.urbanRural ?? "Not available"}
                  </dd>
                </div>
                {inspectedBarangay.psgcCode ? (
                  <div className="flex items-center justify-between gap-2 py-2.5">
                    <dt className="text-muted">PSGC code</dt>
                    <dd className="font-mono text-xs text-graphite tabular-nums">
                      {inspectedBarangay.psgcCode}
                    </dd>
                  </div>
                ) : null}
              </dl>
              <ButtonLink
                href={`/barangays/${inspectedBarangay.slug}`}
                variant="primary"
                size="sm"
                className="mt-4 w-full"
              >
                Open barangay page
                <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              {selectedBarangay && selected ? (
                <button
                  type="button"
                  onClick={clearSelectedBarangay}
                  className="mt-2 inline-flex min-h-11 w-full items-center justify-center text-sm font-semibold text-link hover:underline"
                >
                  Back to selected location
                </button>
              ) : null}
            </div>
          ) : selected ? (
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="primary">
                  {locationCategoryLabels[selected.category]}
                </Badge>
                <VerificationBadge verification={selected.verification} />
              </div>
              <h3 className="mt-2.5 text-lg leading-snug tracking-tight text-ink sm:text-xl">
                {selected.name}
              </h3>
              {selected.address ? (
                <p className="mt-2.5 flex items-start gap-2 text-sm leading-relaxed text-graphite">
                  <MapPin
                    className="mt-0.5 size-4 shrink-0 text-link"
                    aria-hidden
                  />
                  <span>{selected.address}</span>
                </p>
              ) : null}
              {selected.description ? (
                <p className="mt-3 text-sm leading-relaxed text-graphite">
                  {selected.description}
                </p>
              ) : null}
              <p className="mt-3 font-mono text-xs tabular-nums text-muted">
                Approximate pin · {selected.latitude.toFixed(6)},{" "}
                {selected.longitude.toFixed(6)}
              </p>
              <div className="mt-2 flex flex-col items-start">
                <a
                  href={`https://www.openstreetmap.org/?mlat=${selected.latitude}&mlon=${selected.longitude}#map=16/${selected.latitude}/${selected.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-link hover:underline"
                >
                  Open in OpenStreetMap
                  <ExternalLink className="size-4 shrink-0" aria-hidden />
                </a>
                {selectedSourceUrl ? (
                  <a
                    href={selectedSourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-link hover:underline"
                  >
                    {selectedSource?.name ?? "Source document"}
                    <ExternalLink className="size-3.5 shrink-0" aria-hidden />
                  </a>
                ) : null}
                <a
                  href={`#location-${selected.id}`}
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-link hover:underline"
                >
                  Full details in directory
                  <ArrowDown className="size-4 shrink-0" aria-hidden />
                </a>
              </div>
            </div>
          ) : (
            <div>
              <h3 className="text-lg tracking-tight text-ink">
                No mapped pins in this view
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {hasActiveFilters
                  ? "No pinned locations match the active filters. Unmapped verified locations remain in the directory below."
                  : "No facility coordinates are mapped yet."}
              </p>
              {hasActiveFilters && onResetFilters ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={onResetFilters}
                  className="mt-4"
                >
                  Show all locations
                </Button>
              ) : null}
            </div>
          )}

          <p className="border-t border-line pt-3 text-xs leading-relaxed text-muted">
            Select or hover any of the 16 barangays to preview its 2024 PSA
            census figure, or choose a marker to inspect its verification
            status.
          </p>
        </aside>
      </div>
    </div>
  );
}
