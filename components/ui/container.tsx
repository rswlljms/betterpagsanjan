import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Keep the page background white beyond the reading column on wide screens. */
export function PageContainer(props: ComponentProps<"div">) {
  return (
    <div className="bg-white">
      <Container {...props} />
    </div>
  );
}

export function Container({ className, ...props }: ComponentProps<"div">) {
  // BP layout: content maximum 1200px.
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[1200px] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:pl-[max(1.5rem,env(safe-area-inset-left))] sm:pr-[max(1.5rem,env(safe-area-inset-right))] lg:pl-[max(2rem,env(safe-area-inset-left))] lg:pr-[max(2rem,env(safe-area-inset-right))]",
        className,
      )}
      {...props}
    />
  );
}
