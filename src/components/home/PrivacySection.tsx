import { CloudOff, Cpu, UserCheck } from "lucide-react";
import { Container } from "@/components/layout/Container";

const PRIVACY_BENEFITS = [
  {
    icon: Cpu,
    title: "Local Processing",
    description:
      "PDF workflows are designed to run directly inside your web browser rather than on remote servers.",
  },
  {
    icon: CloudOff,
    title: "No File Uploads",
    description:
      "Selected documents remain in temporary browser memory and are not sent to external servers.",
  },
  {
    icon: UserCheck,
    title: "No Account Required",
    description:
      "Open a tool and select your documents immediately—no sign-ups, logins, or subscriptions.",
  },
] as const;

export function PrivacySection() {
  return (
    <section
      aria-labelledby="privacy-heading"
      className="border-t border-[var(--color-border)] bg-white py-12 sm:py-16"
    >
      <Container>
        <div className="max-w-xl">
          <h2
            id="privacy-heading"
            className="text-[26px] font-semibold tracking-[-0.02em] text-[var(--color-text-primary)] sm:text-[30px]"
          >
            Your documents stay yours.
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
            Built from the ground up with a browser-local architecture for
            sensitive files like IDs, contracts, and transcripts.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
          {PRIVACY_BENEFITS.map(({ icon: Icon, title, description }) => (
            <div key={title} className="flex flex-col">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-[17px] font-semibold text-[var(--color-text-primary)]">
                {title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                {description}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
