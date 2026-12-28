import Link from "next/link";
import { ArrowRight, Building2 } from "lucide-react";
import { VerificationBadge } from "@/components/civic/verification-badge";
import { Badge } from "@/components/ui/badge";
import { getServiceCategory } from "@/data/services";
import type { GovernmentService } from "@/types/civic";

export function ServiceCard({ service }: { service: GovernmentService }) {
  const category = getServiceCategory(service.category);

  return (
    <Link
      href={`/services/${service.slug}`}
      prefetch={false}
      className="group flex h-full flex-col rounded-xl border border-line bg-white p-5 transition-[border-color,background-color,scale] duration-150 ease-[var(--ease-out)] hover:border-link active:border-link active:bg-surface active:opacity-100 motion-safe:active:scale-[0.99]"
    >
      <div className="pb-4">
        {category ? <Badge variant="primary">{category.name}</Badge> : null}
        <h3 className="font-display mt-3 flex items-center justify-between gap-2 font-semibold leading-snug tracking-tight text-link group-hover:underline">
          {service.title} <ArrowRight aria-hidden className="size-4 shrink-0" />
        </h3>
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-bp-graphite">
          {service.description}
        </p>
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line pt-3 text-xs text-muted">
        {service.office ? (
          <span className="inline-flex items-center gap-1">
            <Building2 className="size-3.5 shrink-0" aria-hidden />
            {service.office.name}
          </span>
        ) : null}
        <VerificationBadge verification={service.verification} />
      </div>
    </Link>
  );
}
