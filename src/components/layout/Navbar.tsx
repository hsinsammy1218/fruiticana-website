"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { desktopNav, isNavItemActive, navCta } from "@/data/navigation";
import { Container } from "@/components/layout/Container";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { BrandBar } from "@/components/brand/OriginalBrandMotif";
import { MobileNavigation } from "@/components/layout/MobileNavigation";

export function Navbar() {
  const pathname = usePathname();
  // Derive open from the path that opened the drawer so route changes close it
  // without a setState-in-effect (react-hooks/set-state-in-effect).
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const open = menuPath === pathname;
  const [scrolled, setScrolled] = useState(false);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef(false);

  // Return keyboard focus to the hamburger after dismiss (Escape / close / backdrop).
  useEffect(() => {
    if (open || !restoreFocusRef.current) return;
    restoreFocusRef.current = false;
    openButtonRef.current?.focus();
  }, [open]);

  // Subtle elevation once the page is scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={cn(
          "relative sticky top-0 z-40 border-b transition-colors duration-300",
          scrolled ? "border-line" : "border-transparent",
        )}
      >
        {/* Keep backdrop-filter off the header element itself — it creates a
            containing block that traps position:fixed descendants (mobile drawer). */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 -z-10 transition-colors duration-300",
            scrolled
              ? "bg-cream/90 backdrop-blur supports-[backdrop-filter]:bg-cream/75"
              : "bg-cream",
          )}
        />
        <BrandBar />
        <Container className="flex h-18 items-center justify-between gap-3 sm:h-20">
          <Logo className="text-green-deep" />

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-0.5">
              {desktopNav.map((item) => {
                const isActive = isNavItemActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "relative whitespace-nowrap rounded-md px-2 py-2 text-xs font-semibold transition-colors xl:px-2.5 xl:text-sm",
                        isActive
                          ? "text-green-deep"
                          : "text-muted hover:text-green-deep",
                      )}
                    >
                      {item.label}
                      <span
                        className={cn(
                          "absolute inset-x-2 -bottom-0.5 h-0.5 rounded-full bg-green transition-transform duration-200",
                          isActive ? "scale-x-100" : "scale-x-0",
                        )}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <Button href={navCta.href} className="hidden lg:inline-flex">
              {navCta.label}
            </Button>

            <button
              ref={openButtonRef}
              type="button"
              onClick={() => setMenuPath(pathname)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-green-deep hover:bg-green-deep/5 lg:hidden"
              aria-label="Open menu"
              aria-expanded={open}
              aria-haspopup="dialog"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </Container>
      </header>

      <MobileNavigation
        open={open}
        onClose={() => {
          restoreFocusRef.current = true;
          setMenuPath(null);
        }}
        onNavigate={() => setMenuPath(null)}
        activeHref={pathname}
      />
    </>
  );
}
