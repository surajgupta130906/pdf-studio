import { AlertCircle, X } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface ErrorMessageProps {
  title?: string;
  message: string;
  onDismiss?: () => void;
  className?: string;
}

export function ErrorMessage({
  title,
  message,
  onDismiss,
  className,
}: ErrorMessageProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-3 rounded-xl border border-[#FECACA] bg-[var(--color-error-soft)] px-4 py-3 text-sm text-[#991B1B]",
        className
      )}
    >
      <AlertCircle
        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-error)]"
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">
        {title ? <p className="font-medium text-[#7F1D1D]">{title}</p> : null}
        <p className={cn(title ? "mt-0.5" : "")}>{message}</p>
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error message"
          className="shrink-0 rounded-md p-1 text-[#B91C1C] transition-colors hover:bg-[#FEE2E2] cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
