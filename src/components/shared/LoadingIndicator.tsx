import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface LoadingIndicatorProps {
  label?: string;
  size?: "sm" | "md";
  className?: string;
}

export function LoadingIndicator({
  label = "Loading...",
  size = "md",
  className,
}: LoadingIndicatorProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "inline-flex items-center gap-2 text-[var(--color-text-secondary)]",
        size === "sm" ? "text-xs" : "text-sm",
        className
      )}
    >
      <Loader2
        className={cn(
          "animate-spin shrink-0",
          size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"
        )}
        aria-hidden="true"
      />
      <span>{label}</span>
    </div>
  );
}
