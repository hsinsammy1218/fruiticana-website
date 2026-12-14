"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { isNavItemActive, mobileNav, navCta } from "@/data/navigation";
import { Button } from "@/components/ui/Button";

type MobileNavigationProps = {
  open: boolean;
  onClose: () => void;
  /** Close without restoring focus — used when a menu link starts navigation. */
  onNavigate?: () => void;
  activeHref: string;
};

export function MobileNavigation({
  open,
  onClose,
  onNavigate,
  activeHref,
}: MobileNavigationProps) {
  const handleNavigate = onNavigate ?? onClose;
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Lock body (and html) scroll while the drawer is open.
  useEffect(() => {
    if (!open) return;
    const body = document.body;
    const root = document.documentElement;
    const previousBodyOverflow = body.style.overflow;
    const previousRootOverflow = root.style.overflow;
    body.style.overflow = "hidden";
    root.style.overflow = "hidden";
    return () => {
      body.style.overflow = previousBodyOverflow;
      root.style.overflow = previousRootOverflow;
    };
  }, [open]);

  // Move focus into the drawer, trap Tab, close on Escape.
  useEffect(() => {
    if (!open) return;
    closeButtonRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const panel = panelRef.current;
      if (!panel) return;
      const focusable = panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  const drawer = (
    <div className="fixed inset-0 z-50 lg:hidden" data-mobile-nav-root="">
      {/* Backdrop — dims and blocks interaction with page content */}
      <div
        className="absolute inset-0 bg-green-deep/45"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Full-height drawer panel */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        className={cn(
          "absolute inset-y-0 right-0 flex h-dvh max-h-dvh w-[min(20rem,86vw)] flex-col",
          "bg-cream text-green-deep shadow-hover",
        )}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-line px-5 py-4">
          <span className="font-sans text-lg font-bold text-green-deep">
            Menu
          </span>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-green-deep hover:bg-green-deep/5"
            aria-label="Close menu"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <nav className="min-h-0 flex-1 overflow-y-auto px-2 py-4" aria-label="Primary">
          <ul className="flex flex-col gap-1">
            {mobileNav.map((item) => {
              const isActive = isNavItemActive(activeHref, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={handleNavigate}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "block rounded-xl px-4 py-3 text-lg font-semibold",
                      isActive
                        ? "bg-green-deep/8 text-green-deep"
                        : "text-green-deep hover:bg-green-deep/5",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="shrink-0 border-t border-line p-4">
          <Button href={navCta.href} size="lg" className="w-full" onClick={handleNavigate}>
            {navCta.label}
          </Button>
        </div>
      </div>
    </div>
  );

  // Portal to body so sticky header backdrop-filter cannot trap position:fixed.
  return createPortal(drawer, document.body);
}
