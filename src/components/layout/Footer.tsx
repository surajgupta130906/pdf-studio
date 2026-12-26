import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { Logo } from "@/components/shared/Logo";
import { APP_CONFIG } from "@/constants/config";
import { TOOLS } from "@/constants/tools";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--color-border)] bg-white">
      <Container className="py-10 sm:py-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Link
              href="/"
              aria-label={`${APP_CONFIG.name} home`}
              className="inline-flex items-center rounded-lg"
            >
              <Logo compact />
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-secondary)]">
              {APP_CONFIG.tagline} Designed with local processing so your
              sensitive documents remain on your device.
            </p>
          </div>

          <div className="flex flex-col gap-8 sm:flex-row sm:gap-14">
            <div>
              <h2 className="text-xs font-semibold tracking-wider text-[var(--color-text-muted)] uppercase">
                Tools
              </h2>
              <ul className="mt-3 space-y-2.5">
                {TOOLS.map((tool) => (
                  <li key={tool.id}>
                    <Link
                      href={tool.route}
                      className="text-sm text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-text-primary)]"
                    >
                      {tool.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold tracking-wider text-[var(--color-text-muted)] uppercase">
                Privacy
              </h2>
              <p className="mt-3 flex max-w-[240px] items-start gap-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]"
                  aria-hidden="true"
                />
                <span>
                  Files are processed locally inside your browser and are not
                  uploaded to external servers.
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[var(--color-border)] pt-6 text-xs text-[var(--color-text-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>© {currentYear} {APP_CONFIG.name}. All rights reserved.</p>
          <p>Week 1 Foundation — Built for local browser PDF workflows.</p>
        </div>
      </Container>
    </footer>
  );
}
