"use client";

import { useEffect, useState } from "react";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import {
  consultationStatusLabels,
  getConsultationStatus,
} from "@/data/consultations";
import type { ConsultationStatus } from "@/types/civic";

const statusVariants: Record<ConsultationStatus, BadgeVariant> = {
  open: "success",
  upcoming: "primary",
  closed: "neutral",
};

interface ConsultationStatusBadgeProps {
  opensAt?: string;
  closesAt?: string;
  className?: string;
}

/**
 * Computes consultation status in the browser after hydration so static
 * prerendered pages never freeze a past consultation as "Open" or "Upcoming".
 */
export function ConsultationStatusBadge({
  opensAt,
  closesAt,
  className,
}: ConsultationStatusBadgeProps) {
  const hasDates = Boolean(opensAt || closesAt);
  const [status, setStatus] = useState<ConsultationStatus | null>(null);

  useEffect(() => {
    if (!hasDates) return;
    setStatus(getConsultationStatus({ opensAt, closesAt }) ?? null);
  }, [hasDates, opensAt, closesAt]);

  if (!hasDates) {
    return (
      <Badge variant="outline" className={className}>
        Dates not published
      </Badge>
    );
  }

  if (!status) {
    return (
      <Badge variant="outline" className={className}>
        Check dates
      </Badge>
    );
  }

  return (
    <Badge variant={statusVariants[status]} className={className}>
      {consultationStatusLabels[status]}
    </Badge>
  );
}
