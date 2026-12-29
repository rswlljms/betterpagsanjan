"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, Search, Siren, X } from "lucide-react";
import { Container } from "@/components/ui/container";
import { emergencyNav, mainNav, mobileNav } from "@/data/navigation";
import { NavigationLinks } from "./navigation-links";
import { site } from "@/data/site";
import { cn } from "@/lib/utils";

function slugFor(href: string) {
  return href.replace(/[^a-z0-9]/gi, "") || "home";
}

function pathOf(href: string) {
  return href.split("?")[0];
}

function desktopMenuOrigin(trigger: HTMLButtonElement, centered: boolean) {
  const nav = trigger.closest("nav");
  if (!nav) return undefined;
  const box = nav.getBoundingClientRect();
  const button = trigger.getBoundingClientRect();
  const anchor = button.left + button.width / 2;
  const offset = anchor - (centered ? box.left + box.width / 2 : box.right);
  const base = centered ? "50%" : "100%";
  const sign = offset < 0 ? "-" : "+";
  return `clamp(0px, calc(${base} ${sign} ${Math.abs(offset)}px), 100%) top`;
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  /** Title and optional pointer origin for the active desktop menu. */
  const [openMenu, setOpenMenu] = useState<{
    title: string;
    origin: string | undefined;
  } | null>(null);
  /** Title of the currently expanded mobile accordion. */
  const [expanded, setExpanded] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  // Close everything whenever the route changes.
  useEffect(() => {
    setOpen(false);
    setOpenMenu(null);
    setExpanded(null);
  }, [pathname]);

  // Escape closes the dropdown first, then the mobile panel.
  useEffect(() => {
    if (!openMenu && !open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (openMenu) {
        setOpenMenu(null);
        document
          .getElementById(`nav-toggle-${slugFor(openMenu.title)}`)
          ?.focus();
      } else if (expanded) {
        setExpanded(null);
        document.getElementById(`mobile-toggle-${slugFor(expanded)}`)?.focus();
      } else {
        setOpen(false);
        document.getElementById("mobile-menu-toggle")?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [openMenu, open, expanded]);

  useEffect(() => {
    if (!open) setExpanded(null);
  }, [open]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    function close() {
      setOpenMenu(null);
      setOpen(false);
    }
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);

  // Dismiss either panel on an outside tap.
  useEffect(() => {
    if (!openMenu && !open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setOpenMenu(null);
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [openMenu, open]);

  const isActive = (href: string) => {
    const path = pathOf(href);
    return path === "/"
      ? pathname === "/"
      : pathname === path || pathname.startsWith(`${path}/`);
  };

  const isSectionActive = (href: string, children?: { href: string }[]) =>
    isActive(href) ||
    (children?.some((child) => isActive(child.href)) ?? false);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-line bg-white print:hidden"
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setOpen(false);
          setOpenMenu(null);
        }
      }}
    >
      <div>
        <Container>
          <div className="flex h-16 items-center justify-between gap-1 sm:h-[76px] sm:gap-3">
            <Link
              href="/"
              prefetch={false}
              className="flex items-center"
              aria-label={`${site.name} — home`}
            >
              <Image
                src="/images/logo/better-pagsanjan-logo.svg"
                alt="BetterPagsanjan"
                width={1217}
                height={463}
                priority
                className="h-8 w-auto min-[360px]:h-9 sm:h-11"
              />
            </Link>

            <nav
              aria-label="Main navigation"
              className="relative hidden items-center lg:flex xl:gap-2"
            >
              {mainNav.map((item) => {
                const active = isSectionActive(item.href, item.children);
                const expandedMenu = openMenu?.title === item.title;
                if (!item.children) {
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      prefetch={false}
                      aria-current={pathname === item.href ? "page" : undefined}
                      className={cn(
                        "inline-flex min-h-11 items-center px-2 py-2 text-sm font-medium transition-colors",
                        active
                          ? "font-semibold text-bp-ink"
                          : "text-bp-graphite hover:text-bp-ink",
                      )}
                    >
                      {item.title}
                    </Link>
                  );
                }
                const centered = item.children.length > 4;
                return (
                  <div
                    key={item.href}
                    onBlur={(event) => {
                      if (
                        event.relatedTarget &&
                        !event.currentTarget.contains(event.relatedTarget)
                      )
                        setOpenMenu(null);
                    }}
                  >
                    <button
                      id={`nav-toggle-${slugFor(item.title)}`}
                      type="button"
                      aria-expanded={expandedMenu}
                      aria-controls={
                        expandedMenu
                          ? `nav-submenu-${slugFor(item.title)}`
                          : undefined
                      }
                      onClick={(event) => {
                        setOpenMenu(
                          expandedMenu
                            ? null
                            : {
                                title: item.title,
                                origin:
                                  event.detail > 0
                                    ? desktopMenuOrigin(
                                        event.currentTarget,
                                        centered,
                                      )
                                    : undefined,
                              },
                        );
                      }}
                      className={cn(
                        "inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors hover:bg-surface",
                        expandedMenu
                          ? "bg-primary-50 text-link hover:bg-primary-50"
                          : active && "font-semibold text-link",
                      )}
                    >
                      {item.title}
                      <ChevronDown
                        aria-hidden
                        className={cn(
                          "size-4 bp-disclosure-chevron",
                          expandedMenu && "rotate-180",
                        )}
                      />
                    </button>
                    {expandedMenu && (
                      <div
                        style={{ transformOrigin: openMenu?.origin }}
                        className={cn(
                          "absolute top-full z-50 pt-3",
                          openMenu?.origin && "bp-desktop-menu-enter",
                          centered
                            ? "left-1/2 w-[40rem] -translate-x-1/2"
                            : "right-0 w-[23rem]",
                        )}
                      >
                        <NavigationLinks
                          id={`nav-submenu-${slugFor(item.title)}`}
                          items={item.children}
                          onChoose={() => setOpenMenu(null)}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            <div className="flex items-center gap-1 sm:gap-2">
              <Link
                href="/search"
                prefetch={false}
                aria-current={pathname === "/search" ? "page" : undefined}
                aria-label="Search"
                className="inline-flex size-11 items-center justify-center gap-2 rounded-lg text-link hover:bg-primary-50 sm:w-auto sm:px-3 sm:text-sm sm:font-semibold lg:w-11 lg:px-0 xl:w-auto xl:px-3"
              >
                <Search className="size-5" aria-hidden />
                <span className="hidden sm:inline lg:hidden xl:inline">
                  Search
                </span>
              </Link>
              <Link
                href={emergencyNav.href}
                aria-current={
                  pathname === emergencyNav.href ? "page" : undefined
                }
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-1 text-sm font-semibold text-red-800 hover:bg-red-50 min-[360px]:px-2 sm:px-3"
              >
                <Siren
                  className="hidden size-4 min-[360px]:block"
                  aria-hidden
                />
                {emergencyNav.title}
              </Link>
              <button
                id="mobile-menu-toggle"
                type="button"
                onClick={() => setOpen((value) => !value)}
                aria-expanded={open}
                aria-controls="mobile-nav"
                aria-label={open ? "Close menu" : "Open menu"}
                className="inline-flex size-11 items-center justify-center rounded-lg border border-line bg-white text-bp-graphite transition-[color,background-color,scale] duration-150 ease-[var(--ease-out)] hover:text-bp-ink active:bg-surface active:opacity-100 motion-safe:active:scale-[0.96] lg:hidden"
              >
                {open ? (
                  <X className="size-5" aria-hidden />
                ) : (
                  <Menu className="size-5" aria-hidden />
                )}
              </button>
            </div>
          </div>
        </Container>

        {open ? (
          <div
            id="mobile-nav"
            className="border-t border-line bg-white lg:hidden"
          >
            <Container className="max-h-[calc(100dvh-8rem)] overflow-y-auto overscroll-contain pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              <nav aria-label="Mobile navigation">
                <ul className="space-y-1">
                  {mobileNav.map((item) => {
                    const active = isSectionActive(item.href, item.children);
                    if (!item.children) {
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            prefetch={false}
                            onClick={() => setOpen(false)}
                            aria-current={
                              pathname === item.href ? "page" : undefined
                            }
                            className={cn(
                              "block rounded-lg px-3 py-3 text-sm font-medium text-bp-graphite hover:bg-surface active:bg-surface active:opacity-100",
                              active && "font-semibold text-link",
                            )}
                          >
                            {item.title}
                          </Link>
                        </li>
                      );
                    }
                    const isExpanded = expanded === item.title;
                    return (
                      <li key={item.href}>
                        <button
                          type="button"
                          id={`mobile-toggle-${slugFor(item.title)}`}
                          aria-expanded={isExpanded}
                          aria-controls={
                            isExpanded
                              ? `mobile-submenu-${slugFor(item.title)}`
                              : undefined
                          }
                          onClick={() =>
                            setExpanded(isExpanded ? null : item.title)
                          }
                          className={cn(
                            "flex min-h-12 w-full items-center justify-between rounded-lg px-3 text-left text-sm font-medium hover:bg-surface active:bg-surface active:opacity-100",
                            (active || isExpanded) && "font-semibold text-link",
                          )}
                        >
                          {item.title}
                          <ChevronDown
                            aria-hidden
                            className={cn(
                              "size-5 bp-disclosure-chevron",
                              isExpanded && "rotate-180",
                            )}
                          />
                        </button>
                        {isExpanded && (
                          <NavigationLinks
                            id={`mobile-submenu-${slugFor(item.title)}`}
                            items={item.children}
                            onChoose={() => {
                              setOpen(false);
                              setExpanded(null);
                            }}
                          />
                        )}
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </Container>
          </div>
        ) : null}
      </div>
    </header>
  );
}
