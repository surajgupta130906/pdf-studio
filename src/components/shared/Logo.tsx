import { cn } from "@/lib/utils/cn";

interface LogoProps {
  compact?: boolean;
  className?: string;
}

export function Logo({ compact = false, className }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        width={compact ? 28 : 32}
        height={compact ? 28 : 32}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Soft stacked back sheet */}
        <rect
          x="3"
          y="6"
          width="20"
          height="23"
          rx="4"
          fill="#FFE0E3"
        />
        {/* Primary folded document mark */}
        <path
          d="M9 5.5C9 4.11929 10.1193 3 11.5 3H21.2574C21.9204 3 22.5563 3.26339 23.0251 3.73223L27.2678 7.97487C27.7366 8.44372 28 9.07959 28 9.74264V24.5C28 25.8807 26.8807 27 25.5 27H11.5C10.1193 27 9 25.8807 9 24.5V5.5Z"
          fill="#E5323E"
        />
        {/* Folded corner highlight */}
        <path
          d="M21.5 3.1V8.2C21.5 8.91797 22.082 9.5 22.8 9.5H27.9"
          fill="#FF8A92"
        />
        {/* Clean document lines */}
        <rect x="13.5" y="13.5" width="10" height="2.2" rx="1.1" fill="#FFFFFF" />
        <rect x="13.5" y="18" width="7.2" height="2.2" rx="1.1" fill="#FFFFFF" fillOpacity="0.88" />
        <rect x="13.5" y="22.5" width="5" height="2" rx="1" fill="#FFFFFF" fillOpacity="0.72" />
      </svg>
      <span
        className={cn(
          "font-semibold tracking-tight text-[var(--color-text-primary)] whitespace-nowrap",
          compact ? "text-[17px]" : "text-[19px]"
        )}
      >
        PDF<span className="text-[var(--color-brand)]"> Studio</span>
      </span>
    </span>
  );
}
