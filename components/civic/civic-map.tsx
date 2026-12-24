"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
} from "react";
import {
  ArrowUpRight,
  ExternalLink,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
} from "lucide-react";
import { locationCategoryLabels } from "@/data/locations/locations";
import { formatBarangayName, formatMonthYear } from "@/lib/format";
import {
  projectCoordinate,
  type PagsanjanMapGeometry,
  type ProjectedBarangay,
} from "@/lib/pagsanjan-map";
import { cn } from "@/lib/utils";
import type { CivicLocation, CivicLocationCategory } from "@/types/civic";

interface CivicMapProps {
  geometry: PagsanjanMapGeometry;
  locations: CivicLocation[];
  /** Hide category filters and side inspector (e.g. compact homepage embed). */
  showFilters?: boolean;
  /** Optional link to the full interactive civic map, rendered inside the map stage. */
  fullMapHref?: string;
  /** Optional short disclaimer rendered inside the card footer (e.g. approximate pin notice). */
  pinNote?: string;
}

type MappableLocation = CivicLocation & {
  latitude: number;
  longitude: number;
};

interface PositionedPin {
  location: MappableLocation;
  x: number;
  y: number;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.5;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Deterministically fan out pins that sit on top of one another at lower zoom
 * levels (e.g. San Isidro's clustered civic facilities) so each pin remains
 * individually visible and clickable.
 */
function spreadClusteredPins(
  pins: PositionedPin[],
  zoom: number,
): PositionedPin[] {
  const threshold = 16 / zoom;
  const visited = new Set<number>();
  const result = pins.map((pin) => ({ ...pin }));

  for (let i = 0; i < pins.length; i++) {
    if (visited.has(i)) continue;
    const cluster: number[] = [i];
    visited.add(i);

    for (let j = i + 1; j < pins.length; j++) {
      if (visited.has(j)) continue;
      const dx = pins[i].x - pins[j].x;
      const dy = pins[i].y - pins[j].y;
      if (Math.hypot(dx, dy) < threshold) {
        cluster.push(j);
        visited.add(j);
      }
    }

    if (cluster.length <= 1) continue;

    // Keep verified pins centered at their exact spot and fan nearby leads cleanly.
    const verifiedIndex = cluster.find(
      (idx) => pins[idx].location.verification.status === "verified",
    );
    const radius = 10 / zoom;

    if (verifiedIndex !== undefined) {
      const others = cluster.filter((idx) => idx !== verifiedIndex);
      const anchor = pins[verifiedIndex];
      others.forEach((idx, order) => {
        const angle = Math.PI / 5 + (order * 2 * Math.PI) / others.length;
        result[idx] = {
          location: pins[idx].location,
          x: anchor.x + Math.cos(angle) * radius,
          y: anchor.y + Math.sin(angle) * radius,
        };
      });
    } else {
      const cx =
        cluster.reduce((sum, idx) => sum + pins[idx].x, 0) / cluster.length;
      const cy =
        cluster.reduce((sum, idx) => sum + pins[idx].y, 0) / cluster.length;
      // Bias slightly inward vertically when clustered right on the northern border.
      const baseY = cy < 36 ? cy + 5 / zoom : cy;
      cluster.forEach((idx, order) => {
        const angle = Math.PI / 6 + (order * 2 * Math.PI) / cluster.length;
        result[idx] = {
          location: pins[idx].location,
          x: cx + Math.cos(angle) * radius,
          y: baseY + Math.sin(angle) * (radius * 0.7),
        };
      });
    }
  }

  return result;
}

export function CivicMap({
  geometry,
  locations,
  showFilters = true,
  fullMapHref,
  pinNote,
}: CivicMapProps) {
  const router = useRouter();
  const { projection, barangays } = geometry;

  const mappable = useMemo(
    () =>
      locations.filter(
        (location): location is MappableLocation =>
          typeof location.latitude === "number" &&
          typeof location.longitude === "number",
      ),
    [locations],
  );

  const categories = useMemo(() => {
    const seen = new Map<CivicLocationCategory, string>();
    for (const location of mappable) {
      if (!seen.has(location.category)) {
        seen.set(location.category, locationCategoryLabels[location.category]);
      }
    }
    return [...seen.entries()];
  }, [mappable]);

  const [activeCategory, setActiveCategory] = useState<
    "all" | CivicLocationCategory
  >("all");
  const [selectedPinId, setSelectedPinId] = useState<string>(
    mappable[0]?.id ?? "",
  );
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [focusedSlug, setFocusedSlug] = useState<string | null>(null);
  const [touchPreviewSlug, setTouchPreviewSlug] = useState<string | null>(null);
  const [hoveredPinId, setHoveredPinId] = useState<string | null>(null);

  // Pan/zoom state (full map mode only).
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const filtered = useMemo(
    () =>
      activeCategory === "all"
        ? mappable
        : mappable.filter((location) => location.category === activeCategory),
    [mappable, activeCategory],
  );

  const selectedPin =
    filtered.find((location) => location.id === selectedPinId) ?? filtered[0];

  const positionedPins = useMemo(() => {
    const raw = filtered.map((location) => {
      const point = projectCoordinate(
        location.latitude,
        location.longitude,
        projection,
      );
      return { location, x: point.x, y: point.y };
    });
    return spreadClusteredPins(raw, zoom);
  }, [filtered, projection, zoom]);

  const activeBarangaySlug = hoveredSlug ?? focusedSlug ?? touchPreviewSlug;
  const activeBarangay: ProjectedBarangay | null = useMemo(
    () =>
      activeBarangaySlug
        ? (barangays.find((item) => item.slug === activeBarangaySlug) ?? null)
        : null,
    [activeBarangaySlug, barangays],
  );

  const hoveredPin = useMemo(
    () =>
      hoveredPinId
        ? (positionedPins.find((item) => item.location.id === hoveredPinId) ??
          null)
        : null,
    [hoveredPinId, positionedPins],
  );

  const hasPendingPins = useMemo(
    () => mappable.some((item) => item.verification.status === "pending"),
    [mappable],
  );

  const adjustZoom = (delta: number) => {
    setZoom((prev) => {
      const next = clamp(
        Math.round((prev + delta) * 10) / 10,
        MIN_ZOOM,
        MAX_ZOOM,
      );
      if (next <= 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleStagePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!showFilters || zoom <= 1 || dragRef.current) return;
    if ((event.target as HTMLElement).closest("button")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      origX: pan.x,
      origY: pan.y,
      moved: false,
    };
  };

  const handleStagePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) > 4) {
      drag.moved = true;
      setIsDragging(true);
    }
    if (drag.moved) {
      const limit = (zoom - 1) * 180;
      setPan({
        x: clamp(drag.origX + dx, -limit, limit),
        y: clamp(drag.origY + dy, -limit, limit),
      });
    }
  };

  const handleStagePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragRef.current = null;
    if (drag.moved) {
      // Clear dragging flag after the click event fires so panning doesn't
      // accidentally open a barangay link.
      window.setTimeout(() => setIsDragging(false), 0);
    }
  };

