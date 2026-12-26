"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { Logo } from "@/components/shared/Logo";
import { APP_CONFIG } from "@/constants/config";
import { NAV_ITEMS } from "@/constants/navigation";
import { cn } from "@/lib/utils/cn";

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-white/95 backdrop-blur-sm">
      <Container className="flex h-[70px] items-center justify-between gap-4">
        <Link
          href="/"
          aria-label={`${APP_CONFIG.name} home`}
          className="inline-flex shrink-0 items-center rounded-lg py-1 transition-opacity hover:opacity-90"
        >
          <Logo />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3.5 py-2 text-[14px] font-medium whitespace-nowrap transition-colors duration-150",
                  isActive
                    ? "bg-[var(--color-brand-soft)] text-[var(--color-brand)]"
                    : "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text-primary)]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-[#BBF7D0] bg-[var(--color-success-soft)] px-3 py-1.5 text-xs font-medium text-[var(--color-success)] whitespace-nowrap"
            title={APP_CONFIG.privacyBadgeFull}
          >
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {APP_CONFIG.privacyBadgeShort}
          </span>
        </div>

        <MobileNavigation />
      </Container>
    </header>
  );
}
