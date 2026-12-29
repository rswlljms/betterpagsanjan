"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircleQuestion, X } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { usePathname } from "next/navigation";

const AskAssistant = dynamic(
  () => import("./ask-assistant").then((module) => module.AskAssistant),
  {
    loading: () => (
      <p role="status" className="p-5 text-sm text-muted">
        Loading assistant…
      </p>
    ),
  },
);

export function AskWidget({ summariesEnabled }: { summariesEnabled: boolean }) {
  const pathname = usePathname();
  if (pathname === "/ask" || pathname === "/emergency") return null;
  return <ChatPanel key={pathname} summariesEnabled={summariesEnabled} />;
}

function ChatPanel({ summariesEnabled }: { summariesEnabled: boolean }) {
  const [openedBy, setOpenedBy] = useState<"pointer" | "keyboard" | null>(null);
  const open = openedBy !== null;
  const toggleRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (!open) return;
    const isTouch =
      typeof window !== "undefined" &&
      (window.matchMedia("(pointer: coarse)").matches ||
        window.innerWidth < 640);
    if (!isTouch) {
      document.getElementById("ask-widget-panel")?.focus();
    }
    function onKey(event: KeyboardEvent) {
      // Escape on a native option dismisses the picker first.
      if (event.target instanceof HTMLOptionElement) return;
      if (event.key === "Escape") setOpenedBy(null);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // Return focus to the toggle only when the panel actually closes —
  // never on first render.
  useEffect(() => {
    if (wasOpen.current && !open) toggleRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  return (
    <div className="hidden min-[1360px]:block print:hidden">
      {open ? (
        <section
          id="ask-widget-panel"
          data-enter={openedBy === "pointer" ? "pointer" : undefined}
          tabIndex={-1}
          role="dialog"
          aria-label="Ask BetterPagsanjan chat"
          className="fixed right-6 bottom-24 z-50 flex max-h-[min(600px,calc(100dvh-7rem))] w-[400px] flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_12px_40px_rgba(20,39,80,0.18)]"
        >
          <header className="flex shrink-0 items-center gap-3 border-b border-line py-3 pr-3 pl-5">
            {/* Show only the sun and waterfall from the transparent horizontal logo. */}
            <span className="h-[34px] w-[35px] shrink-0 overflow-hidden">
              <Image
                src="/images/logo/better-pagsanjan-logo-4x.png"
                width={89}
                height={34}
                className="max-w-none"
                alt=""
              />
            </span>
            <div className="flex-1">
              <p className="font-display text-lg font-semibold tracking-tight text-ink">
                Ask BetterPagsanjan
              </p>
              <p className="text-xs text-muted">Independent civic guide</p>
            </div>
            <button
              type="button"
              onClick={() => setOpenedBy(null)}
              aria-label="Close chat"
              className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-bp-paper hover:text-ink"
            >
              <X className="size-5" aria-hidden />
            </button>
          </header>
          <AskAssistant compact summariesEnabled={summariesEnabled} />
        </section>
      ) : null}

      <button
        ref={toggleRef}
        type="button"
        onClick={(event) => {
          const source = event.detail > 0 ? "pointer" : "keyboard";
          setOpenedBy((previous) => (previous === null ? source : null));
        }}
        aria-expanded={open}
        aria-controls="ask-widget-panel"
        aria-label={
          open
            ? "Close Ask BetterPagsanjan chat"
            : "Open Ask BetterPagsanjan chat"
        }
        className="fixed right-6 bottom-6 z-50 flex size-14 items-center justify-center rounded-full bg-link text-white shadow-bp-sm transition-[background-color,scale] duration-150 ease-[var(--ease-out)] hover:bg-primary-800 motion-safe:active:scale-[0.95] focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        {open ? (
          <X className="size-6" aria-hidden />
        ) : (
          <MessageCircleQuestion className="size-6" aria-hidden />
        )}
      </button>
    </div>
  );
}
