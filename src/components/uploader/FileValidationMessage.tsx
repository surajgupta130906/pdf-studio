"use client";

import { AlertCircle, X } from "lucide-react";
import type { FileValidationError } from "@/types/document";
import { truncateFileName } from "@/lib/utils/formatters";

interface FileValidationMessageProps {
  errors: readonly FileValidationError[];
  onDismissError?: (id: string) => void;
  onDismissAll?: () => void;
}

export function FileValidationMessage({
  errors,
  onDismissError,
  onDismissAll,
}: FileValidationMessageProps) {
  if (errors.length === 0) {
    return null;
  }

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="mt-4 rounded-xl border border-[#FECACA] bg-[var(--color-error-soft)] p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#991B1B]">
          <AlertCircle
            className="h-4 w-4 shrink-0 text-[var(--color-error)]"
            aria-hidden="true"
          />
          <span>
            {errors.length === 1
              ? "1 file could not be added"
              : `${errors.length} files could not be added`}
          </span>
        </div>
        {onDismissAll && errors.length > 1 ? (
          <button
            type="button"
            onClick={onDismissAll}
            className="text-xs font-medium text-[#B91C1C] underline-offset-2 hover:underline cursor-pointer"
          >
            Dismiss all
          </button>
        ) : null}
      </div>

      <ul className="mt-2.5 space-y-2">
        {errors.map((error) => (
          <li
            key={error.id}
            className="flex items-start justify-between gap-3 rounded-lg bg-white/75 px-3 py-2 text-sm text-[#7F1D1D]"
          >
            <div className="min-w-0 flex-1">
              <span
                className="font-medium break-all sm:break-normal"
                title={error.fileName}
              >
                {truncateFileName(error.fileName, 44)}
              </span>
              <span className="text-[#991B1B]"> — {error.message}</span>
            </div>
            {onDismissError ? (
              <button
                type="button"
                onClick={() => onDismissError(error.id)}
                aria-label={`Dismiss error for ${error.fileName}`}
                className="shrink-0 rounded p-0.5 text-[#B91C1C] transition-colors hover:bg-[#FEE2E2] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
