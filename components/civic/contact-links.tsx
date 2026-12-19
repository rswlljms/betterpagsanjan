import { ExternalLink, Phone } from "lucide-react";

export function phoneHref(number: string) {
  return `tel:${number.replace(/[^0-9+]/g, "")}`;
}

export function PhoneLink({
  number,
  label,
}: {
  number: string;
  label?: string;
}) {
  return (
    <a
      href={phoneHref(number)}
      className="inline-flex min-h-11 items-center gap-2 font-semibold text-link tabular-nums hover:underline"
    >
      <Phone className="size-4 shrink-0" aria-hidden />
      {label ? `${label} ${number}` : number}
    </a>
  );
}

export function SourceLink({
  href,
  children,
}: {
  href: string;
  children: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center gap-1.5 font-medium text-link hover:underline"
    >
      {children}
      <ExternalLink className="size-3.5 shrink-0" aria-hidden />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
