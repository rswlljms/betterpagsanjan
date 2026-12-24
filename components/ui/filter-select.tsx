import type { ComponentProps } from "react";
import { CalendarDays, ChevronDown, ListFilter } from "lucide-react";
import { cn } from "@/lib/utils";

export function FilterSelect({
  className,
  year = false,
  ...props
}: ComponentProps<"select"> & { year?: boolean }) {
  const Icon = year ? CalendarDays : ListFilter;
  return (
    <span className="relative inline-flex min-w-0 max-w-full items-center">
      <Icon
        aria-hidden
        className="pointer-events-none absolute left-3 z-10 size-4 text-link"
      />
      <select
        {...props}
        className={cn(
          "civic-select min-h-11 min-w-0 max-w-full appearance-none rounded-lg border border-slate-500 bg-white pr-8 pl-9 text-base font-medium text-ink transition-colors hover:border-link focus-visible:outline-link sm:[@media(pointer:fine)]:text-sm",
          props.value && "border-link bg-primary-50 text-link",
          className,
        )}
      />
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute right-2.5 size-4 transition-transform"
      />
    </span>
  );
}
