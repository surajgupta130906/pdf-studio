"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShieldCheck, X } from "lucide-react";
import { NAV_ITEMS } from "@/constants/navigation";
import { APP_CONFIG } from "@/constants/config";
import { cn } from "@/lib/utils/cn";

export function MobileNavigation() {
  const pathname = usePathname();
  // Store the route where the menu was opened so route changes close it without an effect.
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const isOpen = openForPath === pathname;
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenForPath(null);
        menuButtonRef.current?.focus();
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        panelRef.current &&
        !panelRef.current.contains(target) &&
        menuButtonRef.current &&
        !menuButtonRef.current.contains(target)
      ) {
        setOpenForPath(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className="md:hidden">
      <button
        ref={menuButtonRef}
        type="button"
        onClick={() => setOpenForPath((prev) => (prev === pathname ? null : pathname))}
        aria-expanded={isOpen}
        aria-controls="mobile-nav-panel"
        aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--color-border)] bg-white text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-bg-subtle)] cursor-pointer"
      >
        {isOpen ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Menu className="h-5 w-5" aria-hidden="true" />
        )}
      </button>

      {isOpen ? (
        <div
          id="mobile-nav-panel"
          ref={panelRef}
          className="absolute inset-x-0 top-full z-40 border-b border-[var(--color-border)] bg-white shadow-lg"
        >
          <nav
            aria-label="Mobile navigation"
            className="mx-auto flex max-w-[1200px] flex-col gap-1 px-4 py-4 sm:px-6"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpenForPath(null)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex min-h-[44px] items-center rounded-lg px-3.5 text-[15px] font-medium transition-colors",
                    isActive
                      ? "bg-[var(--color-brand-soft)] text-[var(--color-brand)]"
                      : "text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="mt-3 flex items-center gap-2 border-t border-[var(--color-border)] px-3.5 pt-3 text-xs font-medium text-[var(--color-success)]">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{APP_CONFIG.privacyBadgeShort} — Files stay on device</span>
            </div>
          </nav>
        </div>
      ) : null}
    </div>
  );
}
