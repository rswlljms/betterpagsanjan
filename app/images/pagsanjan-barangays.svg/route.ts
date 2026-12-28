import { getPagsanjanMapGeometry } from "@/lib/pagsanjan-map";

export const dynamic = "force-static";

export function GET() {
  return new Response(getPagsanjanMapGeometry().svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
      "Content-Security-Policy": "default-src 'none'",
    },
  });
}
