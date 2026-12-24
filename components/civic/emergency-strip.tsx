import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { Container } from "@/components/ui/container";
import {
  nationalHotline,
  verifiedEmergencyContacts,
} from "@/data/emergency/contacts";

export function EmergencyStrip() {
  return (
    <div className="border-b border-red-100 bg-red-50 pt-[env(safe-area-inset-top)] text-red-900 print:hidden">
      <Container>
        <nav
          aria-label="Emergency hotlines"
          className="flex items-center justify-between gap-2 text-sm font-medium tabular-nums sm:justify-start sm:gap-7"
        >
          <a
            href={`tel:${nationalHotline.number}`}
            className="inline-flex min-h-11 items-center gap-2 font-bold text-red-800 hover:underline"
          >
            <Phone className="size-4" aria-hidden />
            Emergency {nationalHotline.number}
          </a>
          {verifiedEmergencyContacts.map(({ id, numbers }) => {
            const label =
              id === "mdrrmo-opcen"
                ? "MDRRMO"
                : id === "bfp-pagsanjan"
                  ? "Fire"
                  : null;
            const phone = numbers[0]?.value;
            return label && phone ? (
              <a
                key={id}
                href={`tel:${phone.replace(/[^0-9+]/g, "")}`}
                className="hidden min-h-11 items-center hover:underline md:inline-flex"
              >
                {label} {phone}
              </a>
            ) : null;
          })}
          <Link
            href="/emergency"
            className="ml-auto inline-flex min-h-11 items-center gap-1 hover:underline"
          >
            All hotlines <ArrowRight className="size-4" aria-hidden />
          </Link>
        </nav>
      </Container>
    </div>
  );
}
