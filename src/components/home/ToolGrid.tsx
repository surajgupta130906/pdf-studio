import { Container } from "@/components/layout/Container";
import { ToolCard } from "@/components/home/ToolCard";
import { TOOLS } from "@/constants/tools";

export function ToolGrid() {
  return (
    <section
      aria-labelledby="tools-heading"
      className="pt-2 pb-14 sm:pt-4 sm:pb-16"
    >
      <Container>
        <h2 id="tools-heading" className="sr-only">
          Available PDF Tools
        </h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {TOOLS.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </Container>
    </section>
  );
}
