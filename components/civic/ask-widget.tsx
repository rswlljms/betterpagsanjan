"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircleQuestion, X } from "lucide-react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

const AskAssistant = dynamic(
  () => import("./ask-assistant").then((module) => module.AskAssistant),
  {
    loading: () => <p role="status">Loading assistant…</p>,
  },
);

export function AskWidget() {
  const pathname = usePathname();
  if (pathname === "/ask" || pathname === "/emergency") return null;
  return <ChatPanel key={pathname} />;
}

function ChatPanel() {
  const [open, setOpen] = useState(false);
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
      if (event.key === "Escape") setOpen(false);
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
          tabIndex={-1}
          role="dialog"
          aria-label="Ask BetterPagsanjan chat"
          className="fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom,0px))] z-50 flex max-h-[70dvh] flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-bp-sm sm:inset-x-auto sm:bottom-24 sm:right-6 sm:w-[400px] sm:max-h-[min(600px,70dvh)]"
        >
          <header className="flex items-center justify-between gap-3 border-b border-line bg-white px-4 py-3">
            <div>
              <p className="text-sm font-bold text-ink">Ask BetterPagsanjan</p>
              <p className="text-xs text-muted">
                Site links and optional AI summaries
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-bp-paper hover:text-ink"
            >
              <X className="size-5" aria-hidden />
            </button>
          </header>
          <div className="flex-1 overflow-y-auto overscroll-contain bg-surface px-3 py-4">
            <AskAssistant idPrefix="ask-widget" />
          </div>
        </section>
      ) : null}

      <button
        ref={toggleRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="ask-widget-panel"
        aria-label={
          open
            ? "Close Ask BetterPagsanjan chat"
            : "Open Ask BetterPagsanjan chat"
        }
        className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] right-[max(1rem,env(safe-area-inset-right))] z-50 flex size-14 items-center justify-center rounded-full bg-bp-ink text-white shadow-bp-sm transition-[opacity,scale] duration-150 ease-[var(--ease-out)] hover:opacity-90 active:opacity-100 motion-safe:active:scale-[0.95] focus-visible:outline-2 focus-visible:outline-offset-2 sm:bottom-6 sm:right-6"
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
