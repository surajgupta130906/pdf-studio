import { Container } from "@/components/layout/Container";

const STEPS = [
  {
    number: "01",
    title: "Choose a tool",
    description: "Select Merge PDF, Split PDF, or Organize PDF from the hub.",
  },
  {
    number: "02",
    title: "Select your documents",
    description:
      "Drag and drop or browse PDF files directly from your device.",
  },
  {
    number: "03",
    title: "Process and download",
    description:
      "Make the required changes locally and save the resulting document.",
  },
] as const;

export function HowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="border-t border-[var(--color-border)] bg-[var(--color-bg-main)] py-12 sm:py-16"
    >
      <Container>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div className="lg:max-w-xs">
            <h2
              id="how-it-works-heading"
              className="text-[26px] font-semibold tracking-[-0.02em] text-[var(--color-text-primary)] sm:text-[30px]"
            >
              How it works
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
              A straightforward three-step workflow built for speed and clarity.
            </p>
          </div>

          <ol className="grid flex-1 grid-cols-1 gap-6 sm:grid-cols-3 lg:max-w-3xl lg:gap-8">
            {STEPS.map((step) => (
              <li key={step.number} className="relative flex flex-col">
                <span className="text-xs font-semibold tracking-wider text-[var(--color-brand)]">
                  STEP {step.number}
                </span>
                <h3 className="mt-2 text-[17px] font-semibold text-[var(--color-text-primary)]">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