  const handleBarangayClick = (
    event: MouseEvent<HTMLAnchorElement>,
    slug: string,
  ) => {
    if (isDragging) {
      event.preventDefault();
      return;
    }
    // Preserve native new-tab / window clicks (Cmd/Ctrl/Shift/middle-click).
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    // On touch devices without hover, first tap previews the barangay and
    // second tap navigates to its directory page.
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(hover: none)").matches &&
      touchPreviewSlug !== slug
    ) {
      event.preventDefault();
      setTouchPreviewSlug(slug);
      return;
    }
    event.preventDefault();
    router.push(`/barangays/${slug}`);
  };

  // Tooltip target: hovered facility pin takes priority over hovered barangay.
  const tooltip = hoveredPin
    ? {
        xPct: (hoveredPin.x / projection.viewWidth) * 100,
        yPct: (hoveredPin.y / projection.viewHeight) * 100,
        title: hoveredPin.location.name,
        subtitle:
          hoveredPin.location.verification.status === "verified"
            ? `${locationCategoryLabels[hoveredPin.location.category]} · Verified`
            : `${locationCategoryLabels[hoveredPin.location.category]} · Pending verification`,
      }
    : activeBarangay
      ? {
          xPct: (activeBarangay.centroid.x / projection.viewWidth) * 100,
          yPct: (activeBarangay.centroid.y / projection.viewHeight) * 100,
          title: activeBarangay.name,
          subtitle: activeBarangay.population2024
            ? `Pop. ${activeBarangay.population2024.toLocaleString("en-PH")} (2024)${activeBarangay.urbanRural ? ` · ${activeBarangay.urbanRural}` : ""}`
            : "Barangay of Pagsanjan",
        }
      : null;

  const tooltipNearTop = tooltip ? tooltip.yPct < 24 : false;
  const tooltipClampedX = tooltip ? clamp(tooltip.xPct, 14, 86) : 50;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white">
      {showFilters && categories.length > 1 ? (
        <div
          className="flex flex-wrap items-center gap-1.5 border-b border-line bg-white px-4 py-3"
          role="group"
          aria-label="Filter map pins by category"
        >
          <button
            type="button"
            aria-pressed={activeCategory === "all"}
            onClick={() => setActiveCategory("all")}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
              activeCategory === "all"
                ? "border-ink bg-ink text-white"
                : "border-line bg-white text-bp-graphite hover:border-bp-graphite",
            )}
          >
            All ({mappable.length})
          </button>
          {categories.map(([value, label]) => {
            const count = mappable.filter((l) => l.category === value).length;
            const active = activeCategory === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveCategory(active ? "all" : value)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "border-ink bg-ink text-white"
                    : "border-line bg-white text-bp-graphite hover:border-bp-graphite",
                )}
              >
                {label} ({count})
              </button>
            );
          })}
        </div>
      ) : null}

      <div
        className={cn(
          "flex flex-1 flex-col",
          showFilters && "grid lg:grid-cols-[minmax(0,1fr)_320px]",
        )}
      >
        {/* Vector Pagsanjan-only map canvas */}
        <div
          role="region"
          aria-label={`Map of Pagsanjan, Laguna: 16 barangays and ${filtered.length} facility marker${filtered.length === 1 ? "" : "s"}. Hover or tab across a barangay for its name and select it to open its page.`}
          onPointerDown={handleStagePointerDown}
          onPointerMove={handleStagePointerMove}
          onPointerUp={handleStagePointerUp}
          onPointerCancel={handleStagePointerUp}
          onPointerLeave={() => {
            setHoveredSlug(null);
            setHoveredPinId(null);
          }}
          className={cn(
            "bp-map-canvas relative flex flex-1 select-none items-center justify-center overflow-hidden bg-bp-paper px-4 pb-9 pt-16 sm:px-6 sm:pb-8 sm:pt-7",
            showFilters
              ? "h-[420px] sm:h-[480px] lg:h-[520px]"
              : "min-h-[350px] sm:min-h-[372px]",
            showFilters &&
              zoom > 1 &&
              "touch-none cursor-grab active:cursor-grabbing",
          )}
        >
          {/* BetterPagsanjan brand lockup (top-left) */}
          <div className="pointer-events-none absolute left-3.5 top-3.5 z-10 flex flex-col items-start gap-0.5 sm:left-4 sm:top-4">
            <Image
              src="/images/logo/better-pagsanjan-logo.svg"
              alt="BetterPagsanjan"
              width={1217}
              height={463}
              className="h-6 w-auto sm:h-7"
            />
            <span className="text-xs font-medium tracking-tight text-muted">
              16 barangays
            </span>
          </div>

          {/* Open full map link inside the compact homepage map section */}
          {!showFilters && fullMapHref ? (
            <Link
              href={fullMapHref}
              className="absolute right-3.5 top-3.5 z-20 inline-flex min-h-11 items-center gap-1 rounded-lg border border-line bg-white px-3 py-1.5 text-xs font-medium text-ink shadow-bp-subtle-3 transition-colors hover:border-bp-graphite hover:bg-bp-ink hover:text-white sm:right-4 sm:top-4"
            >
              <span>Open full civic map</span>
              <ArrowUpRight className="size-3.5 shrink-0" aria-hidden />
            </Link>
          ) : null}

          {/* Zoom controls on the full civic map */}
          {showFilters ? (
            <div
              className="absolute right-3.5 top-3.5 z-20 flex flex-col overflow-hidden rounded-lg border border-line bg-white shadow-bp-subtle-3 sm:right-4 sm:top-4"
              role="group"
              aria-label="Map zoom controls"
            >
              <button
                type="button"
                onClick={() => adjustZoom(ZOOM_STEP)}
                disabled={zoom >= MAX_ZOOM}
                aria-label="Zoom in"
                className="flex size-11 items-center justify-center text-bp-graphite transition-colors hover:bg-bp-paper hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus className="size-4" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => adjustZoom(-ZOOM_STEP)}
                disabled={zoom <= MIN_ZOOM}
                aria-label="Zoom out"
                className="flex size-11 items-center justify-center border-t border-line text-bp-graphite transition-colors hover:bg-bp-paper hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus className="size-4" aria-hidden />
              </button>
              {zoom > 1 ? (
                <button
                  type="button"
                  onClick={resetView}
                  aria-label="Reset map view"
                  className="flex size-11 items-center justify-center border-t border-line text-bp-graphite transition-colors hover:bg-bp-paper hover:text-ink"
                >
                  <RotateCcw className="size-3.5" aria-hidden />
                </button>
              ) : null}
            </div>
          ) : null}

          {/* Aspect-locked Pagsanjan SVG + aligned marker overlay */}
          <div
            className={cn(
              "relative max-w-full transition-transform duration-150 ease-out",
              showFilters ? "h-full" : "h-[265px] sm:h-[322px]",
            )}
            style={{
              aspectRatio: `${projection.viewWidth} / ${projection.viewHeight}`,
              transform:
                zoom > 1
                  ? `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`
                  : undefined,
            }}
          >
            <svg
              viewBox={`0 0 ${projection.viewWidth} ${projection.viewHeight}`}
              preserveAspectRatio="xMidYMid meet"
              role="group"
              aria-label="Barangay boundaries of Pagsanjan, Laguna"
              className="bp-vector-map block h-full w-full overflow-visible"
            >
              <g className="bp-vector-map-shape">
                {barangays.map((barangay) => {
                  const isActive = activeBarangay?.slug === barangay.slug;
                  return (
                    <a
                      key={barangay.slug}
                      href={`/barangays/${barangay.slug}`}
                      aria-label={`${formatBarangayName(barangay.name)}${barangay.population2024 ? `, population ${barangay.population2024.toLocaleString("en-PH")}` : ""}. Open barangay page.`}
                      data-active={isActive ? "true" : undefined}
                      onClick={(event) =>
                        handleBarangayClick(event, barangay.slug)
                      }
                      onPointerEnter={(event) => {
                        if (event.pointerType === "touch") return;
                        setHoveredPinId(null);
                        setHoveredSlug(barangay.slug);
                      }}
                      onPointerLeave={(event) => {
                        if (event.pointerType === "touch") return;
                        setHoveredSlug((current) =>
                          current === barangay.slug ? null : current,
                        );
                      }}
                      onFocus={() => {
                        setHoveredPinId(null);
                        setFocusedSlug(barangay.slug);
                      }}
                      onBlur={() =>
                        setFocusedSlug((current) =>
                          current === barangay.slug ? null : current,
                        )
                      }
                      className="bp-brgy-link cursor-pointer focus-visible:outline-none"
                    >
                      <path
                        d={barangay.path}
                        fillRule="evenodd"
                        className="bp-brgy-path"
                      >
                        <title>{barangay.name}</title>
                      </path>
                    </a>
                  );
                })}

                {/* Raised crisp highlight stroke/fill above neighboring borders */}
                {activeBarangay ? (
                  <path
                    d={activeBarangay.path}
                    fillRule="evenodd"
                    pointerEvents="none"
                    className="bp-brgy-highlight"
                  />
                ) : null}
              </g>
            </svg>

            {/* Facility markers positioned cleanly in SVG percentage coordinates */}
            {positionedPins.map(({ location, x, y }) => {
              const isVerified = location.verification.status === "verified";
              const isSelected = selectedPin?.id === location.id;
              const leftPct = (x / projection.viewWidth) * 100;
              const topPct = (y / projection.viewHeight) * 100;

              return (
                <button
                  key={location.id}
                  type="button"
                  aria-label={`${location.name} (${locationCategoryLabels[location.category]}, ${isVerified ? "verified" : "pending verification"})`}
                  aria-pressed={isSelected}
                  onClick={(event) => {
                    event.stopPropagation();
                    setSelectedPinId(location.id);
                    setTouchPreviewSlug(null);
                  }}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "touch") return;
                    setHoveredPinId(location.id);
                  }}
                  onPointerLeave={(event) => {
                    if (event.pointerType === "touch") return;
                    setHoveredPinId((current) =>
                      current === location.id ? null : current,
                    );
                  }}
                  onFocus={() => setHoveredPinId(location.id)}
                  onBlur={() =>
                    setHoveredPinId((current) =>
                      current === location.id ? null : current,
                    )
                  }
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    transform: `translate(-50%, -50%) scale(${1 / zoom})`,
                  }}
                  className={cn(
                    "absolute z-10 flex items-center justify-center rounded-lg transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                    isSelected ? "z-20" : "hover:z-20",
                  )}
                >
                  {isVerified ? (
                    <span
                      className={cn(
                        "flex size-7 items-center justify-center overflow-hidden rounded-lg bg-white p-0.5 shadow-md ring-2 transition-transform duration-150",
                        isSelected
                          ? "scale-105 ring-bp-action-blue"
                          : "ring-link hover:scale-105",
                      )}
                    >
                      <Image
                        src="/images/logo/betterpagsanjan-favicon.svg"
                        alt=""
                        width={28}
                        height={28}
                        className="size-full rounded-[5px] object-contain"
                      />
                    </span>
                  ) : (
                    <span className="flex size-6 items-center justify-center">
                      <span
                        className={cn(
                          "flex size-3.5 items-center justify-center rounded-full border-2 border-ink bg-bp-google-yellow shadow-sm ring-2 transition-transform duration-150",
                          isSelected
                            ? "scale-125 ring-bp-action-blue"
                            : "ring-white hover:scale-110",
                        )}
                      >
                        <span className="size-1 rounded-full bg-ink" />
                      </span>
                    </span>
                  )}
                </button>
              );
            })}

            {/* Floating tooltip pill — flips downward near the top edge so it never clips */}
            {tooltip ? (
              <div
                role="presentation"
                style={{
                  left: `${tooltipClampedX}%`,
                  top: `${tooltip.yPct}%`,
                  transform: tooltipNearTop
                    ? `translate(-50%, 16px) scale(${1 / zoom})`
                    : `translate(-50%, calc(-100% - 14px)) scale(${1 / zoom})`,
                }}
                className="pointer-events-none absolute z-30 w-max max-w-[220px] rounded-lg border border-line bg-white px-3 py-1.5 text-left shadow-bp-sm-2"
              >
                <p className="truncate text-xs font-semibold leading-snug text-ink sm:text-[13px]">
                  {tooltip.title}
                </p>
                <p className="truncate text-xs leading-snug text-muted">
                  {tooltip.subtitle}
                </p>
              </div>
            ) : null}
          </div>

          {/* Bottom-left legend & boundary credit */}
          <div className="pointer-events-none absolute bottom-3 left-3.5 z-10 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted sm:left-4">
            {showFilters ? (
              <>
                <span className="inline-flex items-center gap-1.5 font-medium text-bp-graphite">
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
                  <span className="inline-flex items-center gap-1.5 font-medium text-bp-graphite">
                    <span className="inline-flex size-3 items-center justify-center rounded-full border border-ink bg-bp-google-yellow ring-1 ring-white">
                      <span className="size-1 rounded-full bg-ink" />
                    </span>
                    Pending
                  </span>
                ) : null}
              </>
            ) : null}
            <span>Boundaries © OpenStreetMap (ODbL)</span>
          </div>

          {/* Subtle interaction hint (bottom-right, desktop) */}
          <p className="pointer-events-none absolute bottom-3 right-3.5 z-10 hidden text-xs text-muted lg:block sm:right-4">
            Hover a barangay · Click to open
          </p>
        </div>

        {/* Full-map side inspector (desktop right column, mobile below map) */}
        {showFilters ? (
          <aside
            aria-live="polite"
            className="flex flex-col justify-between gap-5 border-t border-line bg-white p-5 lg:border-l lg:border-t-0"
          >
            {activeBarangay ? (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-link">
                  Barangay preview
                </p>
                <h3 className="mt-1 text-xl font-semibold tracking-tight text-ink">
                  {activeBarangay.name}
                </h3>
                <dl className="mt-4 divide-y divide-line border-y border-line text-sm">
                  <div className="flex items-center justify-between gap-2 py-2.5">
                    <dt className="text-muted">2024 population</dt>
                    <dd className="font-semibold tabular-nums text-ink">
                      {activeBarangay.population2024 !== undefined
                        ? activeBarangay.population2024.toLocaleString("en-PH")
                        : "Not available"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 py-2.5">
                    <dt className="text-muted">Classification</dt>
                    <dd className="font-medium text-ink">
                      {activeBarangay.urbanRural ?? "Not available"}
                    </dd>
                  </div>
                  {activeBarangay.psgcCode ? (
                    <div className="flex items-center justify-between gap-2 py-2.5">
                      <dt className="text-muted">PSGC code</dt>
                      <dd className="font-mono text-xs text-bp-graphite">
                        {activeBarangay.psgcCode}
                      </dd>
                    </div>
                  ) : null}
                </dl>
                <Link
                  href={`/barangays/${activeBarangay.slug}`}
                  className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-bp-graphite"
                >
                  Open barangay page
                  <ArrowUpRight className="size-4" aria-hidden />
                </Link>
              </div>
            ) : selectedPin ? (
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                    {locationCategoryLabels[selectedPin.category]}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-xs font-medium",
                      selectedPin.verification.status === "verified"
                        ? "bg-bp-info-banner-bg text-link"
                        : "bg-amber-50 text-amber-900",
                    )}
                  >
                    {selectedPin.verification.status === "verified"
                      ? `Verified${selectedPin.verification.verifiedAt ? ` · ${formatMonthYear(selectedPin.verification.verifiedAt)}` : ""}`
                      : "Verification pending"}
                  </span>
                </div>
                <h3 className="mt-1.5 text-lg font-semibold leading-snug tracking-tight text-ink">
                  {selectedPin.name}
                </h3>
                {selectedPin.address ? (
                  <p className="mt-2 flex items-start gap-1.5 text-sm leading-relaxed text-bp-graphite">
                    <MapPin
                      className="mt-0.5 size-4 shrink-0 text-muted"
                      aria-hidden
                    />
                    <span>{selectedPin.address}</span>
                  </p>
                ) : null}
                <p className="mt-2 font-mono text-xs tabular-nums text-muted">
                  {selectedPin.latitude.toFixed(6)},{" "}
                  {selectedPin.longitude.toFixed(6)}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-muted">
                  {selectedPin.description}
                </p>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${selectedPin.latitude}&mlon=${selectedPin.longitude}#map=16/${selectedPin.latitude}/${selectedPin.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-link hover:underline"
                >
                  View coordinates on OpenStreetMap
                  <ExternalLink className="size-3.5" aria-hidden />
                </a>
              </div>
            ) : (
              <div>
                <p className="text-sm text-muted">
                  No facility pins in this category yet.
                </p>
              </div>
            )}

            <p className="border-t border-line pt-3 text-xs leading-relaxed text-muted">
              Hover any of the 16 barangays to preview its 2024 PSA census
              figure, or select a marker to inspect its verification status.
            </p>
          </aside>
        ) : null}
      </div>

      {/* Compact footer bar (homepage embed) */}
      {!showFilters ? (
        <div className="flex flex-wrap items-start justify-between gap-2 border-t border-line bg-white px-4 py-3">
          {touchPreviewSlug && activeBarangay ? (
            <div className="flex w-full items-center justify-between gap-3">
              <div className="flex items-start gap-2">
                <MapPin
                  className="mt-0.5 size-4 shrink-0 text-bp-graphite"
                  aria-hidden
                />
                <p className="text-sm leading-snug text-bp-graphite">
                  <span className="font-semibold text-ink">
                    {activeBarangay.name}
                  </span>
                  {activeBarangay.population2024 ? (
                    <span className="text-muted">
                      {" "}
                      · Pop.{" "}
                      {activeBarangay.population2024.toLocaleString(
                        "en-PH",
                      )}{" "}
                      (2024)
                    </span>
                  ) : null}
                </p>
              </div>
              <Link
                href={`/barangays/${activeBarangay.slug}`}
                className="shrink-0 text-xs font-semibold text-link hover:underline"
              >
                View barangay →
              </Link>
            </div>
          ) : (
            <div className="w-full space-y-1">
              <div className="flex items-start gap-2">
                <MapPin
                  className="mt-0.5 size-4 shrink-0 text-bp-graphite"
                  aria-hidden
                />
                {selectedPin ? (
                  <p className="text-sm leading-snug text-bp-graphite">
                    <span className="font-semibold text-ink">
                      {selectedPin.name}
                    </span>
                    <span className="text-muted">
                      {" "}
                      · {locationCategoryLabels[selectedPin.category]}
                      {selectedPin.verification.status === "verified"
                        ? " · Verified"
                        : " · Verification pending"}
                      {selectedPin.address ? ` · ${selectedPin.address}` : ""}
                    </span>
                  </p>
                ) : (
                  <p className="text-sm text-muted">
                    No pins in this category yet.
                  </p>
                )}
              </div>
              {pinNote ? (
                <p className="pl-6 text-xs leading-relaxed text-muted">
                  {pinNote}
                </p>
              ) : null}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
