import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ToolIcon } from "@/components/shared/ToolIcon";
import type { ToolConfig } from "@/types/tools";

interface ToolCardProps {
  tool: ToolConfig;
}

export function ToolCard({ tool }: ToolCardProps) {
  const accentVars = {
    "--tool-accent": tool.accentColor,
    "--tool-soft": tool.softBackground,
  } as CSSProperties;

  return (
    <Link
      href={tool.route}
      style={accentVars}
      className="tool-card group flex h-full flex-col rounded-2xl border border-[var(--color-border)] bg-white p-7 text-left"
    >
      <div
        className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-xl border"
        style={{
          backgroundColor: tool.softBackground,
          borderColor: tool.borderColor,
        }}
      >
        <ToolIcon tool={tool.id} className="h-8 w-8" />
      </div>

      <h3 className="text-[21px] font-semibold tracking-[-0.015em] text-[var(--color-text-primary)]">
        {tool.title}
      </h3>

      <p className="mt-2.5 flex-1 text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
        {tool.description}
      </p>

      <div className="mt-6 flex items-center justify-between pt-1">
        <span
          className="text-sm font-medium"
          style={{
            color: tool.id === "split" ? "#B45309" : tool.accentHoverColor,
          }}
        >
          Open tool
        </span>
        <ArrowRight
          className="tool-card-arrow h-4 w-4 text-[var(--color-text-muted)]"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}
