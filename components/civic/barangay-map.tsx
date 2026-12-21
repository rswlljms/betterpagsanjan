import Link from "next/link";
import type { DOMAttributes } from "react";
import { ArrowRight, ArrowUp } from "lucide-react";
import type { ProjectedBarangay } from "@/lib/pagsanjan-map";
import { cn } from "@/lib/utils";
import type { Barangay } from "@/types/civic";

// Label ends of the leader lines in the local map's 500-unit projection.
const labelPositions: Record<string, [number, number]> = {
  anibong: [207, 429],
  "barangay-i": [322, 39],
  "barangay-ii": [123, 8],
  binan: [25, 100],
  buboy: [2, 316],
  cabanbanan: [35, 247],
  calusiche: [10, 152],
  dingin: [195, 387],
  lambac: [322, 218],
  layugan: [104, 351],
  magdapio: [328, 83],
  maulawin: [324, 124],
  pinagsanjan: [325, 170],
  sabang: [15, 197],
  sampaloc: [56, 46],
  "san-isidro": [294, 3],
};

export function BarangayMap({
  boundaries,
  current,
  directory,
}: {
  boundaries: ProjectedBarangay[];
  current?: Barangay;
  directory?: {
    results: Barangay[];
    active: string | null;
    highlight: (slug: string) => DOMAttributes<Element>;
  };
}) {
  const visible =
    directory && new Set(directory.results.map((item) => item.slug));
  return (
    <section
      id="barangay-map"
      aria-labelledby="map-title"
      className="rounded-xl border border-line max-[360px]:-mx-3 lg:top-24 lg:[@media(min-height:700px)]:sticky"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-2 px-4 py-2 sm:px-5">
        <h2 id="map-title" className="text-lg tracking-tight">
          Barangay map
        </h2>
        <Link
          href="/map"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-link hover:underline"
        >
          Civic map <ArrowRight aria-hidden className="size-4" />
        </Link>
      </div>
      <div className="border-y border-line bg-surface py-3">
        <svg
          viewBox="-115 -20 600 525"
          role="group"
          aria-label="Barangay boundaries in Pagsanjan"
          className="mx-auto block w-full max-w-lg text-[22px] font-semibold min-[400px]:text-[20px] min-[480px]:text-[17px]"
        >
          {boundaries.map(({ slug, name, path, centroid, urbanRural }) => {
            if (visible && !visible.has(slug)) {
              return (
                <path
                  key={slug}
                  d={path}
                  fillRule="evenodd"
                  strokeWidth="2"
                  className="fill-line stroke-white"
                />
              );
            }
            const [x, y] = labelPositions[slug] ?? [centroid.x, centroid.y];
            const left = x < centroid.x;
            const selected = (current?.slug ?? directory?.active) === slug;
            return (
              <a
                key={slug}
                href={current?.slug === slug ? undefined : `/barangays/${slug}`}
                aria-current={current?.slug === slug ? "page" : undefined}
                aria-label={name}
                {...directory?.highlight(slug)}
                className="group"
              >
                <path
                  d={path}
                  fillRule="evenodd"
                  strokeLinejoin="round"
                  strokeWidth={selected ? 4 : 2}
                  className={cn(
                    urbanRural === "Urban" ? "fill-link" : "fill-primary-300",
                    "stroke-white",
                    selected && "fill-gold stroke-ink",
                  )}
                />
                <text
                  x={x + (left ? -6 : 6)}
                  y={y}
                  dy="0.35em"
                  textAnchor={left ? "end" : "start"}
                  className={cn(
                    "fill-primary-800 group-hover:underline group-focus-visible:underline",
                    selected && "underline",
                  )}
                >
                  {name.replace(
                    /^Barangay (II?) \(Poblacion\)$/,
                    "Poblacion $1",
                  )}
                </text>
              </a>
            );
          })}
          {/* Draw leaders above neighboring polygons without intercepting clicks. */}
          <g pointerEvents="none" aria-hidden>
            {boundaries.map(({ slug, centroid }) => {
              if ((visible && !visible.has(slug)) || !labelPositions[slug])
                return null;
              const [x, y] = labelPositions[slug];
              const line = `M${centroid.x} ${centroid.y} L${x} ${y}`;
              return (
                <g key={slug}>
                  <path d={line} strokeWidth="3" className="stroke-white" />
                  <path d={line} strokeWidth="1.25" className="stroke-muted" />
                  <circle
                    cx={centroid.x}
                    cy={centroid.y}
                    r="4"
                    strokeWidth="1.6"
                    className="fill-primary-800 stroke-white"
                  />
                </g>
              );
            })}
          </g>
        </svg>
        <div className="mt-2 flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm">
          {current && (
            <span className="inline-flex items-center gap-2 font-semibold">
              <span
                aria-hidden
                className="size-3 rounded-sm border border-ink bg-gold"
              />
              {current.name}
            </span>
          )}
          {["Urban", "Rural"].map((kind) => (
            <span key={kind} className="inline-flex items-center gap-2">
              <span
                aria-hidden
                className={cn(
                  "size-3 rounded-sm",
                  kind === "Urban" ? "bg-link" : "bg-primary-300",
                )}
              />
              {kind}
              {directory &&
                ` (${directory.results.filter((item) => item.urbanRural === kind).length})`}
            </span>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-2 px-4 py-3 text-xs text-muted">
        <span>
          Approximate boundaries ·{" "}
          <a
            href="https://www.openstreetmap.org/copyright"
            className="text-link underline hover:text-primary-800"
          >
            © OpenStreetMap contributors
          </a>
        </span>
        {directory && (
          <a
            href="#directory"
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-link hover:underline lg:hidden"
          >
            Back to list <ArrowUp className="size-4" aria-hidden />
          </a>
        )}
      </div>
    </section>
  );
}
