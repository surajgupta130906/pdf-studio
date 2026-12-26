import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type BadgeVariant = "neutral" | "brand" | "success" | "warning" | "error";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  icon?: ReactNode;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral:
    "bg-[var(--color-bg-subtle)] text-[var(--color-text-secondary)] border-[var(--color-border)]",
  brand:
    "bg-[var(--color-brand-soft)] text-[var(--color-brand)] border-[#FECDD3]",
  success:
    "bg-[var(--color-success-soft)] text-[var(--color-success)] border-[#BBF7D0]",
  warning:
    "bg-[var(--color-warning-soft)] text-[var(--color-warning)] border-[#FDE68A]",
  error:
    "bg-[var(--color-error-soft)] text-[var(--color-error)] border-[#FECACA]",
};

export function Badge({
  variant = "neutral",
  icon,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium leading-none whitespace-nowrap",
        VARIANT_CLASSES[variant],
        className
      )}
      {...props}
    >
      {icon ? <span className="shrink-0">{icon}</span> : null}
      {children}
    </span>
  );
}
