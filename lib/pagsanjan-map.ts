import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { barangays } from "@/data/barangays/barangays";
import type { Barangay } from "@/types/civic";

export interface GeoJsonBarangayFeature {
  type: "Feature";
  properties: {
    barangaySlug: string | null;
    osmName: string;
    osmRelationId: number;
  };
  geometry:
    | {
        type: "Polygon";
        coordinates: number[][][];
      }
    | {
        type: "MultiPolygon";
        coordinates: number[][][][];
      };
}

export interface GeoJsonBarangayCollection {
  type: "FeatureCollection";
  features: GeoJsonBarangayFeature[];
}

export interface MapProjection {
  cosLat: number;
  minX: number;
  minY: number;
  scale: number;
  pad: number;
  viewWidth: number;
  viewHeight: number;
}

export interface ProjectedBarangay {
  slug: string;
  name: string;
  shapeHref: string;
  centroid: { x: number; y: number };
  population2024?: number;
  urbanRural?: "Urban" | "Rural";
}

export interface PagsanjanMapGeometry {
  projection: MapProjection;
  barangays: ProjectedBarangay[];
  svg: string;
}

const REFERENCE_LAT = 14.25;
const VIEW_HEIGHT = 500;
const VIEW_PAD = 18;

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function ringsOf(geometry: GeoJsonBarangayFeature["geometry"]): number[][][][] {
  return geometry.type === "Polygon"
    ? [geometry.coordinates]
    : geometry.coordinates;
}

function polygonCentroid(points: [number, number][]): { x: number; y: number } {
  let area = 0;
  let cx = 0;
  let cy = 0;

  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    const cross = x0 * y1 - x1 * y0;
    area += cross;
    cx += (x0 + x1) * cross;
    cy += (y0 + y1) * cross;
  }

  if (Math.abs(area) < 1e-6) {
    const [x, y] = points[0] ?? [0, 0];
    return { x: round1(x), y: round1(y) };
  }

  return {
    x: round1(cx / (3 * area)),
    y: round1(cy / (3 * area)),
  };
}

/**
 * Project a WGS84 latitude/longitude pair into the map's SVG coordinate space.
 */
export function projectCoordinate(
  latitude: number,
  longitude: number,
  projection: MapProjection,
): { x: number; y: number } {
  const x =
    (longitude * projection.cosLat - projection.minX) * projection.scale +
    projection.pad;
  const y = (-latitude - projection.minY) * projection.scale + projection.pad;
  return { x: round1(x), y: round1(y) };
}

/**
 * Convert the vendored Pagsanjan barangay GeoJSON into pre-projected SVG paths
 * and centroids, joined with verified PSA barangay metadata.
 */
export function buildPagsanjanMapGeometry(
  collection: GeoJsonBarangayCollection,
  barangayRecords: readonly Barangay[],
): PagsanjanMapGeometry {
  const cosLat = Math.cos((REFERENCE_LAT * Math.PI) / 180);
  const bySlug = new Map(
    barangayRecords.map((record) => [record.slug, record]),
  );

  let minX = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  for (const feature of collection.features) {
    for (const polygon of ringsOf(feature.geometry)) {
      for (const ring of polygon) {
        for (const [lon, lat] of ring) {
          const x = lon * cosLat;
          const y = -lat;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
  }

  const width = maxX - minX;
  const height = maxY - minY;
  const scale = (VIEW_HEIGHT - VIEW_PAD * 2) / height;
  const viewWidth = Math.round(width * scale + VIEW_PAD * 2);

  const projection: MapProjection = {
    cosLat,
    minX,
    minY,
    scale,
    pad: VIEW_PAD,
    viewWidth,
    viewHeight: VIEW_HEIGHT,
  };

  const shapes: string[] = [];
  const projected = collection.features.map((feature) => {
    const slug = feature.properties.barangaySlug;
    const match = slug && bySlug.get(slug);
    if (!slug || !match || !/^[a-z0-9-]+$/.test(slug)) {
      throw new Error(`Unrecognized barangay boundary: ${slug}`);
    }
    const polygons = ringsOf(feature.geometry);

    let largestOuter: [number, number][] = [];
    let largestArea = -1;

    const path = polygons
      .map((polygon) =>
        polygon
          .map((ring, ringIndex) => {
            const pts = ring.map<[number, number]>(([lon, lat]) => {
              const p = projectCoordinate(lat, lon, projection);
              return [p.x, p.y];
            });

            if (ringIndex === 0) {
              let signedArea = 0;
              for (let i = 0; i < pts.length - 1; i++) {
                signedArea +=
                  pts[i][0] * pts[i + 1][1] - pts[i + 1][0] * pts[i][1];
              }
              const absArea = Math.abs(signedArea);
              if (absArea > largestArea) {
                largestArea = absArea;
                largestOuter = pts;
              }
            }

            return `M${pts.map(([x, y]) => `${x},${y}`).join("L")}Z`;
          })
          .join(""),
      )
      .join("");

    // Only validated IDs and projected numeric coordinates enter the SVG.
    // The homepage uses non-scaling strokes, the labeled map scales them.
    shapes.push(
      `<path id="${slug}" fill-rule="evenodd" vector-effect="inherit" d="${path}"/>`,
    );
    return {
      slug,
      name: match.name,
      centroid: polygonCentroid(largestOuter),
      population2024: match.population2024,
      urbanRural: match.urbanRural,
    };
  });

  projected.sort((a, b) => a.name.localeCompare(b.name));

  // Reuse one file across the homepage, directory and all barangay profiles.
  // A boundary change also changes the URL held by the offline cache.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg"><defs>${shapes.join("")}</defs></svg>`;
  const version = createHash("sha256").update(svg).digest("hex").slice(0, 12);
  return {
    projection,
    barangays: projected.map((item) => ({
      ...item,
      shapeHref: `/images/pagsanjan-barangays.svg?v=${version}#${item.slug}`,
    })),
    svg,
  };
}

let cachedGeometry: PagsanjanMapGeometry | undefined;

export function getPagsanjanMapGeometry(): PagsanjanMapGeometry {
  if (!cachedGeometry) {
    const raw = readFileSync(
      join(process.cwd(), "public", "data", "pagsanjan-barangays.geojson"),
      "utf8",
    );
    cachedGeometry = buildPagsanjanMapGeometry(JSON.parse(raw), barangays);
  }
  return cachedGeometry;
}
