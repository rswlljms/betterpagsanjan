"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type MouseEvent, type ReactNode } from "react";
import { MapPin } from "lucide-react";
import { formatBarangayName } from "@/lib/format";
import type { ProjectedBarangay } from "@/lib/pagsanjan-map";

interface CivicMapProps {
  barangays: ProjectedBarangay[];
  viewWidth: number;
  viewHeight: number;
  pin: {
    x: number;
    y: number;
    name: string;
    address?: string;
    category: string;
    verified: boolean;
  } | null;
  children: ReactNode;
}

export function CivicMap({
  barangays,
  viewWidth,
  viewHeight,
  pin,
  children,
}: CivicMapProps) {
  const router = useRouter();
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [focusedSlug, setFocusedSlug] = useState<string | null>(null);
  const [touchPreviewSlug, setTouchPreviewSlug] = useState<string | null>(null);
  const [showPin, setShowPin] = useState(false);
  const activeSlug = hoveredSlug ?? focusedSlug ?? touchPreviewSlug;
  const activeBarangay = barangays.find((item) => item.slug === activeSlug);

  function handleBarangayClick(event: MouseEvent, slug: string) {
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
      event.detail !== 0 &&
      window.matchMedia("(hover: none)").matches &&
      touchPreviewSlug !== slug
    ) {
      event.preventDefault();
      setTouchPreviewSlug(slug);
      return;
    }
    event.preventDefault();
    router.push(`/barangays/${slug}`);
  }

  const tooltip =
    showPin && pin
      ? {
          point: pin,
          title: pin.name,
          subtitle: `${pin.category} · ${pin.verified ? "Verified facility" : "Pending verification"} · Approximate pin`,
        }
      : activeBarangay
        ? {
            point: activeBarangay.centroid,
            title: activeBarangay.name,
            subtitle: activeBarangay.population2024
              ? `Pop. ${activeBarangay.population2024.toLocaleString("en-PH")} (2024)${activeBarangay.urbanRural ? ` · ${activeBarangay.urbanRural}` : ""}`
              : "Barangay of Pagsanjan",
          }
        : null;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white">
      <div
        role="region"
        aria-label={`Map of Pagsanjan, Laguna: ${barangays.length} barangays and ${pin ? "1 facility marker" : "0 facility markers"}. Hover or tab across a barangay for its name and select it to open its page.`}
        onPointerLeave={() => {
          setHoveredSlug(null);
          setShowPin(false);
        }}
        className="bp-map-canvas relative flex min-h-[350px] flex-1 select-none items-center justify-center overflow-hidden bg-bp-paper px-4 pt-16 pb-9 sm:min-h-[372px] sm:px-6 sm:pt-7 sm:pb-8"
      >
        {children}
        <div
          className="relative h-[265px] max-w-full sm:h-[322px]"
          style={{ aspectRatio: `${viewWidth} / ${viewHeight}` }}
        >
          <svg
            viewBox={`0 0 ${viewWidth} ${viewHeight}`}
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
                      setShowPin(false);
                      setHoveredSlug(barangay.slug);
                    }}
                    onPointerLeave={(event) => {
                      if (event.pointerType === "touch") return;
                      setHoveredSlug((current) =>
                        current === barangay.slug ? null : current,
                      );
                    }}
                    onFocus={() => {
                      setShowPin(false);
                      setFocusedSlug(barangay.slug);
                    }}
                    onBlur={() =>
                      setFocusedSlug((current) =>
                        current === barangay.slug ? null : current,
                      )
                    }
                    className="bp-brgy-link cursor-pointer focus-visible:outline-none"
                  >
                    <use href={barangay.shapeHref} className="bp-brgy-path">
                      <title>{barangay.name}</title>
                    </use>
                  </a>
                );
              })}

              {/* Raised crisp highlight stroke/fill above neighboring borders */}
              {activeBarangay ? (
                <use
                  href={activeBarangay.shapeHref}
                  pointerEvents="none"
                  className="bp-brgy-highlight"
                />
              ) : null}
            </g>
          </svg>

          {pin && (
            <button
              type="button"
              aria-label={`${pin.name} (${pin.category}, ${pin.verified ? "verified facility, approximate pin" : "pending verification, approximate pin"})`}
              aria-pressed="true"
              onClick={() => setTouchPreviewSlug(null)}
              onPointerEnter={(event) => {
                if (event.pointerType !== "touch") setShowPin(true);
              }}
              onPointerLeave={(event) => {
                if (event.pointerType !== "touch") setShowPin(false);
              }}
              onFocus={() => setShowPin(true)}
              onBlur={() => setShowPin(false)}
              style={{
                left: `${(pin.x / viewWidth) * 100}%`,
                top: `${(pin.y / viewHeight) * 100}%`,
                transform: "translate(-50%, -50%)",
              }}
              className="absolute z-20 flex items-center justify-center rounded-lg transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              {pin.verified ? (
                <span className="flex size-7 scale-105 items-center justify-center overflow-hidden rounded-lg bg-white p-0.5 shadow-md ring-2 ring-bp-action-blue transition-transform duration-150">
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
                  <span className="flex size-3.5 scale-125 items-center justify-center rounded-full border-2 border-ink bg-bp-google-yellow shadow-sm ring-2 ring-bp-action-blue transition-transform duration-150">
                    <span className="size-1 rounded-full bg-ink" />
                  </span>
                </span>
              )}
            </button>
          )}

          {/* Floating tooltip pill — flips downward near the top edge so it never clips */}
          {tooltip ? (
            <div
              role="presentation"
              style={{
                left: `${Math.min(86, Math.max(14, (tooltip.point.x / viewWidth) * 100))}%`,
                top: `${(tooltip.point.y / viewHeight) * 100}%`,
                transform:
                  tooltip.point.y < viewHeight * 0.24
                    ? "translate(-50%, 16px)"
                    : "translate(-50%, calc(-100% - 14px))",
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
      </div>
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
                    {activeBarangay.population2024.toLocaleString("en-PH")}{" "}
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
              {pin ? (
                <p className="text-sm leading-snug text-bp-graphite">
                  <span className="font-semibold text-ink">{pin.name}</span>
                  <span className="text-muted">
                    {" "}
                    · {pin.category}
                    {pin.verified
                      ? " · Verified facility"
                      : " · Verification pending"}
                    {pin.address ? ` · ${pin.address}` : ""}
                  </span>
                </p>
              ) : (
                <p className="text-sm text-muted">
                  No pins in this category yet.
                </p>
              )}
            </div>
            {pin && (
              <p className="pl-6 text-xs leading-relaxed text-muted">
                Municipal Hall pin is approximate — confirm on site.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
