import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  BriefcaseBusiness,
  ChartColumn,
  ClipboardList,
  FileSearch,
  HandHeart,
  HardHat,
  HeartPulse,
  House,
  Map,
  Megaphone,
  MessagesSquare,
  ReceiptText,
  ScrollText,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import type { NavItem } from "@/data/navigation";
import { cn } from "@/lib/utils";

const icons: Record<string, LucideIcon> = {
  "/services?category=business": BriefcaseBusiness,
  "/services?category=civil-registry": BadgeCheck,
  "/services?category=taxation": ReceiptText,
  "/services?category=health": HeartPulse,
  "/services?category=social": HandHeart,
  "/services?category=barangay": House,
  "/transparency": FileSearch,
  "/transparency/procurement": ReceiptText,
  "/ordinances": ScrollText,
  "/resolutions": ClipboardList,
  "/projects": HardHat,
  "/consultations": MessagesSquare,
  "/report": TriangleAlert,
  "/map": Map,
  "/statistics": ChartColumn,
  "/announcements": Megaphone,
};

export function NavigationLinks({
  id,
  items,
  onChoose,
}: {
  id: string;
  items: NavItem[];
  onChoose: () => void;
}) {
  const [overview, ...destinations] = items;
  return (
    <div
      id={id}
      className="mb-2 rounded-xl bg-surface lg:mb-0 lg:max-h-[calc(100dvh-9rem)] lg:overflow-y-auto lg:overscroll-contain lg:bg-white lg:shadow-[0_12px_36px_rgba(20,39,80,0.16)]"
    >
      <Link
        href={overview.href}
        onClick={onChoose}
        className="group flex min-h-12 items-center justify-between gap-4 rounded-t-xl bg-primary-50 px-4 text-sm font-semibold text-link hover:underline focus-visible:-outline-offset-4 lg:min-h-14 lg:px-6 lg:text-base"
      >
        {overview.title}
        <ArrowRight
          aria-hidden
          className="size-5 transition-transform group-hover:translate-x-1"
        />
      </Link>
      <ul
        className={cn(
          "grid list-none gap-x-3 p-1 sm:grid-cols-2 lg:p-3",
          destinations.length === 3 && "sm:grid-cols-1",
        )}
      >
        {destinations.map((item) => {
          const Icon = icons[item.href] ?? BookOpen;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                prefetch={false}
                onClick={onChoose}
                className="group flex h-full min-h-12 items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-white focus-visible:-outline-offset-2 lg:items-start lg:py-3 lg:hover:bg-surface"
              >
                <Icon
                  aria-hidden
                  className="size-5 shrink-0 text-link"
                  strokeWidth={1.75}
                />
                <span>
                  <span className="block font-semibold text-ink group-hover:text-link">
                    {item.title}
                  </span>
                  <span className="mt-1 hidden text-[13px] leading-5 text-muted sm:block">
                    {item.description}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
