import { ShieldCheck } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { APP_CONFIG } from "@/constants/config";

export function HeroSection() {
  return (
    <section className="pt-10 pb-8 sm:pt-14 sm:pb-10">
      <Container className="text-center">
        <div className="inline-flex lg:hidden max-w-full items-center gap-2 rounded-2xl border border-[#BBF7D0] bg-[var(--color-success-soft)] px-3.5 py-1.5 text-center text-xs font-medium text-[var(--color-success)] sm:rounded-full sm:text-[13px]">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{APP_CONFIG.privacyBadgeFull}</span>
        </div>

        <h1 className="mx-auto mt-5 lg:mt-0 max-w-3xl text-[34px] font-semibold tracking-[-0.025em] leading-[1.12] text-[var(--color-text-primary)] sm:text-[46px] lg:text-[52px]">
          Powerful PDF tools.
          <br className="hidden sm:inline" />{" "}
          <span className="text-[var(--color-brand)]">Complete privacy.</span>
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-[var(--color-text-secondary)] sm:text-[17px]">
          Merge, split and organize your PDF documents directly in your browser.
          Your files stay on your device.
        </p>
      </Container>
    </section>
  );
}
